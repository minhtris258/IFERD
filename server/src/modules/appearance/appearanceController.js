import Slide from './models/Slide.js';
import SiteSetting from './models/SiteSetting.js';
import { AuditLog } from '../system/models/AuditLog.js';

function writeAudit(req, action, targetId, afterSnapshot) {
  if (!req.user?._id) return Promise.resolve();
  return AuditLog.create({
    userId: req.user._id,
    roleCode: req.user.roleCode,
    departmentCode: req.user.departmentCode,
    action,
    module: 'appearance',
    targetId: String(targetId || ''),
    afterSnapshot,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  }).catch(() => {});
}

export async function getPublicSiteSetting(_req, res, next) {
  try {
    const setting = await SiteSetting.findOneAndUpdate(
      { key: 'default' },
      { $setOnInsert: { key: 'default' } },
      { upsert: true, new: true }
    ).lean();
    return res.json({ data: setting });
  } catch (err) {
    next(err);
  }
}

export async function updateSiteSetting(req, res, next) {
  try {
    const allowed = [
      'siteName',
      'siteFullName',
      'tagline',
      'logo',
      'logoDark',
      'favicon',
      'appleTouchIcon',
      'defaultOgImage',
      'headerMenu',
      'footerMenu',
      'licenseText',
      'hotline',
      'email',
      'zaloUrl',
      'address',
      'directorName',
      'lmsUrl',
      'showTrialBadge',
    ];
    const patch = { updatedBy: req.user?._id };
    for (const key of allowed) {
      if (req.body[key] !== undefined) patch[key] = req.body[key];
    }

    const setting = await SiteSetting.findOneAndUpdate(
      { key: 'default' },
      { $set: patch },
      { upsert: true, new: true }
    ).lean();

    await writeAudit(req, 'UPDATE_SITE_SETTING', setting._id, {
      siteName: setting.siteName,
      hasLogo: Boolean(setting.logo?.url),
      hasFavicon: Boolean(setting.favicon?.url),
      headerMenuCount: Array.isArray(setting.headerMenu) ? setting.headerMenu.length : 0,
    });

    return res.json({ data: setting });
  } catch (err) {
    next(err);
  }
}

export async function listPublicSlides(req, res, next) {
  try {
    const now = new Date();
    const key = req.query.key || 'home_hero';
    const slides = await Slide.find({
      key,
      isActive: true,
      $and: [
        { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
        { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
      ],
    })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return res.json({ data: slides });
  } catch (err) {
    next(err);
  }
}

export async function listAdminSlides(req, res, next) {
  try {
    const filter = {};
    if (req.query.key) filter.key = req.query.key;
    const slides = await Slide.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    return res.json({ data: slides });
  } catch (err) {
    next(err);
  }
}

export async function createSlide(req, res, next) {
  try {
    const slide = await Slide.create({
      ...req.body,
      createdBy: req.user?._id,
      updatedBy: req.user?._id,
    });
    await writeAudit(req, 'CREATE_SLIDE', slide._id, { title: slide.title, order: slide.order });
    return res.status(201).json({ data: slide });
  } catch (err) {
    next(err);
  }
}

export async function updateSlide(req, res, next) {
  try {
    const slide = await Slide.findByIdAndUpdate(
      req.params.id,
      { $set: { ...req.body, updatedBy: req.user?._id } },
      { new: true, runValidators: true }
    );
    if (!slide) return res.status(404).json({ message: 'Không tìm thấy slide' });
    await writeAudit(req, 'UPDATE_SLIDE', slide._id, { title: slide.title, isActive: slide.isActive });
    return res.json({ data: slide });
  } catch (err) {
    next(err);
  }
}

export async function reorderSlides(req, res, next) {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const ops = items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { order: Number(item.order) || 0, updatedBy: req.user?._id } },
      },
    }));
    if (ops.length) await Slide.bulkWrite(ops);
    const slides = await Slide.find().sort({ order: 1, createdAt: -1 }).lean();
    return res.json({ data: slides });
  } catch (err) {
    next(err);
  }
}

export async function deleteSlide(req, res, next) {
  try {
    const deleted = await Slide.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy slide' });
    await writeAudit(req, 'DELETE_SLIDE', deleted._id, { title: deleted.title });
    return res.json({ message: 'Đã xóa slide' });
  } catch (err) {
    next(err);
  }
}