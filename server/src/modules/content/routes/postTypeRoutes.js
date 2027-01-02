import { Router } from 'express';
import {
  createPostType,
  deletePostType,
  listAdminPostTypes,
  listPublicPostTypes,
  updatePostType,
} from '../controllers/postTypeController.js';
import { authenticate } from '../../../middlewares/auth.js';
import { authorize } from '../../../middlewares/rbac.js';

const router = Router();

router.get('/public/post-types', listPublicPostTypes);
router.get('/admin/post-types', authenticate, listAdminPostTypes);
router.post('/admin/post-types', authenticate, authorize(['posts:create']), createPostType);
router.patch('/admin/post-types/:id', authenticate, authorize(['posts:update']), updatePostType);
router.delete('/admin/post-types/:id', authenticate, authorize(['posts:update']), deletePostType);

export default router;