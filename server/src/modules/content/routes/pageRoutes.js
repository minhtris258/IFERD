// server/src/routes/pageRoutes.js & mount ở index.js: app.use('/api', pageRoutes)
import { Router } from 'express';
import {
  createPage,
  deletePage,
  getAdminPageById,
  getPublicPageBySlug,
  listAdminPages,
  updatePage,
} from '../controllers/pageController.js';
import { authenticate } from '../../../middlewares/auth.js';
import { authorize } from '../../../middlewares/rbac.js';

const router = Router();

router.get('/public/pages/:slug', getPublicPageBySlug);
router.get('/admin/pages', authenticate, authorize(['posts:read']), listAdminPages);
router.get('/admin/pages/:id', authenticate, authorize(['posts:read']), getAdminPageById);
router.post('/admin/pages', authenticate, authorize(['posts:create']), createPage);
router.patch('/admin/pages/:id', authenticate, authorize(['posts:update']), updatePage);
router.delete('/admin/pages/:id', authenticate, authorize(['posts:update']), deletePage);

export default router;