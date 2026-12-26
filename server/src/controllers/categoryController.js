import slugify from 'slugify';
import { Category } from '../models/Category.js';

export async function listCategories(_req, res, next) {
  try {
    const items = await Category.find().sort({ order: 1, name: 1 }).lean();
    return res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, description, parentId = null, order = 0 } = req.body;
    const slug = slugify(req.body.slug || name, { lower: true, strict: true, locale: 'vi' });
    const cat = await Category.create({ name, slug, description, parentId, order });
    return res.status(201).json({ data: cat });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Không tìm thấy danh mục' });

    if (req.body.name !== undefined) cat.name = req.body.name;
    if (req.body.description !== undefined) cat.description = req.body.description;
    if (req.body.parentId !== undefined) cat.parentId = req.body.parentId;
    if (req.body.order !== undefined) cat.order = req.body.order;
    if (req.body.slug !== undefined) {
      cat.slug = slugify(req.body.slug, { lower: true, strict: true, locale: 'vi' });
    }

    await cat.save();
    return res.json({ data: cat });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const hasChild = await Category.exists({ parentId: req.params.id });
    if (hasChild) {
      return res.status(400).json({ message: 'Không thể xóa danh mục đang có danh mục con' });
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    return res.json({ message: 'Đã xóa danh mục' });
  } catch (err) {
    next(err);
  }
}