import mongoose from 'mongoose';

const rolePermissionSchema = new mongoose.Schema(
  {
    roleCode: { type: String, required: true, unique: true, uppercase: true },
    roleName: { type: String, required: true },
    level: { type: Number, required: true },
    dataScope: {
      type: String,
      enum: ['ALL_READ_APPROVE', 'ALL', 'BLOCK_SCIENCE_ADVISORY', 'BLOCK', 'DEPARTMENT'],
      required: true,
    },
    permissions: [{ type: String, trim: true }],
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

export const RolePermission = mongoose.model('RolePermission', rolePermissionSchema);