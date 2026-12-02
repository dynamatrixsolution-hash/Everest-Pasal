// ==============================================================================
// EVEREST PASAL - SERVER-SIDE VENDOR-ISOLATED PROMO VALIDATION & ALLOCATION
// Validates coupons in PostgreSQL inside checkout transactions without altering
// read-only vendor.repository.ts or modules/pricing/*.
// ==============================================================================

import { query, execute } from '../../db.js';
import { OrderDomainError } from './order.errors.js';

export interface PromoEligibleItem {
  key: string; // e.g. cart_item_id or listing_variant_id
  listingVariantId: string;
  productId: string;
  categoryId?: string | null;
  merchantId: string;
  merchantName?: string;
  quantity: number;
  unitPrice: number;
}

export interface AppliedOrderPromo {
  couponCode: string;
  ownerType: 'VENDOR' | 'PLATFORM';
  merchantId: string | null;
  merchantName: string | null;
  discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
  discountValue: number;
  eligibleSubtotal: number;
  productDiscountAmount: number;
  shippingDiscountAmount: number;
  discountAmount: number;
  itemDiscounts: Map<string, number>;
  vendorDiscounts: Map<string, number>;
  relationalCouponId?: string;
  promotionId?: string | null;
  settingRowId?: string;
  settingGroup?: string;
  settingKey?: string;
  couponEntryId?: string;
}

function parseAmount(raw: unknown): number {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  const m = String(raw || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : 0;
}

function isDateExpired(rawExpiry: unknown): boolean {
  if (!rawExpiry) return false;
  const text = String(rawExpiry).trim();
  if (!text || text === '—' || text === '-' || /no\s*expiry|never|unlimited/i.test(text)) {
    return false;
  }
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }
  // Treat date-only / month-day strings as valid through end of that UTC day
  const endOfDay = new Date(parsed);
  if (
    endOfDay.getUTCHours() === 0 &&
    endOfDay.getUTCMinutes() === 0 &&
    endOfDay.getUTCSeconds() === 0
  ) {
    endOfDay.setUTCHours(23, 59, 59, 999);
  }
  return endOfDay.getTime() < Date.now();
}

