import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getCategoryPosts,
  listCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';

const router = Router();

router.get('/public/categories', listCategories);
router.get('/public/categories/:slugOrId/posts', getCategoryPosts);

router.get('/admin/categories', authenticate, listCategories);
router.get('/admin/categories/:slugOrId/posts', authenticate, authorize(['posts:read']), getCategoryPosts);
router.post('/admin/categories', authenticate, authorize(['posts:create']), createCategory);
router.patch('/admin/categories/:id', authenticate, authorize(['posts:update']), updateCategory);
router.delete('/admin/categories/:id', authenticate, authorize(['posts:update']), deleteCategory);

export default router;