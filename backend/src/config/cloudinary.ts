// ==============================================================================
// EVEREST PASAL - OFFICIAL CLOUDINARY SDK CONFIGURATION
// Strict server-side credential validation & delivery URL optimization
// ==============================================================================

import { v2 as cloudinary } from 'cloudinary';

export interface CloudinaryConfigStatus {
  configured: boolean;
  cloudName: string;
  missingVars: string[];
}

export const CLOUDINARY_FOLDERS = {
  PRODUCTS: 'everest-pasal/products',
  CATEGORIES: 'everest-pasal/categories',
  BRANDS: 'everest-pasal/brands',
  BANNERS: 'everest-pasal/banners',
  VENDOR_LOGOS: 'everest-pasal/vendors/logos',
  VENDOR_STORES: 'everest-pasal/vendors/stores',
  CUSTOMER_PROFILES: 'everest-pasal/customers/profiles',
  REVIEWS: 'everest-pasal/customers/reviews',
  AGENTS: 'everest-pasal/agents',
  INFLUENCERS: 'everest-pasal/influencers',
  CONTENT: 'everest-pasal/content',
  SUPPORT: 'everest-pasal/support',
  PRIVATE_KYC: 'everest-pasal/private/kyc',
  PRIVATE_DOCUMENTS: 'everest-pasal/private/documents',
} as const;

export function getCloudinaryValidation(): CloudinaryConfigStatus {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  const missingVars: string[] = [];
  if (!cloudName) missingVars.push('CLOUDINARY_CLOUD_NAME');
  if (!apiKey) missingVars.push('CLOUDINARY_API_KEY');
  if (!apiSecret) missingVars.push('CLOUDINARY_API_SECRET');

  return {
    configured: missingVars.length === 0,
    cloudName,
    missingVars,
  };
}

let isConfigured = false;

export function configureCloudinary(): CloudinaryConfigStatus {
  const status = getCloudinaryValidation();
  if (status.configured) {
    cloudinary.config({
      cloud_name: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
      api_key: (process.env.CLOUDINARY_API_KEY || '').trim(),
      api_secret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
      secure: true,
    });
    isConfigured = true;
  } else {
    isConfigured = false;
  }
  return status;
}

export function getCloudinaryClient() {
  if (!isConfigured) {
    const status = configureCloudinary();
    if (!status.configured) {
      throw new Error(
        `Cloudinary configuration incomplete. Missing backend environment variables: ${status.missingVars.join(', ')}`
      );
    }
  }
  return cloudinary;
}

/**
 * Generates responsive & optimized delivery URLs for stored public assets.
 */
export function buildOptimizedDeliveryUrls(publicId: string, secureUrl: string) {
  const status = getCloudinaryValidation();
  if (!status.configured || !publicId) {
    return {
      original: secureUrl,
      thumbnail: secureUrl,
      medium: secureUrl,
      large: secureUrl,
    };
  }

  return {
    original: secureUrl,
    thumbnail: cloudinary.url(publicId, {
      secure: true,
      transformation: [{ width: 240, height: 240, crop: 'fill', gravity: 'auto' }, { fetch_format: 'auto', quality: 'auto' }],
    }),
    medium: cloudinary.url(publicId, {
      secure: true,
      transformation: [{ width: 640, crop: 'limit' }, { fetch_format: 'auto', quality: 'auto' }],
    }),
    large: cloudinary.url(publicId, {
      secure: true,
      transformation: [{ width: 1280, crop: 'limit' }, { fetch_format: 'auto', quality: 'auto' }],
    }),
  };
}

/**
 * Resolves a requested category or folder hint into an allowlisted Cloudinary folder.
 */
export function resolveCloudinaryFolder(categoryOrFolder?: string, isPrivate = false): string {
  const raw = String(categoryOrFolder || '').toLowerCase().trim();
  if (isPrivate || raw.includes('kyc') || raw.includes('citizenship') || raw.includes('passport') || raw.includes('license')) {
    return raw.includes('kyc') || raw.includes('citizenship') || raw.includes('passport')
      ? CLOUDINARY_FOLDERS.PRIVATE_KYC
      : CLOUDINARY_FOLDERS.PRIVATE_DOCUMENTS;
  }
  if (raw.includes('product')) return CLOUDINARY_FOLDERS.PRODUCTS;
  if (raw.includes('categor')) return CLOUDINARY_FOLDERS.CATEGORIES;
  if (raw.includes('brand')) return CLOUDINARY_FOLDERS.BRANDS;
  if (raw.includes('banner') || raw.includes('hero')) return CLOUDINARY_FOLDERS.BANNERS;
  if (raw.includes('vendor') && raw.includes('logo')) return CLOUDINARY_FOLDERS.VENDOR_LOGOS;
  if (raw.includes('vendor') || raw.includes('store')) return CLOUDINARY_FOLDERS.VENDOR_STORES;
  if (raw.includes('avatar') || raw.includes('profile') || raw.includes('customer')) return CLOUDINARY_FOLDERS.CUSTOMER_PROFILES;
  if (raw.includes('review') || raw.includes('return')) return CLOUDINARY_FOLDERS.REVIEWS;
  if (raw.includes('agent')) return CLOUDINARY_FOLDERS.AGENTS;
  if (raw.includes('influencer') || raw.includes('growth')) return CLOUDINARY_FOLDERS.INFLUENCERS;
  if (raw.includes('support') || raw.includes('ticket')) return CLOUDINARY_FOLDERS.SUPPORT;
  return CLOUDINARY_FOLDERS.CONTENT;
}

configureCloudinary();
export { cloudinary };
