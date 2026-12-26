import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    roleCode: { type: String, required: true },
    departmentCode: String,
    action: { type: String, required: true, index: true },
    module: { type: String, required: true, index: true },
    targetId: { type: String, index: true },
    beforeSnapshot: mongoose.Schema.Types.Mixed,
    afterSnapshot: mongoose.Schema.Types.Mixed,
    ipAddress: String,
    userAgent: String,
  },
  { timestamps: { createdAt: 'timestamp', updatedAt: false } }
);
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);