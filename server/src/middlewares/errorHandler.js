import { env } from '../config/env.js';

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    return res.status(409).json({ message: 'Dữ liệu bị trùng lặp', field: Object.keys(err.keyPattern || {}) });
  }
  if (err?.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  const status = err.status || err.statusCode || 500;
  return res.status(status).json({
    message: status === 500 ? 'Lỗi hệ thống nội bộ' : err.message,
    ...(env.nodeEnv !== 'production' ? { stack: err.stack } : {}),
  });
}