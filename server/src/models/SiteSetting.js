import mongoose from 'mongoose';

const mediaRefSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaItem' },
  },
  { _id: false }
);

const siteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default', trim: true },

    siteName: { type: String, default: 'IFERD', trim: true },
    siteFullName: {
      type: String,
      default: 'Viện Nghiên cứu và Phát triển Giáo dục',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Nghiên cứu – Giáo dục – Đổi mới – Kết nối',
      trim: true,
    },

    // Đổi logo & icon web kiểu WordPress
    logo: { type: mediaRefSchema, default: () => ({}) },
    logoDark: { type: mediaRefSchema, default: () => ({}) },
    favicon: { type: mediaRefSchema, default: () => ({}) },
    appleTouchIcon: { type: mediaRefSchema, default: () => ({}) },
    defaultOgImage: { type: mediaRefSchema, default: () => ({}) },

    // Thông tin hiển thị TopBar / Contact / Footer
    licenseText: { type: String, default: 'C-38/2011/ĐK-KH&CN', trim: true },
    hotline: { type: String, default: '1900 xxxx', trim: true },
    email: { type: String, default: '', trim: true },
    zaloUrl: { type: String, default: '#contact', trim: true },
    address: {
      type: String,
      default: 'Số nhà 17, ngõ 376/35 đường Bưởi, phường Vĩnh Phúc, quận Ba Đình, TP. Hà Nội',
      trim: true,
    },
    directorName: { type: String, default: 'Ông Bùi Anh Tuấn', trim: true },
    lmsUrl: { type: String, default: 'https://lms.iferd.edu.vn', trim: true },
    showTrialBadge: { type: Boolean, default: true },

    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const SiteSetting =
  mongoose.models.SiteSetting || mongoose.model('SiteSetting', siteSettingSchema);
export default SiteSetting;