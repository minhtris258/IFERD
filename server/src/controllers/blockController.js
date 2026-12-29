import slugify from 'slugify';
import BlockPattern from '../models/BlockPattern.js';

export async function listBlocks(_req, res, next) {
  try {
    const items = await BlockPattern.find().sort({ updatedAt: -1 }).lean();
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function createBlock(req, res, next) {
  try {
    const title = req.body?.title?.trim();
    if (!title) return res.status(400).json({ message: 'Tiêu đề block là bắt buộc' });
    const slug = slugify(req.body.slug || title, { lower: true, strict: true, locale: 'vi' });
    const exists = await BlockPattern.exists({ slug });
    if (exists) return res.status(409).json({ message: `Slug "${slug}" đã tồn tại` });

    const doc = await BlockPattern.create({
      title,
      slug,
      description: req.body.description || '',
      html: req.body.html || '',
      isActive: req.body.isActive !== false,
      createdBy: req.user?._id,
      updatedBy: req.user?._id,
    });
    res.status(201).json({ data: doc });
  } catch (err) {
    next(err);
  }
}

export async function updateBlock(req, res, next) {
  try {
    const doc = await BlockPattern.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy block' });
    if (req.body.title !== undefined) doc.title = req.body.title.trim();
    if (req.body.description !== undefined) doc.description = req.body.description;
    if (req.body.html !== undefined) doc.html = req.body.html;
    if (req.body.isActive !== undefined) doc.isActive = Boolean(req.body.isActive);
    doc.updatedBy = req.user?._id;
    await doc.save();
    res.json({ data: doc });
  } catch (err) {
    next(err);
  }
}

export async function deleteBlock(req, res, next) {
  try {
    const doc = await BlockPattern.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy block' });
    res.json({ message: 'Đã xóa block' });
  } catch (err) {
    next(err);
  }
}