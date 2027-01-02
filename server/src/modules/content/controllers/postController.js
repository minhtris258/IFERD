import mongoose from 'mongoose';
import Post from '../models/Post.js';
import { PostRevision } from '../models/PostRevision.js';
import { SlugRedirect } from '../../system/models/SlugRedirect.js';
import { AuditLog } from '../../system/models/AuditLog.js';
import {
  computeReadingStats,
  generateUniqueSlug,
  recordSlugChange,
  sanitizePostHtml,
} from '../../system/seoSlugService.js';
import { resolveBlockFromDepartment, transitionPostWorkflow } from '../services/postWorkflowService.js';
import { buildScopeFilter, canAccessDocumentScope } from '../../../middlewares/rbac.js';
import { POST_STATUS, ROLES } from '../../../constants/roles.js';

async function writeAudit(req, action, targetId, beforeSnapshot, afterSnapshot) {
  await AuditLog.create({
    userId: req.user._id,
    roleCode: req.user.roleCode,
    departmentCode: req.user.departmentCode,
    action,
    module: 'posts',
    targetId: String(targetId),
    beforeSnapshot,
    afterSnapshot,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });
}

export async function createPost(req, res, next) {
  try {
    const deptCode =
      req.user.roleCode === ROLES.DIRECTOR && req.body.departmentCode
        ? req.body.departmentCode
        : req.user.departmentCode;

    const cleanHtml = sanitizePostHtml(req.body.contentHtml || '');
    const stats = computeReadingStats(cleanHtml);
    const slug = await generateUniqueSlug(req.body.slug || req.body.title);

    const post = await Post.create({
      ...req.body,
      slug,
      contentHtml: cleanHtml,
      wordCount: stats.wordCount,
      readingTimeMinutes: stats.readingTimeMinutes,
      authorId: req.user._id,
      departmentCode: deptCode,
      blockCode: resolveBlockFromDepartment(deptCode),
      status: POST_STATUS.DRAFT,
      currentRevision: 1,
    });

    await PostRevision.create({
      postId: post._id,
      revisionNumber: 1,
      isAutosave: false,
      title: post.title,
      excerpt: post.excerpt,
      editorMode: post.editorMode,
      contentHtml: post.contentHtml,
      blocks: post.blocks,
      seo: post.seo,
      note: 'Bản nháp khởi tạo',
      createdBy: req.user._id,
    });

    await writeAudit(req, 'CREATE', post._id, null, { title: post.title, status: post.status });
    return res.status(201).json({ data: post });
  } catch (err) {
    next(err);
  }
}