export async function validateAndComputeOrderPromo(params: {
  companyCode: string;
  couponCode: string;
  customerId: string;
  items: PromoEligibleItem[];
  shippingAmount: number;
  lockForUpdate?: boolean;
}): Promise<AppliedOrderPromo> {
  const normalizedCode = String(params.couponCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    throw new OrderDomainError('COUPON_INVALID', 'Coupon code cannot be empty.', 400);
  }

  const cartMerchantIds = new Set(params.items.map((it) => it.merchantId));
  const lockClause = params.lockForUpdate ? 'FOR UPDATE' : '';

  // 1. Check persisted Vendor & Admin coupons in ep_system
  const settingRows = await query<{
    id: string;
    setting_group: string;
    setting_key: string;
    setting_value: string;
  }>(
    `SELECT id, setting_group, setting_key, setting_value
     FROM ep_system.tb_ep_system_company_setting_master
     WHERE company_code = $1
       AND setting_group IN ('VN_COUPONS', 'ADMIN_PROMOTIONS')
       AND active = true
     ${lockClause};`,
    [params.companyCode]
  );

  interface CandidateEntry {
    row: { id: string; setting_group: string; setting_key: string; setting_value: string };
    entry: any;
    ownerType: 'VENDOR' | 'PLATFORM';
    merchantId: string | null;
  }

  const candidates: CandidateEntry[] = [];
  for (const row of settingRows) {
    let parsed: any;
    try {
      parsed = JSON.parse(row.setting_value);
    } catch {
      continue;
    }
    if (!Array.isArray(parsed)) continue;
    for (const c of parsed) {
      if (String(c?.code || '').trim().toUpperCase() === normalizedCode) {
        const isVendor = row.setting_group === 'VN_COUPONS';
        const merchantId = isVendor ? row.setting_key : c.merchantId || null;
        candidates.push({
          row,
          entry: c,
          ownerType: merchantId ? 'VENDOR' : 'PLATFORM',
          merchantId,
        });
      }
    }
  }

  if (candidates.length > 0) {
    // Prefer an Active vendor coupon whose merchant is actually in the cart, then any Active coupon
    const activeInCart = candidates.find(
      (c) =>
        String(c.entry.status || 'Active').toLowerCase() === 'active' &&
        (c.ownerType === 'PLATFORM' || (c.merchantId && cartMerchantIds.has(c.merchantId)))
    );
    const anyActive = candidates.find(
      (c) => String(c.entry.status || 'Active').toLowerCase() === 'active'
    );
    const selected = activeInCart || anyActive || candidates[0];
    const c = selected.entry;

    const statusLower = String(c.status || 'Active').trim().toLowerCase();
    if (['expired', 'inactive', 'paused', 'disabled', 'cancelled'].includes(statusLower)) {
      throw new OrderDomainError(
        'COUPON_EXPIRED',
        `Promo code ${normalizedCode} is ${statusLower}.`,
        400
      );
    }
    if (['draft', 'scheduled'].includes(statusLower)) {
      throw new OrderDomainError(
        'COUPON_INVALID',
        `Promo code ${normalizedCode} is not active yet.`,
        400
      );
    }

    const expiryRaw = c.expiry ?? c.validity ?? c.validTo ?? null;
    if (isDateExpired(expiryRaw)) {
      throw new OrderDomainError('COUPON_EXPIRED', `Promo code ${normalizedCode} has expired.`, 400);
    }

    const used = Number(c.used ?? c.redemptions ?? 0);
    const limit = Number(c.limit ?? c.maxRedemptions ?? 0);
    if (limit > 0 && used >= limit) {
      throw new OrderDomainError(
        'COUPON_LIMIT_REACHED',
        `Promo code ${normalizedCode} has reached its maximum usage limit.`,
        400
      );
    }

    // Vendor isolation check
    let eligibleItems = params.items;
    if (selected.ownerType === 'VENDOR' && selected.merchantId) {
      eligibleItems = params.items.filter((it) => it.merchantId === selected.merchantId);
      if (eligibleItems.length === 0) {
        throw new OrderDomainError(
          'COUPON_VENDOR_MISMATCH',
          `Promo code ${normalizedCode} is only valid for products from its issuing vendor.`,
          400
        );
      }
    }

    // Optional product/category restrictions on coupon
    if (Array.isArray(c.productIds) && c.productIds.length > 0) {
      const allowedProducts = new Set(c.productIds.map(String));
      eligibleItems = eligibleItems.filter((it) => allowedProducts.has(it.productId));
      if (eligibleItems.length === 0) {
        throw new OrderDomainError(
          'COUPON_VENDOR_MISMATCH',
          `Promo code ${normalizedCode} does not apply to any selected products in your cart.`,
          400
        );
      }
    }
    if (Array.isArray(c.categoryIds) && c.categoryIds.length > 0) {
      const allowedCats = new Set(c.categoryIds.map(String));
      eligibleItems = eligibleItems.filter((it) => it.categoryId && allowedCats.has(it.categoryId));
      if (eligibleItems.length === 0) {
        throw new OrderDomainError(
          'COUPON_VENDOR_MISMATCH',
          `Promo code ${normalizedCode} does not apply to the product categories in your cart.`,
          400
        );
      }
    }

    const eligibleSubtotal =
      Math.round(
        eligibleItems.reduce((sum, it) => sum + Number(it.unitPrice) * Number(it.quantity), 0) * 100
      ) / 100;

    const minOrderAmount = parseAmount(c.minOrder ?? c.min_order ?? c.minOrderAmount ?? c.minSpendSub);
    if (minOrderAmount > 0 && eligibleSubtotal < minOrderAmount) {
      throw new OrderDomainError(
        'COUPON_MIN_ORDER',
        `Minimum eligible order of NPR ${minOrderAmount.toLocaleString()} required for ${normalizedCode}.`,
        400
      );
    }

    const discText = String(c.discount || c.discountLabel || '');
    const explicitType = String(c.discountType || '').toUpperCase();
    const isFreeShip =
      explicitType === 'FREE_SHIPPING' || /free\s*delivery|free\s*shipping/i.test(discText);
    const isPct =
      !isFreeShip &&
      (explicitType.includes('PERCENT') ||
        discText.includes('%') ||
        String(c.discountType || '').toLowerCase().includes('percent'));

    const discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING' = isFreeShip
      ? 'FREE_SHIPPING'
      : isPct
      ? 'PERCENTAGE'
      : 'FIXED';

    const rawVal =
      typeof c.discountValue === 'number' && c.discountValue > 0
        ? c.discountValue
        : parseAmount(discText);
    const maxCap = parseAmount(c.discountCap ?? c.maxDiscountAmount ?? c.discountSub);

    let productDiscountAmount = 0;
    let shippingDiscountAmount = 0;

    if (discountType === 'FREE_SHIPPING') {
      shippingDiscountAmount = Math.max(0, Math.round(params.shippingAmount * 100) / 100);
    } else if (discountType === 'PERCENTAGE') {
      let calc = Math.round(((eligibleSubtotal * rawVal) / 100) * 100) / 100;
      if (maxCap > 0 && calc > maxCap) calc = maxCap;
      productDiscountAmount = Math.min(eligibleSubtotal, Math.max(0, calc));
    } else {
      productDiscountAmount = Math.min(eligibleSubtotal, Math.max(0, Math.round(rawVal * 100) / 100));
    }

    const { itemDiscounts, vendorDiscounts } = allocateDiscountsAcrossItems(
      eligibleItems,
      eligibleSubtotal,
      productDiscountAmount
    );

    let merchantName: string | null = null;
    if (selected.merchantId) {
      const matched = eligibleItems.find((it) => it.merchantId === selected.merchantId);
      merchantName = matched?.merchantName || null;
      if (!merchantName) {
        const mRows = await query<{ merchant_name: string }>(
          `SELECT merchant_name FROM ep_merchant.tb_ep_merchant_vendor_merchant_master WHERE id = $1::uuid LIMIT 1;`,
          [selected.merchantId]
        );
        merchantName = mRows[0]?.merchant_name || null;
      }
    }

    return {
      couponCode: normalizedCode,
      ownerType: selected.ownerType,
      merchantId: selected.merchantId,
      merchantName,
      discountType,
      discountValue: discountType === 'FREE_SHIPPING' ? shippingDiscountAmount : rawVal,
      eligibleSubtotal,
      productDiscountAmount,
      shippingDiscountAmount,
      discountAmount: Math.round((productDiscountAmount + shippingDiscountAmount) * 100) / 100,
      itemDiscounts,
      vendorDiscounts,
      settingRowId: selected.row.id,
      settingGroup: selected.row.setting_group,
      settingKey: selected.row.setting_key,
      couponEntryId: c.id || undefined,
    };
  }

  // 2. Fallback: Check relational ep_pricing.tb_ep_pricing_coupon_coupon_master
  const dbRows = await query<any>(
    `SELECT c.*, p.id as promo_id, p.promotion_name, p.promotion_code,
            COALESCE(r.reward_type, 'PERCENTAGE') as discount_type,
            COALESCE(r.reward_value, 0) as discount_value,
            r.reward_json
     FROM ep_pricing.tb_ep_pricing_coupon_coupon_master c
     LEFT JOIN ep_pricing.tb_ep_pricing_promo_promotion_master p ON p.id = c.promotion_id
     LEFT JOIN ep_pricing.tb_ep_pricing_promo_promotion_reward_detail r ON r.promotion_id = p.id AND r.active = true
     WHERE c.company_code = $1
       AND UPPER(c.coupon_code) = UPPER($2)
       AND c.active = true
     LIMIT 1;`,
    [params.companyCode, normalizedCode]
  );

  const dbCoupon = dbRows[0];
  if (!dbCoupon) {
    throw new OrderDomainError(
      'COUPON_INVALID',
      `Promo code ${normalizedCode} is invalid or does not exist.`,
      400
    );
  }

  const now = Date.now();
  if (dbCoupon.valid_from && new Date(dbCoupon.valid_from).getTime() > now) {
    throw new OrderDomainError('COUPON_INVALID', `Promo code ${normalizedCode} is not active yet.`, 400);
  }
  if (dbCoupon.valid_to && new Date(dbCoupon.valid_to).getTime() < now) {
    throw new OrderDomainError('COUPON_EXPIRED', `Promo code ${normalizedCode} has expired.`, 400);
  }

  if (dbCoupon.max_redemptions || dbCoupon.max_per_customer) {
    const redRows = await query<{ total_used: number; customer_used: number }>(
      `SELECT
         COUNT(*)::int AS total_used,
         COUNT(*) FILTER (WHERE customer_id = $2::uuid)::int AS customer_used
       FROM ep_pricing.tb_ep_pricing_coupon_coupon_redemption_txn
       WHERE coupon_id = $1::uuid AND active = true;`,
      [dbCoupon.id, params.customerId]
    );
    const totalUsed = Number(redRows[0]?.total_used || 0);
    const customerUsed = Number(redRows[0]?.customer_used || 0);
    if (dbCoupon.max_redemptions && totalUsed >= Number(dbCoupon.max_redemptions)) {
      throw new OrderDomainError(
        'COUPON_LIMIT_REACHED',
        `Promo code ${normalizedCode} has reached its maximum usage limit.`,
        400
      );
    }
    if (dbCoupon.max_per_customer && customerUsed >= Number(dbCoupon.max_per_customer)) {
      throw new OrderDomainError(
        'COUPON_LIMIT_REACHED',
        `You have already reached the per-customer limit for ${normalizedCode}.`,
        400
      );
    }
  }

  const rewardJson = dbCoupon.reward_json && typeof dbCoupon.reward_json === 'object' ? dbCoupon.reward_json : {};
  const minOrderAmount = Number(rewardJson.minOrderAmount || 0);
  const maxDiscountAmount = rewardJson.maxDiscountAmount ? Number(rewardJson.maxDiscountAmount) : 0;
  const eligibleSubtotal =
    Math.round(
      params.items.reduce((sum, it) => sum + Number(it.unitPrice) * Number(it.quantity), 0) * 100
    ) / 100;

  if (minOrderAmount > 0 && eligibleSubtotal < minOrderAmount) {
    throw new OrderDomainError(
      'COUPON_MIN_ORDER',
      `Minimum order of NPR ${minOrderAmount.toLocaleString()} required for ${normalizedCode}.`,
      400
    );
  }

  const rawType = String(dbCoupon.discount_type || 'PERCENTAGE').toUpperCase();
  const discountValue = Number(dbCoupon.discount_value || 0);
  const discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING' = rawType.includes('SHIP')
    ? 'FREE_SHIPPING'
    : rawType.includes('PERCENT')
    ? 'PERCENTAGE'
    : 'FIXED';

  let productDiscountAmount = 0;
  let shippingDiscountAmount = 0;
  if (discountType === 'FREE_SHIPPING') {
    shippingDiscountAmount = Math.max(0, Math.round(params.shippingAmount * 100) / 100);
  } else if (discountType === 'PERCENTAGE') {
    let calc = Math.round(((eligibleSubtotal * discountValue) / 100) * 100) / 100;
    if (maxDiscountAmount > 0 && calc > maxDiscountAmount) calc = maxDiscountAmount;
    productDiscountAmount = Math.min(eligibleSubtotal, Math.max(0, calc));
  } else {
    productDiscountAmount = Math.min(eligibleSubtotal, Math.max(0, Math.round(discountValue * 100) / 100));
  }

  const { itemDiscounts, vendorDiscounts } = allocateDiscountsAcrossItems(
    params.items,
    eligibleSubtotal,
    productDiscountAmount
  );

  return {
    couponCode: normalizedCode,
    ownerType: 'PLATFORM',
    merchantId: null,
    merchantName: null,
    discountType,
    discountValue,
    eligibleSubtotal,
    productDiscountAmount,
    shippingDiscountAmount,
    discountAmount: Math.round((productDiscountAmount + shippingDiscountAmount) * 100) / 100,
    itemDiscounts,
    vendorDiscounts,
    relationalCouponId: dbCoupon.id,
    promotionId: dbCoupon.promotion_id || null,
  };
}

