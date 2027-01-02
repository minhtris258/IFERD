import Post from '../models/Post.js';
import { POST_STATUS } from '../../../constants/roles.js';

export async function publishDuePosts() {
  const now = new Date();
  const result = await Post.updateMany(
    {
      status: POST_STATUS.SCHEDULED,
      scheduledAt: { $lte: now },
      deletedAt: null,
    },
    {
      $set: {
        status: POST_STATUS.PUBLISHED,
        publishedAt: now,
      },
    }
  );
  return result.modifiedCount || 0;
}