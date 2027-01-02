import mongoose from 'mongoose';

const slideSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'home_hero', trim: true, index: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    badge: { type: String, trim: true, default: '' },

    imageUrl: { type: String, required: true, trim: true },
    mobileImageUrl: { type: String, trim: true, default: '' },
    imageMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaItem' },

    ctaLabel: { type: String, trim: true, default: 'Đăng ký ngay' },
    ctaUrl: { type: String, trim: true, default: '#contact' },
    ctaTarget: { type: String, enum: ['_self', '_blank'], default: '_self' },

    secondaryLabel: { type: String, trim: true, default: '' },
    secondaryUrl: { type: String, trim: true, default: '' },

    order: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },

    departmentCode: { type: String, trim: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

slideSchema.index({ key: 1, isActive: 1, order: 1 });

export const Slide = mongoose.models.Slide || mongoose.model('Slide', slideSchema);
export default Slide;