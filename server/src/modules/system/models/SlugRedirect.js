import mongoose from 'mongoose';

const slugRedirectSchema = new mongoose.Schema(
  {
    oldSlug: { type: String, required: true, unique: true, lowercase: true, index: true },
    newSlug: { type: String, required: true, lowercase: true },
    postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  },
  { timestamps: true }
);
export const SlugRedirect = mongoose.model('SlugRedirect', slugRedirectSchema);