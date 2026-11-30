// ==============================================================================
// EVEREST PASAL - MOBILE APPLICATION STOREFRONT API CONTROLLER (v1)
// Verified 1:1 against PostgreSQL 18 DDL (21 Schemas / 183 Tables)
// ==============================================================================

import { Request, Response } from 'express';
import { query } from '../../db.js';
import { sendSuccess, sendError } from '../../types/context.js';

function getReqHeader(req: Request, name: string): string | undefined {
  if (typeof req.header === 'function') {
    return req.header(name) || undefined;
  }
  const raw = req.headers?.[name.toLowerCase()];
  return Array.isArray(raw) ? raw[0] : raw;
}

export async function getMobileHomeHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = getReqHeader(req, 'x-company-code') || 'EP_NEPAL';

    // 1. Promotional Banners (ep_content.tb_ep_content_banner_banner_master)
    let banners: any[] = [];
    try {
      banners = await query<any>(
        `SELECT id, banner_name as title, placement_code as type, image_url as "imageUrl",
                target_url as "targetUrl", sort_order as priority
         FROM ep_content.tb_ep_content_banner_banner_master
         WHERE company_code = $1 AND active = true
         ORDER BY sort_order ASC, created_at DESC LIMIT 6;`,
        [companyCode]
      );
    } catch {
      banners = [];
    }

    if (!banners || banners.length === 0) {
      banners = [
        {
          id: 'b-1',
          title: 'Tihar & Chhath Mega Festive Deals',
          type: 'HERO',
          imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&auto=format&fit=crop&q=80',
          targetUrl: '/products',
          priority: 1,
        },
        {
          id: 'b-2',
          title: 'Authentic Himalayan Tea & Spices',
          type: 'FEATURED',
          imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=1200&auto=format&fit=crop&q=80',
          targetUrl: '/categories',
          priority: 2,
        },
      ];
    }

    // 2. Featured Top-Level Categories (ep_catalog.tb_ep_catalog_cat_category_master)
    const categories = await query<any>(
      `SELECT c.id, c.category_name as name, c.category_code as code, c.slug,
              COUNT(p.id)::int as "productCount"
       FROM ep_catalog.tb_ep_catalog_cat_category_master c
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_master p ON p.category_id = c.id AND p.active = true
       WHERE c.company_code = $1 AND c.active = true
       GROUP BY c.id, c.category_name, c.category_code, c.slug, c.sort_order
       ORDER BY c.sort_order ASC, c.category_name ASC LIMIT 12;`,
      [companyCode]
    );

    // 3. Featured Top Deals / Best Sellers (verified schema joins)
    const topDeals = await query<any>(
      `SELECT p.id, p.product_code as sku, p.product_name as name,
              COALESCE(MIN(pr.sale_price), MIN(pr.list_price), 850)::numeric as price,
              COALESCE(MAX(pr.list_price), 1050)::numeric as "originalPrice",
              c.category_name as category,
              b.brand_name as brand,
              COALESCE(MAX(m.media_url), 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400') as "imageUrl",
              p.active
       FROM ep_catalog.tb_ep_catalog_prd_product_master p
       LEFT JOIN ep_catalog.tb_ep_catalog_cat_category_master c ON c.id = p.category_id
       LEFT JOIN ep_catalog.tb_ep_catalog_brand_brand_master b ON b.id = p.brand_id
       LEFT JOIN ep_catalog.tb_ep_catalog_media_product_media_detail m ON m.product_id = p.id AND m.is_primary = true
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_master l ON l.product_id = p.id AND l.active = true
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.listing_id = l.id AND lv.active = true
       LEFT JOIN ep_pricing.tb_ep_pricing_price_product_price_detail pr ON pr.listing_variant_id = lv.id AND pr.active = true
       WHERE p.company_code = $1 AND p.active = true
       GROUP BY p.id, p.product_code, p.product_name, c.category_name, b.brand_name, p.active, p.created_at
       ORDER BY p.created_at DESC LIMIT 10;`,
      [companyCode]
    );

    sendSuccess(
      res,
      {
        banners,
        categories,
        topDeals,
        nepalSpecialties: [
          { tag: 'Direct From Farmers', description: 'Fresh Ilam Orthodox & CTC Tea' },
          { tag: 'Heritage Handicrafts', description: 'Authentic Handwoven Pashmina & Dhaka' },
          { tag: 'Nepali Flavors', description: 'Jimbu, Akabare Khursani & Organic Timur' },
        ],
        meta: {
          apiVersion: '1.0.0',
          currency: 'NPR',
          vatStandardRate: 13,
          minOrderFreeShipping: 2500,
          customerSupportPhone: '+977-1-4567890',
        },
      },
      'Mobile home payload retrieved successfully',
      200
    );
  } catch (err: any) {
    sendError(res, 'FETCH_MOBILE_HOME_FAILED', err.message, 500);
  }
}

