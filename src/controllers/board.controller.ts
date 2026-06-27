import { Request, Response, NextFunction } from 'express';
import { boardService } from '../services/board.service';

export class BoardController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const board = await boardService.createBoard(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: board });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const board = await boardService.getBoard(req.params.id, req.user?.userId);
      res.json({ success: true, data: board });
    } catch (error) {
      next(error);
    }
  }

  async getMyBoards(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit, filter } = req.query as any;
      const result = await boardService.getUserBoards(req.user!.userId, { page, limit, filter });
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const board = await boardService.updateBoard(req.params.id, req.user!.userId, req.body);
      res.json({ success: true, data: board });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await boardService.deleteBoard(req.params.id, req.user!.userId);
      res.json({ success: true, message: 'Board deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async archive(req: Request, res: Response, next: NextFunction) {
    try {
      const board = await boardService.archiveBoard(req.params.id, req.user!.userId);
      res.json({ success: true, data: board });
    } catch (error) {
      next(error);
    }
  }

  async duplicate(req: Request, res: Response, next: NextFunction) {
    try {
      const board = await boardService.duplicateBoard(req.params.id, req.user!.userId);
      res.status(201).json({ success: true, data: board });
    } catch (error) {
      next(error);
    }
  }

  async saveScene(req: Request, res: Response, next: NextFunction) {
    try {
      const { pageId, elements, appState, version } = req.body;
      const page = await boardService.saveBoardScene(
        req.params.id,
        req.user!.userId,
        pageId,
        elements,
        appState,
        version
      );
      res.json({ success: true, data: page });
    } catch (error) {
      next(error);
    }
  }

  async getByInviteCode(req: Request, res: Response, next: NextFunction) {
    try {
      const board = await boardService.getBoardByInviteCode(req.params.code);
      res.json({ success: true, data: board });
    } catch (error) {
      next(error);
    }
  }

  async toggleLock(req: Request, res: Response, next: NextFunction) {
    try {
      const board = await boardService.toggleBoardLock(req.params.id, req.user!.userId);
      res.json({ success: true, data: board });
    } catch (error) {
      next(error);
    }
  }

  async startSession(req: Request, res: Response, next: NextFunction) {
    try {
      const board = await boardService.startSession(req.params.id, req.user!.userId);
      res.json({ success: true, data: board });
    } catch (error) {
      next(error);
    }
  }

  async endSession(req: Request, res: Response, next: NextFunction) {
    try {
      const page = await boardService.endSession(req.params.id, req.user!.userId);
      res.json({ success: true, data: page });
    } catch (error) {
      next(error);
    }
  }

  async share(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, role } = req.body;
      const member = await boardService.shareBoard(req.params.id, req.user!.userId, email, role || 'viewer');
      res.json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }

  async getMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await boardService.getMembers(req.params.id, req.user!.userId);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: Request, res: Response, next: NextFunction) {
    try {
      await boardService.removeMember(req.params.id, req.user!.userId, req.params.userId);
      res.json({ success: true, message: 'Member removed' });
    } catch (error) {
      next(error);
    }
  }
}

export const boardController = new BoardController();
