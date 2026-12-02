// ==============================================================================
// EVEREST PASAL - INVENTORY REPOSITORY (ep_inventory)
// Strict Movement Audit & Reservation Invariant Enforcement
// ==============================================================================

import { query, execute } from '../db.js';

export class InsufficientStockError extends Error {
  public readonly code = 'INSUFFICIENT_STOCK';
  public readonly statusCode = 409;

  constructor(message: string) {
    super(message);
    this.name = 'InsufficientStockError';
  }
}

export class InventoryRepository {
  private companyCode: string;

  constructor(companyCode: string = 'EP_NEPAL') {
    this.companyCode = companyCode;
  }

  private async resolveVariantContext(inputId: string): Promise<{
    variantId: string;
    merchantId: string | null;
    listingId: string | null;
    productId: string | null;
    productName: string | null;
  }> {
    const pvRows = await query<{ id: string; product_id: string }>(
      `SELECT id, product_id
       FROM ep_catalog.tb_ep_catalog_prd_product_variant_master
       WHERE company_code = $1 AND id = $2::uuid AND active = true
       LIMIT 1;`,
      [this.companyCode, inputId]
    );
    if (pvRows[0]) {
      return {
        variantId: pvRows[0].id,
        merchantId: null,
        listingId: null,
        productId: pvRows[0].product_id,
        productName: null,
      };
    }

    const lvRows = await query<{
      variant_id: string;
      merchant_id: string;
      listing_id: string;
      product_id: string;
      product_name: string;
    }>(
      `SELECT lv.variant_id, l.merchant_id, l.id as listing_id, l.product_id, p.product_name
       FROM ep_merchant.tb_ep_merchant_prd_listing_variant_master lv
       JOIN ep_merchant.tb_ep_merchant_prd_listing_master l ON l.id = lv.listing_id
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_master p ON p.id = l.product_id
       WHERE lv.company_code = $1 AND lv.id = $2::uuid AND lv.active = true
       LIMIT 1;`,
      [this.companyCode, inputId]
    );
    if (lvRows[0]) {
      return {
        variantId: lvRows[0].variant_id,
        merchantId: lvRows[0].merchant_id,
        listingId: lvRows[0].listing_id,
        productId: lvRows[0].product_id,
        productName: lvRows[0].product_name,
      };
    }

    return {
      variantId: inputId,
      merchantId: null,
      listingId: null,
      productId: null,
      productName: null,
    };
  }

  async getWarehouses(): Promise<any[]> {
    return await query(
      `SELECT * FROM ep_inventory.tb_ep_inventory_wh_warehouse_master 
       WHERE company_code = $1 AND active = true 
       ORDER BY warehouse_name ASC;`,
      [this.companyCode]
    );
  }

  async getStockItems(params: { warehouseId?: string; variantId?: string; listingVariantId?: string; page?: number; pageSize?: number } = {}): Promise<{ data: any[]; total: number }> {
    const page = Math.max(1, params.page || 1);
    const pageSize = Math.min(100, Math.max(1, params.pageSize || 20));
    const offset = (page - 1) * pageSize;

    let whereClauses = [`s.company_code = $1`, `s.active = true`];
    let queryParams: any[] = [this.companyCode];
    let idx = 2;

    if (params.warehouseId) {
      whereClauses.push(`s.warehouse_id = $${idx}::uuid`);
      queryParams.push(params.warehouseId);
      idx++;
    }

    const rawVarId = params.variantId || params.listingVariantId;
    if (rawVarId) {
      const resolved = await this.resolveVariantContext(rawVarId);
      whereClauses.push(`s.variant_id = $${idx}::uuid`);
      queryParams.push(resolved.variantId);
      idx++;
    }

    const whereSql = whereClauses.join(' AND ');

    const countRows = await query<{ count: number }>(
      `SELECT count(*)::int as count FROM ep_inventory.tb_ep_inventory_stk_stock_item_master s WHERE ${whereSql};`,
      queryParams
    );

    const total = countRows[0]?.count || 0;

    const data = await query(
      `SELECT s.*, w.warehouse_name, w.warehouse_code, p.product_name, v.variant_name, v.sku as variant_sku,
              COALESCE((SELECT SUM(m.quantity) FROM ep_inventory.tb_ep_inventory_stk_stock_movement_txn m WHERE m.stock_item_id = s.id AND m.active = true), 0) as quantity_on_hand,
              COALESCE((SELECT SUM(r.quantity) FROM ep_inventory.tb_ep_inventory_stk_stock_reservation_txn r WHERE r.stock_item_id = s.id AND r.released_at IS NULL AND (r.expires_at IS NULL OR r.expires_at > clock_timestamp()) AND r.active = true), 0) as quantity_reserved
       FROM ep_inventory.tb_ep_inventory_stk_stock_item_master s
       JOIN ep_inventory.tb_ep_inventory_wh_warehouse_master w ON w.id = s.warehouse_id
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_variant_master v ON v.id = s.variant_id
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_master p ON p.id = v.product_id
       WHERE ${whereSql}
       ORDER BY s.updated_at DESC
       LIMIT $${idx} OFFSET $${idx + 1};`,
      [...queryParams, pageSize, offset]
    );

    return { data, total };
  }