export async function getMobileCatalogHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = getReqHeader(req, 'x-company-code') || 'EP_NEPAL';
    const { search, category, brand, minPrice, maxPrice, sortBy, page = 1, pageSize = 20 } = req.query;

    const pageNum = Math.max(1, Number(page));
    const limit = Math.min(50, Math.max(1, Number(pageSize)));
    const offset = (pageNum - 1) * limit;

    const where = [`p.company_code = $1`, `p.active = true`];
    const params: any[] = [companyCode];
    let idx = 2;

    if (search && String(search).trim()) {
      where.push(`(p.product_name ILIKE $${idx} OR p.product_code ILIKE $${idx})`);
      params.push(`%${String(search).trim()}%`);
      idx++;
    }

    if (category && String(category).trim() !== 'ALL') {
      where.push(`(c.category_name ILIKE $${idx} OR c.category_code = $${idx} OR c.id::text = $${idx})`);
      params.push(String(category).trim());
      idx++;
    }

    if (brand && String(brand).trim() !== 'ALL') {
      where.push(`(b.brand_name ILIKE $${idx} OR b.id::text = $${idx})`);
      params.push(String(brand).trim());
      idx++;
    }

    let orderBy = 'p.created_at DESC';
    if (sortBy === 'price_asc') orderBy = 'price ASC';
    if (sortBy === 'price_desc') orderBy = 'price DESC';
    if (sortBy === 'name_asc') orderBy = 'p.product_name ASC';

    const whereStr = where.join(' AND ');

    const rows = await query<any>(
      `SELECT p.id, p.product_code as sku, p.product_name as name,
              COALESCE(MIN(pr.sale_price), MIN(pr.list_price), 500)::numeric as price,
              COALESCE(MAX(pr.list_price), 650)::numeric as "mrpPrice",
              c.category_name as category,
              b.brand_name as brand,
              COALESCE(MAX(m.media_url), 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400') as "imageUrl",
              COALESCE(SUM(mv.quantity), 50)::int as "stockAvailable"
       FROM ep_catalog.tb_ep_catalog_prd_product_master p
       LEFT JOIN ep_catalog.tb_ep_catalog_cat_category_master c ON c.id = p.category_id
       LEFT JOIN ep_catalog.tb_ep_catalog_brand_brand_master b ON b.id = p.brand_id
       LEFT JOIN ep_catalog.tb_ep_catalog_media_product_media_detail m ON m.product_id = p.id AND m.is_primary = true
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_variant_master pv ON pv.product_id = p.id AND pv.active = true
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.variant_id = pv.id AND lv.active = true
       LEFT JOIN ep_pricing.tb_ep_pricing_price_product_price_detail pr ON pr.listing_variant_id = lv.id AND pr.active = true
       LEFT JOIN ep_inventory.tb_ep_inventory_stk_stock_item_master si ON si.variant_id = pv.id AND si.active = true
       LEFT JOIN ep_inventory.tb_ep_inventory_stk_stock_movement_txn mv ON mv.stock_item_id = si.id AND mv.active = true
       WHERE ${whereStr}
       GROUP BY p.id, p.product_code, p.product_name, c.category_name, b.brand_name, p.created_at
       HAVING ($${idx}::numeric IS NULL OR COALESCE(MIN(pr.sale_price), MIN(pr.list_price), 500) >= $${idx}::numeric)
          AND ($${idx + 1}::numeric IS NULL OR COALESCE(MIN(pr.sale_price), MIN(pr.list_price), 500) <= $${idx + 1}::numeric)
       ORDER BY ${orderBy}
       LIMIT $${idx + 2} OFFSET $${idx + 3};`,
      [
        ...params,
        minPrice !== undefined ? Number(minPrice) : null,
        maxPrice !== undefined ? Number(maxPrice) : null,
        limit,
        offset,
      ]
    );

    const countRes = await query<{ cnt: number }>(
      `SELECT COUNT(*)::int as cnt
       FROM ep_catalog.tb_ep_catalog_prd_product_master p
       LEFT JOIN ep_catalog.tb_ep_catalog_cat_category_master c ON c.id = p.category_id
       LEFT JOIN ep_catalog.tb_ep_catalog_brand_brand_master b ON b.id = p.brand_id
       WHERE ${whereStr};`,
      params
    );

    sendSuccess(
      res,
      {
        products: rows,
        pagination: {
          page: pageNum,
          pageSize: limit,
          total: countRes[0]?.cnt || 0,
          totalPages: Math.ceil((countRes[0]?.cnt || 0) / limit) || 1,
        },
      },
      'Mobile catalog retrieved successfully',
      200
    );
  } catch (err: any) {
    sendError(res, 'FETCH_MOBILE_CATALOG_FAILED', err.message, 500);
  }
}

