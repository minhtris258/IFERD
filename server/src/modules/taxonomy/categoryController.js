import mongoose from 'mongoose';
import slugify from 'slugify';
import { Category } from './models/Category.js';
import Post from '../content/models/Post.js';

function normalizeParentId(raw) {
  if (raw === undefined || raw === null || raw === '' || raw === 'null') return null;
  if (!mongoose.isValidObjectId(raw)) {
    const err = new Error('parentId không hợp lệ');
    err.status = 400;
    throw err;
  }
  return new mongoose.Types.ObjectId(raw);
}

async function buildHierarchyMeta(parentId, slug) {
  if (!parentId) {
    return { ancestors: [], path: slug };
  }
  const parent = await Category.findById(parentId).lean();
  if (!parent) {
    const err = new Error('Không tìm thấy danh mục cha');
    err.status = 404;
    throw err;
  }
  const ancestors = [...(parent.ancestors || []), parent._id];
  const path = parent.path ? `${parent.path}/${slug}` : `${parent.slug}/${slug}`;
  return { ancestors, path };
}

async function syncDescendants(categoryId) {
  const children = await Category.find({ parentId: categoryId }).sort({ order: 1, name: 1 });
  for (const child of children) {
    const meta = await buildHierarchyMeta(child.parentId, child.slug);
    child.ancestors = meta.ancestors;
    child.path = meta.path;
    await child.save();
    await syncDescendants(child._id);
  }
}

function buildCategoryTree(items) {
  const map = new Map();
  const roots = [];

  for (const item of items) {
    map.set(String(item._id), { ...item, children: [] });
  }
  for (const item of items) {
    const node = map.get(String(item._id));
    const parentKey = item.parentId ? String(item.parentId) : null;
    if (parentKey && map.has(parentKey)) {
      map.get(parentKey).children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

export async function listCategories(req, res, next) {
  try {
    const items = await Category.find().sort({ order: 1, name: 1 }).lean();
    const enriched = items.map((item) => ({
      ...item,
      depth: Array.isArray(item.ancestors) ? item.ancestors.length : 0,
    }));

    if (req.query.format === 'tree') {
      return res.json({ data: enriched, tree: buildCategoryTree(enriched) });
    }
    return res.json({ data: enriched });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, description = '', order = 0 } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: 'Tên danh mục là bắt buộc' });
    }

    const parentId = normalizeParentId(req.body.parentId);
    const slug = slugify(req.body.slug || name, { lower: true, strict: true, locale: 'vi' });
    const { ancestors, path } = await buildHierarchyMeta(parentId, slug);

    const cat = await Category.create({
      name: name.trim(),
      slug,
      description,
      parentId,
      ancestors,
      path,
      order: Number(order) || 0,
    });

    return res.status(201).json({ data: cat });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Không tìm thấy danh mục' });

    const nextParentId =
      req.body.parentId !== undefined ? normalizeParentId(req.body.parentId) : cat.parentId;

    if (nextParentId && String(nextParentId) === String(cat._id)) {
      return res.status(400).json({ message: 'Danh mục không thể là cha của chính nó' });
    }

    if (nextParentId) {
      const isDescendant = await Category.exists({
        _id: nextParentId,
        ancestors: cat._id,
      });
      if (isDescendant) {
        return res.status(400).json({ message: 'Không thể chọn danh mục con làm danh mục cha' });
      }
    }

    if (req.body.name !== undefined) cat.name = req.body.name.trim();
    if (req.body.description !== undefined) cat.description = req.body.description;
    if (req.body.order !== undefined) cat.order = Number(req.body.order) || 0;
    if (req.body.slug !== undefined) {
      cat.slug = slugify(req.body.slug, { lower: true, strict: true, locale: 'vi' });
    }

    cat.parentId = nextParentId;
    const meta = await buildHierarchyMeta(cat.parentId, cat.slug);
    cat.ancestors = meta.ancestors;
    cat.path = meta.path;

    await cat.save();
    await syncDescendants(cat._id);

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

export async function getCategoryPosts(req, res, next) {
  try {
    const { slugOrId } = req.params;
    const query = mongoose.isValidObjectId(slugOrId)
      ? { $or: [{ _id: slugOrId }, { slug: slugOrId }] }
      : { slug: slugOrId };

    const category = await Category.findOne(query).lean();
    if (!category) return res.status(404).json({ message: 'Không tìm thấy danh mục' });

    const includeDescendants = req.query.includeDescendants !== 'false';
    let categoryIds = [category._id];

    if (includeDescendants) {
      const descendants = await Category.find({ ancestors: category._id }).select('_id').lean();
      categoryIds = [category._id, ...descendants.map((d) => d._id)];
    }

    const filter = { categoryIds: { $in: categoryIds } };
    if (req.query.status) filter.status = req.query.status;
    else if (!req.originalUrl.includes('/admin/')) filter.status = 'published';

    const posts = await Post.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .populate('categoryIds', 'name slug parentId path')
      .lean();

    return res.json({
      category,
      categoryIds,
      data: posts,
    });
  } catch (err) {
    next(err);
  }
}