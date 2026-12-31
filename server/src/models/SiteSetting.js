import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['custom', 'category', 'post', 'page', 'post_type', 'anchor'],
      default: 'custom',
    },
    url: { type: String, required: true, trim: true },
    target: { type: String, enum: ['_self', '_blank'], default: '_self' },
    refId: { type: String, trim: true, default: '' },
    parentId: { type: String, default: null },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const widgetItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    title: { type: String, trim: true, default: '' },
    type: { type: String, enum: ['html', 'menu', 'recent_posts', 'block'], default: 'html' },
    content: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const siteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    headerMenu: { type: [menuItemSchema], default: [] },
    footerMenu: { type: [menuItemSchema], default: [] },
    siteName: { type: String, trim: true, default: 'IFERD' },
    ...Object.fromEntries(
      ['siteFullName', 'tagline', 'licenseText', 'hotline', 'email', 'zaloUrl', 'address', 'directorName', 'lmsUrl']
        .map((k) => [k, { type: String, trim: true, default: '' }])
    ),
    showTrialBadge: { type: Boolean, default: true },
    ...Object.fromEntries(
      ['logo', 'logoDark', 'favicon', 'appleTouchIcon', 'defaultOgImage'].map((k) => [
        k,
        { url: { type: String, default: '' }, publicId: { type: String, default: '' } },
      ])
    ),
    widgets: {
      sidebarLeft: { type: [widgetItemSchema], default: [] },
      sidebarRight: { type: [widgetItemSchema], default: [] },
      footerCols: { type: [widgetItemSchema], default: [] },
    },
    seoDefaults: {
      siteName: { type: String, trim: true, default: 'IFERD' },
      titleSeparator: { type: String, trim: true, default: '|' },
      defaultOgImage: { type: String, trim: true, default: '' },
      robotsIndex: { type: Boolean, default: true },
    },
    heroSlides: { type: Array, default: [] },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const SiteSetting = mongoose.models.SiteSetting || mongoose.model('SiteSetting', siteSettingSchema);
export default SiteSetting;