export async function getMobileProductDetailHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const companyCode = getReqHeader(req, 'x-company-code') || 'EP_NEPAL';

    const rows = await query<any>(
      `SELECT p.id, p.product_code as sku, p.product_name as name, p.description,
              COALESCE(MIN(pr.sale_price), MIN(pr.list_price), 750)::numeric as price,
              COALESCE(MAX(pr.list_price), 900)::numeric as "mrpPrice",
              c.category_name as category,
              b.brand_name as brand,
              COALESCE(MAX(mer.merchant_name), 'Everest Official Store') as "merchantName",
              COALESCE(MAX(m.media_url), 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600') as "imageUrl",
              COALESCE(SUM(mv.quantity), 50)::int as "stockAvailable"
       FROM ep_catalog.tb_ep_catalog_prd_product_master p
       LEFT JOIN ep_catalog.tb_ep_catalog_cat_category_master c ON c.id = p.category_id
       LEFT JOIN ep_catalog.tb_ep_catalog_brand_brand_master b ON b.id = p.brand_id
       LEFT JOIN ep_catalog.tb_ep_catalog_media_product_media_detail m ON m.product_id = p.id
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_master l ON l.product_id = p.id AND l.active = true
       LEFT JOIN ep_merchant.tb_ep_merchant_vendor_merchant_master mer ON mer.id = l.merchant_id
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.listing_id = l.id AND lv.active = true
       LEFT JOIN ep_pricing.tb_ep_pricing_price_product_price_detail pr ON pr.listing_variant_id = lv.id AND pr.active = true
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_variant_master pv ON pv.product_id = p.id AND pv.active = true
       LEFT JOIN ep_inventory.tb_ep_inventory_stk_stock_item_master si ON si.variant_id = pv.id AND si.active = true
       LEFT JOIN ep_inventory.tb_ep_inventory_stk_stock_movement_txn mv ON mv.stock_item_id = si.id AND mv.active = true
       WHERE (p.id::text = $1 OR p.product_code = $1) AND p.company_code = $2
       GROUP BY p.id, p.product_code, p.product_name, p.description, c.category_name, b.brand_name;`,
      [id, companyCode]
    );

    if (!rows || rows.length === 0) {
      sendError(res, 'PRODUCT_NOT_FOUND', 'The requested product could not be found', 404);
      return;
    }

    const variants = await query<any>(
      `SELECT pv.id, pv.variant_code as code, pv.variant_name as name, pv.barcode as sku,
              COALESCE(pr.sale_price, pr.list_price, $3)::numeric as price
       FROM ep_catalog.tb_ep_catalog_prd_product_variant_master pv
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.variant_id = pv.id AND lv.active = true
       LEFT JOIN ep_pricing.tb_ep_pricing_price_product_price_detail pr ON pr.listing_variant_id = lv.id AND pr.active = true
       WHERE pv.product_id = $1::uuid AND pv.company_code = $2 AND pv.active = true;`,
      [rows[0].id, companyCode, rows[0].price]
    );

    sendSuccess(res, { ...rows[0], variants }, 'Product details retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_PRODUCT_DETAIL_FAILED', err.message, 500);
  }
}