function allocateDiscountsAcrossItems(
  eligibleItems: PromoEligibleItem[],
  eligibleSubtotal: number,
  productDiscountAmount: number
): { itemDiscounts: Map<string, number>; vendorDiscounts: Map<string, number> } {
  const itemDiscounts = new Map<string, number>();
  const vendorDiscounts = new Map<string, number>();

  if (productDiscountAmount <= 0 || eligibleSubtotal <= 0 || eligibleItems.length === 0) {
    return { itemDiscounts, vendorDiscounts };
  }

  let allocatedSoFar = 0;
  eligibleItems.forEach((it, idx) => {
    const lineGross = Number(it.unitPrice) * Number(it.quantity);
    let share = 0;
    if (idx === eligibleItems.length - 1) {
      share = Math.max(0, Math.round((productDiscountAmount - allocatedSoFar) * 100) / 100);
    } else {
      share = Math.round((productDiscountAmount * (lineGross / eligibleSubtotal)) * 100) / 100;
      allocatedSoFar = Math.round((allocatedSoFar + share) * 100) / 100;
    }
    itemDiscounts.set(it.key, share);
    vendorDiscounts.set(
      it.merchantId,
      Math.round(((vendorDiscounts.get(it.merchantId) || 0) + share) * 100) / 100
    );
  });

  return { itemDiscounts, vendorDiscounts };
}

