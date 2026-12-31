import mongoose from 'mongoose';

const customFieldSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['text', 'number', 'date', 'select', 'boolean', 'url'],
      default: 'text',
    },
    required: { type: Boolean, default: false },
    options: [{ type: String, trim: true }],
  },
  { _id: false }
);

const postTypeSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    label: { type: String, required: true, trim: true },
    singularLabel: { type: String, trim: true },
    description: { type: String, trim: true, default: '' },
    icon: { type: String, trim: true, default: 'FileText' },
    supports: {
      title: { type: Boolean, default: true },
      editor: { type: Boolean, default: true },
      excerpt: { type: Boolean, default: true },
      thumbnail: { type: Boolean, default: true },
      categories: { type: Boolean, default: true },
      seo: { type: Boolean, default: true },
      workflow: { type: Boolean, default: true },
    },
    // Custom Fields / Meta Boxes động cho từng Post Type
    fields: { type: [customFieldSchema], default: [] },
    defaultDepartmentCode: { type: String, trim: true },
    defaultBlockCode: { type: String, trim: true },
    hasArchive: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const PostType = mongoose.models.PostType || mongoose.model('PostType', postTypeSchema);
export default PostType;