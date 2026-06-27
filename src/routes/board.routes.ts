import { Router } from 'express';
import { boardController } from '../controllers/board.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createBoardSchema, updateBoardSchema, saveBoardSchema } from '../shared/schemas';

const router = Router();

// Public routes (no auth required)
router.get('/invite/:code', (req, res, next) => boardController.getByInviteCode(req, res, next));
router.get('/:id', optionalAuth, (req, res, next) => boardController.getById(req, res, next));

// Authenticated routes
router.use(authenticate);

router.get('/', (req, res, next) => boardController.getMyBoards(req, res, next));
router.post('/', validate(createBoardSchema), (req, res, next) => boardController.create(req, res, next));
router.put('/:id', validate(updateBoardSchema), (req, res, next) => boardController.update(req, res, next));
router.delete('/:id', (req, res, next) => boardController.delete(req, res, next));
router.post('/:id/archive', (req, res, next) => boardController.archive(req, res, next));
router.post('/:id/duplicate', (req, res, next) => boardController.duplicate(req, res, next));
router.post('/:id/save', validate(saveBoardSchema), (req, res, next) => boardController.saveScene(req, res, next));
router.post('/:id/lock', (req, res, next) => boardController.toggleLock(req, res, next));
router.post('/:id/session/start', (req, res, next) => boardController.startSession(req, res, next));
router.post('/:id/session/end', (req, res, next) => boardController.endSession(req, res, next));
router.post('/:id/share', (req, res, next) => boardController.share(req, res, next));
router.get('/:id/members', (req, res, next) => boardController.getMembers(req, res, next));
router.delete('/:id/members/:userId', (req, res, next) => boardController.removeMember(req, res, next));

export default router;
