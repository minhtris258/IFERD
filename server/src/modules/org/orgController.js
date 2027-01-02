import Department from './Department.js';
import { RolePermission } from '../auth/models/RolePermission.js';
import { AuditLog } from '../system/models/AuditLog.js';

export async function listDepartments(_req, res, next) {
  try {
    const items = await Department.find({ isActive: true })
      .populate('headUserId', 'fullName email roleCode')
      .sort({ order: 1 })
      .lean();
    return res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function listRoles(_req, res, next) {
  try {
    const items = await RolePermission.find().sort({ level: 1, roleCode: 1 }).lean();
    return res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function listAuditLogs(req, res, next) {
  try {
    const { page = 1, limit = 30, module, action, userId } = req.query;
    const filter = {};
    if (module) filter.module = module;
    if (action) filter.action = action;
    if (userId) filter.userId = userId;

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('userId', 'fullName email roleCode')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    return res.json({ data: items, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (err) {
    next(err);
  }
}