import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES } from '../../../constants/roles.js';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String, trim: true },

    roleCode: {
      type: String,
      enum: Object.values(ROLES),
      required: true,
      index: true,
    },
    departmentCode: { type: String, required: true, index: true },

    status: {
      type: String,
      enum: ['active', 'locked', 'pending'],
      default: 'active',
      index: true,
    },

    // Chống brute-force & đổi mật khẩu vô hiệu token cũ
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    passwordChangedAt: { type: Date, default: null },
    tokenVersion: { type: Number, default: 0 },

    lastLogin: { type: Date, default: null },
    lastLoginIp: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.statics.hashPassword = async function hashPassword(plainPassword) {
  const rounds = Number(process.env.BCRYPT_ROUNDS || 12);
  return bcrypt.hash(plainPassword, rounds);
};

userSchema.methods.isLocked = function isLocked() {
  return Boolean(this.lockUntil && this.lockUntil > new Date());
};

export default mongoose.model('User', userSchema);