import BlockPattern from '../modules/content/models/BlockPattern.js';

/**
 * Thay thế shortcode [block slug="..."] bằng HTML của Reusable Block đang hoạt động.
 */
export async function renderShortcodes(html = '') {
  if (!html || !html.includes('[block ')) return html;

  const regex = /\[block\s+slug="([a-z0-9_-]+)"\s*\]/gi;
  const slugs = new Set();
  let match;

  while ((match = regex.exec(html)) !== null) {
    slugs.add(match[1].toLowerCase());
  }

  if (!slugs.size) return html;

  const blocks = await BlockPattern.find({
    slug: { $in: Array.from(slugs) },
    isActive: true,
  })
    .select('slug html')
    .lean();

  const blockMap = new Map(blocks.map((b) => [b.slug.toLowerCase(), b.html || '']));

  return html.replace(regex, (_full, slug) => {
    const key = String(slug).toLowerCase();
    return blockMap.has(key) ? blockMap.get(key) : '';
  });
}