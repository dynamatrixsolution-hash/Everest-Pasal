// ==============================================================================
// EVEREST PASAL - CART REPOSITORY
// Direct data access for ep_commerce shopping cart sessions in PostgreSQL 18
// ==============================================================================

import { query, execute } from '../db.js';

export interface CartItemRow {
  id: string;
  cart_id: string;
  listing_variant_id: string;
  variant_id: string;
  listing_id: string;
  product_id: string;
  category_id: string | null;
  merchant_id: string;
  merchant_name: string;
  legal_name: string;
  store_name: string;
  quantity: number;
  unit_price_snapshot: number | null;
  product_name: string;
  seller_sku: string;
  price: number;
  image_url: string | null;
  stock_available: number;
}

export class CartRepository {
  private companyCode: string;

  constructor(companyCode: string = 'EP_NEPAL') {
    this.companyCode = companyCode;
  }

  async getOrCreateCart(customerId?: string, sessionKey?: string): Promise<any> {
    let cart: any = null;

    if (customerId) {
      const rows = await query<any>(
        `SELECT * FROM ep_commerce.tb_ep_commerce_cart_cart_master 
         WHERE company_code = $1 AND customer_id = $2::uuid AND active = true 
         ORDER BY created_at DESC LIMIT 1;`,
        [this.companyCode, customerId]
      );
      cart = rows[0];
    } else if (sessionKey) {
      const rows = await query<any>(
        `SELECT * FROM ep_commerce.tb_ep_commerce_cart_cart_master 
         WHERE company_code = $1 AND session_key = $2 AND active = true 
         ORDER BY created_at DESC LIMIT 1;`,
        [this.companyCode, sessionKey]
      );
      cart = rows[0];
    }

    if (!cart) {
      const newCartRows = await query<any>(
        `INSERT INTO ep_commerce.tb_ep_commerce_cart_cart_master (
          id, company_code, customer_id, session_key, currency_code, active, publish
        ) VALUES (
          gen_random_uuid(), $1, $2::uuid, $3, 'NPR', true, false
        ) RETURNING *;`,
        [this.companyCode, customerId || null, sessionKey || null]
      );
      cart = newCartRows[0];
    }

    // Fetch cart items with vendor, product, price & inventory context
    const rawItems = await query<any>(
      `SELECT 
        ci.id,
        ci.cart_id,
        ci.listing_variant_id,
        ci.quantity::numeric as quantity,
        ci.unit_price_snapshot,
        p.id as product_id,
        p.category_id,
        p.product_name,
        lv.variant_id,
        lv.listing_id,
        lv.seller_sku,
        l.merchant_id,
        COALESCE(NULLIF(m.merchant_name, ''), NULLIF(st.store_name, ''), 'Everest Direct') as merchant_name,
        COALESCE(NULLIF(m.legal_name, ''), NULLIF(m.merchant_name, ''), 'Everest Direct') as legal_name,
        COALESCE(NULLIF(st.store_name, ''), NULLIF(m.merchant_name, ''), 'Everest Direct') as store_name,
        COALESCE(pr.sale_price, pr.list_price, ci.unit_price_snapshot, 0)::numeric as price,
        (
          SELECT media_url 
          FROM ep_catalog.tb_ep_catalog_media_product_media_detail med 
          WHERE med.product_id = p.id AND med.active = true 
          ORDER BY med.is_primary DESC, med.sort_order ASC 
          LIMIT 1
        ) as primary_media_url,
        EXISTS (
          SELECT 1
          FROM ep_inventory.tb_ep_inventory_stk_stock_item_master si
          WHERE si.company_code = $1
            AND si.variant_id = lv.variant_id
            AND (si.merchant_id IS NULL OR si.merchant_id = l.merchant_id)
            AND si.active = true
        ) as has_stock_record,
        GREATEST(
          0,
          COALESCE((
            SELECT SUM(mv.quantity)
            FROM ep_inventory.tb_ep_inventory_stk_stock_item_master si
            JOIN ep_inventory.tb_ep_inventory_stk_stock_movement_txn mv
              ON mv.stock_item_id = si.id AND mv.active = true
            WHERE si.company_code = $1
              AND si.variant_id = lv.variant_id
              AND (si.merchant_id IS NULL OR si.merchant_id = l.merchant_id)
              AND si.active = true
          ), 0) - COALESCE((
            SELECT SUM(sr.quantity)
            FROM ep_inventory.tb_ep_inventory_stk_stock_item_master si
            JOIN ep_inventory.tb_ep_inventory_stk_stock_reservation_txn sr
              ON sr.stock_item_id = si.id
             AND sr.active = true
             AND sr.released_at IS NULL
             AND (sr.expires_at IS NULL OR sr.expires_at > clock_timestamp())
            WHERE si.company_code = $1
              AND si.variant_id = lv.variant_id
              AND (si.merchant_id IS NULL OR si.merchant_id = l.merchant_id)
              AND si.active = true
          ), 0)
        )::int as inv_stock_available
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
      [this.companyCode, cart.id]
    );

    // Fallback VN_STOCK lookup for items without relational stock_item_master rows
    const vnStockMap = new Map<string, number>();
    const itemsWithoutRelStock = rawItems.filter((it) => !it.has_stock_record);
    if (itemsWithoutRelStock.length > 0) {
      const candidateKeys = Array.from(
        new Set(
          itemsWithoutRelStock.flatMap((it) => [
            `${it.merchant_id}:${it.listing_id}`,
            `${it.merchant_id}:${it.product_id}`,
          ])
        )
      );
      if (candidateKeys.length > 0) {
        const stockRows = await query<{ setting_key: string; setting_value: string }>(
          `SELECT setting_key, setting_value
           FROM ep_system.tb_ep_system_company_setting_master
           WHERE company_code = $1
             AND setting_group = 'VN_STOCK'
             AND setting_key = ANY($2::text[])
             AND active = true;`,
          [this.companyCode, candidateKeys]
        );
        for (const r of stockRows) {
          const parsed = Number(JSON.parse(r.setting_value));
          if (Number.isFinite(parsed)) {
            vnStockMap.set(r.setting_key, Math.max(0, Math.floor(parsed)));
          }
        }
      }
    }

    const items: CartItemRow[] = rawItems.map((it) => {
      let stockAvailable = 50;
      if (it.has_stock_record) {
        stockAvailable = Math.max(0, Number(it.inv_stock_available) || 0);
      } else {
        const byListing = vnStockMap.get(`${it.merchant_id}:${it.listing_id}`);
        const byProduct = vnStockMap.get(`${it.merchant_id}:${it.product_id}`);
        if (byListing !== undefined) stockAvailable = byListing;
        else if (byProduct !== undefined) stockAvailable = byProduct;
      }

      return {
        ...it,
        image_url: it.primary_media_url || null,
        stock_available: stockAvailable,
      };
    });

    const subtotal = items.reduce((acc, item) => acc + Number(item.price) * Number(item.quantity), 0);

    return {
      ...cart,
      items,
      subtotal,
      itemCount: items.reduce((acc, item) => acc + Number(item.quantity), 0),
    };
  }

  async addItem(cartId: string, listingVariantId: string, quantity: number): Promise<void> {
    // Check if item already exists in cart
    const existing = await query<any>(
      `SELECT id, quantity FROM ep_commerce.tb_ep_commerce_cart_cart_item_detail 
       WHERE company_code = $1 AND cart_id = $2::uuid AND listing_variant_id = $3::uuid AND active = true;`,
      [this.companyCode, cartId, listingVariantId]
    );

    if (existing.length > 0) {
      const newQty = Number(existing[0].quantity) + Number(quantity);
      await execute(
        `UPDATE ep_commerce.tb_ep_commerce_cart_cart_item_detail 
         SET quantity = $1, updated_at = clock_timestamp() 
         WHERE id = $2::uuid;`,
        [newQty, existing[0].id]
      );
    } else {
      await execute(
        `INSERT INTO ep_commerce.tb_ep_commerce_cart_cart_item_detail (
          id, company_code, cart_id, listing_variant_id, quantity, active, publish
        ) VALUES (
          gen_random_uuid(), $1, $2::uuid, $3::uuid, $4, true, false
        );`,
        [this.companyCode, cartId, listingVariantId, quantity]
      );
    }
  }

  async updateItemQuantity(itemId: string, quantity: number, cartId?: string): Promise<boolean> {
    if (quantity <= 0) {
      return this.removeItem(itemId, cartId);
    }
    if (cartId) {
      const affected = await execute(
        `UPDATE ep_commerce.tb_ep_commerce_cart_cart_item_detail 
         SET quantity = $1, updated_at = clock_timestamp() 
         WHERE company_code = $2 AND id = $3::uuid AND cart_id = $4::uuid AND active = true;`,
        [quantity, this.companyCode, itemId, cartId]
      );
      return affected > 0;
    }
    const affected = await execute(
      `UPDATE ep_commerce.tb_ep_commerce_cart_cart_item_detail 
       SET quantity = $1, updated_at = clock_timestamp() 
       WHERE company_code = $2 AND id = $3::uuid AND active = true;`,
      [quantity, this.companyCode, itemId]
    );
    return affected > 0;
  }

  async removeItem(itemId: string, cartId?: string): Promise<boolean> {
    if (cartId) {
      const affected = await execute(
        `UPDATE ep_commerce.tb_ep_commerce_cart_cart_item_detail 
         SET active = false, publish = false, updated_at = clock_timestamp() 
         WHERE company_code = $1 AND id = $2::uuid AND cart_id = $3::uuid AND active = true;`,
        [this.companyCode, itemId, cartId]
      );
      return affected > 0;
    }
    const affected = await execute(
      `UPDATE ep_commerce.tb_ep_commerce_cart_cart_item_detail 
       SET active = false, publish = false, updated_at = clock_timestamp() 
       WHERE company_code = $1 AND id = $2::uuid AND active = true;`,
      [this.companyCode, itemId]
    );
    return affected > 0;
  }

  async clearCart(cartId: string): Promise<void> {
    await execute(
      `UPDATE ep_commerce.tb_ep_commerce_cart_cart_item_detail 
       SET active = false, publish = false, updated_at = clock_timestamp() 
       WHERE company_code = $1 AND cart_id = $2::uuid AND active = true;`,
      [this.companyCode, cartId]
    );
  }
}
