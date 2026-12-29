import { Router } from 'express';
import {
  createSlide,
  deleteSlide,
  getPublicSiteSetting,
  listAdminSlides,
  listPublicSlides,
  reorderSlides,
  updateSiteSetting,
  updateSlide,
} from '../controllers/appearanceController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';

const router = Router();

// Public
router.get('/public/site-setting', getPublicSiteSetting);
router.get('/public/slides', listPublicSlides);

// Admin (Customizer)
router.get('/admin/site-setting', authenticate, getPublicSiteSetting);
router.patch('/admin/site-setting', authenticate, authorize(['posts:update']), updateSiteSetting);

router.get('/admin/slides', authenticate, listAdminSlides);
router.post('/admin/slides', authenticate, authorize(['posts:create']), createSlide);
router.patch('/admin/slides/reorder', authenticate, authorize(['posts:update']), reorderSlides);
router.patch('/admin/slides/:id', authenticate, authorize(['posts:update']), updateSlide);
router.delete('/admin/slides/:id', authenticate, authorize(['posts:update']), deleteSlide);

export default router;