// src/controllers/uploadController.js
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import { AuditLog } from '../models/AuditLog.js';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'application/pdf',
]);

function cleanEnv(val = '') {
  return String(val || '').trim().replace(/^["']+|["']+$/g, '');
}

function getRootFolder() {
  return cleanEnv(process.env.UPLOAD_ROOT_FOLDER || 'iferd');
}

function getNasStagingDir() {
  if (process.env.NAS_STAGING_DIR) return cleanEnv(process.env.NAS_STAGING_DIR);
  const root = getRootFolder();
  return process.env.VERCEL
    ? path.join(os.tmpdir(), `${root}-nas-staging`)
    : path.resolve(process.cwd(), 'uploads', 'nas-staging');
}

function shouldEnableLocalNas() {
  return process.env.ENABLE_LOCAL_NAS_STAGING === 'true' || !process.env.VERCEL;
}

function configureCloudinary() {
  const cloudName = cleanEnv(process.env.CLOUDINARY_CLOUD_NAME);
  const apiKey = cleanEnv(process.env.CLOUDINARY_API_KEY);
  const apiSecret = cleanEnv(process.env.CLOUDINARY_API_SECRET);

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Thiếu cấu hình Cloudinary (CLOUD_NAME, API_KEY, API_SECRET).');
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
}

function resolveMediaType(mimetype = '') {
  if (mimetype.startsWith('video/')) return { mediaType: 'video', resourceType: 'video' };
  if (mimetype === 'application/pdf') return { mediaType: 'document', resourceType: 'raw' };
  return { mediaType: 'image', resourceType: 'image' };
}

function uploadBufferToCloudinary(file, folder, resourceType) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(file.buffer);
  });
}

export async function uploadMediaFiles(req, res) {
  try {
    configureCloudinary();
    const files = Array.isArray(req.files) ? req.files : [];
    if (files.length === 0) {
      return res.status(400).json({ success: false, message: 'Chưa chọn file tải lên.' });
    }

    const rootFolder = getRootFolder();
    const enableNas = shouldEnableLocalNas();
    const nasDir = getNasStagingDir();
    const uploaded = [];

    for (const file of files) {
      if (!ALLOWED_MIME.has(file.mimetype)) {
        return res.status(415).json({ success: false, message: `Định dạng không hỗ trợ: ${file.mimetype}` });
      }

      const { mediaType, resourceType } = resolveMediaType(file.mimetype);
      const folder = `${rootFolder}/${mediaType}s`;
      let localNasPath = '';

      if (enableNas) {
        const safeName = `${Date.now()}-${String(file.originalname || 'file').replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        localNasPath = path.join(nasDir, mediaType, safeName);
        await fs.mkdir(path.dirname(localNasPath), { recursive: true }).catch(() => {});
        if (file.buffer) await fs.writeFile(localNasPath, file.buffer).catch(() => {});
        else if (file.path) await fs.copyFile(file.path, localNasPath).catch(() => {});
      }

      const cloudResult = file.buffer
        ? await uploadBufferToCloudinary(file, folder, resourceType)
        : await cloudinary.uploader.upload(file.path, { folder, resource_type: resourceType });

      if (file.path) await fs.unlink(file.path).catch(() => {});

      uploaded.push({
        url: cloudResult.secure_url,
        publicId: cloudResult.public_id,
        type: mediaType,
        caption: String(file.originalname || '').replace(/\.[^/.]+$/, ''),
        nasPath: localNasPath,
      });
    }

    if (req.user?._id) {
      await AuditLog.create({
        userId: req.user._id,
        roleCode: req.user.roleCode,
        departmentCode: req.user.departmentCode,
        action: 'UPLOAD_MEDIA',
        module: 'uploads',
        targetId: uploaded.map((u) => u.publicId).join(',').slice(0, 200),
        afterSnapshot: { count: uploaded.length, folder: rootFolder },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      }).catch(() => {});
    }

    return res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    console.error('[UPLOAD_MEDIA_ERROR]', error?.message || error);
    return res.status(500).json({ success: false, message: error?.message || 'Lỗi tải media lên Cloudinary.' });
  }
}