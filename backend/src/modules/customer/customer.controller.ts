import { Request, Response } from 'express';
import { CustomerRepository } from '../../repositories/customer.repository.js';
import { sendSuccess, sendError } from '../../types/context.js';

export async function getCustomerOverviewHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const overview = await repo.getOverview(user.id);
    if (!overview) {
      sendError(res, 'CUSTOMER_NOT_FOUND', 'Customer profile not found', 404);
      return;
    }
    sendSuccess(res, overview, 'Customer overview retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_OVERVIEW_FAILED', error.message, 500);
  }
}

export async function getCustomerProfileHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const profile = await repo.getProfileByUserId(user.id);
    if (!profile) {
      sendError(res, 'CUSTOMER_NOT_FOUND', 'Customer profile not found', 404);
      return;
    }
    sendSuccess(res, profile, 'Customer profile retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_PROFILE_FAILED', error.message, 500);
  }
}

export async function updateCustomerProfileHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const updated = await repo.updateProfile(user.id, req.body);
    try {
      await repo.recordActivityLog({
        userId: user.id,
        activityType: 'PROFILE_UPDATED',
        moduleCode: 'CUSTOMER',
        referenceType: 'CUSTOMER_PROFILE',
        referenceId: updated?.id || undefined,
        ipAddress: req.ip || undefined,
        metadata: { summary: 'Updated customer profile information' },
      });
    } catch {
      // non-fatal post-commit audit log
    }
    sendSuccess(res, updated, 'Customer profile updated', 200);
  } catch (error: any) {
    sendError(res, 'UPDATE_PROFILE_FAILED', error.message, 400);
  }
}

export async function getCustomerPreferencesHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);
    const prefs = await repo.getPreferences(user.id);
    sendSuccess(res, prefs, 'Customer preferences retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_PREFS_FAILED', error.message, 500);
  }
}

export async function updateCustomerPreferencesHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);
    const updated = await repo.updatePreferences(user.id, req.body || {});
    sendSuccess(res, updated, 'Customer preferences saved', 200);
  } catch (error: any) {
    sendError(res, 'UPDATE_PREFS_FAILED', error.message, 400);
  }
}

export async function getCustomerAddressesHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const profile = await repo.getProfileByUserId(user.id);
    if (!profile) {
      sendError(res, 'CUSTOMER_NOT_FOUND', 'Customer profile not found', 404);
      return;
    }

    const addresses = await repo.getAddresses(profile.id);
    sendSuccess(res, addresses, 'Customer addresses retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_ADDRESSES_FAILED', error.message, 500);
  }
}

export async function createCustomerAddressHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const profile = await repo.ensureProfileByUserId(user.id);
    if (!profile) {
      sendError(res, 'CUSTOMER_NOT_FOUND', 'Customer profile not found', 404);
      return;
    }

    const address = await repo.createAddress(profile.id, req.body);
    sendSuccess(res, address, 'Customer address added', 201);
  } catch (error: any) {
    sendError(res, 'CREATE_ADDRESS_FAILED', error.message, 400);
  }
}

export async function updateCustomerAddressHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const addressId = req.params.id as string;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const profile = await repo.ensureProfileByUserId(user.id);
    if (!profile) {
      sendError(res, 'CUSTOMER_NOT_FOUND', 'Customer profile not found', 404);
      return;
    }

    const updated = await repo.updateAddress(profile.id, addressId, req.body || {});
    if (!updated) {
      sendError(res, 'ADDRESS_NOT_FOUND', 'Address not found', 404);
      return;
    }
    sendSuccess(res, updated, 'Customer address updated', 200);
  } catch (error: any) {
    sendError(res, 'UPDATE_ADDRESS_FAILED', error.message, 400);
  }
}

export async function deleteCustomerAddressHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const addressId = req.params.id as string;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const profile = await repo.getProfileByUserId(user.id);
    if (!profile) {
      sendError(res, 'CUSTOMER_NOT_FOUND', 'Customer profile not found', 404);
      return;
    }

    await repo.deleteAddress(profile.id, addressId);
    sendSuccess(res, { deleted: true }, 'Address deleted successfully', 200);
  } catch (error: any) {
    sendError(res, 'DELETE_ADDRESS_FAILED', error.message, 400);
  }
}

export async function getCustomerReviewsHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const reviews = await repo.getReviewsByUserId(user.id);
    sendSuccess(res, { reviews }, 'Customer reviews retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_REVIEWS_FAILED', error.message, 500);
  }
}

export async function updateCustomerReviewHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const reviewId = req.params.id as string;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new CustomerRepository(companyCode);

    const updated = await repo.updateReviewById(user.id, reviewId, req.body || {});
    sendSuccess(res, { review: updated }, 'Review updated successfully (pending moderation)', 200);
  } catch (error: any) {
    const status = Number(error?.statusCode) || 400;
    const code = status === 403 ? 'FORBIDDEN' : status === 404 ? 'NOT_FOUND' : 'UPDATE_REVIEW_FAILED';
    sendError(res, code, error.message, status);
  }
}
