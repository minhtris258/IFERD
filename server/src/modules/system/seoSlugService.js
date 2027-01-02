import slugify from 'slugify';
import xss from 'xss';
import Post from '../content/models/Post.js';
import { SlugRedirect } from './models/SlugRedirect.js';

function normalizeVietnameseSlugBase(input = '') {
  const normalized = String(input ?? '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd');

  return (
    slugify(normalized, {
      lower: true,
      strict: true,
      locale: 'vi',
      trim: true,
    }) || 'bai-viet'
  );
}

export function sanitizePostHtml(html = '') {
  const clean = xss(String(html ?? ''), {
    whiteList: {
      a: ['href', 'title', 'target', 'rel'],
      p: ['style'],
      br: [],
      strong: [],
      b: [],
      em: [],
      i: [],
      u: [],
      s: [],
      ul: [],
      ol: [],
      li: [],
      blockquote: [],
      h1: [],
      h2: [],
      h3: [],
      h4: [],
      h5: [],
      h6: [],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      table: [],
      thead: [],
      tbody: [],
      tr: [],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
      span: ['style', 'data-block-id'],
      div: ['style', 'data-block-id'],
      pre: [],
      code: [],
      hr: [],
    },
    stripIgnoreTag: true,
    stripIgnoreTagBody: ['script', 'style'],
  });

  return clean.replace(
    /<a\b([^>]*\btarget=["']_blank["'][^>]*)>/gi,
    (_, attrs) => {
      if (/\brel=/i.test(attrs)) {
        return `<a${attrs.replace(/\brel=["']([^"']*)["']/i, (_, relVal) => {
          const parts = new Set(relVal.split(/\s+/).filter(Boolean));
          parts.add('noopener');
          parts.add('noreferrer');
          return `rel="${Array.from(parts).join(' ')}"`;
        })}>`;
      }
      return `<a${attrs} rel="noopener noreferrer">`;
    }
  );
}

export function computeReadingStats(html = '') {
  const plain = String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const wordCount = plain ? plain.split(' ').length : 0;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 220));
  return { wordCount, readingTimeMinutes };
}

export async function generateUniqueSlug(title, excludeDocId = null, Model = Post) {
  const base = normalizeVietnameseSlugBase(title);
  let candidate = base;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeDocId) query._id = { $ne: excludeDocId };
    const exists = await Model.exists(query);
    if (!exists) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

export async function recordSlugChange(doc, newSlug) {
  if (!doc || !newSlug || !doc.slug || doc.slug === newSlug) return;

  const oldSlug = doc.slug;

  if (doc.status === 'published') {
    await SlugRedirect.updateMany(
      { newSlug: oldSlug, oldSlug: { $ne: newSlug } },
      { $set: { newSlug } }
    );
    await SlugRedirect.deleteMany({ oldSlug: newSlug, newSlug: oldSlug });
    await SlugRedirect.findOneAndUpdate(
      { oldSlug },
      { oldSlug, newSlug, postId: doc._id },
      { upsert: true, new: true }
    );
  }

  if (!Array.isArray(doc.slugHistory)) {
    doc.slugHistory = [];
  }
  if (!doc.slugHistory.includes(oldSlug)) {
    doc.slugHistory.push(oldSlug);
  }

  doc.slug = newSlug;
}