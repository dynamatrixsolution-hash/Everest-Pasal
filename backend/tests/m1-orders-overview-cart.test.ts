// ==============================================================================
// EVEREST PASAL - MILESTONE M1 REAL-DB INTEGRATION & UNIT TEST SUITE
// Covers: withTransaction, PDF Receipt Service, Customer Overview, Cart Vendor
// Context, Transactional Checkout (Idempotency, Stock, Vendor Coupons), Cancel,
// Order Detail, and Frontend ApiClient.downloadBinary.
// ==============================================================================

import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import http from 'node:http';
import crypto from 'node:crypto';
import app from '../src/server.js';
import { prisma, query, execute, withTransaction } from '../src/db.js';
import { generateReceiptPdfBuffer } from '../src/services/receipt-pdf.service.js';
import { ApiClient } from '../../frontend/src/api/client.js';

let server: http.Server;
let baseUrl: string;

describe('M1 — Core Foundations, Receipt PDF, Overview, Cart & Order Lifecycle', () => {
  const runSuffix = `${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;

  let customerAToken = '';
  let customerAUserId = '';
  let customerAProfileId = '';

  let customerBToken = '';
  let customerBUserId = '';
  let customerBProfileId = '';

  let merchantAId = '';
  let merchantBId = '';
  let storeAId = '';
  let storeBId = '';
  let categoryId = '';
  let productAId = '';
  let productBId = '';
  let variantAId = '';
  let variantBId = '';
  let listingAId = '';
  let listingBId = '';
  let listingVariantAId = '';
  let listingVariantBId = '';
  let warehouseId = '';
  let stockItemAId = '';
  let stockItemBId = '';

  let couponVendorACode = '';
  let couponExpiredCode = '';

  let customerAAddressId = '';
  let customerBAddressId = '';

  const createdOrderIds: string[] = [];
  const createdSettingIds: string[] = [];

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as any;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });

    // 1. Register Customer A and Customer B
    const regA = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `m1.cust.a.${runSuffix}@everestpasal.com`,
        password: 'SecurePassword123!',
        fullName: 'Aarav Adhikari',
        role: 'CUSTOMER',
      }),
    });
    expect(regA.status).toBe(201);
    const regABody: any = await regA.json();
    customerAToken = regABody.data.session.token;
    customerAUserId = regABody.data.account.id;

    const regB = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `m1.cust.b.${runSuffix}@everestpasal.com`,
        password: 'SecurePassword123!',
        fullName: 'Sita Gurung',
        role: 'CUSTOMER',
      }),
    });
    expect(regB.status).toBe(201);
    const regBBody: any = await regB.json();
    customerBToken = regBBody.data.session.token;
    customerBUserId = regBBody.data.account.id;

    // Ensure profiles exist via /api/v1/customer/profile
    const profARes = await fetch(`${baseUrl}/api/v1/customer/profile`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    expect(profARes.status).toBe(200);
    const profABody: any = await profARes.json();
    customerAProfileId = profABody.data.id;

    const profBRes = await fetch(`${baseUrl}/api/v1/customer/profile`, {
      headers: { Authorization: `Bearer ${customerBToken}` },
    });
    expect(profBRes.status).toBe(200);
    const profBBody: any = await profBRes.json();
    customerBProfileId = profBBody.data.id;

    // 2. Create addresses for Customer A and Customer B
    const addrARes = await fetch(`${baseUrl}/api/v1/customer/addresses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({
        recipientName: 'Aarav Adhikari',
        phoneNo: '9841000001',
        addressLine1: 'Lazimpat Ward 2',
        city: 'Kathmandu',
        stateProvince: 'Bagmati',
        isDefault: true,
      }),
    });
    expect(addrARes.status).toBe(201);
    const addrABody: any = await addrARes.json();
    customerAAddressId = addrABody.data.id;

    const addrBRes = await fetch(`${baseUrl}/api/v1/customer/addresses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerBToken}`,
      },
      body: JSON.stringify({
        recipientName: 'Sita Gurung',
        phoneNo: '9841000002',
        addressLine1: 'Lakeside Road',
        city: 'Pokhara',
        stateProvince: 'Gandaki',
        isDefault: true,
      }),
    });
    expect(addrBRes.status).toBe(201);
    const addrBBody: any = await addrBRes.json();
    customerBAddressId = addrBBody.data.id;

    // Deactivate any stale M1 test products from prior interrupted test runs
    await execute(
      `UPDATE ep_catalog.tb_ep_catalog_prd_product_master
       SET active = false, publish = false
       WHERE company_code = 'EP_NEPAL'
         AND (product_code LIKE 'PRD_A_%' OR product_code LIKE 'PRD_B_%')
         AND product_name IN ('Yak Wool Shawl', 'Wireless Earbuds Pro')
         AND active = true;`
    );

    // 3. Seed Category, Price List, Warehouse, Two Distinct Merchants, Products, Variants, Listings & Stock
    const catRows = await query<{ id: string }>(
      `SELECT id FROM ep_catalog.tb_ep_catalog_cat_category_master WHERE company_code = 'EP_NEPAL' AND active = true LIMIT 1;`
    );
    if (catRows[0]) {
      categoryId = catRows[0].id;
    } else {
      const insertedCat = await query<{ id: string }>(
        `INSERT INTO ep_catalog.tb_ep_catalog_cat_category_master (
          id, company_code, category_code, category_name, slug, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1, 'M1 Electronics', $2, true, true
        ) RETURNING id;`,
        [`CAT_${runSuffix}`, `m1-electronics-${runSuffix}`]
      );
      categoryId = insertedCat[0].id;
    }

    const whRows = await query<{ id: string }>(
      `SELECT id FROM ep_inventory.tb_ep_inventory_wh_warehouse_master WHERE company_code = 'EP_NEPAL' AND active = true LIMIT 1;`
    );
    if (whRows[0]) {
      warehouseId = whRows[0].id;
    } else {
      const insertedWh = await query<{ id: string }>(
        `INSERT INTO ep_inventory.tb_ep_inventory_wh_warehouse_master (
          id, company_code, warehouse_code, warehouse_name, city_code, warehouse_type, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1, 'M1 Test Warehouse', 'KTM', 'CENTRAL', true, true
        ) RETURNING id;`,
        [`WH_${runSuffix}`]
      );
      warehouseId = insertedWh[0].id;
    }

    let priceListId = (
      await query<{ id: string }>(
        `SELECT id FROM ep_pricing.tb_ep_pricing_price_price_list_master WHERE company_code = 'EP_NEPAL' AND active = true ORDER BY valid_from DESC LIMIT 1;`
      )
    )[0]?.id;
    if (!priceListId) {
      priceListId = (
        await query<{ id: string }>(
          `INSERT INTO ep_pricing.tb_ep_pricing_price_price_list_master (
            id, company_code, price_list_code, price_list_name, currency_code, valid_from, active, publish
          ) VALUES (
            gen_random_uuid(), 'EP_NEPAL', $1, 'M1 Retail List', 'NPR', clock_timestamp() - interval '1 day', true, true
          ) RETURNING id;`,
          [`PL_${runSuffix}`]
        )
      )[0].id;
    }

    // Merchant A & Store A
    merchantAId = (
      await query<{ id: string }>(
        `INSERT INTO ep_merchant.tb_ep_merchant_vendor_merchant_master (
          id, company_code, merchant_code, merchant_name, legal_name, tax_no, merchant_type, onboarding_status, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1, 'Himalayan Craft Co', 'Himalayan Craft Pvt. Ltd.', '301122334', 'BUSINESS', 'APPROVED', true, true
        ) RETURNING id;`,
        [`MCH_A_${runSuffix}`]
      )
    )[0].id;

    storeAId = (
      await query<{ id: string }>(
        `INSERT INTO ep_merchant.tb_ep_merchant_store_store_master (
          id, company_code, merchant_id, store_code, store_name, store_type, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2, 'Himalayan Craft Store', 'FLAGSHIP', true, true
        ) RETURNING id;`,
        [merchantAId, `STR_A_${runSuffix}`]
      )
    )[0].id;

    // Merchant B & Store B
    merchantBId = (
      await query<{ id: string }>(
        `INSERT INTO ep_merchant.tb_ep_merchant_vendor_merchant_master (
          id, company_code, merchant_code, merchant_name, legal_name, tax_no, merchant_type, onboarding_status, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1, 'Kathmandu Tech Hub', 'Kathmandu Tech Pvt. Ltd.', '305566778', 'BUSINESS', 'APPROVED', true, true
        ) RETURNING id;`,
        [`MCH_B_${runSuffix}`]
      )
    )[0].id;

    storeBId = (
      await query<{ id: string }>(
        `INSERT INTO ep_merchant.tb_ep_merchant_store_store_master (
          id, company_code, merchant_id, store_code, store_name, store_type, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2, 'Kathmandu Tech Official', 'FLAGSHIP', true, true
        ) RETURNING id;`,
        [merchantBId, `STR_B_${runSuffix}`]
      )
    )[0].id;

    // Product A (Merchant A, price 1000, stock 10)
    productAId = (
      await query<{ id: string }>(
        `INSERT INTO ep_catalog.tb_ep_catalog_prd_product_master (
          id, company_code, product_code, product_name, category_id, product_type, approval_status, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1, 'Yak Wool Shawl', $2::uuid, 'PHYSICAL', 'APPROVED', true, true
        ) RETURNING id;`,
        [`PRD_A_${runSuffix}`, categoryId]
      )
    )[0].id;

    variantAId = (
      await query<{ id: string }>(
        `INSERT INTO ep_catalog.tb_ep_catalog_prd_product_variant_master (
          id, company_code, product_id, variant_code, variant_name, barcode, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2, 'Yak Wool Standard', $3, true, true
        ) RETURNING id;`,
        [productAId, `VAR_A_${runSuffix}`, `SKU_A_${runSuffix}`]
      )
    )[0].id;

    listingAId = (
      await query<{ id: string }>(
        `INSERT INTO ep_merchant.tb_ep_merchant_prd_listing_master (
          id, company_code, merchant_id, store_id, product_id, listing_code, approval_status, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, $3::uuid, $4, 'APPROVED', true, true
        ) RETURNING id;`,
        [merchantAId, storeAId, productAId, `LST_A_${runSuffix}`]
      )
    )[0].id;

    listingVariantAId = (
      await query<{ id: string }>(
        `INSERT INTO ep_merchant.tb_ep_merchant_prd_listing_variant_master (
          id, company_code, listing_id, variant_id, seller_sku, condition_code, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, $3, 'NEW', true, true
        ) RETURNING id;`,
        [listingAId, variantAId, `SELL_A_${runSuffix}`]
      )
    )[0].id;

    await execute(
      `INSERT INTO ep_pricing.tb_ep_pricing_price_product_price_detail (
        id, company_code, price_list_id, listing_variant_id, list_price, sale_price, active, publish
      ) VALUES (
        gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, 1200, 1000, true, true
      );`,
      [priceListId, listingVariantAId]
    );

    stockItemAId = (
      await query<{ id: string }>(
        `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_item_master (
          id, company_code, warehouse_id, variant_id, merchant_id, sku, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, $3::uuid, $4, true, false
        ) RETURNING id;`,
        [warehouseId, variantAId, merchantAId, `STK_A_${runSuffix}`]
      )
    )[0].id;

    await execute(
      `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_movement_txn (
        id, company_code, fiscal_year_code, stock_item_id, movement_type,
        quantity, reference_type, occurred_at, active, publish
      ) VALUES (
        gen_random_uuid(), 'EP_NEPAL', 'FY2026-27', $1::uuid, 'PURCHASE_RECEIPT',
        10, 'SEED', clock_timestamp(), true, false
      );`,
      [stockItemAId]
    );

    // Product B (Merchant B, price 2000, stock 8)
    productBId = (
      await query<{ id: string }>(
        `INSERT INTO ep_catalog.tb_ep_catalog_prd_product_master (
          id, company_code, product_code, product_name, category_id, product_type, approval_status, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1, 'Wireless Earbuds Pro', $2::uuid, 'PHYSICAL', 'APPROVED', true, true
        ) RETURNING id;`,
        [`PRD_B_${runSuffix}`, categoryId]
      )
    )[0].id;

    variantBId = (
      await query<{ id: string }>(
        `INSERT INTO ep_catalog.tb_ep_catalog_prd_product_variant_master (
          id, company_code, product_id, variant_code, variant_name, barcode, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2, 'Black Matte', $3, true, true
        ) RETURNING id;`,
        [productBId, `VAR_B_${runSuffix}`, `SKU_B_${runSuffix}`]
      )
    )[0].id;

    listingBId = (
      await query<{ id: string }>(
        `INSERT INTO ep_merchant.tb_ep_merchant_prd_listing_master (
          id, company_code, merchant_id, store_id, product_id, listing_code, approval_status, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, $3::uuid, $4, 'APPROVED', true, true
        ) RETURNING id;`,
        [merchantBId, storeBId, productBId, `LST_B_${runSuffix}`]
      )
    )[0].id;

    listingVariantBId = (
      await query<{ id: string }>(
        `INSERT INTO ep_merchant.tb_ep_merchant_prd_listing_variant_master (
          id, company_code, listing_id, variant_id, seller_sku, condition_code, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, $3, 'NEW', true, true
        ) RETURNING id;`,
        [listingBId, variantBId, `SELL_B_${runSuffix}`]
      )
    )[0].id;

    await execute(
      `INSERT INTO ep_pricing.tb_ep_pricing_price_product_price_detail (
        id, company_code, price_list_id, listing_variant_id, list_price, sale_price, active, publish
      ) VALUES (
        gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, 2500, 2000, true, true
      );`,
      [priceListId, listingVariantBId]
    );

    stockItemBId = (
      await query<{ id: string }>(
        `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_item_master (
          id, company_code, warehouse_id, variant_id, merchant_id, sku, active, publish
        ) VALUES (
          gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, $3::uuid, $4, true, false
        ) RETURNING id;`,
        [warehouseId, variantBId, merchantBId, `STK_B_${runSuffix}`]
      )
    )[0].id;

    await execute(
      `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_movement_txn (
        id, company_code, fiscal_year_code, stock_item_id, movement_type,
        quantity, reference_type, occurred_at, active, publish
      ) VALUES (
        gen_random_uuid(), 'EP_NEPAL', 'FY2026-27', $1::uuid, 'PURCHASE_RECEIPT',
        8, 'SEED', clock_timestamp(), true, false
      );`,
      [stockItemBId]
    );

    // 4. Seed Vendor A coupons in VN_COUPONS (active 20% vendor coupon + expired coupon)
    couponVendorACode = `VNA20_${runSuffix.slice(-6).toUpperCase()}`;
    couponExpiredCode = `EXPOLD_${runSuffix.slice(-6).toUpperCase()}`;

    const vnCouponRow = await query<{ id: string }>(
      `INSERT INTO ep_system.tb_ep_system_company_setting_master (
        id, company_code, setting_group, setting_key, setting_value, value_type, is_sensitive, active, publish
      ) VALUES (
        gen_random_uuid(), 'EP_NEPAL', 'VN_COUPONS', $1, $2, 'JSON', false, true, false
      )
      ON CONFLICT (company_code, setting_group, setting_key)
      DO UPDATE SET setting_value = EXCLUDED.setting_value, active = true, updated_at = clock_timestamp()
      RETURNING id;`,
      [
        merchantAId,
        JSON.stringify([
          {
            id: `cpn-vna-${runSuffix}`,
            code: couponVendorACode,
            description: '20% off Himalayan Craft items',
            discount: '20% OFF',
            discountType: 'PERCENTAGE',
            discountValue: 20,
            used: 0,
            limit: 25,
            min_order: 'NPR 500',
            expiry: 'Dec 31, 2028',
            status: 'Active',
          },
          {
            id: `cpn-exp-${runSuffix}`,
            code: couponExpiredCode,
            description: 'Expired test coupon',
            discount: '50% OFF',
            discountType: 'PERCENTAGE',
            discountValue: 50,
            used: 0,
            limit: 10,
            min_order: 'NPR 0',
            expiry: 'Jan 01, 2020',
            status: 'Active',
          },
        ]),
      ]
    );
    createdSettingIds.push(vnCouponRow[0].id);
  });

  afterAll(async () => {
    // Respect trg_prevent_delete_* and trg_append_only_* — soft-deactivate mutable records only
    try {
      for (const orderId of createdOrderIds) {
        await execute(
          `UPDATE ep_inventory.tb_ep_inventory_stk_stock_reservation_txn
           SET released_at = COALESCE(released_at, clock_timestamp()), active = false, publish = false
           WHERE reference_id = $1::uuid;`,
          [orderId]
        );
      }
      if (createdSettingIds.length > 0) {
        await execute(
          `UPDATE ep_system.tb_ep_system_company_setting_master
           SET active = false, publish = false
           WHERE id = ANY($1::uuid[]);`,
          [createdSettingIds]
        );
      }
      if (listingVariantAId || listingVariantBId) {
        await execute(
          `UPDATE ep_merchant.tb_ep_merchant_prd_listing_variant_master
           SET active = false, publish = false
           WHERE id = ANY($1::uuid[]);`,
          [[listingVariantAId, listingVariantBId].filter(Boolean)]
        );
      }
      if (listingAId || listingBId) {
        await execute(
          `UPDATE ep_merchant.tb_ep_merchant_prd_listing_master
           SET active = false, publish = false
           WHERE id = ANY($1::uuid[]);`,
          [[listingAId, listingBId].filter(Boolean)]
        );
      }
      if (variantAId || variantBId) {
        await execute(
          `UPDATE ep_catalog.tb_ep_catalog_prd_product_variant_master
           SET active = false, publish = false
           WHERE id = ANY($1::uuid[]);`,
          [[variantAId, variantBId].filter(Boolean)]
        );
      }
      if (productAId || productBId) {
        await execute(
          `UPDATE ep_catalog.tb_ep_catalog_prd_product_master
           SET active = false, publish = false
           WHERE id = ANY($1::uuid[]);`,
          [[productAId, productBId].filter(Boolean)]
        );
      }
      if (storeAId || storeBId) {
        await execute(
          `UPDATE ep_merchant.tb_ep_merchant_store_store_master
           SET active = false, publish = false
           WHERE id = ANY($1::uuid[]);`,
          [[storeAId, storeBId].filter(Boolean)]
        );
      }
      if (merchantAId || merchantBId) {
        await execute(
          `UPDATE ep_merchant.tb_ep_merchant_vendor_merchant_master
           SET active = false, publish = false
           WHERE id = ANY($1::uuid[]);`,
          [[merchantAId, merchantBId].filter(Boolean)]
        );
      }
      if (createdOrderIds.length > 0) {
        await execute(
          `UPDATE ep_commerce.tb_ep_commerce_ord_order_master
           SET active = false, publish = false
           WHERE id = ANY($1::uuid[]);`,
          [createdOrderIds]
        );
      }
    } catch {
      // ignore cleanup errors
    }

    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    await prisma.$disconnect();
  });

  // ----------------------------------------------------------------------------
  // 1. DB TRANSACTION HELPER (withTransaction)
  // ----------------------------------------------------------------------------
  it('1. withTransaction rolls back Proxy + AsyncLocalStorage queries on error and supports nesting', async () => {
    const rollbackKey = `tx_rb_${runSuffix}`;

    await expect(
      withTransaction(async (tx) => {
        await tx.execute(
          `INSERT INTO ep_system.tb_ep_system_company_setting_master (
            id, company_code, setting_group, setting_key, setting_value, value_type, is_sensitive, active, publish
          ) VALUES (
            gen_random_uuid(), 'EP_NEPAL', 'TEST_TX', $1, '{"ok":true}', 'JSON', false, true, false
          );`,
          [rollbackKey]
        );

        // Nested withTransaction reuses active transaction and shares AsyncLocalStorage
        await withTransaction(async () => {
          const rows = await query<{ setting_key: string }>(
            `SELECT setting_key FROM ep_system.tb_ep_system_company_setting_master WHERE setting_group = 'TEST_TX' AND setting_key = $1;`,
            [rollbackKey]
          );
          expect(rows.length).toBe(1);
        });

        throw new Error('Force rollback');
      })
    ).rejects.toThrow('Force rollback');

    const persisted = await query<{ id: string }>(
      `SELECT id FROM ep_system.tb_ep_system_company_setting_master WHERE setting_group = 'TEST_TX' AND setting_key = $1;`,
      [rollbackKey]
    );
    expect(persisted.length).toBe(0);
  });

  // ----------------------------------------------------------------------------
  // 2. PDF RECEIPT SERVICE (Unit)
  // ----------------------------------------------------------------------------
  it('2. generateReceiptPdfBuffer produces a valid non-empty %PDF- binary buffer', async () => {
    const pdfBuf = await generateReceiptPdfBuffer({
      receiptType: 'ORDER_RECEIPT',
      receiptNumber: `RCP-UNIT-${runSuffix}`,
      issuedAt: new Date(),
      order: {
        id: crypto.randomUUID(),
        orderNumber: 'ORD-UNIT-1001',
        placedAt: new Date(),
        status: 'CONFIRMED',
        paymentStatus: 'PENDING',
        paymentMethod: 'COD',
        couponCode: 'UNIT20',
      },
      customer: {
        name: 'Aarav Adhikari',
        email: 'aarav@everestpasal.com',
        phone: '9841000001',
        addressLine1: 'Lazimpat Ward 2',
        city: 'Kathmandu',
        country: 'NPL',
      },
      vendors: [
        {
          merchantId: merchantAId,
          merchantName: 'Himalayan Craft Co',
          storeName: 'Himalayan Craft Store',
          merchantOrderNo: 'MO-UNIT-1',
          status: 'CONFIRMED',
          subtotal: 2000,
        },
      ],
      items: [
        {
          productName: 'Yak Wool Shawl',
          sku: 'SHAWL-01',
          vendorName: 'Himalayan Craft Co',
          quantity: 2,
          unitPrice: 1000,
          discountAmount: 400,
          lineTotal: 1600,
        },
      ],
      totals: {
        subtotalAmount: 2000,
        discountAmount: 400,
        shippingAmount: 100,
        taxAmount: 0,
        grandTotal: 1700,
      },
    });

    expect(Buffer.isBuffer(pdfBuf)).toBe(true);
    expect(pdfBuf.byteLength).toBeGreaterThan(1000);
    expect(pdfBuf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  });

  // ----------------------------------------------------------------------------
  // 3. CART ITEM VENDOR CONTEXT & OWNERSHIP
  // ----------------------------------------------------------------------------
  it('3. Cart items include vendor context, stockAvailable, productId, categoryId, and enforce ownership', async () => {
    // Reject invalid non-integer / zero quantity
    const badQtyRes = await fetch(`${baseUrl}/api/v1/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ offerId: listingVariantAId, quantity: 0 }),
    });
    expect(badQtyRes.status).toBe(400);

    // Add Merchant A item (qty 2) and Merchant B item (qty 1) to Customer A's cart
    const addARes = await fetch(`${baseUrl}/api/v1/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ offerId: listingVariantAId, quantity: 2 }),
    });
    expect(addARes.status).toBe(200);

    const addBRes = await fetch(`${baseUrl}/api/v1/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ offerId: listingVariantBId, quantity: 1 }),
    });
    expect(addBRes.status).toBe(200);

    const cartRes = await fetch(`${baseUrl}/api/v1/cart`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    expect(cartRes.status).toBe(200);
    const cartBody: any = await cartRes.json();
    const items = cartBody.data.cart.items;
    expect(items.length).toBe(2);

    const itemA = items.find((it: any) => it.offerId === listingVariantAId);
    const itemB = items.find((it: any) => it.offerId === listingVariantBId);

    expect(itemA).toBeDefined();
    expect(itemA.merchantId).toBe(merchantAId);
    expect(itemA.merchantName).toBe('Himalayan Craft Co');
    expect(itemA.productId).toBe(productAId);
    expect(itemA.categoryId).toBe(categoryId);
    expect(itemA.stockAvailable).toBe(10);
    expect(itemA.offer.product.id).toBe(productAId);
    expect(itemA.offer.organization.id).toBe(merchantAId);
    expect(itemA.offer.organization.legalName).toBe('Himalayan Craft Pvt. Ltd.');
    expect(itemA.offer.organization.tradeName).toBe('Himalayan Craft Store');

    expect(itemB).toBeDefined();
    expect(itemB.merchantId).toBe(merchantBId);
    expect(itemB.merchantName).toBe('Kathmandu Tech Hub');
    expect(itemB.stockAvailable).toBe(8);

    // Ownership check: Customer B cannot update or delete Customer A's cart item
    const idorPatch = await fetch(`${baseUrl}/api/v1/cart/items/${itemA.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerBToken}`,
      },
      body: JSON.stringify({ quantity: 5 }),
    });
    expect(idorPatch.status).toBe(404);

    const idorDel = await fetch(`${baseUrl}/api/v1/cart/items/${itemA.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${customerBToken}` },
    });
    expect(idorDel.status).toBe(404);
  });

  // ----------------------------------------------------------------------------
  // 4. CHECKOUT GUARDS: ADDRESS OWNERSHIP, INSUFFICIENT STOCK ROLLBACK, VENDOR COUPONS
  // ----------------------------------------------------------------------------
  it('4. Checkout validates address ownership, rolls back on 409 insufficient stock, and enforces vendor coupon rules', async () => {
    // A) Customer A cannot use Customer B's addressId
    const badAddrRes = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({
        addressId: customerBAddressId,
        paymentGateway: 'COD',
      }),
    });
    expect(badAddrRes.status).toBe(400);

    // B) Insufficient stock (request qty 99 > available 10) -> 409 INSUFFICIENT_STOCK and full rollback
    const cartBeforeRes = await fetch(`${baseUrl}/api/v1/cart`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    const cartBefore: any = await cartBeforeRes.json();
    const itemA = cartBefore.data.cart.items.find((it: any) => it.offerId === listingVariantAId);

    // Temporarily bump cart item qty to 25 (> 10 stock)
    await fetch(`${baseUrl}/api/v1/cart/items/${itemA.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ quantity: 25 }),
    });

    const overStockRes = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({
        addressId: customerAAddressId,
        paymentGateway: 'COD',
      }),
    });
    const overStockBody: any = await overStockRes.json();
    expect(overStockRes.status).toBe(409);
    expect(overStockBody.error.code).toBe('INSUFFICIENT_STOCK');

    // Confirm zero orders created for Customer A & cart still has items
    const ordersAfterFail = await query<{ id: string }>(
      `SELECT id FROM ep_commerce.tb_ep_commerce_ord_order_master WHERE customer_id = $1::uuid AND active = true;`,
      [customerAProfileId]
    );
    expect(ordersAfterFail.length).toBe(0);

    // Restore qty back to 2
    await fetch(`${baseUrl}/api/v1/cart/items/${itemA.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ quantity: 2 }),
    });

    // C) Vendor coupon mismatch when selecting ONLY Merchant B's item
    const itemB = cartBefore.data.cart.items.find((it: any) => it.offerId === listingVariantBId);
    const mismatchRes = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({
        addressId: customerAAddressId,
        paymentGateway: 'COD',
        selectedItemIds: [itemB.id],
        couponCode: couponVendorACode,
      }),
    });
    const mismatchBody: any = await mismatchRes.json();
    expect(mismatchRes.status).toBe(400);
    expect(mismatchBody.error.code).toBe('COUPON_VENDOR_MISMATCH');

    // D) Expired coupon rejection
    const expRes = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({
        addressId: customerAAddressId,
        paymentGateway: 'COD',
        couponCode: couponExpiredCode,
      }),
    });
    const expBody: any = await expRes.json();
    expect(expRes.status).toBe(400);
    expect(expBody.error.code).toBe('COUPON_EXPIRED');
  });

  // ----------------------------------------------------------------------------
  // 5. MULTI-VENDOR CHECKOUT WITH VENDOR-ISOLATED COUPON, IDEMPOTENCY & RECEIPT
  // ----------------------------------------------------------------------------
  it('5. Multi-vendor checkout isolates vendor discount, handles idempotency header & body, reserves stock, and generates PDF receipt', async () => {
    const idemHeaderKey = `idem_hdr_${runSuffix}`;

    // Multi-vendor cart: Item A (qty 2 * 1000 = 2000, Merchant A) + Item B (qty 1 * 2000 = 2000, Merchant B)
    // Coupon VNA20 (20% off Merchant A ONLY) => 20% of 2000 = 400 discount.
    // Subtotal = 4000, Discount = 400, Net merch = 3600, Shipping = 100, GrandTotal = 3700.
    // 13% VAT-inclusive on 3600 = round((3600 - 3600/1.13)*100)/100 = 414.16.
    // Attempt to spoof discountAmount: 9999 from client -> must be ignored!
    const chk1 = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
        'Idempotency-Key': idemHeaderKey,
      },
      body: JSON.stringify({
        addressId: customerAAddressId,
        paymentGateway: 'COD',
        couponCode: couponVendorACode,
        discountAmount: 9999,
      }),
    });
    expect(chk1.status).toBe(201);
    const chk1Body: any = await chk1.json();
    const order = chk1Body.data.order;
    createdOrderIds.push(order.id);

    expect(order.orderStatus).toBe('CONFIRMED');
    expect(order.paymentStatus).toBe('PENDING');
    expect(order.paymentMethod).toBe('COD');
    expect(order.subtotalAmount).toBe(4000);
    expect(order.discountAmount).toBe(400);
    expect(order.shippingAmount).toBe(100);
    expect(order.taxAmount).toBe(414.16);
    expect(order.grandTotal).toBe(3700);
    expect(order.couponCode).toBe(couponVendorACode);
    expect(order.vendorOrders.length).toBe(2);

    const voA = order.vendorOrders.find((v: any) => v.merchantId === merchantAId);
    const voB = order.vendorOrders.find((v: any) => v.merchantId === merchantBId);
    expect(voA.subtotalAmount).toBe(2000);
    expect(voA.discountAmount).toBe(400);
    expect(voA.totalAmount).toBe(1600);
    // Vendor B was NOT discounted by Vendor A's coupon
    expect(voB.subtotalAmount).toBe(2000);
    expect(voB.discountAmount).toBe(0);
    expect(voB.totalAmount).toBe(2000);

    // Verify Idempotency-Key header replay returns exact same order
    const chk1Replay = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
        'Idempotency-Key': idemHeaderKey,
      },
      body: JSON.stringify({
        addressId: customerAAddressId,
        paymentGateway: 'COD',
        couponCode: couponVendorACode,
      }),
    });
    expect(chk1Replay.status).toBe(201);
    expect(chk1Replay.headers.get('x-idempotent-replay')).toBe('true');
    const replayBody: any = await chk1Replay.json();
    expect(replayBody.data.order.id).toBe(order.id);

    // Verify stock reservation reduced available stock in DB (10 - 2 = 8 for A, 8 - 1 = 7 for B)
    const resRows = await query<{ qty: number }>(
      `SELECT COALESCE(SUM(quantity), 0)::int AS qty FROM ep_inventory.tb_ep_inventory_stk_stock_reservation_txn WHERE reference_id = $1::uuid AND released_at IS NULL AND active = true;`,
      [order.id]
    );
    expect(resRows[0].qty).toBe(3);

    // Verify coupon 'used' incremented from 0 -> 1
    const cpnRow = await query<{ setting_value: string }>(
      `SELECT setting_value FROM ep_system.tb_ep_system_company_setting_master WHERE company_code = 'EP_NEPAL' AND setting_group = 'VN_COUPONS' AND setting_key = $1 AND active = true;`,
      [merchantAId]
    );
    const cpnList = JSON.parse(cpnRow[0].setting_value);
    const vna = cpnList.find((c: any) => c.code === couponVendorACode);
    expect(vna.used).toBe(1);

    // Verify Order Detail lookup by UUID AND by orderNumber + IDOR check
    const byIdRes = await fetch(`${baseUrl}/api/v1/orders/${order.id}`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    expect(byIdRes.status).toBe(200);
    const byNoRes = await fetch(`${baseUrl}/api/v1/orders/${order.orderNumber}`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    expect(byNoRes.status).toBe(200);
    const byNoBody: any = await byNoRes.json();
    expect(byNoBody.data.order.id).toBe(order.id);

    const idorGetRes = await fetch(`${baseUrl}/api/v1/orders/${order.id}`, {
      headers: { Authorization: `Bearer ${customerBToken}` },
    });
    expect(idorGetRes.status).toBe(403);

    // Verify PDF Receipt download + headers + IDOR
    const receiptRes = await fetch(`${baseUrl}/api/v1/orders/${order.id}/receipt`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    expect(receiptRes.status).toBe(200);
    expect(receiptRes.headers.get('content-type')).toContain('application/pdf');
    expect(receiptRes.headers.get('content-disposition')).toContain(
      `Everest-Pasal-Receipt-${order.orderNumber}.pdf`
    );
    expect(receiptRes.headers.get('access-control-expose-headers')).toContain('Content-Disposition');
    const pdfArrayBuf = await receiptRes.arrayBuffer();
    const pdfBuf = Buffer.from(pdfArrayBuf);
    expect(pdfBuf.byteLength).toBeGreaterThan(1000);
    expect(pdfBuf.subarray(0, 5).toString('ascii')).toBe('%PDF-');

    const receiptIdor = await fetch(`${baseUrl}/api/v1/orders/${order.id}/receipt`, {
      headers: { Authorization: `Bearer ${customerBToken}` },
    });
    expect(receiptIdor.status).toBe(403);
  });

  // ----------------------------------------------------------------------------
  // 6. PARTIAL SELECTED ITEMS CHECKOUT, BODY IDEMPOTENCY, ESEWA & CANCEL FLOW
  // ----------------------------------------------------------------------------
  it('6. Partial selectedItemIds checkout, body.idempotencyKey replay, ESEWA status, cancellation & refund, and Customer Overview', async () => {
    // Add both items back to Customer A's cart
    await fetch(`${baseUrl}/api/v1/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ offerId: listingVariantAId, quantity: 1 }),
    });
    await fetch(`${baseUrl}/api/v1/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ offerId: listingVariantBId, quantity: 1 }),
    });

    const cartRes = await fetch(`${baseUrl}/api/v1/cart`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    const cartBody: any = await cartRes.json();
    const itemA = cartBody.data.cart.items.find((it: any) => it.offerId === listingVariantAId);
    const itemB = cartBody.data.cart.items.find((it: any) => it.offerId === listingVariantBId);

    // Checkout ONLY itemA using body.idempotencyKey (no header) + ESEWA + newAddress
    const bodyIdemKey = `body_idem_${runSuffix}`;
    const esewaRes = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({
        idempotencyKey: bodyIdemKey,
        selectedItemIds: [itemA.id],
        paymentGateway: 'ESEWA',
        newAddress: {
          recipientName: 'Aarav Office',
          recipientPhone: '9841000099',
          addressLine1: 'Pulchowk Lalitpur',
          city: 'Lalitpur',
          isDefault: false,
        },
      }),
    });
    expect(esewaRes.status).toBe(201);
    const esewaBody: any = await esewaRes.json();
    const esewaOrder = esewaBody.data.order;
    createdOrderIds.push(esewaOrder.id);

    expect(esewaOrder.orderStatus).toBe('PENDING_PAYMENT');
    expect(esewaOrder.paymentStatus).toBe('PENDING');
    expect(esewaOrder.paymentMethod).toBe('ESEWA');
    expect(esewaOrder.items.length).toBe(1);
    expect(esewaOrder.address.addressLine1).toBe('Pulchowk Lalitpur');

    // Replay with body.idempotencyKey -> returns same order & header X-Idempotent-Replay
    const esewaReplay = await fetch(`${baseUrl}/api/v1/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({
        idempotencyKey: bodyIdemKey,
        selectedItemIds: [itemA.id],
        paymentGateway: 'ESEWA',
      }),
    });
    expect(esewaReplay.status).toBe(201);
    expect(esewaReplay.headers.get('x-idempotent-replay')).toBe('true');
    const esewaReplayBody: any = await esewaReplay.json();
    expect(esewaReplayBody.data.order.id).toBe(esewaOrder.id);

    // Confirm itemB remained active in Customer A's cart!
    const postPartialCartRes = await fetch(`${baseUrl}/api/v1/cart`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    const postPartialCart: any = await postPartialCartRes.json();
    expect(postPartialCart.data.cart.items.length).toBe(1);
    expect(postPartialCart.data.cart.items[0].id).toBe(itemB.id);
    // Stock for itemA should be 10 - 2 (first order) - 1 (second order) = 7
    const stockCheckItem = await query<{ reserved: number }>(
      `SELECT COALESCE(SUM(quantity), 0)::int AS reserved FROM ep_inventory.tb_ep_inventory_stk_stock_reservation_txn WHERE stock_item_id = $1::uuid AND released_at IS NULL AND active = true;`,
      [stockItemAId]
    );
    expect(stockCheckItem[0].reserved).toBe(3);

    // Mark esewaOrder as PAID in DB to test PENDING refund creation on cancellation
    await execute(
      `UPDATE ep_commerce.tb_ep_commerce_ord_order_master SET payment_status = 'PAID' WHERE id = $1::uuid;`,
      [esewaOrder.id]
    );

    // IDOR: Customer B cannot cancel Customer A's order
    const idorCancel = await fetch(`${baseUrl}/api/v1/orders/${esewaOrder.id}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerBToken}`,
      },
      body: JSON.stringify({ reason: 'Unauthorized attempt' }),
    });
    expect(idorCancel.status).toBe(403);

    // Customer A cancels esewaOrder
    const cancelRes = await fetch(`${baseUrl}/api/v1/orders/${esewaOrder.id}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ reason: 'Changed my mind', reasonCode: 'CHANGED_MIND' }),
    });
    expect(cancelRes.status).toBe(200);
    const cancelBody: any = await cancelRes.json();
    const cancelledOrder = cancelBody.data.order;

    expect(cancelledOrder.orderStatus).toBe('CANCELLED');
    expect(cancelledOrder.cancellationReason).toBe('Changed my mind');
    expect(cancelledOrder.refundStatus).toBe('PENDING');
    expect(cancelledOrder.vendorOrders[0].status).toBe('CANCELLED');

    // Verify trigger inserted exactly 1 order_status_history row for CANCELLED (no duplicate!)
    const histRows = await query<{ to_status: string }>(
      `SELECT to_status FROM ep_commerce.tb_ep_commerce_ord_order_status_history WHERE order_id = $1::uuid AND to_status = 'CANCELLED';`,
      [esewaOrder.id]
    );
    expect(histRows.length).toBe(1);

    // Verify reservation released (stockItemAId reserved drops from 3 back to 2)
    const afterCancelReserved = await query<{ reserved: number }>(
      `SELECT COALESCE(SUM(quantity), 0)::int AS reserved FROM ep_inventory.tb_ep_inventory_stk_stock_reservation_txn WHERE stock_item_id = $1::uuid AND released_at IS NULL AND active = true;`,
      [stockItemAId]
    );
    expect(afterCancelReserved[0].reserved).toBe(2);

    // Verify re-cancelling an already CANCELLED order is rejected (400)
    const doubleCancel = await fetch(`${baseUrl}/api/v1/orders/${esewaOrder.id}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ reason: 'Cancel twice' }),
    });
    expect(doubleCancel.status).toBe(400);

    // Verify DELIVERED order cannot be cancelled (mark first order DELIVERED + PAID)
    const firstOrderId = createdOrderIds[0];
    await execute(
      `UPDATE ep_commerce.tb_ep_commerce_ord_order_master
       SET order_status = 'DELIVERED', payment_status = 'PAID', fulfillment_status = 'DELIVERED'
       WHERE id = $1::uuid;`,
      [firstOrderId]
    );
    const cancelDelivered = await fetch(`${baseUrl}/api/v1/orders/${firstOrderId}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ reason: 'Too late' }),
    });
    expect(cancelDelivered.status).toBe(400);

    // Seed 1 wishlist item and 1 review for Customer A, then verify GET /api/v1/customer/overview
    await fetch(`${baseUrl}/api/v1/customer/preferences`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerAToken}`,
      },
      body: JSON.stringify({ wishlist: [productAId] }),
    });

    await execute(
      `INSERT INTO ep_catalog.tb_ep_catalog_review_product_review_master (
        id, company_code, product_id, customer_id, rating, review_title, review_text, moderation_status, active, publish
      ) VALUES (
        gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, 5, 'Great Shawl', 'Very warm', 'APPROVED', true, true
      );`,
      [productAId, customerAProfileId]
    );

    const overviewARes = await fetch(`${baseUrl}/api/v1/customer/overview`, {
      headers: { Authorization: `Bearer ${customerAToken}` },
    });
    expect(overviewARes.status).toBe(200);
    const overviewA: any = (await overviewARes.json()).data;

    expect(overviewA.stats.totalOrders).toBe(2);
    expect(overviewA.stats.ordersThisMonth).toBe(2);
    expect(overviewA.stats.completedOrders).toBe(1);
    expect(overviewA.stats.cancelledOrders).toBe(1);
    expect(overviewA.stats.pendingOrders).toBe(0);
    // Only the non-cancelled DELIVERED/PAID order (grandTotal = 3700) counts toward spending!
    expect(overviewA.stats.totalSpending).toBe(3700);
    expect(overviewA.stats.currency).toBe('NPR');
    expect(overviewA.stats.wishlistCount).toBe(1);
    expect(overviewA.stats.reviewsCount).toBe(1);
    expect(overviewA.stats.averageRating).toBe(5);
    expect(overviewA.recentOrders.length).toBe(2);
    expect(overviewA.recentActivities.length).toBeGreaterThanOrEqual(2);

    // Customer B isolation check
    const overviewBRes = await fetch(`${baseUrl}/api/v1/customer/overview`, {
      headers: { Authorization: `Bearer ${customerBToken}` },
    });
    expect(overviewBRes.status).toBe(200);
    const overviewB: any = (await overviewBRes.json()).data;
    expect(overviewB.stats.totalOrders).toBe(0);
    expect(overviewB.stats.totalSpending).toBe(0);
    expect(overviewB.recentOrders.length).toBe(0);
  });

  // ----------------------------------------------------------------------------
  // 7. FRONTEND ApiClient.downloadBinary UNIT TESTS
  // ----------------------------------------------------------------------------
  it('7. ApiClient.downloadBinary parses Content-Disposition filenames, sends auth header, and handles JSON errors & empty blobs', async () => {
    const origFetch = globalThis.fetch;
    const origLocalStorage = (globalThis as any).localStorage;
    const origWindow = (globalThis as any).window;
    const origDocument = (globalThis as any).document;
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;

    try {
      const store = new Map<string, string>([['ep_auth_token', 'jwt-test-token']]);
      (globalThis as any).localStorage = {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      };

      const clickMock = vi.fn();
      const appendMock = vi.fn();
      const removeMock = vi.fn();
      const fakeLink: any = { style: {}, click: clickMock, href: '', download: '' };
      (globalThis as any).window = {};
      (globalThis as any).document = {
        createElement: vi.fn(() => fakeLink),
        body: { appendChild: appendMock, removeChild: removeMock },
      };
      URL.createObjectURL = vi.fn(() => 'blob:mock-url');
      URL.revokeObjectURL = vi.fn();

      // Test 1: Quoted filename + Authorization header
      globalThis.fetch = vi.fn(async (_url, init: any) => {
        expect(init.headers['Authorization']).toBe('Bearer jwt-test-token');
        return new Response(Buffer.from('%PDF-1.4 mock content'), {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="Everest-Pasal-Receipt-ORD-123.pdf"',
          },
        });
      }) as any;

      const res1 = await ApiClient.downloadBinary('/api/v1/orders/123/receipt', 'fallback.pdf');
      expect(res1.filename).toBe('Everest-Pasal-Receipt-ORD-123.pdf');
      expect(res1.size).toBeGreaterThan(5);
      expect(clickMock).toHaveBeenCalledTimes(1);
      expect(fakeLink.download).toBe('Everest-Pasal-Receipt-ORD-123.pdf');

      // Test 2: RFC 5987 UTF-8 filename*
      globalThis.fetch = vi.fn(async () => {
        return new Response(Buffer.from('%PDF-1.4 utf8'), {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': "attachment; filename*=UTF-8''Receipt%20ORD%20999.pdf",
          },
        });
      }) as any;

      const res2 = await ApiClient.downloadBinary('/api/v1/orders/999/receipt', 'fallback.pdf');
      expect(res2.filename).toBe('Receipt ORD 999.pdf');

      // Test 3: 403 JSON error extraction
      globalThis.fetch = vi.fn(async () => {
        return new Response(
          JSON.stringify({ success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } }),
          {
            status: 403,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }) as any;

      await expect(
        ApiClient.downloadBinary('/api/v1/orders/other/receipt', 'fallback.pdf')
      ).rejects.toThrow('Access denied');

      // Test 4: Empty blob rejection
      globalThis.fetch = vi.fn(async () => {
        return new Response(Buffer.alloc(0), {
          status: 200,
          headers: { 'Content-Type': 'application/pdf' },
        });
      }) as any;

      await expect(
        ApiClient.downloadBinary('/api/v1/orders/empty/receipt', 'fallback.pdf')
      ).rejects.toThrow('empty');
    } finally {
      globalThis.fetch = origFetch;
      (globalThis as any).localStorage = origLocalStorage;
      (globalThis as any).window = origWindow;
      (globalThis as any).document = origDocument;
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });
});