  async adjustStock(data: {
    warehouseId: string;
    variantId?: string;
    listingVariantId?: string;
    quantityDelta: number;
    movementType?: string;
    referenceType?: string;
    referenceId?: string;
    reasonCode?: string;
    performedByUserId?: string;
  }): Promise<{ stockItem: any; movement: any }> {
    const rawVariantId = data.variantId || data.listingVariantId;
    if (!rawVariantId) {
      throw new Error('variantId or listingVariantId is required');
    }
    const resolved = await this.resolveVariantContext(rawVariantId);
    const variantId = resolved.variantId;

    // 1. Find or create stock item
    let stockRows = await query(
      `SELECT * FROM ep_inventory.tb_ep_inventory_stk_stock_item_master 
       WHERE company_code = $1 AND warehouse_id = $2::uuid AND variant_id = $3::uuid 
       FOR UPDATE;`,
      [this.companyCode, data.warehouseId, variantId]
    );

    let stockItem: any;
    if (!stockRows[0]) {
      const created = await query(
        `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_item_master (
          id, company_code, warehouse_id, variant_id, merchant_id, sku, active, publish
        ) VALUES (
          gen_random_uuid(), $1, $2::uuid, $3::uuid, $4::uuid, $5, true, false
        ) RETURNING *;`,
        [this.companyCode, data.warehouseId, variantId, resolved.merchantId, `SKU-${Date.now()}`]
      );
      stockItem = created[0];
    } else {
      stockItem = stockRows[0];
    }

    // Calculate current balance
    const balRows = await query<{ sum: number }>(
      `SELECT COALESCE(SUM(quantity), 0) as sum 
       FROM ep_inventory.tb_ep_inventory_stk_stock_movement_txn 
       WHERE stock_item_id = $1::uuid AND active = true;`,
      [stockItem.id]
    );
    const previousOnHand = Number(balRows[0]?.sum || 0);
    const newOnHand = previousOnHand + data.quantityDelta;

    if (newOnHand < 0) {
      throw new Error(`Insufficient stock: Cannot reduce quantity by ${Math.abs(data.quantityDelta)}. On hand is ${previousOnHand}.`);
    }

    // Insert stock adjustment audit record
    await query(
      `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_adjustment_txn (
        id, company_code, fiscal_year_code, stock_item_id, adjustment_reason, quantity_delta, approved_at, active, publish
      ) VALUES (
        gen_random_uuid(), $1, 'FY8182', $2::uuid, $3, $4, clock_timestamp(), true, false
      );`,
      [this.companyCode, stockItem.id, data.reasonCode || 'MANUAL_COUNT', data.quantityDelta]
    );

    // Insert mandatory movement transaction (Audit Trail)
    const movementRows = await query(
      `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_movement_txn (
        id, company_code, fiscal_year_code, stock_item_id, movement_type,
        quantity, reference_type, reference_id, occurred_at, active, publish
      ) VALUES (
        gen_random_uuid(), $1, 'FY8182', $2::uuid, $3, $4, $5, $6, clock_timestamp(), true, false
      ) RETURNING *;`,
      [
        this.companyCode,
        stockItem.id,
        data.movementType || (data.quantityDelta > 0 ? 'PURCHASE_RECEIPT' : 'SALES_ISSUE'),
        data.quantityDelta,
        data.referenceType || 'MANUAL_ADJUSTMENT',
        data.referenceId || null,
      ]
    );

    return { stockItem: { ...stockItem, quantity_on_hand: newOnHand }, movement: movementRows[0] };
  }

