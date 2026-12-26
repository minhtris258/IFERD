import { Router } from 'express';
import { listAuditLogs, listDepartments, listRoles } from '../controllers/orgController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';

const router = Router();

router.get('/public/departments', listDepartments);
router.get('/admin/departments', authenticate, listDepartments);
router.get('/admin/roles', authenticate, authorize(['users:read']), listRoles);
router.get('/admin/audit-logs', authenticate, authorize(['audit:read']), listAuditLogs);

export default router;