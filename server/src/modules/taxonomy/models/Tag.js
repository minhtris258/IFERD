import mongoose from 'mongoose';

const tagSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

tagSchema.index({ name: 'text', slug: 'text' });

export const Tag = mongoose.models.Tag || mongoose.model('Tag', tagSchema);
export default Tag;