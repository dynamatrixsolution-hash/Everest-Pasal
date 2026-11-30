// ==============================================================================
// EVEREST PASAL - GROWTH & INFLUENCER CONTROLLERS
// Real PostgreSQL 18 operations for Influencers, Campaigns, Attributions, Codes, Links
// ==============================================================================

import { Request, Response } from 'express';
import { GrowthRepository } from '../../repositories/growth.repository.js';
import { sendSuccess, sendError } from '../../types/context.js';

function getRepo(req: Request): GrowthRepository {
  const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
  return new GrowthRepository(companyCode);
}

// ------------------------------------------------------------------------------
// Influencer Directory & Management
// ------------------------------------------------------------------------------

export async function getInfluencersHandler(req: Request, res: Response): Promise<void> {
  try {
    const { status, platform, search, page, pageSize } = req.query;
    const repo = getRepo(req);
    const result = await repo.getInfluencers({
      status: status as string,
      platform: platform as string,
      search: search as string,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    sendSuccess(res, result, 'Influencers retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_INFLUENCERS_FAILED', err.message, 500);
  }
}

export async function createInfluencerHandler(req: Request, res: Response): Promise<void> {
  try {
    const repo = getRepo(req);
    const created = await repo.createInfluencer(req.body);
    sendSuccess(res, created, 'Influencer created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_INFLUENCER_FAILED', err.message, 400);
  }
}

export async function updateInfluencerStatusHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      sendError(res, 'VALIDATION_ERROR', 'Status is required', 400);
      return;
    }
    const repo = getRepo(req);
    await repo.updateInfluencerStatus(String(id), status);
    sendSuccess(res, { id, status }, 'Influencer status updated successfully', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_INFLUENCER_STATUS_FAILED', err.message, 400);
  }
}

// ------------------------------------------------------------------------------
// Influencer Applications
// ------------------------------------------------------------------------------

export async function getInfluencerApplicationsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { status, search, page, pageSize } = req.query;
    const repo = getRepo(req);
    const result = await repo.getInfluencerApplications({
      status: status as string,
      search: search as string,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    sendSuccess(res, result, 'Influencer applications retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_APPLICATIONS_FAILED', err.message, 500);
  }
}

export async function reviewInfluencerApplicationHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { action, note } = req.body; // 'APPROVE' | 'REJECT' | 'REQUEST_INFO'
    if (!action) {
      sendError(res, 'VALIDATION_ERROR', 'Action is required', 400);
      return;
    }
    const repo = getRepo(req);
    await repo.reviewInfluencerApplication(String(id), action, note);
    sendSuccess(res, { id, action }, `Application ${action.toLowerCase()} recorded`, 200);
  } catch (err: any) {
    sendError(res, 'REVIEW_APPLICATION_FAILED', err.message, 400);
  }
}

// ------------------------------------------------------------------------------
// Campaigns
// ------------------------------------------------------------------------------

export async function getCampaignsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { status, search, page, pageSize } = req.query;
    const repo = getRepo(req);
    const result = await repo.getCampaigns({
      status: status as string,
      search: search as string,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    sendSuccess(res, result, 'Campaigns retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_CAMPAIGNS_FAILED', err.message, 500);
  }
}

export async function createCampaignHandler(req: Request, res: Response): Promise<void> {
  try {
    const repo = getRepo(req);
    const created = await repo.createCampaign(req.body);
    sendSuccess(res, created, 'Campaign created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_CAMPAIGN_FAILED', err.message, 400);
  }
}

// ------------------------------------------------------------------------------
// Attributions
// ------------------------------------------------------------------------------

export async function getAttributionsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { channel, source, search, page, pageSize } = req.query;
    const repo = getRepo(req);
    const result = await repo.getAttributions({
      channel: channel as string,
      source: source as string,
      search: search as string,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    sendSuccess(res, result, 'Attributions retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_ATTRIBUTIONS_FAILED', err.message, 500);
  }
}

// ------------------------------------------------------------------------------
// Referral Codes
// ------------------------------------------------------------------------------

export async function getReferralCodesHandler(req: Request, res: Response): Promise<void> {
  try {
    const { status, search, page, pageSize } = req.query;
    const repo = getRepo(req);
    const result = await repo.getReferralCodes({
      status: status as string,
      search: search as string,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    sendSuccess(res, result, 'Referral codes retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_REFERRAL_CODES_FAILED', err.message, 500);
  }
}

export async function validateReferralCodeHandler(req: Request, res: Response): Promise<void> {
  try {
    const code = (req.params.code || req.query.code) as string;
    const repo = getRepo(req);
    const ref = await repo.getReferralCode(code);
    if (!ref) {
      sendError(res, 'REFERRAL_NOT_FOUND', 'Invalid or inactive referral code', 404);
      return;
    }
    sendSuccess(res, { valid: true, referralCode: ref.referral_code, discountPercentage: 5 }, 'Referral code valid', 200);
  } catch (err: any) {
    sendError(res, 'VALIDATE_REFERRAL_FAILED', err.message, 500);
  }
}

export async function createReferralCodeHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const repo = getRepo(req);
    const created = await repo.createReferralCode(
      user?.id || '00000000-0000-0000-0000-000000000001',
      req.body.code || req.body.referralCode,
      req.body.discountPercent || 5,
      req.body.commissionPercent || 5
    );
    sendSuccess(res, created, 'Referral code generated successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_REFERRAL_FAILED', err.message, 400);
  }
}

// ------------------------------------------------------------------------------
// Tracking Links
// ------------------------------------------------------------------------------

export async function getTrackingLinksHandler(req: Request, res: Response): Promise<void> {
  try {
    const { status, search, page, pageSize } = req.query;
    const repo = getRepo(req);
    const result = await repo.getTrackingLinks({
      status: status as string,
      search: search as string,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    sendSuccess(res, result, 'Tracking links retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_TRACKING_LINKS_FAILED', err.message, 500);
  }
}

// ------------------------------------------------------------------------------
// Influencer Commissions & Payouts
// ------------------------------------------------------------------------------

export async function getInfluencerCommissionsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { status, search, page, pageSize } = req.query;
    const repo = getRepo(req);
    const result = await repo.getInfluencerCommissions({
      status: status as string,
      search: search as string,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    sendSuccess(res, result, 'Influencer commissions retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_COMMISSIONS_FAILED', err.message, 500);
  }
}

export async function updateCommissionStatusHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const repo = getRepo(req);
    await repo.updateCommissionStatus(String(id), status);
    sendSuccess(res, { id, status }, 'Commission status updated', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_COMMISSION_FAILED', err.message, 400);
  }
}

export async function batchPayoutCommissionsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { ids } = req.body;
    const repo = getRepo(req);
    const updatedCount = await repo.executeBatchPayout(ids);
    sendSuccess(res, { count: updatedCount }, 'Batch payout processed successfully', 200);
  } catch (err: any) {
    sendError(res, 'BATCH_PAYOUT_FAILED', err.message, 400);
  }
}

// ------------------------------------------------------------------------------
// Performance Reports
// ------------------------------------------------------------------------------

export async function getPerformanceReportsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { period } = req.query;
    const repo = getRepo(req);
    const report = await repo.getPerformanceReportData(period as string);
    sendSuccess(res, report, 'Performance report data retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_REPORT_FAILED', err.message, 500);
  }
}
