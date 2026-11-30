import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRoles } from '../../middleware/rbac.middleware.js';
import {
  getBannersHandler,
  getAllBannersAdminHandler,
  createBannerHandler,
  updateBannerHandler,
  deleteBannerHandler,
  seedBannersHandler,
  getPageBySlugHandler,
  getMenusHandler,
  getFaqsHandler,
} from './content.controller.js';

const router = Router();

// Storefront Public Reads
router.get('/banners', getBannersHandler);
router.get('/pages/:slug', getPageBySlugHandler);
router.get('/menus', getMenusHandler);
router.get('/faqs', getFaqsHandler);

// Admin-Protected CMS Management Endpoints
router.get('/banners/all', authenticate, requireRoles('SUPER_ADMIN', 'ADMIN'), getAllBannersAdminHandler);
router.post('/banners', authenticate, requireRoles('SUPER_ADMIN', 'ADMIN'), createBannerHandler);
router.put('/banners/:id', authenticate, requireRoles('SUPER_ADMIN', 'ADMIN'), updateBannerHandler);
router.delete('/banners/:id', authenticate, requireRoles('SUPER_ADMIN', 'ADMIN'), deleteBannerHandler);
router.post('/banners/seed', authenticate, requireRoles('SUPER_ADMIN', 'ADMIN'), seedBannersHandler);

export default router;