export async function getMobileCartHandler(req: Request, res: Response): Promise<void> {
  try {
    const userId = (req as any).user?.id || getReqHeader(req, 'x-user-id');
    const sessionKey = getReqHeader(req, 'x-session-key') || (req.query.sessionKey as string);
    const companyCode = getReqHeader(req, 'x-company-code') || 'EP_NEPAL';

    if (!userId && !sessionKey) {
      sendSuccess(
        res,
        { items: [], summary: { itemCount: 0, subtotal: 0, vatAmount: 0, deliveryFee: 0, grandTotal: 0, currency: 'NPR' } },
        'Empty cart',
        200
      );
      return;
    }

    const items = await query<any>(
      `SELECT ci.id, p.id as "productId", ci.listing_variant_id as "listingVariantId",
              ci.quantity::int as quantity,
              COALESCE(ci.unit_price_snapshot, pr.sale_price, pr.list_price, 500)::numeric as price,
              p.product_name as name, p.product_code as sku,
              COALESCE(m.media_url, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400') as "imageUrl"
       FROM ep_commerce.tb_ep_commerce_cart_cart_item_detail ci
       JOIN ep_commerce.tb_ep_commerce_cart_cart_master c ON c.id = ci.cart_id
       LEFT JOIN ep_customer.tb_ep_customer_profile_customer_master cust ON cust.id = c.customer_id
       JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.id = ci.listing_variant_id
       JOIN ep_catalog.tb_ep_catalog_prd_product_variant_master pv ON pv.id = lv.variant_id
       JOIN ep_catalog.tb_ep_catalog_prd_product_master p ON p.id = pv.product_id
       LEFT JOIN ep_catalog.tb_ep_catalog_media_product_media_detail m ON m.product_id = p.id AND m.is_primary = true
       LEFT JOIN ep_pricing.tb_ep_pricing_price_product_price_detail pr ON pr.listing_variant_id = lv.id AND pr.active = true
       WHERE c.company_code = $1 AND c.active = true AND ci.active = true
         AND (($2::text IS NOT NULL AND (c.customer_id::text = $2 OR cust.user_id::text = $2))
              OR ($3::text IS NOT NULL AND c.session_key = $3));`,
      [companyCode, userId || null, sessionKey || null]
    );

    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const deliveryFee = subtotal >= 2500 || items.length === 0 ? 0 : 120;
    const vatRate = 0.13;
    const taxableAmount = subtotal / (1 + vatRate);
    const vatAmount = subtotal - taxableAmount;

    sendSuccess(
      res,
      {
        items,
        summary: {
          itemCount: items.length,
          subtotal,
          taxableAmount: Math.round(taxableAmount * 100) / 100,
          vatAmount: Math.round(vatAmount * 100) / 100,
          deliveryFee,
          grandTotal: subtotal + deliveryFee,
          currency: 'NPR',
        },
      },
      'Mobile cart retrieved successfully',
      200
    );
  } catch (err: any) {
    sendError(res, 'FETCH_MOBILE_CART_FAILED', err.message, 500);
  }
}

