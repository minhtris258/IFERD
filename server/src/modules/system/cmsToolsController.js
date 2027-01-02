import crypto from 'crypto';
import mongoose from 'mongoose';
import Post from '../content/models/Post.js';
import Page from '../content/models/Page.js';
import PostType from '../content/models/PostType.js';
import Category from '../taxonomy/models/Category.js';
import Tag from '../taxonomy/models/Tag.js';
import { renderShortcodes } from '../../utils/shortcode.js';

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Trash & Bulk actions
export async function bulkAction(req, res, next) {
  try {
    const { kind = 'posts', ids = [], action } = req.body || {};
    if (!Array.isArray(ids) || !ids.length) {
      return res.status(400).json({ message: 'Chưa chọn mục nào' });
    }
    const validIds = ids.filter((id) => mongoose.isValidObjectId(id));
    if (!validIds.length) {
      return res.status(400).json({ message: 'Danh sách ID không hợp lệ' });
    }

    const Model = kind === 'pages' ? Page : Post;

    if (action === 'trash') {
      await Model.updateMany({ _id: { $in: validIds } }, { $set: { deletedAt: new Date() } });
    } else if (action === 'restore') {
      await Model.updateMany({ _id: { $in: validIds } }, { $set: { deletedAt: null } });
    } else if (action === 'publish') {
      await Model.updateMany(
        { _id: { $in: validIds } },
        { $set: { status: 'published', publishedAt: new Date(), deletedAt: null } }
      );
    } else if (action === 'delete_permanent') {
      await Model.deleteMany({ _id: { $in: validIds } });
    } else {
      return res.status(400).json({ message: 'action không hợp lệ' });
    }

    res.json({ message: `Đã thực hiện "${action}" cho ${validIds.length} mục.` });
  } catch (err) {
    next(err);
  }
}

// Preview token
export async function createPreviewToken(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID không hợp lệ' });
    }
    const kind = req.params.kind === 'pages' ? 'pages' : 'posts';
    const Model = kind === 'pages' ? Page : Post;
    const doc = await Model.findOne({ _id: req.params.id, deletedAt: null });
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy nội dung' });

    const token = crypto.randomBytes(20).toString('hex');
    doc.previewToken = token;
    doc.previewExpiresAt = new Date(Date.now() + 24 * 3600 * 1000);
    await doc.save();

    res.json({
      data: {
        token,
        expiresAt: doc.previewExpiresAt,
        url: `/preview/${kind}/${doc.slug}?token=${token}`,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicPreview(req, res, next) {
  try {
    const { kind = 'posts', slug } = req.params;
    const token = String(req.query.token || '').trim();
    if (!token) return res.status(401).json({ message: 'Thiếu preview token' });

    const Model = kind === 'pages' ? Page : Post;
    const doc = await Model.findOne({
      slug: String(slug).toLowerCase(),
      previewToken: token,
      previewExpiresAt: { $gt: new Date() },
      deletedAt: null,
    }).lean();

    if (!doc) {
      return res.status(404).json({ message: 'Bản xem trước không tồn tại hoặc đã hết hạn' });
    }
    doc.contentHtml = await renderShortcodes(doc.contentHtml || '');
    res.json({ data: doc });
  } catch (err) {
    next(err);
  }
}

// SEO: sitemap.xml & robots.txt
export async function getSitemapXml(req, res, next) {
  try {
    const baseUrl = process.env.PUBLIC_SITE_URL || `${req.protocol}://${req.get('host')}`;
    const [posts, pages, postTypes] = await Promise.all([
      Post.find({ status: 'published', visibility: 'public', deletedAt: null })
        .select('slug updatedAt')
        .lean(),
      Page.find({ status: 'published', visibility: 'public', deletedAt: null })
        .select('slug updatedAt')
        .lean(),
      PostType.find({ isActive: true }).select('slug updatedAt').lean(),
    ]);

    const urls = [
      { loc: `${baseUrl}/`, lastmod: new Date().toISOString() },
      ...postTypes.map((pt) => ({
        loc: `${baseUrl}/post-types/${pt.slug}`,
        lastmod: pt.updatedAt?.toISOString?.(),
      })),
      ...pages.map((p) => ({
        loc: `${baseUrl}/pages/${p.slug}`,
        lastmod: p.updatedAt?.toISOString?.(),
      })),
      ...posts.map((p) => ({
        loc: `${baseUrl}/posts/${p.slug}`,
        lastmod: p.updatedAt?.toISOString?.(),
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `<lastmod>${escapeXml(u.lastmod)}</lastmod>` : ''}</url>`
  )
  .join('\n')}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
}

export async function getRobotsTxt(req, res) {
  const baseUrl = process.env.PUBLIC_SITE_URL || `${req.protocol}://${req.get('host')}`;
  res.header('Content-Type', 'text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/api/sitemap.xml\n`);
}

// Public Archive for CPT / Category / Tag
export async function getPublicArchive(req, res, next) {
  try {
    const { type = 'post_type', slug } = req.params;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const filter = { status: 'published', visibility: 'public', deletedAt: null };
    let meta = { title: slug, description: '' };

    if (type === 'post_type') {
      filter.postType = slug;
      const pt = await PostType.findOne({ slug }).lean();
      if (pt) meta = { title: pt.label, description: pt.description || '' };
    } else if (type === 'category') {
      const cat = await Category.findOne({ slug }).lean();
      if (!cat) return res.status(404).json({ message: 'Không tìm thấy danh mục' });
      filter.categoryIds = cat._id;
      meta = { title: cat.name, description: cat.description || '' };
    } else if (type === 'tag') {
      const tag = await Tag.findOne({ slug }).lean();
      if (!tag) return res.status(404).json({ message: 'Không tìm thấy thẻ' });
      filter.tagIds = tag._id;
      meta = { title: `#${tag.name}`, description: tag.description || '' };
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Post.find(filter)
        .select('title slug excerpt thumbnailUrl postType publishedAt updatedAt')
        .sort({ publishedAt: -1, updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter),
    ]);

    res.json({
      data: items,
      meta,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

// Export / Import JSON
export async function exportCmsJson(_req, res, next) {
  try {
    const [postTypes, categories, tags, pages, posts] = await Promise.all([
      PostType.find().lean(),
      Category.find().lean(),
      Tag.find().lean(),
      Page.find({ deletedAt: null }).lean(),
      Post.find({ deletedAt: null }).limit(500).lean(),
    ]);
    res.json({
      exportedAt: new Date().toISOString(),
      version: '1.0',
      data: { postTypes, categories, tags, pages, posts },
    });
  } catch (err) {
    next(err);
  }
}

export async function importCmsJson(req, res, next) {
  try {
    const payload = req.body?.data || req.body || {};
    let count = 0;

    if (Array.isArray(payload.tags)) {
      for (const t of payload.tags) {
        if (!t.slug || !t.name) continue;
        await Tag.updateOne(
          { slug: t.slug },
          { $set: { name: t.name, description: t.description || '' } },
          { upsert: true }
        );
        count++;
      }
    }
    if (Array.isArray(payload.postTypes)) {
      for (const pt of payload.postTypes) {
        if (!pt.slug || !pt.label) continue;
        const { _id, ...rest } = pt;
        await PostType.updateOne({ slug: pt.slug }, { $set: rest }, { upsert: true });
        count++;
      }
    }

    res.json({ message: `Đã nhập thành công ${count} bản ghi cấu hình.` });
  } catch (err) {
    next(err);
  }
}