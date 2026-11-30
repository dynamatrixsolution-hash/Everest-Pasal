// ==============================================================================
// EVEREST PASAL - MEDIA & DOCUMENT UPLOAD CONTROLLER
// Authenticated Cloudinary endpoints with validation & safe lifecycle cleanup
// ==============================================================================

import { Request, Response } from 'express';
import { uploadService } from './upload.service.js';
import { getCloudinaryValidation } from '../../config/cloudinary.js';
import { sendSuccess, sendError } from '../../types/context.js';
import { query } from '../../db.js';

function isAdminUser(req: any): boolean {
  const roles: string[] = Array.isArray(req.user?.roles) ? req.user.roles : [];
  const uType = String(req.user?.userType || '').toUpperCase();
  return roles.some((r) => ['SUPER_ADMIN', 'ADMIN', 'PLATFORM_ADMIN'].includes(String(r).toUpperCase())) ||
    ['SUPER_ADMIN', 'ADMIN', 'PLATFORM_ADMIN'].includes(uType);
}

export async function getUploadStatusHandler(_req: Request, res: Response): Promise<void> {
  const cfg = getCloudinaryValidation();
  sendSuccess(
    res,
    {
      configured: cfg.configured,
      storage: cfg.configured ? 'cloudinary' : 'unconfigured',
      cloudName: cfg.cloudName || null,
      maxImageSizeMb: 10,
      maxDocumentSizeMb: 15,
    },
    cfg.configured ? 'Cloudinary storage operational' : 'Cloudinary credentials not configured',
    200
  );
}

export async function uploadSingleImageHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const asset = await uploadService.uploadImage(req.body || {}, {
      companyCode,
      userId: user.id,
    });
    res.status(201).json({
      success: true,
      message: 'Image uploaded to Cloudinary successfully',
      data: asset,
      url: asset.secureUrl,
      publicId: asset.publicId,
      fileName: asset.fileName,
    });
  } catch (err: any) {
    const status = String(err.message || '').includes('Cloudinary configuration') ? 500 : 400;
    sendError(res, 'UPLOAD_IMAGE_FAILED', err.message || 'Image upload failed', status);
  }
}

export async function uploadMultipleImagesHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const files = Array.isArray(req.body?.files) ? req.body.files : Array.isArray(req.body?.images) ? req.body.images : [];
    const assets = await uploadService.uploadImages(files, {
      companyCode,
      userId: user.id,
    });
    sendSuccess(res, { assets, count: assets.length }, 'Images uploaded to Cloudinary successfully', 201);
  } catch (err: any) {
    const status = String(err.message || '').includes('Cloudinary configuration') ? 500 : 400;
    sendError(res, 'UPLOAD_IMAGES_FAILED', err.message || 'Batch image upload failed', status);
  }
}

export async function uploadDocumentHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const asset = await uploadService.uploadDocument(req.body || {}, {
      companyCode,
      userId: user.id,
    });
    res.status(201).json({
      success: true,
      message: 'Private document uploaded securely',
      data: asset,
      url: asset.url,
      publicId: asset.publicId,
      fileName: asset.fileName,
    });
  } catch (err: any) {
    const status = String(err.message || '').includes('Cloudinary configuration') ? 500 : 400;
    sendError(res, 'UPLOAD_DOCUMENT_FAILED', err.message || 'Document upload failed', status);
  }
}

export async function replaceImageHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const result = await uploadService.replaceImage(req.body || {}, {
      companyCode,
      userId: user.id,
      isAdmin: isAdminUser(req),
    });
    res.status(200).json({
      success: true,
      message: 'Image replaced successfully',
      data: result.asset,
      previousDeleted: result.previousDeleted,
      url: result.asset.secureUrl,
      publicId: result.asset.publicId,
    });
  } catch (err: any) {
    sendError(res, 'REPLACE_IMAGE_FAILED', err.message || 'Image replace failed', 400);
  }
}

export async function deleteAssetHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const publicId =
      (req.params as any).publicId ||
      (req.params as any)[0] ||
      (req.params as any).id ||
      (req.query.publicId as string) ||
      (req.body?.publicId as string) ||
      '';
    const force = req.query.force === 'true' || req.body?.force === true;

    const result = await uploadService.deleteAsset(publicId, {
      companyCode,
      userId: user.id,
      isAdmin: isAdminUser(req),
      force,
    });
    sendSuccess(res, result, result.deleted ? 'Asset deleted from Cloudinary' : result.reason || 'Asset retained', 200);
  } catch (err: any) {
    const status = String(err.message || '').startsWith('FORBIDDEN') ? 403 : 400;
    sendError(res, 'DELETE_ASSET_FAILED', err.message || 'Asset deletion failed', status);
  }
}

export async function getSignedUrlHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const publicId = String(req.query.publicId || req.params.publicId || '');
    const result = await uploadService.getSignedPrivateUrl(publicId, {
      companyCode,
      userId: user.id,
      isAdmin: isAdminUser(req),
    });
    sendSuccess(res, result, 'Signed private asset URL generated', 200);
  } catch (err: any) {
    const status = String(err.message || '').startsWith('FORBIDDEN') ? 403 : 404;
    sendError(res, 'SIGNED_URL_FAILED', err.message || 'Unable to issue signed URL', status);
  }
}

export async function listMyAssetsHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const admin = isAdminUser(req);
    const rows = await query<{ setting_value: string }>(
      `SELECT setting_value FROM ep_system.tb_ep_system_company_setting_master
       WHERE company_code = $1 AND setting_group = 'MEDIA_ASSETS' AND active = true
       ORDER BY created_at DESC LIMIT 100;`,
      [companyCode]
    );
    const assets = rows
      .map((r) => {
        try {
          return JSON.parse(r.setting_value);
        } catch {
          return null;
        }
      })
      .filter((a) => a && (admin || a.uploadedBy === user.id || !a.isPrivate));

    sendSuccess(res, { assets, total: assets.length }, 'Media assets retrieved', 200);
  } catch (err: any) {
    sendError(res, 'LIST_ASSETS_FAILED', err.message || 'Failed to fetch assets', 500);
  }
}
