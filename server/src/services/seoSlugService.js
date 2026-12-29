import slugify from 'slugify';
import sanitizeHtml from 'sanitize-html';
import Post from '../models/Post.js';
import { SlugRedirect } from '../models/SlugRedirect.js';

const ALLOWED_TAGS = [
  'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
  'strong', 'b', 'em', 'i', 'u', 's', 'del', 'span', 'div',
  'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
];

export function sanitizePostHtml(html = '') {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      '*': ['data-block-id', 'class', 'id'],
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'srcset', 'alt', 'title', 'width', 'height', 'loading'],
      td: ['colspan', 'rowspan', 'align'],
      th: ['colspan', 'rowspan', 'align'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https', 'data'],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
    },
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