  async reserveStock(data: {
    warehouseId: string;
    variantId?: string;
    listingVariantId?: string;
    quantity: number;
    referenceType?: string;
    referenceId?: string;
    expiresAt?: Date;
  }): Promise<any> {
    const rawVariantId = data.variantId || data.listingVariantId;
    if (!rawVariantId) {
      throw new Error('variantId or listingVariantId is required for reservation');
    }
    const resolved = await this.resolveVariantContext(rawVariantId);
    const variantId = resolved.variantId;
    const stockRows = await query(
      `SELECT * FROM ep_inventory.tb_ep_inventory_stk_stock_item_master 
       WHERE company_code = $1 AND warehouse_id = $2::uuid AND variant_id = $3::uuid AND active = true
       FOR UPDATE;`,
      [this.companyCode, data.warehouseId, variantId]
    );

    if (!stockRows[0]) {
      throw new Error('Stock item not found for reservation');
    }

    const item = stockRows[0];

    // Insert reservation txn
    const res = await query(
      `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_reservation_txn (
        id, company_code, stock_item_id, reservation_type, reference_id,
        quantity, reserved_at, expires_at, active, publish
      ) VALUES (
        gen_random_uuid(), $1, $2::uuid, $3, $4, $5, clock_timestamp(), $6, true, false
      ) RETURNING *;`,
      [
        this.companyCode,
        item.id,
        data.referenceType || 'CHECKOUT_HOLD',
        data.referenceId || null,
        data.quantity,
        data.expiresAt || new Date(Date.now() + 30 * 60 * 1000), // default 30 min expiration
      ]
    );

    return res[0];
  }

  async releaseReservation(reservationId: string): Promise<void> {
    await execute(
      `UPDATE ep_inventory.tb_ep_inventory_stk_stock_reservation_txn 
       SET released_at = clock_timestamp(), updated_at = clock_timestamp() 
       WHERE company_code = $1 AND id = $2::uuid AND released_at IS NULL;`,
      [this.companyCode, reservationId]
    );
  }

  /**
   * Transactional multi-item stock availability validation & reservation for checkout.
   * Should be invoked inside withTransaction().
   */
  async checkAndReserveForOrder(
    items: Array<{
      listingVariantId: string;
      variantId?: string;
      merchantId?: string;
      listingId?: string;
      productId?: string;
      productName?: string;
      quantity: number;
    }>,
    orderId: string
  ): Promise<void> {
    for (const item of items) {
      const requestedQty = Number(item.quantity);
      if (!Number.isFinite(requestedQty) || requestedQty <= 0) {
        throw new Error(`Invalid item quantity for ${item.productName || item.listingVariantId}`);
      }

      let variantId = item.variantId;
      let merchantId = item.merchantId;
      let listingId = item.listingId;
      let productId = item.productId;
      let productName = item.productName || 'Product';

      if (!variantId || !merchantId || !listingId || !productId) {
        const resolved = await this.resolveVariantContext(item.listingVariantId);
        variantId = variantId || resolved.variantId;
        merchantId = merchantId || resolved.merchantId || undefined;
        listingId = listingId || resolved.listingId || undefined;
        productId = productId || resolved.productId || undefined;
        productName = item.productName || resolved.productName || productName;
      }

      // Lock matching stock items FOR UPDATE
      const stockRows = await query<{ id: string; warehouse_id: string; merchant_id: string | null }>(
        `SELECT id, warehouse_id, merchant_id
         FROM ep_inventory.tb_ep_inventory_stk_stock_item_master
         WHERE company_code = $1
           AND variant_id = $2::uuid
           AND ($3::uuid IS NULL OR merchant_id = $3::uuid OR merchant_id IS NULL)
           AND active = true
         ORDER BY (merchant_id IS NOT DISTINCT FROM $3::uuid) DESC, created_at ASC
         FOR UPDATE;`,
        [this.companyCode, variantId, merchantId || null]
      );

      if (stockRows.length > 0) {
        const perStockAvailability: Array<{ stockItemId: string; available: number }> = [];
        let totalAvailable = 0;

        for (const sRow of stockRows) {
          const balRows = await query<{ on_hand: number; reserved: number }>(
            `SELECT
               COALESCE((
                 SELECT SUM(m.quantity)
                 FROM ep_inventory.tb_ep_inventory_stk_stock_movement_txn m
                 WHERE m.stock_item_id = $1::uuid AND m.active = true
               ), 0)::numeric AS on_hand,
               COALESCE((
                 SELECT SUM(r.quantity)
                 FROM ep_inventory.tb_ep_inventory_stk_stock_reservation_txn r
                 WHERE r.stock_item_id = $1::uuid
                   AND r.released_at IS NULL
                   AND (r.expires_at IS NULL OR r.expires_at > clock_timestamp())
                   AND r.active = true
               ), 0)::numeric AS reserved;`,
            [sRow.id]
          );
          const onHand = Number(balRows[0]?.on_hand || 0);
          const reserved = Number(balRows[0]?.reserved || 0);
          const available = Math.max(0, onHand - reserved);
          totalAvailable += available;
          if (available > 0) {
            perStockAvailability.push({ stockItemId: sRow.id, available });
          }
        }

        if (totalAvailable < requestedQty) {
          throw new InsufficientStockError(
            `Insufficient stock for "${productName}". Requested ${requestedQty}, available ${totalAvailable}.`
          );
        }

        let remaining = requestedQty;
        for (const entry of perStockAvailability) {
          if (remaining <= 0) break;
          const allocateQty = Math.min(remaining, entry.available);
          await execute(
            `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_reservation_txn (
              id, company_code, stock_item_id, reservation_type, reference_id,
              quantity, reserved_at, expires_at, active, publish
            ) VALUES (
              gen_random_uuid(), $1, $2::uuid, 'ORDER_HOLD', $3::uuid,
              $4, clock_timestamp(), NULL, true, false
            );`,
            [this.companyCode, entry.stockItemId, orderId, allocateQty]
          );
          remaining -= allocateQty;
        }
      } else if (merchantId && (listingId || productId)) {
        // Check VN_STOCK persistent setting if vendor configured stock without warehouse stock_item_master
        const keys = [
          listingId ? `${merchantId}:${listingId}` : null,
          productId ? `${merchantId}:${productId}` : null,
        ].filter(Boolean) as string[];

        const vnRows = await query<{ id: string; setting_key: string; setting_value: string }>(
          `SELECT id, setting_key, setting_value
           FROM ep_system.tb_ep_system_company_setting_master
           WHERE company_code = $1
             AND setting_group = 'VN_STOCK'
             AND setting_key = ANY($2::text[])
             AND active = true
           ORDER BY created_at DESC
           FOR UPDATE;`,
          [this.companyCode, keys]
        );

        if (vnRows[0]) {
          const parsedVal = Number(JSON.parse(vnRows[0].setting_value));
          if (Number.isFinite(parsedVal)) {
            if (parsedVal < requestedQty) {
              throw new InsufficientStockError(
                `Insufficient stock for "${productName}". Requested ${requestedQty}, available ${Math.max(0, parsedVal)}.`
              );
            }
            const nextVal = Math.max(0, parsedVal - requestedQty);
            await execute(
              `UPDATE ep_system.tb_ep_system_company_setting_master
               SET setting_value = $1, updated_at = clock_timestamp()
               WHERE id = $2::uuid;`,
              [JSON.stringify(nextVal), vnRows[0].id]
            );
          }
        } else if (requestedQty > 50) {
          throw new InsufficientStockError(
            `Insufficient stock for "${productName}". Requested ${requestedQty}, available 50.`
          );
        }
      }
    }
  }

