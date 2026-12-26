import { Router } from 'express';
import {
  createUser,
  createUserSchema,
  deleteUser,
  getUserById,
  listUsers,
  updateUser,
  updateUserSchema,
} from '../controllers/userController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize(['users:read']), listUsers);
router.get('/:id', authorize(['users:read']), getUserById);
router.post('/', authorize(['users:create']), validate(createUserSchema), createUser);
router.patch('/:id', authorize(['users:update']), validate(updateUserSchema), updateUser);
router.delete('/:id', authorize(['users:update']), deleteUser);

export default router;