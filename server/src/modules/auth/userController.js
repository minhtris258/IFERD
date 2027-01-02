import { z } from 'zod';
import User from './models/User.js';
import { RefreshToken } from './models/RefreshToken.js';
import { AuditLog } from '../system/models/AuditLog.js';
import { ROLES, ROLE_TO_BLOCK } from '../../constants/roles.js';

export const createUserSchema = z.object({
  body: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    roleCode: z.enum(Object.values(ROLES)),
    departmentCode: z.string().min(2),
    avatar: z.string().url().optional(),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).optional(),
    roleCode: z.enum(Object.values(ROLES)).optional(),
    departmentCode: z.string().min(2).optional(),
    status: z.enum(['active', 'locked', 'pending']).optional(),
    avatar: z.string().url().optional(),
  }),
});

export async function listUsers(req, res, next) {
  try {
    const { page = 1, limit = 20, roleCode, departmentCode, status, q } = req.query;
    const filter = {};

    if (roleCode) filter.roleCode = roleCode;
    if (departmentCode) filter.departmentCode = departmentCode;
    if (status) filter.status = status;
    if (q) {
      filter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ];
    }

    // VP_ADMIN chỉ xem các phòng khối Quản trị
    if (req.user.roleCode === ROLES.VP_ADMIN) {
      filter.departmentCode = { $in: ['DEPT_HR_ADMIN', 'DEPT_FINANCE', 'VP_ADMIN'] };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      User.countDocuments(filter),
    ]);

    return res.json({ data: items, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(req, res, next) {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    return res.json({ data: user });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { fullName, email, password, roleCode, departmentCode, avatar } = req.body;

    // Không cho phép cấp dưới tạo tài khoản cấp cao hơn
    if (req.user.roleCode !== ROLES.DIRECTOR && [ROLES.DIRECTOR, ROLES.FOUNDING_COUNCIL].includes(roleCode)) {
      return res.status(403).json({ message: 'Không đủ quyền tạo vai trò cấp cao' });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(409).json({ message: 'Email đã tồn tại' });

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      passwordHash,
      roleCode,
      departmentCode: departmentCode.toUpperCase(),
      avatar,
      createdBy: req.user._id,
    });

    await AuditLog.create({
      userId: req.user._id,
      roleCode: req.user.roleCode,
      departmentCode: req.user.departmentCode,
      action: 'CREATE',
      module: 'users',
      targetId: String(user._id),
      afterSnapshot: { email: user.email, roleCode: user.roleCode, departmentCode: user.departmentCode },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    const safe = user.toObject();
    delete safe.passwordHash;
    return res.status(201).json({ data: safe });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

    const before = { roleCode: user.roleCode, departmentCode: user.departmentCode, status: user.status };

    if (req.body.fullName !== undefined) user.fullName = req.body.fullName;
    if (req.body.avatar !== undefined) user.avatar = req.body.avatar;
    if (req.body.departmentCode !== undefined) user.departmentCode = req.body.departmentCode.toUpperCase();
    if (req.body.roleCode !== undefined) {
      if (req.user.roleCode !== ROLES.DIRECTOR &&
    [ROLES.DIRECTOR, ROLES.FOUNDING_COUNCIL].includes(user.roleCode)) {
  return res.status(403).json({ message: 'Không đủ quyền với tài khoản cấp cao' });
}
      user.roleCode = req.body.roleCode;
      user.tokenVersion += 1; // Ép đăng nhập lại khi đổi quyền
    }
    if (req.body.status !== undefined) {
      user.status = req.body.status;
      if (req.body.status !== 'active') {
        user.tokenVersion += 1;
        await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
      }
    }

    await user.save();

    await AuditLog.create({
      userId: req.user._id,
      roleCode: req.user.roleCode,
      departmentCode: req.user.departmentCode,
      action: 'UPDATE',
      module: 'users',
      targetId: String(user._id),
      beforeSnapshot: before,
      afterSnapshot: { roleCode: user.roleCode, departmentCode: user.departmentCode, status: user.status },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    const safe = user.toObject();
    delete safe.passwordHash;
    return res.json({ data: safe });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: 'Không thể tự khóa/xóa tài khoản đang đăng nhập' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

    // Chỉ Viện trưởng được tác động lên tài khoản cấp cao
    if (
      req.user.roleCode !== ROLES.DIRECTOR &&
      [ROLES.DIRECTOR, ROLES.FOUNDING_COUNCIL].includes(user.roleCode)
    ) {
      return res.status(403).json({ message: 'Không đủ quyền khóa tài khoản cấp cao' });
    }

    // Soft lock thay vì xóa cứng để giữ lịch sử bài viết & audit log
    const before = { status: user.status };
    user.status = 'locked';
    user.tokenVersion += 1;
    await user.save();
    await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });

    await AuditLog.create({
      userId: req.user._id,
      roleCode: req.user.roleCode,
      departmentCode: req.user.departmentCode,
      action: 'LOCK',
      module: 'users',
      targetId: String(user._id),
      beforeSnapshot: before,
      afterSnapshot: { status: user.status },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return res.json({ message: 'Đã khóa tài khoản thành công' });
  } catch (err) {
    next(err);
  }
}