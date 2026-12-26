import 'dotenv/config';
import { createServer } from 'http';
import app from './src/index.js';
import { connectDatabase } from './src/config/db.js';

const PORT = process.env.PORT ;
const MONGODB_URI = process.env.MONGODB_URI;

if (!process.env.VERCEL) {
  const httpServer = createServer(app);

  const start = async () => {
    await connectDatabase(MONGODB_URI);
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  };

  start().catch((err) => {
    console.error('[ATB LAND] Lỗi khởi động server:', err.message);
    process.exit(1);
  });
}

export default app;