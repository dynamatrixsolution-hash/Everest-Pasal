// ==============================================================================
// EVEREST PASAL - CLOUDINARY UPLOAD & MEDIA ASSET SERVICE
// Official Cloudinary SDK integration + PostgreSQL metadata persistence + KYC protection
// ==============================================================================

import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import {
  getCloudinaryClient,
  getCloudinaryValidation,
  buildOptimizedDeliveryUrls,
  resolveCloudinaryFolder,
  CLOUDINARY_FOLDERS,
} from '../../config/cloudinary.js';
import { query, execute } from '../../db.js';
import { logStructured } from '../../utils/audit-logger.js';

export interface UploadInputFile {
  dataUrl?: string;
  fileData?: string;
  fileName?: string;
  folder?: string;
  category?: string;
  entityType?: string;
  entityId?: string;
  isPrivate?: boolean;
  previousPublicId?: string;
}

export interface StoredMediaAsset {
  id: string;
  publicId: string;
  url: string;
  secureUrl: string;
  thumbnails: {
    original: string;
    thumbnail: string;
    medium: string;
    large: string;
  };
  folder: string;
  fileName: string;
  format: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  resourceType: string;
  deliveryType: 'upload' | 'authenticated' | 'local';
  isPrivate: boolean;
  storage: 'cloudinary' | 'local-private';
  uploadedBy: string;
  entityType?: string;
  entityId?: string;
  createdAt: string;
}

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const DOCUMENT_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/csv',
  'application/json',
]);

const EXT_MAP: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'text/csv': '.csv',
  'application/json': '.json',
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_DOC_BYTES = 15 * 1024 * 1024; // 15MB
const MEDIA_GROUP = 'MEDIA_ASSETS';
const PRIVATE_UPLOADS_DIR = path.resolve(process.cwd(), 'uploads', 'private');

function ensurePrivateDir() {
  if (!fs.existsSync(PRIVATE_UPLOADS_DIR)) {
    fs.mkdirSync(PRIVATE_UPLOADS_DIR, { recursive: true });
  }
}

function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mimeType === 'image/gif') {
    return buffer.subarray(0, 4).toString('ascii') === 'GIF8';
  }
  if (mimeType === 'image/webp') {
    return buffer.length >= 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 4).toString('ascii') === '%PDF';
  }
  if (mimeType === 'image/svg+xml') {
    const head = buffer.subarray(0, 256).toString('utf8').toLowerCase();
    return head.includes('<svg') && !head.includes('<script');
  }
  return true;
}

export function parseValidatedPayload(
  input: UploadInputFile,
  mode: 'image' | 'document'
): { mimeType: string; buffer: Buffer; dataUrl: string; ext: string; safeName: string } {
  const rawInput = (input.dataUrl || input.fileData || '').trim();
  if (!rawInput) {
    throw new Error('No file payload provided (expected dataUrl or fileData)');
  }

  const defaultMime = mode === 'image' ? 'image/png' : 'application/pdf';
  const matches = rawInput.match(/^data:([A-Za-z0-9.+\/-]+);base64,(.+)$/s);
  let mimeType = defaultMime;
  let buffer: Buffer;
  let dataUrl = rawInput;

  if (matches && matches.length === 3) {
    mimeType = matches[1].toLowerCase();
    buffer = Buffer.from(matches[2], 'base64');
  } else {
    if (!/^[A-Za-z0-9+/=\s]+$/.test(rawInput)) {
      throw new Error('Invalid base64 upload payload');
    }
    buffer = Buffer.from(rawInput, 'base64');
    dataUrl = `data:${mimeType};base64,${rawInput}`;
  }

  if (buffer.length === 0) {
    throw new Error('Uploaded file cannot be empty');
  }

  const allowedSet = mode === 'image' ? IMAGE_MIME_TYPES : DOCUMENT_MIME_TYPES;
  if (!allowedSet.has(mimeType)) {
    throw new Error(`Unsupported ${mode} MIME type: ${mimeType}`);
  }

  const maxBytes = mode === 'image' ? MAX_IMAGE_BYTES : MAX_DOC_BYTES;
  if (buffer.length > maxBytes) {
    throw new Error(`File exceeds maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))}MB`);
  }

  if (!validateMagicBytes(buffer, mimeType)) {
    throw new Error(`File content signature does not match declared MIME type (${mimeType})`);
  }

  const originalName = input.fileName || (mode === 'image' ? 'image.png' : 'document.pdf');
  const ext = EXT_MAP[mimeType] || path.extname(originalName).toLowerCase() || (mode === 'image' ? '.png' : '.pdf');
  const safeName =
    path.basename(originalName, path.extname(originalName)).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60) || 'asset';

  return { mimeType, buffer, dataUrl, ext, safeName };
}