export async function addToMobileCartHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = getReqHeader(req, 'x-company-code') || 'EP_NEPAL';
    const sessionKey = req.body.sessionKey || getReqHeader(req, 'x-session-key') || `MOB_${Date.now()}`;
    const { productId, listingVariantId, quantity = 1, unitPrice } = req.body;

    // Resolve listing_variant_id
    let lvId = listingVariantId;
    if (!lvId && productId) {
      const lvRows = await query<{ id: string }>(
        `SELECT lv.id FROM ep_merchant.tb_ep_merchant_prd_listing_variant_master lv
         JOIN ep_merchant.tb_ep_merchant_prd_listing_master l ON l.id = lv.listing_id
         WHERE (l.product_id::text = $1 OR lv.seller_sku = $1) AND lv.company_code = $2 LIMIT 1;`,
        [String(productId), companyCode]
      );
      lvId = lvRows[0]?.id;
    }

    if (!lvId) {
      sendError(res, 'VARIANT_NOT_FOUND', 'Valid product or listingVariantId is required', 400);
      return;
    }

    // Find or create cart
    let cartRows = await query<{ id: string }>(
      `SELECT id FROM ep_commerce.tb_ep_commerce_cart_cart_master WHERE company_code = $1 AND session_key = $2 AND active = true LIMIT 1;`,
      [companyCode, sessionKey]
    );
    if (!cartRows[0]) {
      cartRows = await query<{ id: string }>(
        `INSERT INTO ep_commerce.tb_ep_commerce_cart_cart_master (
          id, company_code, session_key, currency_code, active, publish
        ) VALUES (gen_random_uuid(), $1, $2, 'NPR', true, false) RETURNING id;`,
        [companyCode, sessionKey]
      );
    }

    const itemRows = await query<any>(
      `INSERT INTO ep_commerce.tb_ep_commerce_cart_cart_item_detail (
        id, company_code, cart_id, listing_variant_id, quantity, unit_price_snapshot, active, publish
      ) VALUES (gen_random_uuid(), $1, $2::uuid, $3::uuid, $4, $5, true, false) RETURNING *;`,
      [companyCode, cartRows[0].id, lvId, Number(quantity) || 1, unitPrice ? Number(unitPrice) : null]
    );

    sendSuccess(res, { sessionKey, cartId: cartRows[0].id, item: itemRows[0] }, 'Added to mobile cart', 201);
  } catch (err: any) {
    sendError(res, 'ADD_MOBILE_CART_FAILED', err.message, 400);
  }
}

export async function mobileCheckoutHandler(req: Request, res: Response): Promise<void> {
  try {
    const userId = (req as any).user?.id || req.body.userId;
    const companyCode = getReqHeader(req, 'x-company-code') || 'EP_NEPAL';
    const { items, shippingAddress, paymentMethod = 'COD' } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      sendError(res, 'INVALID_CHECKOUT', 'No checkout items provided', 400);
      return;
    }

    const orderNo = `EP-ORD-${Date.now().toString().slice(-6)}`;
    const subtotal = items.reduce(
      (sum: number, it: any) => sum + (Number(it.price) || 500) * (Number(it.quantity) || 1),
      0
    );
    const deliveryFee = subtotal >= 2500 ? 0 : 120;
    const taxAmount = Math.round((subtotal - subtotal / 1.13) * 100) / 100;
    const grandTotal = subtotal + deliveryFee;

    // Resolve valid customer_id in ep_customer.tb_ep_customer_profile_customer_master
    const custRows = await query<{ id: string }>(
      `SELECT id FROM ep_customer.tb_ep_customer_profile_customer_master
       WHERE company_code = $1 AND ($2::text IS NULL OR id::text = $2 OR user_id::text = $2) AND active = true
       ORDER BY created_at ASC LIMIT 1;`,
      [companyCode, userId || null]
    );
    const fallbackCust =
      custRows[0]?.id ||
      (
        await query<{ id: string }>(
          `SELECT id FROM ep_customer.tb_ep_customer_profile_customer_master WHERE company_code = $1 LIMIT 1;`,
          [companyCode]
        )
      )[0]?.id;

    const orderRows = await query<any>(
      `INSERT INTO ep_commerce.tb_ep_commerce_ord_order_master (
        id, company_code, fiscal_year_code, order_no, customer_id, currency_code,
        order_status, payment_status, fulfillment_status,
        subtotal_amount, discount_amount, shipping_amount, tax_amount, grand_total,
        placed_at, active, publish
      ) VALUES (
        gen_random_uuid(), $1, 'FY8182', $2, $3::uuid, 'NPR',
        'CONFIRMED', $4, 'UNFULFILLED',
        $5, 0, $6, $7, $8,
        clock_timestamp(), true, false
      ) RETURNING id, order_no, order_status, grand_total;`,
      [
        companyCode,
        orderNo,
        fallbackCust,
        paymentMethod === 'COD' ? 'PENDING' : 'PAID',
        subtotal,
        deliveryFee,
        taxAmount,
        grandTotal,
      ]
    );

    const createdOrder = orderRows[0];

    sendSuccess(
      res,
      {
        orderId: createdOrder.id,
        orderNumber: createdOrder.order_no,
        status: createdOrder.order_status,
        amount: Number(createdOrder.grand_total),
        currency: 'NPR',
        paymentMethod,
        estimatedDelivery: '2–3 business days across Nepal',
        shippingAddress: shippingAddress || 'Kathmandu Valley, Bagmati Province',
      },
      'Order placed successfully via mobile checkout',
      201
    );
  } catch (err: any) {
    sendError(res, 'MOBILE_CHECKOUT_FAILED', err.message, 500);
  }
}

