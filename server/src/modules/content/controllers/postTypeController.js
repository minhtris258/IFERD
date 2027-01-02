import slugify from 'slugify';
import PostType from '../models/PostType.js';
import Post from '../models/Post.js';
import { AuditLog } from '../../system/models/AuditLog.js';

const DEFAULT_POST_TYPES = [
  { slug: 'news', label: 'Tin tức', singularLabel: 'Tin tức', isSystem: true, order: 1 },
  { slug: 'research', label: 'Nghiên cứu', singularLabel: 'Công trình nghiên cứu', isSystem: true, order: 2 },
  { slug: 'event', label: 'Sự kiện', singularLabel: 'Sự kiện', isSystem: true, order: 3 },
  { slug: 'announcement', label: 'Thông báo', singularLabel: 'Thông báo', isSystem: true, order: 4 },
  { slug: 'policy', label: 'Chính sách', singularLabel: 'Văn bản chính sách', isSystem: true, order: 5 },
];

function writeAudit(req, action, targetId, afterSnapshot) {
  if (!req.user?._id) return Promise.resolve();
  return AuditLog.create({
    userId: req.user._id,
    roleCode: req.user.roleCode,
    departmentCode: req.user.departmentCode,
    action,
    module: 'post_types',
    targetId: String(targetId || ''),
    afterSnapshot,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  }).catch(() => {});
}

async function ensureDefaultPostTypes() {
  const count = await PostType.countDocuments();
  if (count === 0) {
    await PostType.insertMany(
      DEFAULT_POST_TYPES.map((item) => ({ ...item, isActive: true, hasArchive: true })),
      { ordered: false }
    ).catch(() => {});
  }
}

export async function listPublicPostTypes(_req, res, next) {
  try {
    const items = await PostType.find({ isActive: true }).sort({ order: 1, label: 1 }).lean();
    return res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function listAdminPostTypes(_req, res, next) {
  try {
    const items = await PostType.find().sort({ order: 1, label: 1 }).lean();
    return res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function createPostType(req, res, next) {
  try {
    const label = req.body?.label?.trim();
    const singularLabel = req.body?.singularLabel?.trim() || label;
    if (!label) {
      return res.status(400).json({ message: 'Tên hiển thị (label) là bắt buộc' });
    }

    const slug = slugify(req.body?.slug || label, {
      lower: true,
      strict: true,
      locale: 'vi',
    }).replace(/-/g, '_');

    const exists = await PostType.exists({ slug });
    if (exists) {
      return res.status(409).json({ message: `Post type "${slug}" đã tồn tại` });
    }

    const doc = await PostType.create({
      slug,
      label,
      singularLabel,
      description: req.body?.description?.trim() || '',
      icon: req.body?.icon?.trim() || 'FileText',
      supports: {
        title: true,
        editor: true,
        excerpt: true,
        thumbnail: true,
        categories: true,
        seo: true,
        workflow: true,
        ...(req.body?.supports || {}),
      },
      defaultDepartmentCode: req.body?.defaultDepartmentCode?.trim() || undefined,
      defaultBlockCode: req.body?.defaultBlockCode || undefined,
      hasArchive: req.body?.hasArchive !== false,
      isActive: req.body?.isActive !== false,
      order: Number(req.body?.order) || 0,
      createdBy: req.user?._id,
      updatedBy: req.user?._id,
    });

    await writeAudit(req, 'CREATE_POST_TYPE', doc._id, { slug: doc.slug, label: doc.label });
    return res.status(201).json({ data: doc });
  } catch (err) {
    next(err);
  }
}

export async function updatePostType(req, res, next) {
  try {
    const doc = await PostType.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy Custom Post Type' });

    if (req.body.label !== undefined) doc.label = req.body.label.trim();
    if (req.body.singularLabel !== undefined) doc.singularLabel = req.body.singularLabel.trim();
    if (req.body.description !== undefined) doc.description = req.body.description.trim();
    if (req.body.icon !== undefined) doc.icon = req.body.icon.trim();
    if (req.body.hasArchive !== undefined) doc.hasArchive = Boolean(req.body.hasArchive);
    if (req.body.isActive !== undefined) doc.isActive = Boolean(req.body.isActive);
    if (req.body.order !== undefined) doc.order = Number(req.body.order) || 0;
    if (req.body.defaultDepartmentCode !== undefined) {
      doc.defaultDepartmentCode = req.body.defaultDepartmentCode.trim() || undefined;
    }
    if (req.body.defaultBlockCode !== undefined) {
      doc.defaultBlockCode = req.body.defaultBlockCode || undefined;
    }
    if (req.body.supports && typeof req.body.supports === 'object') {
      doc.supports = { ...(doc.supports?.toObject?.() || doc.supports || {}), ...req.body.supports };
    }
    doc.updatedBy = req.user?._id;

    await doc.save();
    await writeAudit(req, 'UPDATE_POST_TYPE', doc._id, { slug: doc.slug, isActive: doc.isActive });
    return res.json({ data: doc });
  } catch (err) {
    next(err);
  }
}

export async function deletePostType(req, res, next) {
  try {
    const doc = await PostType.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy Custom Post Type' });
    if (doc.isSystem) {
      return res.status(400).json({ message: 'Không thể xóa Post Type mặc định của hệ thống' });
    }

    const postCount = await Post.countDocuments({ postType: doc.slug, deletedAt: null });
    if (postCount > 0) {
      return res.status(400).json({
        message: `Đang có ${postCount} bài viết dùng loại "${doc.label}". Hãy chuyển loại hoặc tắt hiển thị trước.`,
      });
    }

    await doc.deleteOne();
    await writeAudit(req, 'DELETE_POST_TYPE', doc._id, { slug: doc.slug });
    return res.json({ message: 'Đã xóa Custom Post Type' });
  } catch (err) {
    next(err);
  }
}