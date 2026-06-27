import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyAccessToken, TokenPayload } from '../utils/jwt';
import { prisma } from '../config/database';
import { getRedisClient } from '../config/redis';
import { config } from '../config';
import { SOCKET_EVENTS } from '../shared/constants';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
  boardId?: string;
  canEdit?: boolean;
}

export function initializeSocket(httpServer: HTTPServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: config.frontendUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingInterval: 10000,
    pingTimeout: 5000,
    transports: ['websocket', 'polling'],
  });

  const redisClient = getRedisClient();
  if (redisClient) {
    try {
      const subClient = redisClient.duplicate();
      const { createAdapter } = require('@socket.io/redis-adapter');
      io.adapter(createAdapter(redisClient, subClient));
      console.log('[Socket] Using Redis adapter');
    } catch {
      console.warn('[Socket] Redis adapter not available, using in-memory');
    }
  } else {
    console.log('[Socket] Redis not connected, using in-memory adapter');
  }

  io.use((socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (token) {
        const decoded = verifyAccessToken(token as string);
        socket.userId = decoded.userId;
        socket.userRole = decoded.role;
      }
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`[Socket] Connected: ${socket.id} (user: ${socket.userId || 'anonymous'})`);

    socket.on(SOCKET_EVENTS.JOIN_BOARD, async (data: { boardId: string; name?: string; role?: string }) => {
      try {
        const { boardId, name, role } = data;
        socket.boardId = boardId;
        socket.join(`board:${boardId}`);

        const board = await prisma.board.findUnique({ where: { id: boardId } });
        if (!board) {
          socket.emit(SOCKET_EVENTS.ERROR, { message: 'Board not found' });
          return;
        }

        const isOwner = socket.userId === board.ownerId;

        let canEdit = isOwner;

        if (!isOwner && socket.userId && role) {
          const validRole = role === 'editor' ? 'editor' : 'viewer';
          await prisma.boardMember.upsert({
            where: { userId_boardId: { userId: socket.userId, boardId } },
            create: { userId: socket.userId, boardId, role: validRole },
            update: { role: validRole },
          });
          canEdit = validRole === 'editor';
        } else if (!isOwner && socket.userId) {
          const member = await prisma.boardMember.findUnique({
            where: { userId_boardId: { userId: socket.userId, boardId } },
          });
          canEdit = member?.role === 'editor';
        }

        socket.canEdit = canEdit;

        await prisma.presence.upsert({
          where: { userId_boardId: { userId: socket.userId || socket.id, boardId } },
          create: {
            userId: socket.userId || socket.id,
            boardId,
            socketId: socket.id,
            isOnline: true,
            pageNumber: 1,
            name: data.name,
          },
          update: {
            socketId: socket.id,
            isOnline: true,
            lastActiveAt: new Date(),
          },
        });

        const pages = await prisma.boardPage.findMany({
          where: { boardId },
          orderBy: { pageNumber: 'asc' },
        });

        socket.emit(SOCKET_EVENTS.BOARD_STATE, {
          pages,
          isOwner,
          canEdit,
          isLocked: board.isLocked,
          isActive: board.isActive,
        });

        // Broadcast presence
        const onlineUsers = await prisma.presence.findMany({
          where: { boardId, isOnline: true },
          include: { user: { select: { id: true, name: true, role: true } } },
        });

        io.to(`board:${boardId}`).emit(SOCKET_EVENTS.PRESENCE_UPDATE, {
          users: onlineUsers.map((p) => ({
            userId: p.userId,
            name: p.user?.name || 'Anonymous',
            role: p.user?.role || 'student',
            cursor: p.cursorX ? { x: p.cursorX, y: p.cursorY } : null,
            pageNumber: p.pageNumber,
          })),
        });

        io.to(`board:${boardId}`).emit(SOCKET_EVENTS.USER_JOINED, {
          userId: socket.userId || socket.id,
          name: data.name || 'Anonymous',
        });
      } catch (error) {
        console.error('[Socket] Join board error:', error);
        socket.emit(SOCKET_EVENTS.ERROR, { message: 'Failed to join board' });
      }
    });

    socket.on(SOCKET_EVENTS.SCENE_UPDATE, async (data: { elements: any[]; appState: any; pageId: string }) => {
      const { boardId, userId, canEdit } = socket;
      if (!canEdit || !userId) {
        socket.emit(SOCKET_EVENTS.ERROR, { message: 'You do not have edit access to this board' });
        return;
      }

      if (boardId) {
        socket.to(`board:${boardId}`).emit(SOCKET_EVENTS.SCENE_UPDATE, {
          elements: data.elements,
          appState: data.appState,
          pageId: data.pageId,
          userId,
        });
      }
    });

    socket.on(SOCKET_EVENTS.CURSOR_MOVE, (data: { x: number; y: number }) => {
      const { boardId } = socket;
      if (boardId) {
        socket.to(`board:${boardId}`).emit(SOCKET_EVENTS.CURSOR_MOVE, {
          userId: socket.userId || socket.id,
          x: data.x,
          y: data.y,
        });
      }
    });

    socket.on(SOCKET_EVENTS.PAGE_CHANGE, (data: { pageId: string; pageNumber: number }) => {
      const { boardId, userId } = socket;
      if (boardId && userId) {
        prisma.presence.updateMany({
          where: { userId, boardId },
          data: { pageNumber: data.pageNumber },
        }).catch(console.error);

        socket.to(`board:${boardId}`).emit(SOCKET_EVENTS.PAGE_CHANGE, {
          userId,
          pageId: data.pageId,
          pageNumber: data.pageNumber,
        });
      }
    });

    socket.on(SOCKET_EVENTS.SELECTION_CHANGE, (data: { selectedElementIds: string[] }) => {
      const { boardId } = socket;
      if (boardId) {
        socket.to(`board:${boardId}`).emit(SOCKET_EVENTS.SELECTION_CHANGE, {
          userId: socket.userId || socket.id,
          selectedElementIds: data.selectedElementIds,
        });
      }
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, async () => {
      const { boardId, userId } = socket;
      const presenceId = userId || socket.id;
      console.log(`[Socket] Disconnected: ${socket.id} (user: ${presenceId})`);

      if (boardId) {
        try {
          await prisma.presence.updateMany({
            where: { userId: presenceId, boardId },
            data: { isOnline: false, socketId: null },
          });
        } catch {
          // Presence record might not exist for anonymous users
        }

        io.to(`board:${boardId}`).emit(SOCKET_EVENTS.USER_LEFT, { userId: presenceId });
      }
    });
  });

  return io;
}
