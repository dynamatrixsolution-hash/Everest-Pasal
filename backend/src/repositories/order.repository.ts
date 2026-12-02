// ==============================================================================
// EVEREST PASAL - ORDER REPOSITORY
// Transactional order creation with multi-vendor split orders in PostgreSQL 18
// ==============================================================================

import crypto from 'node:crypto';
import { query, execute, withTransaction } from '../db.js';
import { InventoryRepository } from './inventory.repository.js';
import { OrderDomainError } from './../modules/orders/order.errors.js';
import {
  validateAndComputeOrderPromo,
  markCouponUsedInTx,
  AppliedOrderPromo,
} from '../modules/orders/order-promo.helper.js';

export interface CheckoutInput {
  customerId: string;
  actorUserId: string;
  cartId: string;
  idempotencyKey?: string;
  addressId?: string;
  newAddress?: {
    addressType?: string;
    recipientName: string;
    recipientPhone?: string;
    phoneNo?: string;
    addressLine1: string;
    addressLine2?: string;
    city?: string;
    cityName?: string;
    cityCode?: string;
    stateProvince?: string;
    provinceName?: string;
    postalCode?: string;
    isDefault?: boolean;
  };
  recipientName?: string;
  recipientPhone?: string;
  addressLine1?: string;
  addressLine2?: string;
  cityName?: string;
  provinceName?: string;
  postalCode?: string;
  paymentMethod: string;
  couponCode?: string;
  selectedItemIds?: string[];
  notes?: string;
}

export interface CheckoutTransactionResult {
  order: any;
  replayed: boolean;
  checkedOutCartItemIds: string[];
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const NON_CANCELLABLE_ORDER_STATUSES = new Set([
  'SHIPPED',
  'PARTIALLY_SHIPPED',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'COMPLETED',
  'CANCELLED',
  'REFUNDED',
  'RETURNED',
]);

const NON_CANCELLABLE_FULFILLMENT_STATUSES = new Set([
  'SHIPPED',
  'PARTIALLY_SHIPPED',
  'DISPATCHED',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'COMPLETED',
  'FULFILLED',
]);

export class OrderRepository {
  private companyCode: string;

  constructor(companyCode: string = 'EP_NEPAL') {
    this.companyCode = companyCode;
  }

  private hashIdempotencyKey(customerId: string, key: string): string {
    const digest = crypto
      .createHash('sha256')
      .update(`${this.companyCode}:${customerId}:${key}`)
      .digest('hex')
      .slice(0, 44);
    return `chk_${digest}`;
  }

  private async ensurePaymentProviderId(providerCode: string): Promise<string> {
    const normalized = String(providerCode || 'COD').trim().toUpperCase();
    const existing = await query<{ id: string }>(
      `SELECT id
       FROM ep_payment.tb_ep_payment_provider_provider_master
       WHERE company_code = $1 AND UPPER(provider_code) = UPPER($2) AND active = true
       LIMIT 1;`,
      [this.companyCode, normalized]
    );
    if (existing[0]?.id) return existing[0].id;

    const providerType = normalized === 'COD' ? 'CASH_ON_DELIVERY' : 'DIGITAL_WALLET';
    const inserted = await query<{ id: string }>(
      `INSERT INTO ep_payment.tb_ep_payment_provider_provider_master (
        id, company_code, provider_code, provider_name, provider_type,
        supports_refund, supports_webhook, active, publish
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, $4, true, $5, true, false
      )
      ON CONFLICT (company_code, provider_code)
      DO UPDATE SET active = true, updated_at = clock_timestamp()
      RETURNING id;`,
      [this.companyCode, normalized, normalized, providerType, normalized !== 'COD']
    );
    return inserted[0].id;
  }

