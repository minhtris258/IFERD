import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true, default: '' },
    filename: { type: String, required: true, trim: true },
    mimeType: { type: String, trim: true, default: 'application/octet-stream' },
    size: { type: Number, default: 0 },
    alt: { type: String, trim: true, default: '' },
    caption: { type: String, trim: true, default: '' },
    folder: { type: String, trim: true, default: 'general', index: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

mediaSchema.index({ filename: 'text', alt: 'text', caption: 'text' });

export const Media = mongoose.models.Media || mongoose.model('Media', mediaSchema);
export default Media;