export async function listAdminPosts(req, res, next) {
  try {
    const { page = 1, limit = 20, status, postType, categoryId, q, departmentCode, trash } = req.query;
    const filter = buildScopeFilter(req.user);

    filter.deletedAt = trash === '1' ? { $ne: null } : null;
    if (status) filter.status = status;
    if (postType) filter.postType = postType;
    if (categoryId) filter.categoryIds = categoryId;
    if (departmentCode && req.user.roleCode === ROLES.DIRECTOR) {
      filter.departmentCode = departmentCode;
    }
    if (q) filter.$text = { $search: q };

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Post.find(filter)
        .populate('authorId', 'fullName email roleCode')
        .populate('categoryIds', 'name slug')
        .sort({ isSticky: -1, updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Post.countDocuments(filter),
    ]);

    return res.json({
      data: items,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  } catch (err) {
    next(err);
  }
}

export async function updatePost(req, res, next) {
  try {
    const post = await Post.findOne({ _id: req.params.id, deletedAt: null });
    if (!post) return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    if (!canAccessDocumentScope(req.user, post)) {
      return res.status(403).json({ message: 'Ngoài phạm vi đơn vị quản lý' });
    }

    const before = { title: post.title, status: post.status, slug: post.slug };

    if (req.body.slug && req.body.slug !== post.slug) {
      const nextSlug = await generateUniqueSlug(req.body.slug, post._id);
      await recordSlugChange(post, nextSlug);
    }

    if (typeof req.body.contentHtml === 'string') {
      const cleanHtml = sanitizePostHtml(req.body.contentHtml);
      const stats = computeReadingStats(cleanHtml);
      post.contentHtml = cleanHtml;
      post.wordCount = stats.wordCount;
      post.readingTimeMinutes = stats.readingTimeMinutes;
    }

    const editableFields = [
      'title',
      'postType',
      'categoryIds',
      'primaryCategoryId',
      'tagIds',
      'thumbnailMediaId',
      'thumbnailUrl',
      'galleryUrls',
      'excerpt',
      'editorMode',
      'blocks',
      'isSticky',
      'isFeatured',
      'allowComments',
      'visibility',
      'seo',
    ];

    for (const key of editableFields) {
      if (req.body[key] !== undefined) post[key] = req.body[key];
    }

    const isAutosave = Boolean(req.query.autosave);
    if (!isAutosave) {
      post.currentRevision += 1;
      await PostRevision.create({
        postId: post._id,
        revisionNumber: post.currentRevision,
        isAutosave: false,
        title: post.title,
        excerpt: post.excerpt,
        editorMode: post.editorMode,
        contentHtml: post.contentHtml,
        blocks: post.blocks,
        seo: post.seo,
        note: req.body.revisionNote || 'Cập nhật nội dung',
        createdBy: req.user._id,
      });
    } else {
      await PostRevision.create({
        postId: post._id,
        revisionNumber: post.currentRevision,
        isAutosave: true,
        title: post.title,
        excerpt: post.excerpt,
        editorMode: post.editorMode,
        contentHtml: post.contentHtml,
        blocks: post.blocks,
        seo: post.seo,
        note: 'Autosave',
        createdBy: req.user._id,
      });
    }

    await post.save();
    await writeAudit(req, isAutosave ? 'AUTOSAVE' : 'UPDATE', post._id, before, {
      title: post.title,
      status: post.status,
      slug: post.slug,
    });

    return res.json({ data: post });
  } catch (err) {
    next(err);
  }
}

export async function listRevisions(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || !canAccessDocumentScope(req.user, post)) {
      return res.status(403).json({ message: 'Không có quyền xem lịch sử bản sửa' });
    }
    const revisions = await PostRevision.find({ postId: post._id })
      .populate('createdBy', 'fullName roleCode')
      .sort({ createdAt: -1 })
      .limit(50);
    return res.json({ data: revisions });
  } catch (err) {
    next(err);
  }
}

export async function restoreRevision(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || !canAccessDocumentScope(req.user, post)) {
      return res.status(403).json({ message: 'Không có quyền khôi phục' });
    }
    const rev = await PostRevision.findOne({ _id: req.params.revisionId, postId: post._id });
    if (!rev) return res.status(404).json({ message: 'Không tìm thấy revision' });

    post.title = rev.title;
    post.excerpt = rev.excerpt;
    post.editorMode = rev.editorMode;
    post.contentHtml = rev.contentHtml;
    post.blocks = rev.blocks;
    post.seo = rev.seo || post.seo;
    post.currentRevision += 1;

    await PostRevision.create({
      postId: post._id,
      revisionNumber: post.currentRevision,
      title: post.title,
      excerpt: post.excerpt,
      editorMode: post.editorMode,
      contentHtml: post.contentHtml,
      blocks: post.blocks,
      seo: post.seo,
      note: `Khôi phục từ revision #${rev.revisionNumber}`,
      createdBy: req.user._id,
    });

    await post.save();
    await writeAudit(req, 'RESTORE_REVISION', post._id, null, { revisionNumber: post.currentRevision });
    return res.json({ data: post });
  } catch (err) {
    next(err);
  }
}

