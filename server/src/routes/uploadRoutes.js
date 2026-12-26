import express from 'express';
import multer from 'multer';
import { uploadMediaFiles } from '../controllers/uploadController.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';

const router = express.Router();
const maxMb = Number(process.env.MAX_UPLOAD_MB || (process.env.VERCEL ? 25 : 500));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxMb * 1024 * 1024 },
});

function handleMulterUpload(req, res, next) {
  upload.array('files', 20)(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        message: `File vượt quá giới hạn (${maxMb}MB).`,
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message || 'Lỗi xử lý file tải lên.',
    });
  });
}

router.use(authenticate);
router.post('/media', authorize(['posts:media']), handleMulterUpload, uploadMediaFiles);
router.post('/images', authorize(['posts:media']), handleMulterUpload, uploadMediaFiles);

export default router;