import { Router } from 'express';
import authRoutes from './auth.routes';
import boardRoutes from './board.routes';
import pageRoutes from './page.routes';
import { API_PREFIX } from '../shared/constants';

const router = Router();

router.use(`${API_PREFIX}/auth`, authRoutes);
router.use(`${API_PREFIX}/boards`, boardRoutes);
router.use(`${API_PREFIX}/boards/:boardId/pages`, pageRoutes);

router.get(`${API_PREFIX}/health`, (req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

export default router;