  /**
   * Release active order stock reservations and post compensating movement rows if SALES_ISSUE occurred.
   * Respects trg_append_only_* on stock_movement_txn (never UPDATEs movement rows).
   */
  async releaseOrderReservationsAndRestoreStock(orderId: string): Promise<void> {
    await execute(
      `UPDATE ep_inventory.tb_ep_inventory_stk_stock_reservation_txn
       SET released_at = clock_timestamp(), updated_at = clock_timestamp()
       WHERE company_code = $1
         AND reference_id = $2::uuid
         AND released_at IS NULL
         AND active = true;`,
      [this.companyCode, orderId]
    );

    const netIssuedRows = await query<{ stock_item_id: string; net_qty: number }>(
      `SELECT stock_item_id, COALESCE(SUM(quantity), 0)::numeric AS net_qty
       FROM ep_inventory.tb_ep_inventory_stk_stock_movement_txn
       WHERE company_code = $1
         AND reference_id = $2::uuid
         AND movement_type IN ('SALES_ISSUE', 'CANCEL_RESTORE', 'RETURN_IN')
         AND active = true
       GROUP BY stock_item_id
       HAVING COALESCE(SUM(quantity), 0) < 0;`,
      [this.companyCode, orderId]
    );

    for (const row of netIssuedRows) {
      const restoreQty = Math.abs(Number(row.net_qty));
      if (restoreQty > 0) {
        await execute(
          `INSERT INTO ep_inventory.tb_ep_inventory_stk_stock_movement_txn (
            id, company_code, fiscal_year_code, stock_item_id, movement_type,
            quantity, reference_type, reference_id, occurred_at, active, publish
          ) VALUES (
            gen_random_uuid(), $1, 'FY8182', $2::uuid, 'CANCEL_RESTORE',
            $3, 'ORDER_CANCELLATION', $4::uuid, clock_timestamp(), true, false
          );`,
          [this.companyCode, row.stock_item_id, restoreQty, orderId]
        );
      }
    }
  }
}
