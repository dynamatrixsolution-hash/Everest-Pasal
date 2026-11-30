// ==============================================================================
// EVEREST PASAL - GROWTH & INFLUENCER ROUTES
// Endpoints for Influencers, Applications, Campaigns, Attributions, Codes, Links
// ==============================================================================

import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRoles } from '../../middleware/rbac.middleware.js';
import {
  getInfluencersHandler,
  createInfluencerHandler,
  updateInfluencerStatusHandler,
  getInfluencerApplicationsHandler,
  reviewInfluencerApplicationHandler,
  getCampaignsHandler,
  createCampaignHandler,
  getAttributionsHandler,
  getReferralCodesHandler,
  validateReferralCodeHandler,
  createReferralCodeHandler,
  getTrackingLinksHandler,
  getInfluencerCommissionsHandler,
  updateCommissionStatusHandler,
  batchPayoutCommissionsHandler,
  getPerformanceReportsHandler,
} from './growth.controller.js';

const router = Router();

// Public referral validation (checkout / storefront preview)
router.get('/referrals/:code', validateReferralCodeHandler);

// Authenticated customer/creator referral creation
router.post('/referrals', authenticate, createReferralCodeHandler);

// Admin-protected Growth & Influencer Management
router.use(authenticate, requireRoles('SUPER_ADMIN', 'ADMIN'));

// Influencers
router.get('/influencers', getInfluencersHandler);
router.post('/influencers', createInfluencerHandler);
router.patch('/influencers/:id/status', updateInfluencerStatusHandler);

// Influencer Applications
router.get('/influencers/applications', getInfluencerApplicationsHandler);
router.patch('/influencers/applications/:id/review', reviewInfluencerApplicationHandler);

// Campaigns
router.get('/campaigns', getCampaignsHandler);
router.post('/campaigns', createCampaignHandler);

// Attributions
router.get('/attributions', getAttributionsHandler);

// Referral Codes Admin List
router.get('/referrals', getReferralCodesHandler);

// Tracking Links
router.get('/tracking-links', getTrackingLinksHandler);

// Commissions & Payouts
router.get('/commissions', getInfluencerCommissionsHandler);
router.patch('/commissions/:id/status', updateCommissionStatusHandler);
router.post('/commissions/batch-payout', batchPayoutCommissionsHandler);

// Performance Reports
router.get('/reports', getPerformanceReportsHandler);

export default router;
