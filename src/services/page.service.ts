import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { ERROR_MESSAGES } from '../shared/constants';

export class PageService {
  async getPages(boardId: string, userId?: string) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);

    const isOwner = board.ownerId === userId;
    const where: any = { boardId };
    if (!isOwner) where.isHidden = false;

    return prisma.boardPage.findMany({
      where,
      orderBy: { pageNumber: 'asc' },
    });
  }

  async createPage(boardId: string, userId: string, data: { name?: string; sceneData?: any }) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new AppError(404, ERROR_MESSAGES.BOARD_NOT_FOUND);
    if (board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    const totalPages = await prisma.boardPage.count({ where: { boardId } });
    const pageNumber = totalPages + 1;

    const page = await prisma.boardPage.create({
      data: {
        boardId,
        pageNumber,
        name: data.name || `Page ${pageNumber}`,
        elements: data.sceneData?.elements || [],
        appState: data.sceneData?.appState || {},
        files: data.sceneData?.files || {},
      },
    });

    return page;
  }

  async updatePage(pageId: string, userId: string, data: { name?: string; isHidden?: boolean; sceneData?: any }) {
    const page = await prisma.boardPage.findUnique({ where: { id: pageId } });
    if (!page) throw new AppError(404, 'Page not found');

    const board = await prisma.board.findUnique({ where: { id: page.boardId } });
    if (!board || board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.isHidden !== undefined) updateData.isHidden = data.isHidden;
    if (data.sceneData) {
      updateData.elements = data.sceneData.elements;
      updateData.appState = data.sceneData.appState;
      updateData.files = data.sceneData.files;
    }

    return prisma.boardPage.update({
      where: { id: pageId },
      data: updateData,
    });
  }

  async duplicatePage(pageId: string, userId: string) {
    const page = await prisma.boardPage.findUnique({ where: { id: pageId } });
    if (!page) throw new AppError(404, 'Page not found');

    const board = await prisma.board.findUnique({ where: { id: page.boardId } });
    if (!board || board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    const totalPages = await prisma.boardPage.count({ where: { boardId: page.boardId } });
    const pageNumber = totalPages + 1;

    return prisma.boardPage.create({
      data: {
        boardId: page.boardId,
        pageNumber,
        name: `${page.name || `Page ${page.pageNumber}`} (Copy)`,
        elements: page.elements as any,
        appState: page.appState as any,
        files: page.files as any,
      },
    });
  }

  async deletePage(pageId: string, userId: string) {
    const page = await prisma.boardPage.findUnique({ where: { id: pageId } });
    if (!page) throw new AppError(404, 'Page not found');

    const board = await prisma.board.findUnique({ where: { id: page.boardId } });
    if (!board || board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    const totalPages = await prisma.boardPage.count({ where: { boardId: page.boardId } });
    if (totalPages <= 1) throw new AppError(400, 'Cannot delete the only page');

    await prisma.boardPage.delete({ where: { id: pageId } });

    // Reorder remaining pages
    const remainingPages = await prisma.boardPage.findMany({
      where: { boardId: page.boardId },
      orderBy: { pageNumber: 'asc' },
    });

    for (let i = 0; i < remainingPages.length; i++) {
      if (remainingPages[i].pageNumber !== i + 1) {
        await prisma.boardPage.update({
          where: { id: remainingPages[i].id },
          data: { pageNumber: i + 1 },
        });
      }
    }
  }

  async reorderPages(boardId: string, userId: string, pageOrder: string[]) {
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board || board.ownerId !== userId) throw new AppError(403, ERROR_MESSAGES.FORBIDDEN);

    const updates = pageOrder.map((pageId, index) =>
      prisma.boardPage.update({
        where: { id: pageId },
        data: { pageNumber: index + 1 },
      })
    );

    await Promise.all(updates);
  }
}

export const pageService = new PageService();
