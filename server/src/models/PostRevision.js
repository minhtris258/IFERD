import mongoose from 'mongoose';

const postRevisionSchema = new mongoose.Schema(
  {
    postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    revisionNumber: { type: Number, required: true },
    isAutosave: { type: Boolean, default: false },
    title: { type: String, required: true },
    excerpt: String,
    editorMode: { type: String, enum: ['html', 'blocks'], default: 'html' },
    contentHtml: String,
    blocks: mongoose.Schema.Types.Mixed,
    seo: mongoose.Schema.Types.Mixed,
    note: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

postRevisionSchema.index({ postId: 1, revisionNumber: -1 });
export const PostRevision = mongoose.model('PostRevision', postRevisionSchema);