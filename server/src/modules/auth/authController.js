import { z } from 'zod';
import User from './models/User.js';
import { RefreshToken } from './models/RefreshToken.js';
import { AuditLog } from '../system/models/AuditLog.js';
import { env } from '../../config/env.js';
import { generateRefreshTokenRaw, hashToken, signAccessToken } from '../../utils/jwt.js';

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(6),
    newPassword: z
      .string()
      .min(8)
      .regex(/[A-Z]/, 'Cần ít nhất 1 chữ hoa')
      .regex(/[0-9]/, 'Cần ít nhất 1 chữ số'),
  }),
});

function setRefreshCookie(res, rawToken, expiresAt) {
  res.cookie(env.refreshCookieName, rawToken, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'strict' : 'lax',
    expires: expiresAt,
    path: '/api/v1/auth',
  });
}

async function issueSession(user, req, res) {
  const accessToken = signAccessToken(user);
  const rawRefresh = generateRefreshTokenRaw();
  const expiresAt = new Date(Date.now() + env.jwtRefreshExpiresInDays * 86400 * 1000);

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(rawRefresh),
    expiresAt,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });

  setRefreshCookie(res, rawRefresh, expiresAt);
  return { accessToken, expiresAt };
}

export async function login(req, res, next) {
  try {
    const email = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ message: 'Tài khoản đang bị khóa' });
    }
    if (user.isLocked()) {
      return res.status(423).json({ message: 'Tài khoản tạm khóa do đăng nhập sai nhiều lần' });
    }

    const ok = await user.comparePassword(req.body.password);
    if (!ok) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= env.maxLoginAttempts) {
        user.lockUntil = new Date(Date.now() + env.lockMinutes * 60 * 1000);
        user.failedLoginAttempts = 0;
      }
      await user.save();
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();
    user.lastLoginIp = req.ip;
    await user.save();

    const { accessToken } = await issueSession(user, req, res);

    await AuditLog.create({
      userId: user._id,
      roleCode: user.roleCode,
      departmentCode: user.departmentCode,
      action: 'LOGIN',
      module: 'auth',
      targetId: String(user._id),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return res.json({
      accessToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        roleCode: user.roleCode,
        departmentCode: user.departmentCode,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const rawToken = req.cookies?.[env.refreshCookieName] || req.body?.refreshToken;
    if (!rawToken) {
      return res.status(401).json({ message: 'Thiếu Refresh Token' });
    }

    const tokenHash = hashToken(rawToken);
    const stored = await RefreshToken.findOne({ tokenHash });

    if (!stored) {
      return res.status(401).json({ message: 'Refresh Token không hợp lệ' });
    }

    // Reuse detection: token đã bị thu hồi nhưng vẫn bị gửi lại -> thu hồi toàn bộ token của user
    if (stored.revokedAt) {
      await RefreshToken.updateMany({ userId: stored.userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
      return res.status(401).json({ message: 'Phát hiện tái sử dụng token, toàn bộ phiên đã bị đăng xuất' });
    }

    if (stored.expiresAt <= new Date()) {
      return res.status(401).json({ message: 'Refresh Token đã hết hạn' });
    }

    const user = await User.findById(stored.userId);
    if (!user || user.status !== 'active') {
      return res.status(401).json({ message: 'Tài khoản không khả dụng' });
    }

    const newRawRefresh = generateRefreshTokenRaw();
    const newHash = hashToken(newRawRefresh);
    const expiresAt = new Date(Date.now() + env.jwtRefreshExpiresInDays * 86400 * 1000);

    stored.revokedAt = new Date();
    stored.replacedByHash = newHash;
    await stored.save();

    await RefreshToken.create({
      userId: user._id,
      tokenHash: newHash,
      expiresAt,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    setRefreshCookie(res, newRawRefresh, expiresAt);
    const accessToken = signAccessToken(user);
    return res.json({ accessToken });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const rawToken = req.cookies?.[env.refreshCookieName] || req.body?.refreshToken;
    if (rawToken) {
      await RefreshToken.updateOne({ tokenHash: hashToken(rawToken) }, { $set: { revokedAt: new Date() } });
    }
    res.clearCookie(env.refreshCookieName, { path: '/api/v1/auth' });
    return res.json({ message: 'Đã đăng xuất' });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('+passwordHash');
    const ok = await user.comparePassword(req.body.currentPassword);
    if (!ok) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng' });
    }

    user.passwordHash = await User.hashPassword(req.body.newPassword);
    user.passwordChangedAt = new Date();
    user.tokenVersion += 1;
    await user.save();

    await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
    res.clearCookie(env.refreshCookieName, { path: '/api/v1/auth' });

    await AuditLog.create({
      userId: user._id,
      roleCode: user.roleCode,
      departmentCode: user.departmentCode,
      action: 'CHANGE_PASSWORD',
      module: 'auth',
      targetId: String(user._id),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return res.json({ message: 'Đổi mật khẩu thành công, vui lòng đăng nhập lại' });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  const { passwordHash, ...safeUser } = req.user;
  return res.json({ data: safeUser });
}