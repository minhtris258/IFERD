import mongoose from 'mongoose';

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, trim: true, default: '' },
    contentHtml: { type: String, default: '' },
    thumbnailUrl: { type: String, trim: true, default: '' },

    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Page', default: null, index: true },
    order: { type: Number, default: 0, index: true },
    template: {
      type: String,
      enum: ['default', 'landing', 'sidebar', 'blank'],
      default: 'default',
    },

    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },
    publishedAt: { type: Date, default: null },

    seo: {
      metaTitle: { type: String, trim: true, default: '' },
      metaDescription: { type: String, trim: true, default: '' },
    },

    // Trường tùy chỉnh & Preview bản nháp
    metaValues: { type: mongoose.Schema.Types.Mixed, default: {} },
    previewToken: { type: String, trim: true, default: null, index: true },
    previewExpiresAt: { type: Date, default: null },

    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

export const Page = mongoose.models.Page || mongoose.model('Page', pageSchema);
export default Page;