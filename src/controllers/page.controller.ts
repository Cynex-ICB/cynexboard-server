import { Request, Response, NextFunction } from 'express';
import { pageService } from '../services/page.service';

export class PageController {
  async getPages(req: Request, res: Response, next: NextFunction) {
    try {
      const pages = await pageService.getPages(req.params.boardId, req.user?.userId);
      res.json({ success: true, data: pages });
    } catch (error) {
      next(error);
    }
  }

  async createPage(req: Request, res: Response, next: NextFunction) {
    try {
      const page = await pageService.createPage(req.params.boardId, req.user!.userId, req.body);
      res.status(201).json({ success: true, data: page });
    } catch (error) {
      next(error);
    }
  }

  async updatePage(req: Request, res: Response, next: NextFunction) {
    try {
      const page = await pageService.updatePage(req.params.pageId, req.user!.userId, req.body);
      res.json({ success: true, data: page });
    } catch (error) {
      next(error);
    }
  }

  async duplicatePage(req: Request, res: Response, next: NextFunction) {
    try {
      const page = await pageService.duplicatePage(req.params.pageId, req.user!.userId);
      res.status(201).json({ success: true, data: page });
    } catch (error) {
      next(error);
    }
  }

  async deletePage(req: Request, res: Response, next: NextFunction) {
    try {
      await pageService.deletePage(req.params.pageId, req.user!.userId);
      res.json({ success: true, message: 'Page deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async reorderPages(req: Request, res: Response, next: NextFunction) {
    try {
      await pageService.reorderPages(req.params.boardId, req.user!.userId, req.body.pageOrder);
      res.json({ success: true, message: 'Pages reordered' });
    } catch (error) {
      next(error);
    }
  }
}

export const pageController = new PageController();