  async createOrderFromCart(input: CheckoutInput): Promise<CheckoutTransactionResult> {
    const inventoryRepo = new InventoryRepository(this.companyCode);
    const fiscalYear = 'FY2026-27';
    const paymentGateway = String(input.paymentMethod || 'COD').trim().toUpperCase() || 'COD';
    const trimmedIdemKey = input.idempotencyKey ? input.idempotencyKey.trim() : '';

    return withTransaction(async () => {
      // 1. Transactional Idempotency Replay Check (supports header & body fallback)
      let idemSettingKey: string | null = null;
      if (trimmedIdemKey) {
        idemSettingKey = this.hashIdempotencyKey(input.customerId, trimmedIdemKey);
        const idemRows = await query<{ setting_value: string }>(
          `SELECT setting_value
           FROM ep_system.tb_ep_system_company_setting_master
           WHERE company_code = $1
             AND setting_group = 'CHECKOUT_IDEMPOTENCY'
             AND setting_key = $2
             AND active = true
           FOR UPDATE;`,
          [this.companyCode, idemSettingKey]
        );
        if (idemRows[0]?.setting_value) {
          try {
            const parsed = JSON.parse(idemRows[0].setting_value);
            if (parsed?.orderId && Number(parsed.expiresAt || 0) > Date.now()) {
              const existingOrder = await this.getOrderById(parsed.orderId, input.customerId);
              if (existingOrder) {
                return {
                  order: existingOrder,
                  replayed: true,
                  checkedOutCartItemIds: [],
                };
              }
            }
          } catch {
            // ignore malformed idempotency record
          }
        }
      }

      // 2. Delivery Address Ownership Validation / Persistence
      let addrSnapshot: {
        recipientName: string;
        recipientPhone: string;
        addressLine1: string;
        addressLine2: string | null;
        cityName: string;
        provinceName: string | null;
        postalCode: string | null;
      };

      if (input.addressId) {
        if (!UUID_REGEX.test(input.addressId)) {
          throw new OrderDomainError('ADDRESS_INVALID', 'Invalid delivery address identifier.', 400);
        }
        const addrRows = await query<any>(
          `SELECT *
           FROM ep_customer.tb_ep_customer_address_address_detail
           WHERE company_code = $1
             AND id = $2::uuid
             AND customer_id = $3::uuid
             AND active = true
           LIMIT 1;`,
          [this.companyCode, input.addressId, input.customerId]
        );
        const addr = addrRows[0];
        if (!addr) {
          throw new OrderDomainError(
            'ADDRESS_NOT_FOUND',
            'Selected delivery address was not found or does not belong to your account.',
            400
          );
        }
        addrSnapshot = {
          recipientName: addr.recipient_name,
          recipientPhone: addr.recipient_phone,
          addressLine1: addr.address_line1,
          addressLine2: addr.address_line2 || null,
          cityName: addr.city_code || 'Kathmandu',
          provinceName: input.provinceName || null,
          postalCode: addr.postal_code || null,
        };
      } else if (input.newAddress) {
        const na = input.newAddress;
        const recipientName = String(na.recipientName || '').trim();
        const recipientPhone = String(na.recipientPhone || na.phoneNo || '').trim();
        const addressLine1 = String(na.addressLine1 || '').trim();
        const cityCode = String(na.cityCode || na.cityName || na.city || '').trim();
        if (!recipientName || !recipientPhone || !addressLine1 || !cityCode) {
          throw new OrderDomainError(
            'ADDRESS_INVALID',
            'New delivery address requires recipientName, recipientPhone, addressLine1, and city.',
            400
          );
        }
        if (na.isDefault) {
          await execute(
            `UPDATE ep_customer.tb_ep_customer_address_address_detail
             SET is_default = false, updated_at = clock_timestamp()
             WHERE company_code = $1 AND customer_id = $2::uuid AND active = true;`,
            [this.companyCode, input.customerId]
          );
        }
        const insertedAddr = await query<any>(
          `INSERT INTO ep_customer.tb_ep_customer_address_address_detail (
            id, company_code, customer_id, address_type, recipient_name, recipient_phone,
            address_line1, address_line2, city_code, postal_code, is_default, active, publish
          ) VALUES (
            gen_random_uuid(), $1, $2::uuid, $3, $4, $5,
            $6, $7, $8, $9, $10, true, false
          ) RETURNING *;`,
          [
            this.companyCode,
            input.customerId,
            na.addressType || 'SHIPPING',
            recipientName,
            recipientPhone,
            addressLine1,
            na.addressLine2 || na.stateProvince || na.provinceName || null,
            cityCode,
            na.postalCode || null,
            na.isDefault ?? false,
          ]
        );
        const created = insertedAddr[0];
        addrSnapshot = {
          recipientName: created.recipient_name,
          recipientPhone: created.recipient_phone,
          addressLine1: created.address_line1,
          addressLine2: created.address_line2 || null,
          cityName: created.city_code || cityCode,
          provinceName: na.provinceName || na.stateProvince || null,
          postalCode: created.postal_code || null,
        };
      } else if (input.addressLine1 && input.recipientName) {
        addrSnapshot = {
          recipientName: String(input.recipientName).trim(),
          recipientPhone: String(input.recipientPhone || '9800000000').trim(),
          addressLine1: String(input.addressLine1).trim(),
          addressLine2: input.addressLine2 ? String(input.addressLine2).trim() : null,
          cityName: String(input.cityName || 'Kathmandu').trim(),
          provinceName: input.provinceName ? String(input.provinceName).trim() : null,
          postalCode: input.postalCode ? String(input.postalCode).trim() : null,
        };
      } else {
        const defaultAddrRows = await query<any>(
          `SELECT *
           FROM ep_customer.tb_ep_customer_address_address_detail
           WHERE company_code = $1 AND customer_id = $2::uuid AND active = true
           ORDER BY is_default DESC, created_at DESC
           LIMIT 1;`,
          [this.companyCode, input.customerId]
        );
        const defAddr = defaultAddrRows[0];
        if (!defAddr) {
          throw new OrderDomainError(
            'ADDRESS_REQUIRED',
            'A delivery address is required to place an order.',
            400
          );
        }
        addrSnapshot = {
          recipientName: defAddr.recipient_name,
          recipientPhone: defAddr.recipient_phone,
          addressLine1: defAddr.address_line1,
          addressLine2: defAddr.address_line2 || null,
          cityName: defAddr.city_code || 'Kathmandu',
          provinceName: null,
          postalCode: defAddr.postal_code || null,
        };
      }

      // 3. Fetch active cart items with merchant & pricing context
      const allCartItems = await query<any>(
        `SELECT
           ci.id as cart_item_id,
           ci.quantity::numeric as quantity,
           ci.unit_price_snapshot,
           lv.id as listing_variant_id,
           lv.seller_sku,
           lv.listing_id,
           lv.variant_id,
           l.merchant_id,
           l.product_id,
           p.product_name,
           p.category_id,
           COALESCE(NULLIF(m.merchant_name, ''), NULLIF(st.store_name, ''), 'Everest Direct') as merchant_name,
           COALESCE(pr.sale_price, pr.list_price, ci.unit_price_snapshot, 100)::numeric as unit_price
         FROM ep_commerce.tb_ep_commerce_cart_cart_item_detail ci
         JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.id = ci.listing_variant_id
         JOIN ep_merchant.tb_ep_merchant_prd_listing_master l ON l.id = lv.listing_id
         JOIN ep_catalog.tb_ep_catalog_prd_product_master p ON p.id = l.product_id
         LEFT JOIN ep_merchant.tb_ep_merchant_vendor_merchant_master m ON m.id = l.merchant_id
         LEFT JOIN ep_merchant.tb_ep_merchant_store_store_master st ON st.id = l.store_id
         LEFT JOIN LATERAL (
           SELECT sale_price, list_price
           FROM ep_pricing.tb_ep_pricing_price_product_price_detail pr
           WHERE pr.listing_variant_id = lv.id AND pr.active = true
           ORDER BY pr.updated_at DESC NULLS LAST, pr.created_at DESC
           LIMIT 1
         ) pr ON true
         WHERE ci.company_code = $1 AND ci.cart_id = $2::uuid AND ci.active = true
         ORDER BY ci.created_at ASC;`,
        [this.companyCode, input.cartId]
      );

      let cartItems = allCartItems;
      if (Array.isArray(input.selectedItemIds)) {
        if (input.selectedItemIds.length === 0) {
          throw new OrderDomainError(
            'EMPTY_SELECTION',
            'Please select at least one cart item to checkout.',
            400
          );
        }
        const selectedSet = new Set(input.selectedItemIds.map(String));
        cartItems = allCartItems.filter((it) => selectedSet.has(String(it.cart_item_id)));
        if (cartItems.length === 0) {
          throw new OrderDomainError(
            'EMPTY_SELECTION',
            'None of the selected items were found in your active cart.',
            400
          );
        }
      }

      if (cartItems.length === 0) {
        throw new OrderDomainError('EMPTY_CART', 'Your shopping cart is empty.', 400);
      }

      // 4. Pre-allocate Order ID & Reserve Inventory (throws InsufficientStockError 409 on shortage)
      const orderId = crypto.randomUUID();
      const orderNo = `ORD-${Date.now().toString().slice(-8)}-${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;

      await inventoryRepo.checkAndReserveForOrder(
        cartItems.map((it) => ({
          listingVariantId: it.listing_variant_id,
          variantId: it.variant_id,
          merchantId: it.merchant_id,
          listingId: it.listing_id,
          productId: it.product_id,
          productName: it.product_name,
          quantity: Number(it.quantity),
        })),
        orderId
      );

      // 5. Server-side Promo Validation & Financial Calculation (13% Nepal VAT-inclusive preserved)
      const subtotal =
        Math.round(
          cartItems.reduce((acc, it) => acc + Number(it.unit_price) * Number(it.quantity), 0) * 100
        ) / 100;
      const baseShippingAmount = 100.0;

      let appliedPromo: AppliedOrderPromo | null = null;
      if (input.couponCode && String(input.couponCode).trim()) {
        appliedPromo = await validateAndComputeOrderPromo({
          companyCode: this.companyCode,
          couponCode: String(input.couponCode).trim(),
          customerId: input.customerId,
          items: cartItems.map((it) => ({
            key: it.cart_item_id,
            listingVariantId: it.listing_variant_id,
            productId: it.product_id,
            categoryId: it.category_id || null,
            merchantId: it.merchant_id,
            merchantName: it.merchant_name,
            quantity: Number(it.quantity),
            unitPrice: Number(it.unit_price),
          })),
          shippingAmount: baseShippingAmount,
          lockForUpdate: true,
        });
      }

      const productDiscount = appliedPromo ? appliedPromo.productDiscountAmount : 0;
      const shippingDiscount = appliedPromo ? appliedPromo.shippingDiscountAmount : 0;
      const discountAmount = appliedPromo ? appliedPromo.discountAmount : 0;
      const effectiveShipping = Math.max(0, Math.round((baseShippingAmount - shippingDiscount) * 100) / 100);

      // 13% VAT-inclusive calculation preserved on net merchandise total
      const netTaxInclusive = Math.max(0, Math.round((subtotal - productDiscount) * 100) / 100);
      const taxAmount = Math.round((netTaxInclusive - netTaxInclusive / 1.13) * 100) / 100;
      const grandTotal = Math.max(0, Math.round((netTaxInclusive + effectiveShipping) * 100) / 100);

      const initialOrderStatus = paymentGateway === 'COD' ? 'CONFIRMED' : 'PENDING_PAYMENT';
      const initialPaymentStatus = 'PENDING';
      const initialFulfillmentStatus = 'UNFULFILLED';

      // 6. Create Order Master
      const orderRows = await query<any>(
        `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_master (
          id, company_code, fiscal_year_code, order_no, customer_id, currency_code,
          order_status, payment_status, fulfillment_status, subtotal_amount,
          discount_amount, shipping_amount, tax_amount, grand_total, placed_at,
          active, publish, created_by, updated_by
        ) VALUES (
          $1::uuid, $2, $3, $4, $5::uuid, 'NPR',
          $6, $7, $8, $9,
          $10, $11, $12, $13, clock_timestamp(),
          true, false, $14::uuid, $14::uuid
        ) RETURNING *;`,
        [
          orderId,
          this.companyCode,
          fiscalYear,
          orderNo,
          input.customerId,
          initialOrderStatus,
          initialPaymentStatus,
          initialFulfillmentStatus,
          subtotal,
          discountAmount,
          effectiveShipping,
          taxAmount,
          grandTotal,
          input.actorUserId,
        ]
      );
      const order = orderRows[0];

      // 7. Save Order Address Snapshot
      await execute(
        `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_address_snapshot (
          id, company_code, fiscal_year_code, order_id, address_type,
          recipient_name, recipient_phone, address_line1, address_line2,
          city_name, province_name, country_code, postal_code, active, publish
        ) VALUES (
          gen_random_uuid(), $1, $2, $3::uuid, 'SHIPPING',
          $4, $5, $6, $7,
          $8, $9, 'NPL', $10, true, false
        );`,
        [
          this.companyCode,
          fiscalYear,
          order.id,
          addrSnapshot.recipientName,
          addrSnapshot.recipientPhone,
          addrSnapshot.addressLine1,
          addrSnapshot.addressLine2,
          addrSnapshot.cityName,
          addrSnapshot.provinceName,
          addrSnapshot.postalCode,
        ]
      );

      // 8. Group items by merchant for multi-vendor split orders
      const merchantMap = new Map<string, any[]>();
      for (const item of cartItems) {
        const list = merchantMap.get(item.merchant_id) || [];
        list.push(item);
        merchantMap.set(item.merchant_id, list);
      }

      for (const [merchantId, items] of merchantMap.entries()) {
        const merchantOrderNo = `MO-${orderNo}-${merchantId.slice(0, 6)}`;
        const merchantSubtotal =
          Math.round(
            items.reduce((acc, it) => acc + Number(it.unit_price) * Number(it.quantity), 0) * 100
          ) / 100;
        const merchantDiscount = appliedPromo?.vendorDiscounts.get(merchantId) || 0;
        const merchantNet = Math.max(0, Math.round((merchantSubtotal - merchantDiscount) * 100) / 100);
        const merchantTax = Math.round((merchantNet - merchantNet / 1.13) * 100) / 100;

        const merchOrderRows = await query<any>(
          `INSERT INTO ep_commerce.tb_ep_commerce_ord_merchant_order_master (
            id, company_code, fiscal_year_code, order_id, merchant_id, merchant_order_no,
            status, subtotal_amount, discount_amount, tax_amount, total_amount,
            active, publish, created_by, updated_by
          ) VALUES (
            gen_random_uuid(), $1, $2, $3::uuid, $4::uuid, $5,
            $6, $7, $8, $9, $10,
            true, false, $11::uuid, $11::uuid
          ) RETURNING id;`,
          [
            this.companyCode,
            fiscalYear,
            order.id,
            merchantId,
            merchantOrderNo,
            initialOrderStatus,
            merchantSubtotal,
            merchantDiscount,
            merchantTax,
            merchantNet,
            input.actorUserId,
          ]
        );
        const merchantOrderId = merchOrderRows[0].id;

        for (const item of items) {
          const lineGross = Number(item.unit_price) * Number(item.quantity);
          const itemDiscount = appliedPromo?.itemDiscounts.get(item.cart_item_id) || 0;
          const lineNet = Math.max(0, Math.round((lineGross - itemDiscount) * 100) / 100);
          const itemTax = Math.round((lineNet - lineNet / 1.13) * 100) / 100;

          const itemRows = await query<{ id: string }>(
            `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_item_detail (
              id, company_code, fiscal_year_code, order_id, merchant_order_id, merchant_id,
              product_id, variant_id, listing_variant_id, product_name_snapshot,
              sku_snapshot, quantity, unit_price, discount_amount, tax_amount, line_total,
              active, publish, created_by
            ) VALUES (
              gen_random_uuid(), $1, $2, $3::uuid, $4::uuid, $5::uuid,
              $6::uuid, $7::uuid, $8::uuid, $9,
              $10, $11, $12, $13, $14, $15,
              true, false, $16::uuid
            ) RETURNING id;`,
            [
              this.companyCode,
              fiscalYear,
              order.id,
              merchantOrderId,
              merchantId,
              item.product_id,
              item.variant_id,
              item.listing_variant_id,
              item.product_name,
              item.seller_sku,
              item.quantity,
              item.unit_price,
              itemDiscount,
              itemTax,
              lineNet,
              input.actorUserId,
            ]
          );

          if (itemDiscount > 0 && appliedPromo) {
            await execute(
              `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_discount_detail (
                id, company_code, fiscal_year_code, order_id, order_item_id,
                discount_type, promotion_id, coupon_id, discount_amount, active, publish
              ) VALUES (
                gen_random_uuid(), $1, $2, $3::uuid, $4::uuid,
                $5, $6::uuid, $7::uuid, $8, true, false
              );`,
              [
                this.companyCode,
                fiscalYear,
                order.id,
                itemRows[0].id,
                appliedPromo.discountType,
                appliedPromo.promotionId || null,
                appliedPromo.relationalCouponId || null,
                itemDiscount,
              ]
            );
          }
        }
      }

      // 9. Shipping Charge Detail & Shipping/Order-level Discount + Notes
      await execute(
        `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_charge_detail (
          id, company_code, fiscal_year_code, order_id, charge_type,
          charge_amount, tax_amount, active, publish
        ) VALUES (
          gen_random_uuid(), $1, $2, $3::uuid, 'SHIPPING',
          $4, 0, true, false
        );`,
        [this.companyCode, fiscalYear, order.id, effectiveShipping]
      );

      if (appliedPromo && shippingDiscount > 0) {
        await execute(
          `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_discount_detail (
            id, company_code, fiscal_year_code, order_id, order_item_id,
            discount_type, promotion_id, coupon_id, discount_amount, active, publish
          ) VALUES (
            gen_random_uuid(), $1, $2, $3::uuid, NULL,
            'FREE_SHIPPING', $4::uuid, $5::uuid, $6, true, false
          );`,
          [
            this.companyCode,
            fiscalYear,
            order.id,
            appliedPromo.promotionId || null,
            appliedPromo.relationalCouponId || null,
            shippingDiscount,
          ]
        );
      }

      if (appliedPromo) {
        await execute(
          `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_note_detail (
            id, company_code, order_id, note_type, note_text, visibility, active, publish, created_by
          ) VALUES (
            gen_random_uuid(), $1, $2::uuid, 'COUPON', $3, 'CUSTOMER', true, false, $4::uuid
          );`,
          [this.companyCode, order.id, appliedPromo.couponCode, input.actorUserId]
        );
        await markCouponUsedInTx(appliedPromo, order.id, input.customerId, this.companyCode);
      }

      if (input.notes && String(input.notes).trim()) {
        await execute(
          `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_note_detail (
            id, company_code, order_id, note_type, note_text, visibility, active, publish, created_by
          ) VALUES (
            gen_random_uuid(), $1, $2::uuid, 'CUSTOMER_NOTE', $3, 'PUBLIC', true, false, $4::uuid
          );`,
          [this.companyCode, order.id, String(input.notes).trim(), input.actorUserId]
        );
      }

      // 10. Ensure Payment Provider & Create Payment Intent
      const providerId = await this.ensurePaymentProviderId(paymentGateway);
      const intentNo = `PI_${Date.now().toString().slice(-8)}_${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;
      await execute(
        `INSERT INTO ep_payment.tb_ep_payment_intent_payment_intent_master (
          id, company_code, fiscal_year_code, payment_intent_no, order_id, customer_id,
          provider_id, amount, currency_code, status, expires_at, active, publish
        ) VALUES (
          gen_random_uuid(), $1, $2, $3, $4::uuid, $5::uuid,
          $6::uuid, $7, 'NPR', 'REQUIRES_PAYMENT_METHOD', $8, true, false
        );`,
        [
          this.companyCode,
          fiscalYear,
          intentNo,
          order.id,
          input.customerId,
          providerId,
          grandTotal,
          new Date(Date.now() + 24 * 60 * 60 * 1000),
        ]
      );

      // 11. Persist Checkout Idempotency Record inside Transaction
      if (idemSettingKey) {
        const recordPayload = JSON.stringify({
          orderId: order.id,
          orderNumber: order.order_no,
          createdAt: Date.now(),
          expiresAt: Date.now() + 5 * 60 * 1000,
        });
        await execute(
          `INSERT INTO ep_system.tb_ep_system_company_setting_master (
            id, company_code, setting_group, setting_key, setting_value,
            value_type, is_sensitive, active, publish
          ) VALUES (
            gen_random_uuid(), $1, 'CHECKOUT_IDEMPOTENCY', $2, $3,
            'JSON', false, true, false
          )
          ON CONFLICT (company_code, setting_group, setting_key)
          DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = clock_timestamp(), active = true;`,
          [this.companyCode, idemSettingKey, recordPayload]
        );
      }

      const fullOrder = await this.getOrderById(order.id, input.customerId);
      return {
        order: fullOrder || order,
        replayed: false,
        checkedOutCartItemIds: cartItems.map((it) => String(it.cart_item_id)),
      };
    });
  }

  /**
   * Soft-deactivate ONLY the checked-out cart items (called post-commit).
   */
  async deactivateCartItems(cartId: string, cartItemIds: string[]): Promise<void> {
    if (!cartItemIds || cartItemIds.length === 0) return;
    await execute(
      `UPDATE ep_commerce.tb_ep_commerce_cart_cart_item_detail
       SET active = false, publish = false, updated_at = clock_timestamp()
       WHERE company_code = $1 AND cart_id = $2::uuid AND id = ANY($3::uuid[]) AND active = true;`,
      [this.companyCode, cartId, cartItemIds]
    );
  }

  private async hydrateOrders(orders: any[]): Promise<any[]> {
    if (!orders || orders.length === 0) return [];
    const orderIds = orders.map((o) => o.id);

    const [
      itemRows,
      addrRows,
      vendorOrderRows,
      paymentRows,
      noteRows,
      cancelRows,
      refundRows,
      customerRows,
    ] = await Promise.all([
      query<any>(
        `SELECT oi.*,
                COALESCE(NULLIF(m.merchant_name, ''), NULLIF(st.store_name, ''), 'Everest Direct') AS merchant_name,
                (
                  SELECT med.media_url
                  FROM ep_catalog.tb_ep_catalog_media_product_media_detail med
                  WHERE med.product_id = oi.product_id AND med.active = true
                  ORDER BY med.is_primary DESC, med.sort_order ASC
                  LIMIT 1
                ) AS image_url
         FROM ep_commerce.tb_ep_commerce_ord_order_item_detail oi
         LEFT JOIN ep_merchant.tb_ep_merchant_vendor_merchant_master m ON m.id = oi.merchant_id
         LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.id = oi.listing_variant_id
         LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_master l ON l.id = lv.listing_id
         LEFT JOIN ep_merchant.tb_ep_merchant_store_store_master st ON st.id = l.store_id
         WHERE oi.company_code = $1 AND oi.order_id = ANY($2::uuid[]) AND oi.active = true
         ORDER BY oi.created_at ASC;`,
        [this.companyCode, orderIds]
      ),
      query<any>(
        `SELECT *
         FROM ep_commerce.tb_ep_commerce_ord_order_address_snapshot
         WHERE company_code = $1 AND order_id = ANY($2::uuid[]) AND active = true
         ORDER BY created_at ASC;`,
        [this.companyCode, orderIds]
      ),
      query<any>(
        `SELECT mo.*,
                COALESCE(NULLIF(m.merchant_name, ''), 'Everest Direct') AS merchant_name,
                m.tax_no AS merchant_tax_no,
                (
                  SELECT st.store_name
                  FROM ep_merchant.tb_ep_merchant_store_store_master st
                  WHERE st.merchant_id = mo.merchant_id AND st.active = true
                  ORDER BY st.created_at ASC
                  LIMIT 1
                ) AS store_name
         FROM ep_commerce.tb_ep_commerce_ord_merchant_order_master mo
         LEFT JOIN ep_merchant.tb_ep_merchant_vendor_merchant_master m ON m.id = mo.merchant_id
         WHERE mo.company_code = $1 AND mo.order_id = ANY($2::uuid[]) AND mo.active = true
         ORDER BY mo.created_at ASC;`,
        [this.companyCode, orderIds]
      ),
      query<any>(
        `SELECT pi.order_id,
                pi.payment_intent_no,
                pi.status AS intent_status,
                pi.amount,
                pp.provider_code,
                pp.provider_name,
                txn.id AS transaction_id,
                txn.provider_transaction_id,
                txn.status AS txn_status
         FROM ep_payment.tb_ep_payment_intent_payment_intent_master pi
         LEFT JOIN ep_payment.tb_ep_payment_provider_provider_master pp ON pp.id = pi.provider_id
         LEFT JOIN LATERAL (
           SELECT id, provider_transaction_id, status
           FROM ep_payment.tb_ep_payment_txn_payment_transaction_txn t
           WHERE t.payment_intent_id = pi.id AND t.active = true
           ORDER BY t.created_at DESC
           LIMIT 1
         ) txn ON true
         WHERE pi.company_code = $1 AND pi.order_id = ANY($2::uuid[]) AND pi.active = true
         ORDER BY pi.created_at DESC;`,
        [this.companyCode, orderIds]
      ),
      query<any>(
        `SELECT order_id, note_type, note_text
         FROM ep_commerce.tb_ep_commerce_ord_order_note_detail
         WHERE company_code = $1 AND order_id = ANY($2::uuid[]) AND note_type = 'COUPON' AND active = true
         ORDER BY created_at DESC;`,
        [this.companyCode, orderIds]
      ),
      query<any>(
        `SELECT order_id, reason_code, reason_text, approved_at, created_at
         FROM ep_commerce.tb_ep_commerce_ord_order_cancellation_txn
         WHERE company_code = $1 AND order_id = ANY($2::uuid[]) AND active = true
         ORDER BY created_at DESC;`,
        [this.companyCode, orderIds]
      ),
      query<any>(
        `SELECT order_id, status, amount, refund_no
         FROM ep_payment.tb_ep_payment_refund_refund_master
         WHERE company_code = $1 AND order_id = ANY($2::uuid[]) AND active = true
         ORDER BY requested_at DESC;`,
        [this.companyCode, orderIds]
      ),
      query<any>(
        `SELECT c.id AS customer_id, c.user_id, c.first_name, c.last_name,
                u.display_name, u.email, u.mobile_no
         FROM ep_customer.tb_ep_customer_profile_customer_master c
         LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = c.user_id
         WHERE c.id = ANY($1::uuid[]);`,
        [Array.from(new Set(orders.map((o) => o.customer_id)))]
      ),
    ]);

    const itemsByOrder = new Map<string, any[]>();
    for (const it of itemRows) {
      const list = itemsByOrder.get(it.order_id) || [];
      list.push(it);
      itemsByOrder.set(it.order_id, list);
    }

    const addrByOrder = new Map<string, any>();
    for (const a of addrRows) {
      if (!addrByOrder.has(a.order_id)) addrByOrder.set(a.order_id, a);
    }

    const voByOrder = new Map<string, any[]>();
    for (const vo of vendorOrderRows) {
      const list = voByOrder.get(vo.order_id) || [];
      list.push(vo);
      voByOrder.set(vo.order_id, list);
    }

    const payByOrder = new Map<string, any>();
    for (const p of paymentRows) {
      if (!payByOrder.has(p.order_id)) payByOrder.set(p.order_id, p);
    }

    const couponByOrder = new Map<string, string>();
    for (const n of noteRows) {
      if (!couponByOrder.has(n.order_id)) couponByOrder.set(n.order_id, n.note_text);
    }

    const cancelByOrder = new Map<string, any>();
    for (const c of cancelRows) {
      if (!cancelByOrder.has(c.order_id)) cancelByOrder.set(c.order_id, c);
    }

    const refundByOrder = new Map<string, any>();
    for (const r of refundRows) {
      if (!refundByOrder.has(r.order_id)) refundByOrder.set(r.order_id, r);
    }

    const custById = new Map<string, any>();
    for (const c of customerRows) {
      custById.set(c.customer_id, c);
    }

    return orders.map((o) => ({
      ...o,
      items: itemsByOrder.get(o.id) || [],
      address: addrByOrder.get(o.id) || null,
      vendorOrders: voByOrder.get(o.id) || [],
      payment: payByOrder.get(o.id) || null,
      couponCode: couponByOrder.get(o.id) || null,
      cancellation: cancelByOrder.get(o.id) || null,
      refund: refundByOrder.get(o.id) || null,
      customerProfile: custById.get(o.customer_id) || null,
    }));
  }

  async getCustomerOrders(customerId: string): Promise<any[]> {
    const orders = await query<any>(
      `SELECT *
       FROM ep_commerce.tb_ep_commerce_ord_order_master
       WHERE company_code = $1 AND customer_id = $2::uuid AND active = true
       ORDER BY placed_at DESC;`,
      [this.companyCode, customerId]
    );
    return this.hydrateOrders(orders);
  }

  async getOrderById(orderId: string, customerId?: string): Promise<any | null> {
    const orderRows = await query<any>(
      `SELECT *
       FROM ep_commerce.tb_ep_commerce_ord_order_master
       WHERE company_code = $1
         AND (id::text = $2 OR UPPER(order_no) = UPPER($2))
         AND active = true
       LIMIT 1;`,
      [this.companyCode, String(orderId || '').trim()]
    );

    if (orderRows.length === 0) return null;
    const order = orderRows[0];

    if (customerId && order.customer_id !== customerId) {
      throw new OrderDomainError(
        'FORBIDDEN',
        'You do not have permission to access this order.',
        403
      );
    }

    const hydrated = await this.hydrateOrders([order]);
    return hydrated[0] || null;
  }

  async getVendorFulfillmentUnits(merchantId: string, status?: string): Promise<any[]> {
    let whereSql = `mo.company_code = $1 AND mo.merchant_id = $2::uuid AND mo.active = true`;
    const params: any[] = [this.companyCode, merchantId];

    if (status) {
      whereSql += ` AND mo.status = $3`;
      params.push(status);
    }

    const rows = await query<any>(
      `SELECT 
        mo.id,
        mo.order_id,
        mo.merchant_id,
        mo.merchant_order_no as "unitNumber",
        mo.status,
        mo.total_amount as "totalAmount",
        o.order_no as "orderNumber",
        o.placed_at as "createdAt",
        u.display_name as "customerName"
       FROM ep_commerce.tb_ep_commerce_ord_merchant_order_master mo
       JOIN ep_commerce.tb_ep_commerce_ord_order_master o ON o.id = mo.order_id
       LEFT JOIN ep_customer.tb_ep_customer_profile_customer_master c ON c.id = o.customer_id
       LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = COALESCE(c.user_id, o.customer_id)
       WHERE ${whereSql}
       ORDER BY o.placed_at DESC;`,
      params
    );

    for (const unit of rows) {
      unit.items = await query<any>(
        `SELECT 
          id, product_name_snapshot as "productName", sku_snapshot as sku, quantity, unit_price as "unitPrice", line_total as "totalPrice"
         FROM ep_commerce.tb_ep_commerce_ord_order_item_detail 
         WHERE company_code = $1 AND merchant_order_id = $2::uuid AND active = true;`,
        [this.companyCode, unit.id]
      );
    }

    return rows;
  }

  async updateVendorFulfillmentStatus(unitId: string, merchantId: string, status: string): Promise<any> {
    await execute(
      `UPDATE ep_commerce.tb_ep_commerce_ord_merchant_order_master 
       SET status = $1, updated_at = clock_timestamp() 
       WHERE company_code = $2 AND id = $3::uuid AND merchant_id = $4::uuid;`,
      [status, this.companyCode, unitId, merchantId]
    );
    return { id: unitId, status };
  }

  async getAdminOrders(params: { page?: number; limit?: number; status?: string; search?: string } = {}): Promise<{ orders: any[]; total: number }> {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const offset = (page - 1) * limit;

    let whereSql = `o.company_code = $1 AND o.active = true`;
    const queryParams: any[] = [this.companyCode];

    if (params.status) {
      queryParams.push(params.status);
      whereSql += ` AND o.order_status = $${queryParams.length}`;
    }

    if (params.search && params.search.trim()) {
      queryParams.push(`%${params.search.trim()}%`);
      whereSql += ` AND (o.order_no ILIKE $${queryParams.length} OR u.display_name ILIKE $${queryParams.length} OR u.email ILIKE $${queryParams.length})`;
    }

    const countRows = await query<any>(
      `SELECT count(*)::int as total
       FROM ep_commerce.tb_ep_commerce_ord_order_master o
       LEFT JOIN ep_customer.tb_ep_customer_profile_customer_master c ON c.id = o.customer_id
       LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = COALESCE(c.user_id, o.customer_id)
       WHERE ${whereSql};`,
      queryParams
    );
    const total = countRows[0]?.total || 0;

    const orders = await query<any>(
      `SELECT 
        o.id,
        o.order_no as "orderNumber",
        o.order_status as status,
        o.payment_status as "paymentStatus",
        o.fulfillment_status as "fulfillmentStatus",
        o.grand_total as "grandTotal",
        o.placed_at as "createdAt",
        u.display_name as "customerName",
        u.email as "customerEmail"
       FROM ep_commerce.tb_ep_commerce_ord_order_master o
       LEFT JOIN ep_customer.tb_ep_customer_profile_customer_master c ON c.id = o.customer_id
       LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = COALESCE(c.user_id, o.customer_id)
       WHERE ${whereSql}
       ORDER BY o.placed_at DESC
       LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2};`,
      [...queryParams, limit, offset]
    );

    return { orders, total };
  }

  async cancelOrder(
    orderId: string,
    customerId: string | undefined,
    actorUserId: string,
    reason: string,
    reasonCode: string = 'CUSTOMER_REQUEST',
    isStaff: boolean = false
  ): Promise<{ order: any; customerUserId: string | null }> {
    const inventoryRepo = new InventoryRepository(this.companyCode);
    const fiscalYear = 'FY2026-27';
    const cleanReason = String(reason || '').trim() || 'Cancelled by customer request';
    const cleanReasonCode = String(reasonCode || 'CUSTOMER_REQUEST').trim().toUpperCase().slice(0, 40);

    return withTransaction(async () => {
      // 1. Lock order_master FOR UPDATE (lookup by UUID or order_no)
      const orderRows = await query<any>(
        `SELECT *
         FROM ep_commerce.tb_ep_commerce_ord_order_master
         WHERE company_code = $1
           AND (id::text = $2 OR UPPER(order_no) = UPPER($2))
           AND active = true
         FOR UPDATE;`,
        [this.companyCode, String(orderId || '').trim()]
      );

      if (orderRows.length === 0) {
        throw new OrderDomainError('NOT_FOUND', `Order "${orderId}" was not found.`, 404);
      }
      const order = orderRows[0];

      // 2. Ownership / IDOR protection
      if (!isStaff && (!customerId || order.customer_id !== customerId)) {
        throw new OrderDomainError(
          'FORBIDDEN',
          'You do not have permission to cancel this order.',
          403
        );
      }

      // 3. Status validation across order, merchant_order, and fulfillment
      const orderStatusUpper = String(order.order_status || '').toUpperCase();
      const fulfillmentStatusUpper = String(order.fulfillment_status || '').toUpperCase();

      if (NON_CANCELLABLE_ORDER_STATUSES.has(orderStatusUpper)) {
        throw new OrderDomainError(
          'ORDER_NOT_CANCELLABLE',
          `Order ${order.order_no} cannot be cancelled because its status is ${orderStatusUpper}.`,
          400
        );
      }
      if (NON_CANCELLABLE_FULFILLMENT_STATUSES.has(fulfillmentStatusUpper)) {
        throw new OrderDomainError(
          'ORDER_NOT_CANCELLABLE',
          `Order ${order.order_no} cannot be cancelled because fulfillment is already ${fulfillmentStatusUpper}.`,
          400
        );
      }

      const merchOrders = await query<{ id: string; status: string }>(
        `SELECT id, status
         FROM ep_commerce.tb_ep_commerce_ord_merchant_order_master
         WHERE company_code = $1 AND order_id = $2::uuid AND active = true
         FOR UPDATE;`,
        [this.companyCode, order.id]
      );

      for (const mo of merchOrders) {
        const moStatus = String(mo.status || '').toUpperCase();
        if (NON_CANCELLABLE_FULFILLMENT_STATUSES.has(moStatus) || moStatus === 'CANCELLED') {
          throw new OrderDomainError(
            'ORDER_NOT_CANCELLABLE',
            `Order ${order.order_no} cannot be cancelled because a vendor shipment is ${moStatus}.`,
            400
          );
        }
      }

      const fulfillRows = await query<{ id: string; status: string }>(
        `SELECT f.id, f.status
         FROM ep_fulfillment.tb_ep_fulfillment_ful_fulfillment_master f
         JOIN ep_commerce.tb_ep_commerce_ord_merchant_order_master mo ON mo.id = f.merchant_order_id
         WHERE mo.company_code = $1 AND mo.order_id = $2::uuid AND f.active = true;`,
        [this.companyCode, order.id]
      );
      for (const ful of fulfillRows) {
        const fStatus = String(ful.status || '').toUpperCase();
        if (NON_CANCELLABLE_FULFILLMENT_STATUSES.has(fStatus)) {
          throw new OrderDomainError(
            'ORDER_NOT_CANCELLABLE',
            `Order ${order.order_no} cannot be cancelled because fulfillment is ${fStatus}.`,
            400
          );
        }
      }

      // 4. Update order_master (trg_order_status_transition automatically writes order_status_history!)
      await execute(
        `UPDATE ep_commerce.tb_ep_commerce_ord_order_master
         SET order_status = 'CANCELLED',
             updated_at = clock_timestamp(),
             updated_by = $3::uuid
         WHERE company_code = $1 AND id = $2::uuid;`,
        [this.companyCode, order.id, actorUserId]
      );

      // 5. Update merchant_order_master
      await execute(
        `UPDATE ep_commerce.tb_ep_commerce_ord_merchant_order_master
         SET status = 'CANCELLED',
             updated_at = clock_timestamp(),
             updated_by = $3::uuid
         WHERE company_code = $1
           AND order_id = $2::uuid
           AND active = true
           AND UPPER(status) NOT IN ('CANCELLED', 'DELIVERED', 'COMPLETED');`,
        [this.companyCode, order.id, actorUserId]
      );

      // 6. Insert order_cancellation_txn
      await execute(
        `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_cancellation_txn (
          id, company_code, fiscal_year_code, order_id, requested_by_type,
          reason_code, reason_text, status, approved_at, active, publish, created_by
        ) VALUES (
          gen_random_uuid(), $1, $2, $3::uuid, $4,
          $5, $6, 'APPROVED', clock_timestamp(), true, false, $7::uuid
        );`,
        [
          this.companyCode,
          fiscalYear,
          order.id,
          isStaff ? 'STAFF' : 'CUSTOMER',
          cleanReasonCode,
          cleanReason,
          actorUserId,
        ]
      );

      // 7. Release reserved inventory and restore any deducted stock movements
      await inventoryRepo.releaseOrderReservationsAndRestoreStock(order.id);

      // 8. Create PENDING refund if payment was already captured/paid
      const intentRows = await query<{ id: string; status: string; amount: number }>(
        `SELECT id, status, amount
         FROM ep_payment.tb_ep_payment_intent_payment_intent_master
         WHERE company_code = $1 AND order_id = $2::uuid AND active = true
         ORDER BY created_at DESC
         LIMIT 1;`,
        [this.companyCode, order.id]
      );

      const payStatusUpper = String(order.payment_status || '').toUpperCase();
      const intentStatusUpper = String(intentRows[0]?.status || '').toUpperCase();
      const isPaid =
        ['PAID', 'SUCCEEDED', 'CAPTURED', 'SETTLED'].includes(payStatusUpper) ||
        ['SUCCEEDED', 'CAPTURED'].includes(intentStatusUpper);

      if (isPaid) {
        const existingRefund = await query<{ id: string }>(
          `SELECT id
           FROM ep_payment.tb_ep_payment_refund_refund_master
           WHERE company_code = $1 AND order_id = $2::uuid AND active = true
           LIMIT 1;`,
          [this.companyCode, order.id]
        );

        if (!existingRefund[0]) {
          let paymentIntentId = intentRows[0]?.id;
          if (!paymentIntentId) {
            const providerId = await this.ensurePaymentProviderId('COD');
            const piNo = `PI_${Date.now().toString().slice(-8)}_${crypto
              .randomBytes(2)
              .toString('hex')
              .toUpperCase()}`;
            const createdPi = await query<{ id: string }>(
              `INSERT INTO ep_payment.tb_ep_payment_intent_payment_intent_master (
                id, company_code, fiscal_year_code, payment_intent_no, order_id, customer_id,
                provider_id, amount, currency_code, status, active, publish
              ) VALUES (
                gen_random_uuid(), $1, $2, $3, $4::uuid, $5::uuid,
                $6::uuid, $7, 'NPR', 'SUCCEEDED', true, false
              ) RETURNING id;`,
              [
                this.companyCode,
                fiscalYear,
                piNo,
                order.id,
                order.customer_id,
                providerId,
                Number(order.grand_total || 0),
              ]
            );
            paymentIntentId = createdPi[0].id;
          }

          const refundNo = `REF_${Date.now().toString().slice(-8)}_${crypto
            .randomBytes(2)
            .toString('hex')
            .toUpperCase()}`;
          await execute(
            `INSERT INTO ep_payment.tb_ep_payment_refund_refund_master (
              id, company_code, fiscal_year_code, refund_no, order_id, payment_intent_id,
              amount, reason_code, status, requested_at, active, publish
            ) VALUES (
              gen_random_uuid(), $1, $2, $3, $4::uuid, $5::uuid,
              $6, $7, 'PENDING', clock_timestamp(), true, false
            );`,
            [
              this.companyCode,
              fiscalYear,
              refundNo,
              order.id,
              paymentIntentId,
              Number(order.grand_total || 0),
              cleanReasonCode,
            ]
          );
        }
      }

      const custRows = await query<{ user_id: string }>(
        `SELECT user_id FROM ep_customer.tb_ep_customer_profile_customer_master WHERE id = $1::uuid LIMIT 1;`,
        [order.customer_id]
      );

      const updatedOrder = await this.getOrderById(order.id, isStaff ? undefined : customerId);
      return {
        order: updatedOrder,
        customerUserId: custRows[0]?.user_id || null,
      };
    });
  }
}