export async function workflowAction(req, res, next) {
  try {
    const post = await Post.findOne({ _id: req.params.id, deletedAt: null });
    if (!post) return res.status(404).json({ message: 'Không tìm thấy bài viết' });

    const beforeStatus = post.status;
    transitionPostWorkflow({
      user: req.user,
      post,
      action: req.body.action,
      comment: req.body.comment,
      scheduledAt: req.body.scheduledAt,
    });

    await post.save();
    await writeAudit(req, `WORKFLOW_${req.body.action.toUpperCase()}`, post._id, { status: beforeStatus }, { status: post.status });
    return res.json({ data: post });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
}

export async function addAdvisoryNote(req, res, next) {
  try {
    const post = await Post.findOne({ _id: req.params.id, deletedAt: null, blockCode: 'SCIENCE' });
    if (!post) return res.status(404).json({ message: 'Không tìm thấy bài viết khối Khoa học' });

    post.advisoryNotes.push({
      authorId: req.user._id,
      roleCode: req.user.roleCode,
      note: req.body.note,
      recommendation: req.body.recommendation || 'comment',
    });

    await post.save();
    await writeAudit(req, 'ADVISORY_NOTE', post._id, null, { note: req.body.note });
    return res.status(201).json({ data: post.advisoryNotes });
  } catch (err) {
    next(err);
  }
}

export async function getPublicPostBySlug(req, res, next) {
  try {
    const slug = req.params.slug.toLowerCase();
    const post = await Post.findOneAndUpdate(
      { slug, status: POST_STATUS.PUBLISHED, visibility: 'public', deletedAt: null },
      { $inc: { viewsCount: 1 } },
      { new: true }
    )
      .populate('authorId', 'fullName avatar')
      .populate('categoryIds', 'name slug')
      .populate('tagIds', 'name slug');

    if (post) return res.json({ data: post });

    const redirect = await SlugRedirect.findOne({ oldSlug: slug });
    if (redirect) {
      return res.status(301).json({ redirectTo: `/posts/${redirect.newSlug}` });
    }
    return res.status(404).json({ message: 'Không tìm thấy bài viết' });
  } catch (err) {
    next(err);
  }
}
export async function getAdminPostById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID bài viết không hợp lệ' });
    }

    const post = await Post.findOne({ _id: req.params.id, deletedAt: null })
      .populate('authorId', 'fullName email roleCode')
      .populate('categoryIds', 'name slug')
      .populate('tagIds', 'name slug')
      .lean();

    if (!post) {
      return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    }
    if (!canAccessDocumentScope(req.user, post)) {
      return res.status(403).json({ message: 'Ngoài phạm vi đơn vị quản lý' });
    }

    return res.json({ data: post });
  } catch (err) {
    next(err);
  }
}

// Người không phải Viện trưởng chỉ được xoá/khôi phục bài nháp hoặc bị từ chối
function canTrash(user, post) {
  if (!canAccessDocumentScope(user, post)) return false;
  if (user.roleCode === ROLES.DIRECTOR) return true;
  return [POST_STATUS.DRAFT, POST_STATUS.REJECTED].includes(post.status);
}

async function setTrashed(req, res, next, trashed) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID bài viết không hợp lệ' });
    }
    const post = await Post.findOne({ _id: req.params.id, deletedAt: trashed ? null : { $ne: null } });
    if (!post) return res.status(404).json({ message: 'Không tìm thấy bài viết' });
    if (!canTrash(req.user, post)) {
      return res.status(403).json({ message: 'Bạn không có quyền thực hiện với bài viết này' });
    }

    post.deletedAt = trashed ? new Date() : null;
    await post.save();
    await writeAudit(req, trashed ? 'TRASH' : 'RESTORE_TRASH', post._id, null, {
      title: post.title,
      status: post.status,
    });
    return res.json({ data: post });
  } catch (err) {
    next(err);
  }
}

export const trashPost = (req, res, next) => setTrashed(req, res, next, true);
export const restorePost = (req, res, next) => setTrashed(req, res, next, false);

export async function deletePostPermanently(req, res, next) {
  try {
    if (req.user.roleCode !== ROLES.DIRECTOR) {
      return res.status(403).json({ message: 'Chỉ Viện trưởng được xoá vĩnh viễn' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID bài viết không hợp lệ' });
    }
    // Chỉ xoá được bài đã nằm trong thùng rác
    const post = await Post.findOneAndDelete({ _id: req.params.id, deletedAt: { $ne: null } });
    if (!post) return res.status(404).json({ message: 'Bài viết không có trong thùng rác' });

    await Promise.all([
      PostRevision.deleteMany({ postId: post._id }),
      SlugRedirect.deleteMany({ newSlug: post.slug }),
    ]);
    await writeAudit(req, 'DELETE_PERMANENT', post._id, { title: post.title, slug: post.slug }, null);
    return res.json({ message: 'Đã xoá vĩnh viễn' });
  } catch (err) {
    next(err);
  }
}
