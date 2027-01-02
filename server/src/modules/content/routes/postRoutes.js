import { Router } from 'express';
import {
  addAdvisoryNote,
  createPost,
  getPublicPostBySlug,
  listAdminPosts,
  listRevisions,
  restoreRevision,
  updatePost,
  workflowAction,
  getAdminPostById,trashPost, restorePost, deletePostPermanently
} from '../controllers/postController.js';
import { authenticate } from '../../../middlewares/auth.js';
import { authorize } from '../../../middlewares/rbac.js';

const router = Router();

// Public
router.get('/public/posts/:slug', getPublicPostBySlug);

// Admin (CMS kiểu WordPress)
router.get('/admin/posts', authenticate, authorize(['posts:read']), listAdminPosts);
router.post('/admin/posts', authenticate, authorize(['posts:create']), createPost);
router.get('/admin/posts/:id', authenticate, authorize(['posts:read']), getAdminPostById);
router.patch('/admin/posts/:id', authenticate, authorize(['posts:update']), updatePost);

router.get('/admin/posts/:id/revisions', authenticate, authorize(['posts:read']), listRevisions);
router.post('/admin/posts/:id/revisions/:revisionId/restore', authenticate, authorize(['posts:update']), restoreRevision);
router.post('/admin/posts/:id/workflow', authenticate, workflowAction);
router.post('/admin/posts/:id/advisory-notes', authenticate, authorize(['posts:advise']), addAdvisoryNote);
router.delete('/admin/posts/:id', authenticate, authorize(['posts:update']), trashPost);
router.post('/admin/posts/:id/restore', authenticate, authorize(['posts:update']), restorePost);
router.delete('/admin/posts/:id/permanent', authenticate, authorize(['posts:update']), deletePostPermanently);

export default router;