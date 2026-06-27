import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { generateInviteCode, generateBoardId } from '../utils/helpers';
import { ERROR_MESSAGES } from '../shared/constants';
import { CreateBoardInput, UpdateBoardInput } from '../shared/schemas';

export class BoardService {
  async createBoard(userId: string, data: CreateBoardInput) {
    const inviteCode = generateInviteCode();
    const customId = generateBoardId();

    const board = await prisma.board.create({
      data: {
        id: customId,
        title: data.title,
        subject: data.subject || null,
        description: data.description || null,
        visibility: data.visibility,
        inviteCode,
        ownerId: userId,
        pages: {
          create: {
            pageNumber: 1,
            name: 'Page 1',
            elements: [],
            appState: {},
            files: {},
          },
        },
      },
      include: {
        owner: true,
        pages: { orderBy: { pageNumber: 'asc' } },
      },
    });

    return board;
  }

  async getBoard(boardId: string, userId?: string) {
    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: {
        owner: true,
        pages: { orderBy: { pageNumber: 'asc' }, where: { isHidden: false } },
        _count: { select: { presence: { where: { isOnline: true } } } },
      },
    });

    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);

    // Check visibility permissions
    if (board.visibility === 'private' && board.ownerId !== userId) {
      throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);
    }

    return board;
  }

  async getUserBoards(userId: string, options: { page?: number; limit?: number; filter?: string }) {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = { ownerId: userId };

    if (options.filter === 'active') where.isActive = true;
    if (options.filter === 'archived') where.isArchived = true;
    if (options.filter === 'shared') where.visibility = 'invite_only';

    const [boards, total] = await Promise.all([
      prisma.board.findMany({
        where,
        include: {
          _count: { select: { presence: { where: { isOnline: true } } } },
          pages: { take: 1, orderBy: { pageNumber: 'asc' } },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.board.count({ where }),
    ]);

    return { boards, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateBoard(boardId: string, userId: string, data: UpdateBoardInput) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    return prisma.board.update({
      where: { id: boardId },
      data,
      include: { owner: true, pages: { orderBy: { pageNumber: 'asc' } } },
    });
  }

  async deleteBoard(boardId: string, userId: string) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    await prisma.board.delete({ where: { id: boardId } });
  }

  async archiveBoard(boardId: string, userId: string) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    return prisma.board.update({
      where: { id: boardId },
      data: { isArchived: true, archivedAt: new Date() },
    });
  }

  async duplicateBoard(boardId: string, userId: string) {
    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: { pages: true },
    });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);

    const newInviteCode = generateInviteCode();
    const newId = generateBoardId();

    const duplicate = await prisma.board.create({
      data: {
        id: newId,
        title: `${board.title} (Copy)`,
        subject: board.subject,
        description: board.description,
        visibility: 'invite_only',
        inviteCode: newInviteCode,
        ownerId: userId,
        pages: {
          create: board.pages.map((page) => ({
            pageNumber: page.pageNumber,
            name: page.name,
            elements: page.elements as any,
            appState: page.appState as any,
            files: page.files as any,
          })),
        },
      },
      include: { pages: { orderBy: { pageNumber: 'asc' } } },
    });

    return duplicate;
  }

  async getBoardRole(boardId: string, userId: string): Promise<'owner' | 'editor' | 'viewer' | null> {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) return null;
    if (board.ownerId === userId) return 'owner';

    const member = await prisma.boardMember.findUnique({
      where: { userId_boardId: { userId, boardId } },
    });
    return member?.role ?? null;
  }

  async canEditBoard(boardId: string, userId: string): Promise<boolean> {
    const role = await this.getBoardRole(boardId, userId);
    return role === 'owner' || role === 'editor';
  }

  async shareBoard(boardId: string, ownerUserId: string, email: string, role: 'editor' | 'viewer') {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== ownerUserId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    const targetUser = await prisma.user.findUnique({ where: { email } });
    if (!targetUser) throw new AppError(404, ERROR_MESSAGES.USER_NOT_FOUND);
    if (targetUser.id === ownerUserId) throw new AppError(400, 'Cannot share board with yourself');

    const member = await prisma.boardMember.upsert({
      where: { userId_boardId: { userId: targetUser.id, boardId } },
      create: { userId: targetUser.id, boardId, role },
      update: { role },
      include: { user: { select: { id: true, name: true, email: true, role: true } } },
    });

    return member;
  }

  async removeMember(boardId: string, ownerUserId: string, targetUserId: string) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== ownerUserId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    await prisma.boardMember.deleteMany({
      where: { boardId, userId: targetUserId },
    });
  }

  async getMembers(boardId: string, ownerUserId: string) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== ownerUserId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    const members = await prisma.boardMember.findMany({
      where: { boardId },
      include: { user: { select: { id: true, name: true, email: true, role: true } } },
      orderBy: { createdAt: 'asc' },
    });

    const owner = await prisma.user.findUnique({
      where: { id: board.ownerId },
      select: { id: true, name: true, email: true, role: true },
    });

    return { owner, members };
  }

  async saveBoardScene(boardId: string, userId: string, pageId: string, elements: any[], appState: any, version: number | bigint) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);

    if (board.ownerId !== userId) {
      const member = await prisma.boardMember.findUnique({
        where: { userId_boardId: { userId, boardId } },
      });
      if (!member || member.role === 'viewer') {
        throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);
      }
    }

    const page = await prisma.boardPage.findUnique({ where: { id: pageId } });
    if (!page || page.boardId !== boardId) throw new AppError(404, 'Page not found');

    const versionBigInt = typeof version === 'number' ? BigInt(version) : version;

    const [updatedPage] = await Promise.all([
      prisma.boardPage.update({
        where: { id: pageId },
        data: { elements: elements as any, appState: appState as any },
      }),
      prisma.boardVersion.create({
        data: {
          boardId,
          pageId,
          version: versionBigInt,
          elements: elements as any,
          appState: appState as any,
          files: {},
        },
      }),
    ]);

    return updatedPage;
  }

  async getBoardByInviteCode(code: string) {
    const board = await prisma.board.findUnique({
      where: { inviteCode: code },
      include: {
        owner: true,
        pages: { orderBy: { pageNumber: 'asc' }, where: { isHidden: false } },
      },
    });

    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.visibility === 'private') throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    return board;
  }

  async toggleBoardLock(boardId: string, userId: string) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    return prisma.board.update({
      where: { id: boardId },
      data: { isLocked: !board.isLocked },
    });
  }

  async startSession(boardId: string, userId: string) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    await prisma.session.create({
      data: { boardId, teacherId: userId },
    });

    return prisma.board.update({
      where: { id: boardId },
      data: { isActive: true },
    });
  }

  async endSession(boardId: string, userId: string) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    await prisma.session.updateMany({
      where: { boardId, isActive: true },
      data: { isActive: false, endedAt: new Date() },
    });

    return prisma.board.update({
      where: { id: boardId },
      data: { isActive: false },
    });
  }
}

export const boardService = new BoardService();
