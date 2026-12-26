import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';

const router = Router();

router.get('/public/categories', listCategories);
router.get('/admin/categories', authenticate, listCategories);
router.post('/admin/categories', authenticate, authorize(['posts:create']), createCategory);
router.patch('/admin/categories/:id', authenticate, authorize(['posts:update']), updateCategory);
router.delete('/admin/categories/:id', authenticate, authorize(['posts:update']), deleteCategory);

export default router;