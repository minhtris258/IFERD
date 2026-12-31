import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';
import {
  listTags,
  createTag,
  deleteTag,
  listTaxonomies,
  createTaxonomy,
  deleteTaxonomy,
  listTerms,
  createTerm,
  deleteTerm,
} from '../controllers/taxonomyController.js';
import { listMedia, updateMedia, deleteMedia } from '../controllers/mediaController.js';
import {
  listBlocks,
  createBlock,
  updateBlock,
  deleteBlock,
} from '../controllers/blockController.js';
import {
  bulkAction,
  createPreviewToken,
  getPublicPreview,
  getSitemapXml,
  getRobotsTxt,
  getPublicArchive,
  exportCmsJson,
  importCmsJson,
} from '../controllers/cmsToolsController.js';

const router = Router();

// Public SEO, Archive & Preview
router.get('/sitemap.xml', getSitemapXml);
router.get('/robots.txt', getRobotsTxt);
router.get('/public/archive/:type/:slug', getPublicArchive);
router.get('/public/preview/:kind/:slug', getPublicPreview);

// Admin Tags & Custom Taxonomies
router.get('/admin/tags', authenticate, authorize(['posts:read']), listTags);
router.post('/admin/tags', authenticate, authorize(['posts:create']), createTag);
router.delete('/admin/tags/:id', authenticate, authorize(['posts:update']), deleteTag);

router.get('/admin/taxonomies', authenticate, authorize(['posts:read']), listTaxonomies);
router.post('/admin/taxonomies', authenticate, authorize(['posts:create']), createTaxonomy);
router.delete('/admin/taxonomies/:id', authenticate, authorize(['posts:update']), deleteTaxonomy);

router.get('/admin/terms', authenticate, authorize(['posts:read']), listTerms);
router.post('/admin/terms', authenticate, authorize(['posts:create']), createTerm);
router.delete('/admin/terms/:id', authenticate, authorize(['posts:update']), deleteTerm);

// Admin Media Library
router.get('/admin/media', authenticate, authorize(['posts:read']), listMedia);
router.patch('/admin/media/:id', authenticate, authorize(['posts:update']), updateMedia);
router.delete('/admin/media/:id', authenticate, authorize(['posts:update']), deleteMedia);

// Admin Reusable Blocks
router.get('/admin/blocks', authenticate, authorize(['posts:read']), listBlocks);
router.post('/admin/blocks', authenticate, authorize(['posts:create']), createBlock);
router.patch('/admin/blocks/:id', authenticate, authorize(['posts:update']), updateBlock);
router.delete('/admin/blocks/:id', authenticate, authorize(['posts:update']), deleteBlock);

// Trash / Bulk / Preview / Backup
router.patch('/admin/bulk', authenticate, authorize(['posts:update']), bulkAction);
router.post(
  '/admin/:kind/:id/preview-token',
  authenticate,
  authorize(['posts:read']),
  createPreviewToken
);
router.get('/admin/export', authenticate, authorize(['posts:read']), exportCmsJson);
router.post('/admin/import', authenticate, authorize(['posts:create']), importCmsJson);

export default router;