export async function markCouponUsedInTx(
  applied: AppliedOrderPromo,
  orderId: string,
  customerId: string,
  companyCode: string = 'EP_NEPAL'
): Promise<void> {
  if (applied.relationalCouponId) {
    await execute(
      `INSERT INTO ep_pricing.tb_ep_pricing_coupon_coupon_redemption_txn (
        id, company_code, fiscal_year_code, coupon_id, customer_id, order_id,
        redeemed_at, discount_amount, active, publish
      ) VALUES (
        gen_random_uuid(), $1, 'FY2026-27', $2::uuid, $3::uuid, $4::uuid,
        clock_timestamp(), $5, true, false
      );`,
      [companyCode, applied.relationalCouponId, customerId, orderId, applied.discountAmount]
    );
    return;
  }

  if (applied.settingRowId) {
    const rows = await query<{ setting_value: string }>(
      `SELECT setting_value FROM ep_system.tb_ep_system_company_setting_master WHERE id = $1::uuid FOR UPDATE;`,
      [applied.settingRowId]
    );
    if (rows[0]?.setting_value) {
      const list = JSON.parse(rows[0].setting_value);
      if (Array.isArray(list)) {
        const updated = list.map((c: any) => {
          const matchesId = applied.couponEntryId && c.id === applied.couponEntryId;
          const matchesCode = String(c?.code || '').trim().toUpperCase() === applied.couponCode;
          if (matchesId || (!applied.couponEntryId && matchesCode)) {
            if (typeof c.redemptions === 'number' && c.used === undefined) {
              return { ...c, redemptions: Number(c.redemptions || 0) + 1 };
            }
            return { ...c, used: Number(c.used || 0) + 1 };
          }
          return c;
        });
        await execute(
          `UPDATE ep_system.tb_ep_system_company_setting_master
           SET setting_value = $1, updated_at = clock_timestamp()
           WHERE id = $2::uuid;`,
          [JSON.stringify(updated), applied.settingRowId]
        );
      }
    }
  }
}
