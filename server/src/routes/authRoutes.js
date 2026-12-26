import { Router } from 'express';
import { changePassword, changePasswordSchema, login, loginSchema, logout, me, refresh } from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { authLimiter } from '../middlewares/security.js';
import { validate } from '../middlewares/validate.js';

const router = Router();
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', authLimiter, refresh);
router.post('/logout', logout);
router.get('/me', authenticate, me);
router.post('/change-password', authenticate, validate(changePasswordSchema), changePassword);
export default router;