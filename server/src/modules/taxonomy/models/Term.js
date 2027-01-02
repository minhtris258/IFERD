import mongoose from 'mongoose';

const termSchema = new mongoose.Schema(
  {
    taxonomySlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, trim: true, default: '' },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Term', default: null },
  },
  { timestamps: true }
);

termSchema.index({ taxonomySlug: 1, slug: 1 }, { unique: true });

export const Term = mongoose.models.Term || mongoose.model('Term', termSchema);
export default Term;