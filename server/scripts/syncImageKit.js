// Chạy: node --env-file=.env scripts/syncImageKit.js
import mongoose from 'mongoose';
import { Media } from '../src/models/Media.js';

const key = process.env.IMAGEKIT_PRIVATE_KEY;
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
const root = `/${process.env.UPLOAD_ROOT_FOLDER || 'iferd'}/`;
if (!key || !mongoUri) throw new Error('Thiếu IMAGEKIT_PRIVATE_KEY hoặc MONGODB_URI');

const MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf',
};

await mongoose.connect(mongoUri);
let added = 0;
for (let skip = 0; ; skip += 1000) {
  const response = await fetch(`https://api.imagekit.io/v1/files?type=file&limit=1000&skip=${skip}`, {
    headers: { Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}` },
  });
  if (!response.ok) throw new Error(`ImageKit trả về ${response.status}`);
  const files = await response.json();

  for (const f of files.filter((x) => x.filePath.startsWith(root))) {
    const ext = f.name.split('.').pop().toLowerCase();
    const result = await Media.updateOne(
      { publicId: f.fileId },
      {
        $setOnInsert: {
          url: f.url,
          publicId: f.fileId,
          filename: f.name,
          mimeType: f.mime || MIME[ext] || 'application/octet-stream',
          size: f.size || 0,
          createdAt: new Date(f.createdAt),
          updatedAt: new Date(f.createdAt),
        },
      },
      { upsert: true, timestamps: false } // giữ nguyên ngày upload gốc
    );
    added += result.upsertedCount;
  }
  if (files.length < 1000) break;
}
console.log(`Đã thêm ${added} tệp vào thư viện.`);
await mongoose.disconnect();