async function persistAssetRecord(companyCode: string, asset: StoredMediaAsset): Promise<void> {
  const settingKey = `asset_${crypto.createHash('sha256').update(asset.publicId).digest('hex').slice(0, 40)}`;
  await execute(
    `INSERT INTO ep_system.tb_ep_system_company_setting_master (
      id, company_code, setting_group, setting_key, setting_value, value_type, is_sensitive, active, publish
    ) VALUES (
      gen_random_uuid(), $1, $2, $3, $4, 'JSON', $5, true, $6
    )
    ON CONFLICT (company_code, setting_group, setting_key)
    DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = clock_timestamp(), active = true;`,
    [companyCode, MEDIA_GROUP, settingKey, JSON.stringify(asset), asset.isPrivate, !asset.isPrivate]
  );

  // Sync entity links when applicable
  if (asset.entityType === 'CUSTOMER_AVATAR' && asset.entityId) {
    await execute(
      `UPDATE ep_system.tb_ep_system_company_setting_master
       SET updated_at = clock_timestamp()
       WHERE company_code = $1 AND setting_group = 'CUSTOMER_PREFS' AND setting_key = $2;`,
      [companyCode, `user_${asset.entityId}`]
    ).catch(() => {});
  }
}

async function getAssetRecordByPublicId(companyCode: string, publicId: string): Promise<StoredMediaAsset | null> {
  const settingKey = `asset_${crypto.createHash('sha256').update(publicId).digest('hex').slice(0, 40)}`;
  const rows = await query<{ setting_value: string }>(
    `SELECT setting_value FROM ep_system.tb_ep_system_company_setting_master
     WHERE company_code = $1 AND setting_group = $2 AND setting_key = $3 AND active = true
     LIMIT 1;`,
    [companyCode, MEDIA_GROUP, settingKey]
  );
  if (!rows[0]?.setting_value) return null;
  try {
    return JSON.parse(rows[0].setting_value) as StoredMediaAsset;
  } catch {
    return null;
  }
}

async function deactivateAssetRecord(companyCode: string, publicId: string, actorId: string): Promise<void> {
  const settingKey = `asset_${crypto.createHash('sha256').update(publicId).digest('hex').slice(0, 40)}`;
  await execute(
    `UPDATE ep_system.tb_ep_system_company_setting_master
     SET active = false, updated_at = clock_timestamp(), updated_by = $4::uuid
     WHERE company_code = $1 AND setting_group = $2 AND setting_key = $3;`,
    [companyCode, MEDIA_GROUP, settingKey, /^[0-9a-f-]{36}$/i.test(actorId) ? actorId : null]
  ).catch(() => {});
}

async function isAssetReferencedInDatabase(companyCode: string, asset: StoredMediaAsset): Promise<string | null> {
  const url = asset.secureUrl || asset.url;
  const prodMedia = await query<{ count: number }>(
    `SELECT count(*)::int as count FROM ep_catalog.tb_ep_catalog_media_product_media_detail
     WHERE company_code = $1 AND media_url = $2 AND active = true;`,
    [companyCode, url]
  ).catch(() => [{ count: 0 }]);
  if ((prodMedia[0]?.count || 0) > 0) return 'Product media record still references this asset';

  const kycDocs = await query<{ count: number }>(
    `SELECT count(*)::int as count FROM ep_kyc.tb_ep_kyc_document_document_master
     WHERE company_code = $1 AND file_reference = $2 AND active = true;`,
    [companyCode, url]
  ).catch(() => [{ count: 0 }]);
  if ((kycDocs[0]?.count || 0) > 0) return 'KYC document record still references this asset';

  return null;
}

