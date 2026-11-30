import { Request, Response } from 'express';
import { PricingRepository } from '../../repositories/pricing.repository.js';
import { VendorRepository } from '../../repositories/vendor.repository.js';
import { sendSuccess, sendError } from '../../types/context.js';

export async function getPriceListsHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PricingRepository(companyCode);
    const data = await repo.getPriceLists();
    sendSuccess(res, data, 'Price lists retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_PRICE_LISTS_FAILED', error.message, 500);
  }
}

export async function validateCouponHandler(req: Request, res: Response): Promise<void> {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code || !String(code).trim()) {
      sendError(res, 'INVALID_INPUT', 'Coupon code is required', 400);
      return;
    }
    const normalizedCode = String(code).trim().toUpperCase();
    const orderSubtotal = Math.max(0, Number(subtotal) || 0);
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PricingRepository(companyCode);

    // 1. Check ep_pricing relational coupon master first
    const dbCoupon = await repo.findValidCoupon(normalizedCode);
    if (dbCoupon) {
      const discountType = String(dbCoupon.discount_type || 'PERCENTAGE').toUpperCase();
      const discountValue = Number(dbCoupon.discount_value || 0);
      const minOrderAmount = Number(dbCoupon.min_order_amount || 0);
      const maxDiscountAmount = dbCoupon.max_discount_amount ? Number(dbCoupon.max_discount_amount) : null;

      if (minOrderAmount > 0 && orderSubtotal > 0 && orderSubtotal < minOrderAmount) {
        sendError(res, 'COUPON_MIN_ORDER', `Minimum order of Rs ${minOrderAmount.toLocaleString()} required for ${normalizedCode}`, 400);
        return;
      }

      let discountAmount = 0;
      if (discountType.includes('PERCENT')) {
        discountAmount = orderSubtotal > 0 ? Math.round((orderSubtotal * discountValue) / 100) : discountValue;
        if (maxDiscountAmount && discountAmount > maxDiscountAmount) discountAmount = maxDiscountAmount;
      } else {
        discountAmount = orderSubtotal > 0 ? Math.min(discountValue, orderSubtotal) : discountValue;
      }

      sendSuccess(
        res,
        {
          valid: true,
          couponCode: dbCoupon.coupon_code,
          discountType,
          discountValue,
          discountAmount,
          minOrderAmount,
          maxDiscountAmount,
          description: dbCoupon.promotion_name || 'Promotional Coupon',
        },
        `Promo code applied: Rs ${discountAmount.toLocaleString()} discount`,
        200
      );
      return;
    }

    // 2. Check Vendor & Admin created coupons
    const vCoupon = await VendorRepository.findActiveCouponByCode(normalizedCode, companyCode);
    if (!vCoupon) {
      sendError(res, 'COUPON_INVALID', 'Coupon code is invalid, expired, or maximum limit reached', 400);
      return;
    }

    if (String(vCoupon.status || '').toLowerCase() === 'expired' || String(vCoupon.status || '').toLowerCase() === 'inactive') {
      sendError(res, 'COUPON_EXPIRED', `Coupon ${normalizedCode} is expired or inactive`, 400);
      return;
    }

    const minOrderAmount = Number(vCoupon.minOrderAmount || 0);
    if (minOrderAmount > 0 && orderSubtotal > 0 && orderSubtotal < minOrderAmount) {
      sendError(res, 'COUPON_MIN_ORDER', `Minimum order of Rs ${minOrderAmount.toLocaleString()} required for ${normalizedCode}`, 400);
      return;
    }

    let discountAmount = 0;
    if (vCoupon.discountType === 'PERCENTAGE') {
      discountAmount = orderSubtotal > 0 ? Math.round((orderSubtotal * vCoupon.discountValue) / 100) : vCoupon.discountValue;
      if (vCoupon.maxDiscountAmount && discountAmount > vCoupon.maxDiscountAmount) {
        discountAmount = vCoupon.maxDiscountAmount;
      }
    } else if (vCoupon.discountType === 'FREE_SHIPPING') {
      discountAmount = 100;
    } else {
      discountAmount = orderSubtotal > 0 ? Math.min(vCoupon.discountValue, orderSubtotal) : vCoupon.discountValue;
    }

    sendSuccess(
      res,
      {
        valid: true,
        couponCode: vCoupon.couponCode,
        discountType: vCoupon.discountType,
        discountValue: vCoupon.discountValue,
        discountAmount,
        minOrderAmount,
        maxDiscountAmount: vCoupon.maxDiscountAmount,
        description: vCoupon.description,
      },
      `Promo code applied: Rs ${discountAmount.toLocaleString()} discount`,
      200
    );
  } catch (error: any) {
    sendError(res, 'VALIDATE_COUPON_FAILED', error.message, 500);
  }
}

export async function getActivePromotionsHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PricingRepository(companyCode);
    const data = await repo.getActivePromotions();
    sendSuccess(res, data, 'Active promotions retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_PROMOTIONS_FAILED', error.message, 500);
  }
}

export async function getTaxRulesHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PricingRepository(companyCode);
    const data = await repo.getTaxRules();
    sendSuccess(res, data, 'Tax rules retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_TAX_RULES_FAILED', error.message, 500);
  }
}
