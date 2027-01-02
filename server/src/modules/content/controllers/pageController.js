// server/src/controllers/pageController.js
import mongoose from 'mongoose';
import Page from '../models/Page.js';
import { AuditLog } from '../../system/models/AuditLog.js';
import { generateUniqueSlug, sanitizePostHtml } from '../../system/seoSlugService.js';

export async function listAdminPages(req, res, next) {
  try {
    const filter = { deletedAt: null };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) filter.title = { $regex: req.query.q.trim(), $options: 'i' };

    const items = await Page.find(filter)
      .populate('parentId', 'title slug')
      .populate('authorId', 'fullName email')
      .sort({ order: 1, updatedAt: -1 })
      .lean();
    return res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function getAdminPageById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID trang không hợp lệ' });
    }
    const page = await Page.findOne({ _id: req.params.id, deletedAt: null }).lean();
    if (!page) return res.status(404).json({ message: 'Không tìm thấy trang' });
    return res.json({ data: page });
  } catch (err) {
    next(err);
  }
}

export async function createPage(req, res, next) {
  try {
    const title = req.body?.title?.trim();
    if (!title) return res.status(400).json({ message: 'Tiêu đề trang là bắt buộc' });

    const parentId =
      req.body.parentId && mongoose.isValidObjectId(req.body.parentId) ? req.body.parentId : null;
    const slug = await generateUniqueSlug(req.body.slug || title);
    const status = req.body.status === 'published' ? 'published' : 'draft';

    const page = await Page.create({
      title,
      slug,
      excerpt: req.body.excerpt || '',
      contentHtml: sanitizePostHtml(req.body.contentHtml || ''),
      thumbnailUrl: req.body.thumbnailUrl || '',
      parentId,
      order: Number(req.body.order) || 0,
      template: req.body.template || 'default',
      status,
      visibility: req.body.visibility || 'public',
      publishedAt: status === 'published' ? new Date() : null,
      seo: req.body.seo || {},
      authorId: req.user._id,
      updatedBy: req.user._id,
    });

    await AuditLog.create({
      userId: req.user._id,
      roleCode: req.user.roleCode,
      departmentCode: req.user.departmentCode,
      action: 'CREATE_PAGE',
      module: 'pages',
      targetId: String(page._id),
      afterSnapshot: { title: page.title, slug: page.slug, status: page.status },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    }).catch(() => {});

    return res.status(201).json({ data: page });
  } catch (err) {
    next(err);
  }
}

export async function updatePage(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID trang không hợp lệ' });
    }
    const page = await Page.findOne({ _id: req.params.id, deletedAt: null });
    if (!page) return res.status(404).json({ message: 'Không tìm thấy trang' });

    if (req.body.title !== undefined) page.title = req.body.title.trim();
    if (req.body.slug && req.body.slug !== page.slug) {
      page.slug = await generateUniqueSlug(req.body.slug, page._id);
    }
    if (req.body.excerpt !== undefined) page.excerpt = req.body.excerpt;
    if (typeof req.body.contentHtml === 'string') {
      page.contentHtml = sanitizePostHtml(req.body.contentHtml);
    }
    if (req.body.thumbnailUrl !== undefined) page.thumbnailUrl = req.body.thumbnailUrl;
    if (req.body.parentId !== undefined) {
      page.parentId =
        req.body.parentId && mongoose.isValidObjectId(req.body.parentId) ? req.body.parentId : null;
    }
    if (req.body.order !== undefined) page.order = Number(req.body.order) || 0;
    if (req.body.template !== undefined) page.template = req.body.template;
    if (req.body.visibility !== undefined) page.visibility = req.body.visibility;
    if (req.body.seo !== undefined) page.seo = req.body.seo;
    if (req.body.status !== undefined) {
      page.status = req.body.status;
      if (req.body.status === 'published' && !page.publishedAt) page.publishedAt = new Date();
    }
    page.updatedBy = req.user._id;

    await page.save();
    return res.json({ data: page });
  } catch (err) {
    next(err);
  }
}

export async function deletePage(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID trang không hợp lệ' });
    }
    const page = await Page.findOne({ _id: req.params.id, deletedAt: null });
    if (!page) return res.status(404).json({ message: 'Không tìm thấy trang' });

    page.deletedAt = new Date();
    page.updatedBy = req.user._id;
    await page.save();
    return res.json({ message: 'Đã chuyển trang vào thùng rác' });
  } catch (err) {
    next(err);
  }
}

export async function getPublicPageBySlug(req, res, next) {
  try {
    const slug = req.params.slug.toLowerCase();
    const page = await Page.findOne({
      slug,
      status: 'published',
      visibility: 'public',
      deletedAt: null,
    }).lean();
    if (!page) return res.status(404).json({ message: 'Không tìm thấy trang' });
    return res.json({ data: page });
  } catch (err) {
    next(err);
  }
}