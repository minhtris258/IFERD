// src/controllers/uploadController.js
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { AuditLog } from '../models/AuditLog.js';
import { Media } from '../models/Media.js';

const IMAGEKIT_UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload';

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

function getImageKitKey() {
  const key = cleanEnv(process.env.IMAGEKIT_PRIVATE_KEY);
  if (!key) throw new Error('Thiếu cấu hình ImageKit (IMAGEKIT_PRIVATE_KEY).');
  return key;
}

function resolveMediaType(mimetype = '') {
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype === 'application/pdf') return 'document';
  return 'image';
}

async function uploadToImageKit(file, folder, fileName, privateKey) {
  const buffer = file.buffer || (await fs.readFile(file.path));
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: file.mimetype }), fileName);
  form.append('fileName', fileName);
  form.append('folder', folder);
  form.append('useUniqueFileName', 'true');

  const response = await fetch(IMAGEKIT_UPLOAD_URL, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${privateKey}:`).toString('base64')}` },
    body: form,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || `HTTP ${response.status}`);
    error.http_code = response.status;
    throw error;
  }
  return result;
}

export async function uploadMediaFiles(req, res) {
  try {
    const privateKey = getImageKitKey();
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

      const mediaType = resolveMediaType(file.mimetype);
      const folder = `${rootFolder}/${mediaType}s`;
      let localNasPath = '';
      const cleanName = String(file.originalname || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');

      if (enableNas) {
        const safeName = `${Date.now()}-${cleanName}`;
        localNasPath = path.join(nasDir, mediaType, safeName);
        await fs.mkdir(path.dirname(localNasPath), { recursive: true }).catch(() => {});
        if (file.buffer) await fs.writeFile(localNasPath, file.buffer).catch(() => {});
        else if (file.path) await fs.copyFile(file.path, localNasPath).catch(() => {});
      }

      const result = await uploadToImageKit(file, folder, cleanName, privateKey);

      if (file.path) await fs.unlink(file.path).catch(() => {});

      const caption = String(file.originalname || '').replace(/\.[^/.]+$/, '');
      await Media.create({
        url: result.url,
        publicId: result.fileId,
        filename: result.name || cleanName,
        mimeType: file.mimetype,
        size: file.size || result.size || 0,
        caption,
        uploadedBy: req.user?._id,
      });

      uploaded.push({
        url: result.url,
        publicId: result.fileId,
        type: mediaType,
        caption,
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
    console.error('[UPLOAD_MEDIA_ERROR]', error?.http_code, error?.message || error);
    const fromImageKit = Boolean(error?.http_code);
    return res.status(fromImageKit ? 502 : 500).json({
      success: false,
      message: fromImageKit
        ? `ImageKit từ chối upload (${error.http_code}): ${error.message}`
        : error?.message || 'Lỗi tải media.',
    });
  }
}
