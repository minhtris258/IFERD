import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

import { connectDatabase } from './config/db.js';
import {
  helmetMiddleware,
  corsMiddleware,
  apiLimiter,
  mongoSanitizeMiddleware,
} from './middlewares/security.js';
import { errorHandler } from './middlewares/errorHandler.js';

// Register models needed for schema refs/population
import './modules/taxonomy/models/Tag.js';

import apiRoutes from './routes/index.js';

const app = express();
const MONGODB_URI = process.env.MONGODB_URI;

app.set('trust proxy', 1);

// Bảo mật & parsing
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(apiLimiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(mongoSanitizeMiddleware);
app.use(morgan('dev'));

// Đảm bảo kết nối MongoDB khi chạy serverless (Vercel)
app.use(async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDatabase(MONGODB_URI);
    }
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: `Lỗi kết nối MongoDB: ${err.message}` });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'OK',
    service: 'IFERD-backend',
    dbState: mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED',
    timestamp: new Date().toISOString(),
  });
});

// Mount toàn bộ API qua 1 bản đồ duy nhất
app.use('/api', apiRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Không tìm thấy endpoint: ${req.method} ${req.originalUrl}` });
});

// Error handler tập trung
app.use(errorHandler);

export default app;