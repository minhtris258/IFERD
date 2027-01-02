import Media from './Media.js';
import Post from '../content/models/Post.js';
import Page from '../content/models/Page.js';

export async function listMedia(req, res, next) {
  try {
    const { q, mimeType, folder, page = 1, limit = 40 } = req.query;
    const filter = {};
    const safeQ = String(q || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (folder) filter.folder = folder;
    if (mimeType) filter.mimeType = { $regex: `^${mimeType}`, $options: 'i' };
    if (q) {
      filter.$or = [
        { filename: { $regex: safeQ, $options: 'i' } },
        { alt: { $regex: safeQ, $options: 'i' } },
        { caption: { $regex: safeQ, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 40));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Media.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Media.countDocuments(filter),
    ]);
    res.json({ data: items, pagination: { page: pageNum, limit: limitNum, total } });
  } catch (err) {
    next(err);
  }
}

export async function updateMedia(req, res, next) {
  try {
    const doc = await Media.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy tệp media' });
    if (req.body.alt !== undefined) doc.alt = String(req.body.alt).trim();
    if (req.body.caption !== undefined) doc.caption = String(req.body.caption).trim();
    if (req.body.folder !== undefined) doc.folder = String(req.body.folder).trim();
    await doc.save();
    res.json({ data: doc });
  } catch (err) {
    next(err);
  }
}

export async function deleteMedia(req, res, next) {
  try {
    const doc = await Media.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy tệp media' });

    const [usedInPost, usedInPage] = await Promise.all([
      Post.exists({ thumbnailUrl: doc.url, deletedAt: null }),
      Page.exists({ thumbnailUrl: doc.url, deletedAt: null }),
    ]);
    const usedInContent = await Post.exists({
      contentHtml: { $regex: doc.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') },
    });
    if (usedInPost || usedInPage || usedInContent) {
      return res
        .status(400)
        .json({ message: 'Tệp đang được dùng trong bài viết hoặc trang, không thể xóa.' });
    }

    // Xóa cả trên ImageKit, nếu không lần đồng bộ sau sẽ tạo lại bản ghi
    if (doc.publicId && doc.url.includes('ik.imagekit.io')) {
      const key = String(process.env.IMAGEKIT_PRIVATE_KEY || '').trim();
      const response = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(doc.publicId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}` },
      });
      if (!response.ok && response.status !== 404) {
        return res.status(502).json({ message: `ImageKit không cho xóa tệp (${response.status}).` });
      }
    }

    await doc.deleteOne();
    res.json({ message: 'Đã xóa media' });
  } catch (err) {
    next(err);
  }
}