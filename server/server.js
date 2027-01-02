import 'dotenv/config';
import { createServer } from 'http';
import app from './src/index.js';
import { connectDatabase } from './src/config/db.js';
import { publishDuePosts } from './src/modules/content/jobs/publishScheduledPosts.js';

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!process.env.VERCEL) {
  const httpServer = createServer(app);

  const start = async () => {
    await connectDatabase(MONGODB_URI);
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 [IFERD] Server running at http://localhost:${PORT}`);
    });

    // Chạy cục bộ khi không deploy serverless (trên Vercel nên dùng Vercel Cron)
    setInterval(async () => {
      try {
        const count = await publishDuePosts();
        if (count > 0) console.log(`[IFERD] Published ${count} scheduled post(s).`);
      } catch (err) {
        console.error('[IFERD] Scheduled publish error:', err.message);
      }
    }, 60 * 1000);
  };

  start().catch((err) => {
    console.error('[IFERD] Lỗi khởi động server:', err.message);
    process.exit(1);
  });
}

export default app;