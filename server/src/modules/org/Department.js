import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    parentCode: { type: String, default: null, uppercase: true, trim: true },
    blockCode: {
      type: String,
      enum: ['INSTITUTE', 'ADMIN', 'SCIENCE', 'TRAINING'],
      required: true,
    },
    level: { type: Number, required: true },
    headUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    description: { type: String, trim: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Department', departmentSchema);