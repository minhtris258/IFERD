import mongoose from "mongoose";
import { POST_STATUS } from "../../../constants/roles.js";

const seoSchema = new mongoose.Schema(
  {
    metaTitle: { type: String, trim: true, maxlength: 70 },
    metaDescription: { type: String, trim: true, maxlength: 170 },
    canonicalUrl: { type: String, trim: true },
    ogImage: { type: String, trim: true },
    keywords: [{ type: String, trim: true }],
    noIndex: { type: Boolean, default: false },
  },
  { _id: false },
);

const advisoryNoteSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    roleCode: { type: String, required: true },
    note: { type: String, required: true, trim: true },
    recommendation: {
      type: String,
      enum: ["approve", "revise", "reject", "comment"],
      default: "comment",
    },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const approvalLogSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    roleCode: { type: String, required: true },
    action: {
      type: String,
      enum: [
        "submit_vp",
        "submit_director",
        "approve_vp",
        "publish",
        "reject",
        "schedule",
        "archive",
      ],
      required: true,
    },
    fromStatus: String,
    toStatus: String,
    comment: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },
    slugHistory: [{ type: String, lowercase: true }],

    postType: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
    },
    categoryIds: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Category", index: true },
    ],
    primaryCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    tagIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tag", index: true }],

    thumbnailMediaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MediaItem",
    },
    thumbnailUrl: { type: String, trim: true },
    galleryUrls: [{ type: String, trim: true }],

    excerpt: { type: String, trim: true, maxlength: 600 },
    editorMode: { type: String, enum: ["html", "blocks"], default: "html" },
    contentHtml: { type: String, default: "" },
    blocks: { type: mongoose.Schema.Types.Mixed, default: [] },

    // Trường tùy chỉnh (Custom Fields / Meta Boxes) theo PostType
    metaValues: { type: mongoose.Schema.Types.Mixed, default: {} },

    // Xem trước bản nháp qua token
    previewToken: { type: String, trim: true, default: null, index: true },
    previewExpiresAt: { type: Date, default: null },

    wordCount: { type: Number, default: 0 },
    readingTimeMinutes: { type: Number, default: 1 },
    isSticky: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    allowComments: { type: Boolean, default: false },
    visibility: {
      type: String,
      enum: ["public", "internal", "password"],
      default: "public",
    },

    seo: { type: seoSchema, default: () => ({}) },

    // Ownership & IFERD Scope
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    departmentCode: { type: String, required: true, index: true },
    blockCode: {
      type: String,
      enum: ["ADMIN", "SCIENCE", "TRAINING", "INSTITUTE"],
      required: true,
      index: true,
    },

    // Workflow
    status: {
      type: String,
      enum: Object.values(POST_STATUS),
      default: POST_STATUS.DRAFT,
      index: true,
    },
    currentRevision: { type: Number, default: 1 },
    scheduledAt: { type: Date, index: true },
    publishedAt: { type: Date, index: true },
    approvedVpBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedDirectorBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rejectionReason: { type: String, trim: true },

    advisoryNotes: [advisoryNoteSchema],
    approvalHistory: [approvalLogSchema],

    // Stats
    viewsCount: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ departmentCode: 1, status: 1, updatedAt: -1 });
postSchema.index({ title: "text", excerpt: "text", contentHtml: "text" });

export const Post = mongoose.models.Post || mongoose.model("Post", postSchema);
export default Post;