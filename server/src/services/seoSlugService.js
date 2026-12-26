import slugify from 'slugify';
import DOMPurify from 'isomorphic-dompurify';
import Post from '../models/Post.js';
import { SlugRedirect } from '../models/SlugRedirect.js';

export function sanitizePostHtml(html = '') {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target', 'rel', 'loading', 'data-block-id'],
  });
}

export function computeReadingStats(html = '') {
  const plain = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = plain ? plain.split(' ').length : 0;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 220));
  return { wordCount, readingTimeMinutes };
}

export async function generateUniqueSlug(title, excludePostId = null) {
  const base = slugify(title, { lower: true, strict: true, locale: 'vi' }) || 'bai-viet';
  let candidate = base;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludePostId) query._id = { $ne: excludePostId };
    const exists = await Post.exists(query);
    if (!exists) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

export async function recordSlugChange(post, newSlug) {
  if (!post.slug || post.slug === newSlug) return;
  if (post.status === 'published') {
    await SlugRedirect.findOneAndUpdate(
      { oldSlug: post.slug },
      { oldSlug: post.slug, newSlug, postId: post._id },
      { upsert: true, new: true }
    );
  }
  if (!post.slugHistory.includes(post.slug)) {
    post.slugHistory.push(post.slug);
  }
  post.slug = newSlug;
}