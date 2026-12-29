import slugify from 'slugify';
import Tag from '../models/Tag.js';
import Taxonomy from '../models/Taxonomy.js';
import Term from '../models/Term.js';

const toSlug = (text) =>
  slugify(String(text || ''), { lower: true, strict: true, locale: 'vi' });

// Tags
export async function listTags(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const filter = q ? { name: { $regex: q, $options: 'i' } } : {};
    const items = await Tag.find(filter).sort({ name: 1 }).lean();
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function createTag(req, res, next) {
  try {
    const name = req.body?.name?.trim();
    if (!name) return res.status(400).json({ message: 'Tên thẻ là bắt buộc' });
    const slug = toSlug(req.body.slug || name);
    const exists = await Tag.exists({ slug });
    if (exists) return res.status(409).json({ message: `Thẻ "${slug}" đã tồn tại` });
    const doc = await Tag.create({ name, slug, description: req.body.description || '' });
    res.status(201).json({ data: doc });
  } catch (err) {
    next(err);
  }
}

export async function deleteTag(req, res, next) {
  try {
    const doc = await Tag.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy thẻ' });
    res.json({ message: 'Đã xóa thẻ' });
  } catch (err) {
    next(err);
  }
}

// Custom Taxonomies
export async function listTaxonomies(_req, res, next) {
  try {
    const items = await Taxonomy.find().sort({ label: 1 }).lean();
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function createTaxonomy(req, res, next) {
  try {
    const label = req.body?.label?.trim();
    if (!label) return res.status(400).json({ message: 'Tên phân loại là bắt buộc' });
    const slug = toSlug(req.body.slug || label).replace(/-/g, '_');
    const exists = await Taxonomy.exists({ slug });
    if (exists) return res.status(409).json({ message: `Taxonomy "${slug}" đã tồn tại` });
    const doc = await Taxonomy.create({
      slug,
      label,
      description: req.body.description || '',
      postTypes: Array.isArray(req.body.postTypes) ? req.body.postTypes : [],
      hierarchical: Boolean(req.body.hierarchical),
      isActive: req.body.isActive !== false,
    });
    res.status(201).json({ data: doc });
  } catch (err) {
    next(err);
  }
}

export async function deleteTaxonomy(req, res, next) {
  try {
    const doc = await Taxonomy.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy taxonomy' });
    await Term.deleteMany({ taxonomySlug: doc.slug });
    res.json({ message: 'Đã xóa taxonomy và các term liên quan' });
  } catch (err) {
    next(err);
  }
}

// Terms
export async function listTerms(req, res, next) {
  try {
    const filter = {};
    if (req.query.taxonomySlug) {
      filter.taxonomySlug = String(req.query.taxonomySlug).toLowerCase();
    }
    const items = await Term.find(filter).sort({ name: 1 }).lean();
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

export async function createTerm(req, res, next) {
  try {
    const taxonomySlug = String(req.body?.taxonomySlug || '').toLowerCase().trim();
    const name = req.body?.name?.trim();
    if (!taxonomySlug || !name) {
      return res.status(400).json({ message: 'taxonomySlug và name là bắt buộc' });
    }
    const slug = toSlug(req.body.slug || name);
    const exists = await Term.exists({ taxonomySlug, slug });
    if (exists) return res.status(409).json({ message: `Term "${slug}" đã tồn tại` });
    const doc = await Term.create({
      taxonomySlug,
      name,
      slug,
      description: req.body.description || '',
      parentId: req.body.parentId || null,
    });
    res.status(201).json({ data: doc });
  } catch (err) {
    next(err);
  }
}

export async function deleteTerm(req, res, next) {
  try {
    const doc = await Term.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy term' });
    res.json({ message: 'Đã xóa term' });
  } catch (err) {
    next(err);
  }
}