export class UploadService {
  /**
   * Uploads a public marketplace image (products, banners, avatars, logos, categories, brands) via official Cloudinary SDK.
   */
  async uploadImage(
    input: UploadInputFile,
    context: { companyCode: string; userId: string }
  ): Promise<StoredMediaAsset> {
    const cfg = getCloudinaryValidation();
    if (!cfg.configured) {
      throw new Error(
        `Cloudinary configuration error: missing ${cfg.missingVars.join(', ')}. Configure backend environment variables before uploading.`
      );
    }

    const parsed = parseValidatedPayload(input, 'image');
    const folder = resolveCloudinaryFolder(input.category || input.folder, Boolean(input.isPrivate));
    const uniqueSuffix = crypto.randomBytes(6).toString('hex');
    const publicIdStem = `${parsed.safeName}-${uniqueSuffix}`;
    const deliveryType = input.isPrivate ? 'authenticated' : 'upload';

    const client = getCloudinaryClient();
    const result = await client.uploader.upload(parsed.dataUrl, {
      folder,
      public_id: publicIdStem,
      resource_type: 'image',
      type: deliveryType,
      overwrite: false,
      unique_filename: false,
      use_filename: false,
      tags: ['everest-pasal', input.category || 'image', context.companyCode.toLowerCase()],
    });

    const thumbnails = buildOptimizedDeliveryUrls(result.public_id, result.secure_url);
    const asset: StoredMediaAsset = {
      id: result.asset_id || result.public_id,
      publicId: result.public_id,
      url: result.secure_url,
      secureUrl: result.secure_url,
      thumbnails,
      folder,
      fileName: `${publicIdStem}${parsed.ext}`,
      format: result.format || parsed.ext.replace('.', ''),
      mimeType: parsed.mimeType,
      size: Number(result.bytes) || parsed.buffer.length,
      width: result.width,
      height: result.height,
      resourceType: result.resource_type || 'image',
      deliveryType,
      isPrivate: Boolean(input.isPrivate),
      storage: 'cloudinary',
      uploadedBy: context.userId,
      entityType: input.entityType,
      entityId: input.entityId,
      createdAt: new Date().toISOString(),
    };

    await persistAssetRecord(context.companyCode, asset);

    logStructured({
      operation: 'CLOUDINARY_IMAGE_UPLOADED',
      status: 'SUCCESS',
      startedAt: asset.createdAt,
      completedAt: new Date().toISOString(),
      sizeBytes: asset.size,
      verified: true,
      metadata: {
        publicId: asset.publicId,
        folder: asset.folder,
        userId: context.userId,
      },
    });

    return asset;
  }

  /**
   * Uploads multiple images sequentially/concurrently (capped at 10 per request).
   */
  async uploadImages(
    files: UploadInputFile[],
    context: { companyCode: string; userId: string }
  ): Promise<StoredMediaAsset[]> {
    if (!Array.isArray(files) || files.length === 0) {
      throw new Error('Expected non-empty files array');
    }
    if (files.length > 10) {
      throw new Error('Maximum 10 images allowed per batch upload');
    }
    const uploaded: StoredMediaAsset[] = [];
    for (const file of files) {
      uploaded.push(await this.uploadImage(file, context));
    }
    return uploaded;
  }