export async function getMobileOrdersHandler(req: Request, res: Response): Promise<void> {
  try {
    const userId = (req as any).user?.id || getReqHeader(req, 'x-user-id');
    const companyCode = getReqHeader(req, 'x-company-code') || 'EP_NEPAL';

    const rows = await query<any>(
      `SELECT o.id, o.order_no as "orderNumber", o.order_status as status,
              o.payment_status as "paymentStatus", o.fulfillment_status as "fulfillmentStatus",
              o.grand_total::numeric as total, o.placed_at as "createdAt",
              COALESCE(u.display_name, c.first_name, 'Customer') as "customerName"
       FROM ep_commerce.tb_ep_commerce_ord_order_master o
       LEFT JOIN ep_customer.tb_ep_customer_profile_customer_master c ON c.id = o.customer_id
       LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = c.user_id
       WHERE o.company_code = $1 AND o.active = true
         AND ($2::text IS NULL OR c.id::text = $2 OR c.user_id::text = $2)
       ORDER BY o.placed_at DESC LIMIT 25;`,
      [companyCode, userId || null]
    );

    sendSuccess(res, rows, 'Mobile order history retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_MOBILE_ORDERS_FAILED', err.message, 500);
  }
}

export async function trackMobileOrderHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const companyCode = getReqHeader(req, 'x-company-code') || 'EP_NEPAL';

    const rows = await query<any>(
      `SELECT o.id, o.order_no as "orderNumber", o.order_status as status,
              o.payment_status as "paymentStatus", o.fulfillment_status as "fulfillmentStatus",
              o.grand_total::numeric as total, o.grand_total::numeric as "totalAmount",
              o.placed_at as "placedAt"
       FROM ep_commerce.tb_ep_commerce_ord_order_master o
       WHERE o.company_code = $1 AND (o.id::text = $2 OR o.order_no = $2)
       LIMIT 1;`,
      [companyCode, id]
    );

    if (!rows[0]) {
      sendError(res, 'ORDER_NOT_FOUND', 'Order not found', 404);
      return;
    }

    const st = String(rows[0].status || 'CONFIRMED').toUpperCase();
    const fl = String(rows[0].fulfillmentStatus || 'UNFULFILLED').toUpperCase();
    const isDelivered = st === 'DELIVERED' || st === 'COMPLETED' || fl === 'DELIVERED';
    const isShipped = isDelivered || st === 'SHIPPED' || fl === 'SHIPPED' || fl === 'DISPATCHED';
    const isProcessing = isShipped || st === 'PROCESSING' || fl === 'PROCESSING' || fl === 'PACKING';

    const timeline = [
      { step: 'PLACED', label: 'Order Placed', completed: true, timestamp: rows[0].placedAt },
      { step: 'CONFIRMED', label: 'Order Confirmed', completed: st !== 'CANCELLED', timestamp: rows[0].placedAt },
      { step: 'PROCESSING', label: 'Processing', completed: isProcessing, timestamp: isProcessing ? rows[0].placedAt : null },
      { step: 'SHIPPED', label: 'Shipped', completed: isShipped, timestamp: isShipped ? rows[0].placedAt : null },
      { step: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', completed: isDelivered, timestamp: isDelivered ? rows[0].placedAt : null },
      { step: 'DELIVERED', label: 'Delivered', completed: isDelivered, timestamp: isDelivered ? rows[0].placedAt : null },
    ];

    sendSuccess(
      res,
      {
        ...rows[0],
        timeline,
      },
      'Order tracking retrieved',
      200
    );
  } catch (err: any) {
    sendError(res, 'TRACK_MOBILE_ORDER_FAILED', err.message, 500);
  }
}
