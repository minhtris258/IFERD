import User from '../modules/auth/models/User.js';
import { RolePermission } from '../modules/auth/models/RolePermission.js';
import { verifyAccessToken } from '../utils/jwt.js';

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    if (!token) {
      return res.status(401).json({ message: 'Thiếu Access Token' });
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).lean();

    if (!user) {
      return res.status(401).json({ message: 'Tài khoản không tồn tại' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ message: 'Tài khoản đã bị khóa hoặc chưa kích hoạt' });
    }
    if ((user.tokenVersion || 0) !== (payload.tv || 0)) {
      return res.status(401).json({ message: 'Phiên đăng nhập đã bị thu hồi' });
    }

    const roleDoc = await RolePermission.findOne({ roleCode: user.roleCode }).lean();
    req.user = {
      ...user,
      permissions: roleDoc?.permissions || [],
      dataScope: roleDoc?.dataScope || 'DEPARTMENT',
    };

    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Access Token đã hết hạn', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ message: 'Token không hợp lệ' });
  }
}