  /**
   * Uploads a document or KYC verification file using private/authenticated storage (never public delivery URL for KYC).
   */
  async uploadDocument(
    input: UploadInputFile,
    context: { companyCode: string; userId: string }
  ): Promise<StoredMediaAsset> {
    const parsed = parseValidatedPayload(input, 'document');
    const isKyc =
      input.isPrivate !== false &&
      (String(input.folder || input.category || '').toLowerCase().includes('kyc') ||
        String(input.entityType || '').toUpperCase().includes('KYC') ||
        input.isPrivate === true);

    const cfg = getCloudinaryValidation();
    if (cfg.configured) {
      const folder = isKyc
        ? CLOUDINARY_FOLDERS.PRIVATE_KYC
        : resolveCloudinaryFolder(input.category || input.folder, true);
      const uniqueSuffix = crypto.randomBytes(6).toString('hex');
      const publicIdStem = `${parsed.safeName}-${uniqueSuffix}`;
      const resourceType = parsed.mimeType.startsWith('image/') ? 'image' : 'raw';
      const deliveryType = 'authenticated';

      const client = getCloudinaryClient();
      const result = await client.uploader.upload(parsed.dataUrl, {
        folder,
        public_id: `${publicIdStem}${resourceType === 'raw' ? parsed.ext : ''}`,
        resource_type: resourceType,
        type: deliveryType,
        access_mode: 'authenticated',
        overwrite: false,
        tags: ['everest-pasal', isKyc ? 'kyc-private' : 'private-doc'],
      });

      const signedUrl = client.url(result.public_id, {
        resource_type: result.resource_type || resourceType,
        type: 'authenticated',
        sign_url: true,
        secure: true,
      });

      const asset: StoredMediaAsset = {
        id: result.asset_id || result.public_id,
        publicId: result.public_id,
        url: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(result.public_id)}`,
        secureUrl: signedUrl,
        thumbnails: {
          original: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(result.public_id)}`,
          thumbnail: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(result.public_id)}`,
          medium: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(result.public_id)}`,
          large: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(result.public_id)}`,
        },
        folder,
        fileName: `${publicIdStem}${parsed.ext}`,
        format: result.format || parsed.ext.replace('.', ''),
        mimeType: parsed.mimeType,
        size: Number(result.bytes) || parsed.buffer.length,
        resourceType: result.resource_type || resourceType,
        deliveryType: 'authenticated',
        isPrivate: true,
        storage: 'cloudinary',
        uploadedBy: context.userId,
        entityType: input.entityType,
        entityId: input.entityId,
        createdAt: new Date().toISOString(),
      };

      await persistAssetRecord(context.companyCode, asset);
      return asset;
    }

    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cloudinary configuration missing for document storage');
    }

    // Non-public private disk storage only when Cloudinary env isn't present in local dev
    ensurePrivateDir();
    const hash = crypto.randomBytes(10).toString('hex');
    const fileName = `${parsed.safeName}-${hash}${parsed.ext}`;
    fs.writeFileSync(path.join(PRIVATE_UPLOADS_DIR, fileName), parsed.buffer);
    const asset: StoredMediaAsset = {
      id: hash,
      publicId: `private/${fileName}`,
      url: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(`private/${fileName}`)}`,
      secureUrl: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(`private/${fileName}`)}`,
      thumbnails: {
        original: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(`private/${fileName}`)}`,
        thumbnail: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(`private/${fileName}`)}`,
        medium: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(`private/${fileName}`)}`,
        large: `/api/v1/uploads/signed-url?publicId=${encodeURIComponent(`private/${fileName}`)}`,
      },
      folder: CLOUDINARY_FOLDERS.PRIVATE_KYC,
      fileName,
      format: parsed.ext.replace('.', ''),
      mimeType: parsed.mimeType,
      size: parsed.buffer.length,
      resourceType: 'raw',
      deliveryType: 'local',
      isPrivate: true,
      storage: 'local-private',
      uploadedBy: context.userId,
      entityType: input.entityType,
      entityId: input.entityId,
      createdAt: new Date().toISOString(),
    };
    await persistAssetRecord(context.companyCode, asset);
    return asset;
  }

  /**
   * Uploads replacement image first, then safely cleans up previous Cloudinary asset if unreferenced.
   */
  async replaceImage(
    input: UploadInputFile,
    context: { companyCode: string; userId: string; isAdmin: boolean }
  ): Promise<{ asset: StoredMediaAsset; previousDeleted: boolean }> {
    const asset = await this.uploadImage(input, context);
    let previousDeleted = false;

    if (input.previousPublicId && input.previousPublicId !== asset.publicId) {
      try {
        const delResult = await this.deleteAsset(input.previousPublicId, {
          ...context,
          force: false,
        });
        previousDeleted = delResult.deleted;
      } catch {
        previousDeleted = false;
      }
    }

    return { asset, previousDeleted };
  }

  /**
   * Deletes an asset from Cloudinary + deactivates DB record after ownership and reference checks.
   */
  async deleteAsset(
    publicId: string,
    context: { companyCode: string; userId: string; isAdmin: boolean; force?: boolean }
  ): Promise<{ deleted: boolean; publicId: string; reason?: string }> {
    const cleanPublicId = decodeURIComponent(publicId || '').trim().replace(/^\/+/, '');
    if (!cleanPublicId) {
      throw new Error('Asset publicId is required');
    }

    const existing = await getAssetRecordByPublicId(context.companyCode, cleanPublicId);
    if (existing && !context.isAdmin && existing.uploadedBy !== context.userId) {
      throw new Error('FORBIDDEN: You do not have permission to delete this media asset');
    }

    if (existing && !context.force) {
      const refReason = await isAssetReferencedInDatabase(context.companyCode, existing);
      if (refReason) {
        return { deleted: false, publicId: cleanPublicId, reason: refReason };
      }
    }

    const cfg = getCloudinaryValidation();
    if (cfg.configured && !cleanPublicId.startsWith('private/')) {
      const client = getCloudinaryClient();
      const res = await client.uploader.destroy(cleanPublicId, {
        resource_type: existing?.resourceType === 'raw' ? 'raw' : 'image',
        type: existing?.deliveryType === 'authenticated' ? 'authenticated' : 'upload',
        invalidate: true,
      });
      if (res?.result !== 'ok' && res?.result !== 'not found') {
        throw new Error(`Cloudinary destroy returned: ${res?.result}`);
      }
    } else if (cleanPublicId.startsWith('private/')) {
      const filePath = path.join(PRIVATE_UPLOADS_DIR, path.basename(cleanPublicId));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await deactivateAssetRecord(context.companyCode, cleanPublicId, context.userId);
    logStructured({
      operation: 'CLOUDINARY_ASSET_DELETED',
      status: 'SUCCESS',
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      metadata: { publicId: cleanPublicId, userId: context.userId },
    });
    return { deleted: true, publicId: cleanPublicId };
  }

  /**
   * Issues short-lived signed URL for private/authenticated assets (admin or owner only).
   */
  async getSignedPrivateUrl(
    publicId: string,
    context: { companyCode: string; userId: string; isAdmin: boolean }
  ): Promise<{ signedUrl: string; asset: StoredMediaAsset | null }> {
    const cleanPublicId = decodeURIComponent(publicId || '').trim();
    const existing = await getAssetRecordByPublicId(context.companyCode, cleanPublicId);
    if (!existing) {
      throw new Error('Asset record not found');
    }
    if (!context.isAdmin && existing.uploadedBy !== context.userId) {
      throw new Error('FORBIDDEN: Access denied to private document');
    }

    if (existing.storage === 'local-private') {
      return { signedUrl: existing.url, asset: existing };
    }

    const client = getCloudinaryClient();
    const expiresAt = Math.floor(Date.now() / 1000) + 300; // 5 minutes
    const signedUrl = client.url(existing.publicId, {
      resource_type: existing.resourceType || 'image',
      type: existing.deliveryType === 'authenticated' ? 'authenticated' : 'upload',
      sign_url: true,
      secure: true,
      expires_at: expiresAt,
    });

    return { signedUrl, asset: existing };
  }
}

export const uploadService = new UploadService();
