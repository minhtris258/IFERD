import Media from '../models/Media.js';
import Post from '../models/Post.js';
import Page from '../models/Page.js';

export async function listMedia(req, res, next) {
  try {
    const { q, mimeType, folder, page = 1, limit = 40 } = req.query;
    const filter = {};
    if (folder) filter.folder = folder;
    if (mimeType) filter.mimeType = { $regex: `^${mimeType}`, $options: 'i' };
    if (q) {
      filter.$or = [
        { filename: { $regex: q, $options: 'i' } },
        { alt: { $regex: q, $options: 'i' } },
        { caption: { $regex: q, $options: 'i' } },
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
    if (usedInPost || usedInPage) {
      return res
        .status(400)
        .json({ message: 'Ảnh đang được dùng làm ảnh đại diện, không thể xóa.' });
    }

    await doc.deleteOne();
    res.json({ message: 'Đã xóa media' });
  } catch (err) {
    next(err);
  }
}