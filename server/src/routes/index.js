import { Router } from 'express';

// Auth & Users (dùng đường dẫn tương đối: /login, /, /:id...)
import authRoutes from '../modules/auth/authRoutes.js';
import userRoutes from '../modules/auth/userRoutes.js';

// Organization (đã có /public/departments, /admin/*)
import orgRoutes from '../modules/org/orgRoutes.js';

// Content (đã có /public/..., /admin/...)
import postRoutes from '../modules/content/routes/postRoutes.js';
import pageRoutes from '../modules/content/routes/pageRoutes.js';
import postTypeRoutes from '../modules/content/routes/postTypeRoutes.js';

// Taxonomy & Appearance (đã có /public/..., /admin/...)
import categoryRoutes from '../modules/taxonomy/categoryRoutes.js';
import appearanceRoutes from '../modules/appearance/appearanceRoutes.js';

// Media (đã có /media, /images)
import uploadRoutes from '../modules/media/uploadRoutes.js';

// System & CMS extras (sitemap.xml, robots.txt, /public/..., /admin/...)
import cmsExtrasRoutes from '../modules/system/cmsExtrasRoutes.js';

const router = Router();

// Auth & Users
router.use('/auth', authRoutes);
router.use('/users', userRoutes);

// Media -> /api/uploads/media, /api/uploads/images
router.use('/uploads', uploadRoutes);

// Các router đã tự gắn /public/*, /admin/*, /sitemap.xml, /robots.txt
router.use('/', orgRoutes);
router.use('/', categoryRoutes);
router.use('/', appearanceRoutes);
router.use('/', pageRoutes);
router.use('/', postRoutes);
router.use('/', postTypeRoutes);
router.use('/', cmsExtrasRoutes);

export default router;