import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      roleCode: user.roleCode,
      departmentCode: user.departmentCode,
      tv: user.tokenVersion || 0,
    },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn, issuer: 'iferd-api' }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret, { issuer: 'iferd-api' });
}

export function generateRefreshTokenRaw() {
  return crypto.randomBytes(48).toString('hex');
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}