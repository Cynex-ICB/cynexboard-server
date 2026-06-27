import { Router } from 'express';
import { pageController } from '../controllers/page.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createPageSchema, updatePageSchema } from '../shared/schemas';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/', (req, res, next) => pageController.getPages(req, res, next));
router.post('/', validate(createPageSchema), (req, res, next) => pageController.createPage(req, res, next));
router.put('/reorder', (req, res, next) => pageController.reorderPages(req, res, next));
router.put('/:pageId', validate(updatePageSchema), (req, res, next) => pageController.updatePage(req, res, next));
router.post('/:pageId/duplicate', (req, res, next) => pageController.duplicatePage(req, res, next));
router.delete('/:pageId', (req, res, next) => pageController.deletePage(req, res, next));

export default router;
