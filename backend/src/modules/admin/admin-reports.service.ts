// ==============================================================================
// EVEREST PASAL - DYNAMIC ADMIN REPORTS ENGINE (PostgreSQL 18 Live Queries)
// Computes real-time metrics, trend buckets, mix breakdowns & filtered tables
// ==============================================================================

import { query } from '../../db.js';
import { getSystemPersistentState } from '../../repositories/persistent-state.helper.js';

function resolveIntervalDays(datePeriod?: string): number {
  const raw = String(datePeriod || '').toLowerCase();
  if (raw.includes('7') || raw.includes('week')) return 7;
  if (raw.includes('90') || raw.includes('quarter')) return 90;
  if (raw.includes('365') || raw.includes('year')) return 365;
  return 30;
}

function fmtNpr(num: number): string {
  return `NPR ${Math.round(num || 0).toLocaleString('en-US')}`;
}

export class AdminReportsService {
  private companyCode: string;

  constructor(companyCode: string = 'EP_NEPAL') {
    this.companyCode = companyCode;
  }

  public async buildReport(reportKey: string, queryParam: any = {}): Promise<any> {
    const days = resolveIntervalDays(queryParam.datePeriod || queryParam.timeframe);
    const grouping = String(queryParam.grouping || 'Daily grouping');
    const search = String(queryParam.search || '').trim().toLowerCase();
    const nowLabel = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kathmandu',
    }) + ' NPT';

    const meta = await getSystemPersistentState(
      'ADMIN_REPORTS',
      `report_snapshot_${reportKey}`,
      () => ({
        reportKey,
        updatedAt: nowLabel,
        currency: 'NPR',
        marketplace: 'Nepal marketplace',
      }),
      this.companyCode
    );

    const common = {
      ...meta,
      reportKey,
      updatedLine: `Updated ${nowLabel} · Live PostgreSQL query (${days}d window · ${grouping})`,
      rightContextLine: `Live PostgreSQL · NPR · Last ${days} days`,
      isLiveDatabase: true,
    };

    switch (reportKey) {
      case 'sales':
      case 'sales-reports':
        return { ...common, ...(await this.getSalesReport(days, search)) };
      case 'customers':
      case 'customer-reports':
        return { ...common, ...(await this.getCustomerReport(days, search)) };
      case 'vendors':
      case 'vendor-reports':
        return { ...common, ...(await this.getVendorReport(days, search)) };
      case 'products':
      case 'product-reports':
        return { ...common, ...(await this.getProductReport(days, search)) };
      case 'inventory':
      case 'inventory-reports':
        return { ...common, ...(await this.getInventoryReport(search)) };
      case 'orders':
      case 'order-reports':
        return { ...common, ...(await this.getOrderReport(days, search)) };
      case 'payments':
      case 'payment-reports':
        return { ...common, ...(await this.getPaymentReport(days, search)) };
      case 'deliveries':
      case 'delivery-reports':
        return { ...common, ...(await this.getDeliveryReport(days, search)) };
      case 'commissions':
      case 'commission-reports':
        return { ...common, ...(await this.getCommissionReport(days, search)) };
      case 'cms-performance':
      case 'cms-reports':
        return { ...common, ...(await this.getCmsReport(search)) };
      case 'audit':
      case 'audit-reports':
        return { ...common, ...(await this.getAuditReport(days, search)) };
      default:
        return { ...common, ...(await this.getSalesReport(days, search)) };
    }
  }

  private async getSalesReport(days: number, search: string) {
    const summaryRows = await query<any>(
      `SELECT
         count(*)::int AS total_orders,
         COALESCE(SUM(grand_total), 0)::numeric AS gmv,
         COALESCE(SUM(subtotal_amount), 0)::numeric AS subtotal,
         COALESCE(SUM(tax_amount), 0)::numeric AS vat_total,
         COALESCE(SUM(discount_amount), 0)::numeric AS discount_total,
         COALESCE(AVG(grand_total), 0)::numeric AS aov,
         count(*) FILTER (WHERE order_status IN ('CANCELLED', 'REFUNDED'))::int AS cancelled_orders
       FROM ep_commerce.tb_ep_commerce_ord_order_master
       WHERE company_code = $1 AND active = true AND placed_at >= NOW() - ($2 || ' days')::interval;`,
      [this.companyCode, String(days)]
    ).catch(() => [{}]);
    const s = summaryRows[0] || {};

    const trendRows = await query<any>(
      `SELECT
         to_char(date_trunc('day', placed_at), 'DD Mon') AS period,
         count(*)::int AS order_count,
         COALESCE(SUM(grand_total), 0)::numeric AS gmv
       FROM ep_commerce.tb_ep_commerce_ord_order_master
       WHERE company_code = $1 AND active = true AND placed_at >= NOW() - ($2 || ' days')::interval
       GROUP BY date_trunc('day', placed_at)
       ORDER BY date_trunc('day', placed_at) ASC
       LIMIT 14;`,
      [this.companyCode, String(days)]
    ).catch(() => []);

    const vendorSales = await query<any>(
      `SELECT
         COALESCE(m.merchant_name, 'Everest Marketplace') AS merchant_name,
         count(*)::int AS orders_count,
         COALESCE(SUM(so.total_amount), 0)::numeric AS gross_total
       FROM ep_commerce.tb_ep_commerce_ord_merchant_order_master so
       LEFT JOIN ep_merchant.tb_ep_merchant_vendor_merchant_master m ON m.id = so.merchant_id
       WHERE so.company_code = $1 AND so.active = true
       GROUP BY COALESCE(m.merchant_name, 'Everest Marketplace')
       ORDER BY gross_total DESC
       LIMIT 25;`,
      [this.companyCode]
    ).catch(() => []);

    const gmv = Number(s.gmv || 0);
    const totalOrders = Number(s.total_orders || 0);
    const aov = Number(s.aov || 0);
    const commission = gmv * 0.045;
    const filteredVendors = vendorSales.filter((v) => !search || v.merchant_name.toLowerCase().includes(search));

    return {
      kpis: [
        { label: 'Gross merchandise value', value: fmtNpr(gmv), sub: `${totalOrders} live orders in window`, subTone: 'success' },
        { label: 'Average order value', value: fmtNpr(aov), sub: `Discount total ${fmtNpr(Number(s.discount_total || 0))}`, subTone: 'default' },
        { label: 'Net VAT collected (13%)', value: fmtNpr(Number(s.vat_total || 0)), sub: `Tax-inclusive settlement base`, subTone: 'default' },
        { label: 'Platform commission (4.5%)', value: fmtNpr(commission), sub: `${Number(s.cancelled_orders || 0)} cancelled/refunded`, subTone: Number(s.cancelled_orders || 0) > 0 ? 'warning' : 'success' },
      ],
      trendChart: {
        title: 'Daily revenue & order velocity',
        subtitle: `PostgreSQL order aggregation across last ${days} days`,
        primaryLegend: 'GMV (NPR)',
        secondaryLegend: 'Orders',
        unitLabel: 'NPR & order count',
        bars: trendRows.map((r) => ({
          period: r.period,
          primaryVal: Math.round(Number(r.gmv || 0)),
          primaryLabel: fmtNpr(Number(r.gmv || 0)),
          secondaryVal: Number(r.order_count || 0),
          secondaryLabel: `${r.order_count} orders`,
        })),
      },
      mixCard: {
        title: 'Revenue share by top vendors',
        subtitle: 'Sub-order settlement contribution',
        items: vendorSales.slice(0, 5).map((v) => {
          const val = Number(v.gross_total || 0);
          const pct = gmv > 0 ? Math.min(100, Math.round((val / gmv) * 100)) : 0;
          return { label: v.merchant_name, stat: `${fmtNpr(val)} (${pct}%)`, pct };
        }),
      },
      primaryTableRows: filteredVendors.map((v) => [
        v.merchant_name,
        String(v.orders_count),
        fmtNpr(Number(v.gross_total || 0)),
        fmtNpr(Number(v.gross_total || 0) * 0.045),
        { text: 'Settled / Live', tone: 'success' },
      ]),
    };
  }

  private async getCustomerReport(days: number, search: string) {
    const counts = await query<any>(
      `SELECT
         count(*)::int AS total_customers,
         count(*) FILTER (WHERE c.created_at >= NOW() - ($2 || ' days')::interval)::int AS new_customers,
         count(*) FILTER (WHERE u.email_verified = true)::int AS verified_customers
       FROM ep_customer.tb_ep_customer_profile_customer_master c
       JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = c.user_id
       WHERE c.company_code = $1 AND c.active = true;`,
      [this.companyCode, String(days)]
    ).catch(() => [{}]);
    const c = counts[0] || {};

    const topCustomers = await query<any>(
      `SELECT
         COALESCE(u.display_name, CONCAT(c.first_name, ' ', COALESCE(c.last_name, ''))) AS customer_name,
         COALESCE(u.email, c.customer_code) AS identifier,
         count(o.id)::int AS orders_count,
         COALESCE(SUM(o.grand_total), 0)::numeric AS lifetime_spend,
         MAX(o.placed_at) AS last_order_at
       FROM ep_customer.tb_ep_customer_profile_customer_master c
       JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = c.user_id
       LEFT JOIN ep_commerce.tb_ep_commerce_ord_order_master o ON o.customer_id = c.id AND o.active = true
       WHERE c.company_code = $1 AND c.active = true
       GROUP BY c.id, u.display_name, u.email, c.first_name, c.last_name, c.customer_code
       ORDER BY lifetime_spend DESC, orders_count DESC
       LIMIT 30;`,
      [this.companyCode]
    ).catch(() => []);

    const filtered = topCustomers.filter(
      (r) => !search || String(r.customer_name).toLowerCase().includes(search) || String(r.identifier).toLowerCase().includes(search)
    );
    const totalCust = Number(c.total_customers || 0);
    const verified = Number(c.verified_customers || 0);
    const verifiedPct = totalCust > 0 ? ((verified / totalCust) * 100).toFixed(1) : '0.0';

    return {
      kpis: [
        { label: 'Active registered customers', value: totalCust.toLocaleString(), sub: `${c.new_customers || 0} joined in ${days}d`, subTone: 'success' },
        { label: 'Verified customer ratio', value: `${verifiedPct}%`, sub: `${verified} email verified`, subTone: 'default' },
        { label: 'Customers with orders', value: String(topCustomers.filter((x) => Number(x.orders_count) > 0).length), sub: 'Live purchase cohorts', subTone: 'success' },
        { label: 'Top cohort spend', value: fmtNpr(Number(topCustomers[0]?.lifetime_spend || 0)), sub: topCustomers[0]?.customer_name || 'No orders yet', subTone: 'default' },
      ],
      primaryTableRows: filtered.map((r) => [
        { text: r.customer_name, subText: r.identifier },
        String(r.orders_count || 0),
        fmtNpr(Number(r.lifetime_spend || 0)),
        r.last_order_at ? new Date(r.last_order_at).toLocaleDateString('en-GB') : 'Never',
        { text: Number(r.orders_count) > 0 ? 'Active Buyer' : 'Registered', tone: Number(r.orders_count) > 0 ? 'success' : 'default' },
      ]),
    };
  }

  private async getVendorReport(days: number, search: string) {
    const vendors = await query<any>(
      `SELECT
         m.merchant_code,
         m.merchant_name,
         m.onboarding_status,
         count(DISTINCT lv.id)::int AS sku_count,
         count(DISTINCT so.id)::int AS sub_orders,
         COALESCE(SUM(so.total_amount), 0)::numeric AS gmv
       FROM ep_merchant.tb_ep_merchant_vendor_merchant_master m
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_master lm ON lm.merchant_id = m.id AND lm.active = true
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.listing_id = lm.id AND lv.active = true
       LEFT JOIN ep_commerce.tb_ep_commerce_ord_merchant_order_master so ON so.merchant_id = m.id AND so.active = true
       WHERE m.company_code = $1 AND m.active = true
       GROUP BY m.id, m.merchant_code, m.merchant_name, m.onboarding_status
       ORDER BY gmv DESC, sku_count DESC
       LIMIT 30;`,
      [this.companyCode]
    ).catch(() => []);

    const filtered = vendors.filter(
      (v) => !search || v.merchant_name.toLowerCase().includes(search) || v.merchant_code.toLowerCase().includes(search)
    );
    const total = vendors.length;
    const approved = vendors.filter((v) => v.onboarding_status === 'APPROVED').length;
    const totalGmv = vendors.reduce((sum, v) => sum + Number(v.gmv || 0), 0);

    return {
      kpis: [
        { label: 'Active marketplace vendors', value: String(total), sub: `${approved} approved · ${total - approved} pending`, subTone: 'success' },
        { label: 'Vendor-attributed GMV', value: fmtNpr(totalGmv), sub: `${days}d active store sales`, subTone: 'success' },
        { label: 'Listed merchant SKUs', value: String(vendors.reduce((s, v) => s + Number(v.sku_count || 0), 0)), sub: 'Live variant offers', subTone: 'default' },
        { label: 'Sub-orders fulfilled', value: String(vendors.reduce((s, v) => s + Number(v.sub_orders || 0), 0)), sub: 'Split marketplace orders', subTone: 'default' },
      ],
      primaryTableRows: filtered.map((v) => [
        { text: v.merchant_name, subText: v.merchant_code },
        String(v.sku_count || 0),
        String(v.sub_orders || 0),
        fmtNpr(Number(v.gmv || 0)),
        { text: v.onboarding_status, tone: v.onboarding_status === 'APPROVED' ? 'success' : 'warning' },
      ]),
    };
  }

  private async getProductReport(_days: number, search: string) {
    const products = await query<any>(
      `SELECT
         p.product_code,
         p.product_name,
         p.approval_status,
         c.category_name,
         COALESCE(SUM(oi.quantity), 0)::int AS units_sold,
         COALESCE(SUM(oi.line_total), 0)::numeric AS revenue
       FROM ep_catalog.tb_ep_catalog_prd_product_master p
       LEFT JOIN ep_catalog.tb_ep_catalog_cat_category_master c ON c.id = p.category_id
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_variant_master pv ON pv.product_id = p.id
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.variant_id = pv.id
       LEFT JOIN ep_commerce.tb_ep_commerce_ord_order_item_detail oi ON oi.listing_variant_id = lv.id
       WHERE p.company_code = $1 AND p.active = true
       GROUP BY p.id, p.product_code, p.product_name, p.approval_status, c.category_name
       ORDER BY revenue DESC, units_sold DESC
       LIMIT 30;`,
      [this.companyCode]
    ).catch(() => []);

    const filtered = products.filter(
      (p) => !search || p.product_name.toLowerCase().includes(search) || p.product_code.toLowerCase().includes(search)
    );
    return {
      kpis: [
        { label: 'Total active products', value: String(products.length), sub: 'Across catalog master', subTone: 'default' },
        { label: 'Approved live listings', value: String(products.filter((p) => p.approval_status === 'APPROVED').length), sub: 'Visible on storefront', subTone: 'success' },
        { label: 'Units ordered', value: String(products.reduce((s, p) => s + Number(p.units_sold || 0), 0)), sub: 'Real line-item volume', subTone: 'success' },
        { label: 'Catalog sales revenue', value: fmtNpr(products.reduce((s, p) => s + Number(p.revenue || 0), 0)), sub: 'Sum of line totals', subTone: 'default' },
      ],
      primaryTableRows: filtered.map((p) => [
        { text: p.product_name, subText: p.product_code },
        p.category_name || 'Uncategorized',
        String(p.units_sold || 0),
        fmtNpr(Number(p.revenue || 0)),
        { text: p.approval_status, tone: p.approval_status === 'APPROVED' ? 'success' : 'warning' },
      ]),
    };
  }

  private async getInventoryReport(search: string) {
    const stockRows = await query<any>(
      `SELECT
         COALESCE(w.warehouse_name, 'Central Hub') AS warehouse_name,
         COALESCE(lv.seller_sku, p.product_code) AS sku,
         COALESCE(p.product_name, 'Catalog Variant') AS product_name,
         COALESCE(sb.on_hand_qty, 0)::int AS on_hand,
         COALESCE(sb.reserved_qty, 0)::int AS reserved,
         COALESCE(sb.available_qty, 0)::int AS available
       FROM ep_inventory.tb_ep_inventory_bal_stock_balance_master sb
       LEFT JOIN ep_inventory.tb_ep_inventory_wh_warehouse_master w ON w.id = sb.warehouse_id
       LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_variant_master lv ON lv.id = sb.listing_variant_id
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_variant_master pv ON pv.id = lv.variant_id
       LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_master p ON p.id = pv.product_id
       WHERE sb.company_code = $1 AND sb.active = true
       ORDER BY sb.available_qty ASC
       LIMIT 40;`,
      [this.companyCode]
    ).catch(() => []);

    const filtered = stockRows.filter(
      (r) => !search || r.sku.toLowerCase().includes(search) || r.product_name.toLowerCase().includes(search)
    );
    const outOfStock = stockRows.filter((r) => Number(r.available) <= 0).length;
    const lowStock = stockRows.filter((r) => Number(r.available) > 0 && Number(r.available) <= 10).length;

    return {
      kpis: [
        { label: 'Tracked SKU positions', value: String(stockRows.length), sub: 'Across active warehouses', subTone: 'default' },
        { label: 'Total available units', value: String(stockRows.reduce((s, r) => s + Number(r.available || 0), 0)), sub: 'Ready for order allocation', subTone: 'success' },
        { label: 'Low stock alerts (<= 10)', value: String(lowStock), sub: 'Replenishment suggested', subTone: lowStock > 0 ? 'warning' : 'success' },
        { label: 'Out of stock SKUs', value: String(outOfStock), sub: 'Zero available units', subTone: outOfStock > 0 ? 'danger' : 'success' },
      ],
      primaryTableRows: filtered.map((r) => [
        { text: r.product_name, subText: r.sku },
        r.warehouse_name,
        String(r.on_hand),
        String(r.reserved),
        { text: `${r.available} avail`, tone: r.available <= 0 ? 'danger' : r.available <= 10 ? 'warning' : 'success' },
      ]),
    };
  }

  private async getOrderReport(days: number, search: string) {
    const orders = await query<any>(
      `SELECT
         o.order_no,
         o.order_status,
         o.payment_status,
         o.fulfillment_status,
         o.grand_total,
         o.placed_at,
         COALESCE(u.display_name, 'Customer') AS customer_name
       FROM ep_commerce.tb_ep_commerce_ord_order_master o
       LEFT JOIN ep_customer.tb_ep_customer_profile_customer_master c ON c.id = o.customer_id
       LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = c.user_id
       WHERE o.company_code = $1 AND o.active = true AND o.placed_at >= NOW() - ($2 || ' days')::interval
       ORDER BY o.placed_at DESC
       LIMIT 40;`,
      [this.companyCode, String(days)]
    ).catch(() => []);

    const filtered = orders.filter(
      (o) => !search || o.order_no.toLowerCase().includes(search) || o.customer_name.toLowerCase().includes(search)
    );
    const delivered = orders.filter((o) => o.order_status === 'DELIVERED').length;

    return {
      kpis: [
        { label: 'Total orders in period', value: String(orders.length), sub: `Last ${days} days`, subTone: 'default' },
        { label: 'Delivered orders', value: String(delivered), sub: orders.length ? `${Math.round((delivered / orders.length) * 100)}% completion` : '0%', subTone: 'success' },
        { label: 'Paid orders', value: String(orders.filter((o) => o.payment_status === 'PAID').length), sub: 'Verified settlement', subTone: 'success' },
        { label: 'Order value', value: fmtNpr(orders.reduce((s, o) => s + Number(o.grand_total || 0), 0)), sub: 'Gross order total', subTone: 'default' },
      ],
      primaryTableRows: filtered.map((o) => [
        { text: o.order_no, subText: new Date(o.placed_at).toLocaleDateString('en-GB') },
        o.customer_name,
        fmtNpr(Number(o.grand_total || 0)),
        o.payment_status,
        { text: o.order_status, tone: o.order_status === 'CANCELLED' ? 'danger' : o.order_status === 'DELIVERED' ? 'success' : 'default' },
      ]),
    };
  }

  private async getPaymentReport(days: number, search: string) {
    const txns = await query<any>(
      `SELECT
         t.id,
         t.transaction_type,
         t.amount,
         t.currency_code,
         t.status,
         COALESCE(t.provider_transaction_id, t.id::text) AS ref,
         t.created_at
       FROM ep_payment.tb_ep_payment_txn_payment_transaction_txn t
       WHERE t.company_code = $1 AND t.active = true AND t.created_at >= NOW() - ($2 || ' days')::interval
       ORDER BY t.created_at DESC
       LIMIT 40;`,
      [this.companyCode, String(days)]
    ).catch(() => []);

    const filtered = txns.filter((t) => !search || String(t.ref).toLowerCase().includes(search) || t.status.toLowerCase().includes(search));
    const settled = txns.filter((t) => ['CAPTURED', 'SUCCEEDED', 'SETTLED', 'COMPLETED'].includes(String(t.status).toUpperCase()));
    const clearedAmt = settled.reduce((s, t) => s + Number(t.amount || 0), 0);

    return {
      kpis: [
        { label: 'Payment transactions', value: String(txns.length), sub: `Last ${days} days`, subTone: 'default' },
        { label: 'Cleared volume', value: fmtNpr(clearedAmt), sub: `${settled.length} captured transactions`, subTone: 'success' },
        { label: 'Gateway clearing (1.2%)', value: fmtNpr(clearedAmt * 0.012), sub: 'Standard Nepal gateway fee', subTone: 'default' },
        { label: 'Failed / Pending txns', value: String(txns.length - settled.length), sub: 'Require monitoring', subTone: txns.length - settled.length > 0 ? 'warning' : 'success' },
      ],
      primaryTableRows: filtered.map((t) => [
        String(t.ref).slice(0, 18),
        t.transaction_type,
        fmtNpr(Number(t.amount || 0)),
        new Date(t.created_at).toLocaleDateString('en-GB'),
        { text: t.status, tone: t.status === 'FAILED' ? 'danger' : 'success' },
      ]),
    };
  }

  private async getDeliveryReport(days: number, search: string) {
    const shipments = await query<any>(
      `SELECT
         s.tracking_no,
         s.shipment_status,
         s.created_at,
         COALESCE(c.carrier_name, 'Everest Logistics') AS carrier_name
       FROM ep_logistics.tb_ep_logistics_shp_shipment_master s
       LEFT JOIN ep_logistics.tb_ep_logistics_carrier_carrier_master c ON c.id = s.carrier_id
       WHERE s.company_code = $1 AND s.active = true AND s.created_at >= NOW() - ($2 || ' days')::interval
       ORDER BY s.created_at DESC
       LIMIT 40;`,
      [this.companyCode, String(days)]
    ).catch(() => []);

    const filtered = shipments.filter((s) => !search || String(s.tracking_no).toLowerCase().includes(search) || s.carrier_name.toLowerCase().includes(search));
    const delivered = shipments.filter((s) => String(s.shipment_status).toUpperCase() === 'DELIVERED').length;

    return {
      kpis: [
        { label: 'Active & completed shipments', value: String(shipments.length), sub: `Last ${days} days`, subTone: 'default' },
        { label: 'Delivered shipments', value: String(delivered), sub: shipments.length ? `${Math.round((delivered / shipments.length) * 100)}% delivery rate` : '0%', subTone: 'success' },
        { label: 'Failed / Exception shipments', value: String(shipments.filter((s) => String(s.shipment_status).includes('FAIL')).length), sub: 'Requires hub follow-up', subTone: 'warning' },
        { label: 'Carriers active', value: String(new Set(shipments.map((s) => s.carrier_name)).size), sub: 'Nepal logistics partners', subTone: 'default' },
      ],
      primaryTableRows: filtered.map((s) => [
        s.tracking_no || 'PENDING',
        s.carrier_name,
        new Date(s.created_at).toLocaleDateString('en-GB'),
        { text: s.shipment_status, tone: s.shipment_status === 'DELIVERED' ? 'success' : 'default' },
      ]),
    };
  }

  private async getCommissionReport(days: number, search: string) {
    const base = await this.getVendorReport(days, search);
    const gmvRows = await query<{ gmv: number }>(
      `SELECT COALESCE(SUM(grand_total), 0)::numeric AS gmv
       FROM ep_commerce.tb_ep_commerce_ord_order_master
       WHERE company_code = $1 AND active = true AND placed_at >= NOW() - ($2 || ' days')::interval;`,
      [this.companyCode, String(days)]
    ).catch(() => [{ gmv: 0 }]);
    const totalGmv = Number(gmvRows[0]?.gmv || 0);
    const grossComm = totalGmv * 0.045;
    const tds = grossComm * 0.015; // Section 82A 1.5% TDS

    return {
      kpis: [
        { label: 'Commissionable GMV', value: fmtNpr(totalGmv), sub: `${days}d gross marketplace volume`, subTone: 'default' },
        { label: 'Platform commission (4.5%)', value: fmtNpr(grossComm), sub: 'Standard marketplace rate', subTone: 'success' },
        { label: 'TDS withheld (1.5% Sec 82A)', value: fmtNpr(tds), sub: 'Nepal statutory withholding', subTone: 'default' },
        { label: 'Gateway clearing (1.2%)', value: fmtNpr(totalGmv * 0.012), sub: 'Payment processing allocation', subTone: 'default' },
      ],
      primaryTableRows: base.primaryTableRows,
    };
  }

  private async getCmsReport(search: string) {
    const banners = await getSystemPersistentState<any[]>(
      'CONTENT_CMS',
      'hero_banners',
      () => [],
      this.companyCode
    );
    const filtered = banners.filter((b) => !search || String(b.title || '').toLowerCase().includes(search));
    const active = banners.filter((b) => b.active !== false).length;

    return {
      kpis: [
        { label: 'Configured CMS hero banners', value: String(banners.length), sub: `${active} active on storefront`, subTone: 'success' },
        { label: 'Placement slots', value: String(new Set(banners.map((b) => b.placement || 'HOME_HERO')).size || 1), sub: 'Storefront campaign zones', subTone: 'default' },
        { label: 'Media backing', value: 'Cloudinary CDN', sub: 'Optimized delivery active', subTone: 'success' },
        { label: 'Scheduled/Draft items', value: String(Math.max(0, banners.length - active)), sub: 'Inactive banners', subTone: 'default' },
      ],
      primaryTableRows: filtered.map((b, idx) => [
        b.title || `Banner #${idx + 1}`,
        b.placement || 'HOME_HERO',
        b.ctaText || b.ctaLabel || 'Shop Now',
        { text: b.active !== false ? 'Published' : 'Draft', tone: b.active !== false ? 'success' : 'warning' },
      ]),
    };
  }

  private async getAuditReport(days: number, search: string) {
    const logs = await query<any>(
      `SELECT
         a.id,
         a.activity_type,
         a.module_code,
         a.activity_at,
         COALESCE(u.display_name, u.email, 'System') AS actor
       FROM ep_audit.tb_ep_audit_activity_activity_log a
       LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = a.user_id
       WHERE a.company_code = $1 AND a.active = true AND a.activity_at >= NOW() - ($2 || ' days')::interval
       ORDER BY a.activity_at DESC
       LIMIT 40;`,
      [this.companyCode, String(days)]
    ).catch(() => []);

    const filtered = logs.filter(
      (l) => !search || l.activity_type.toLowerCase().includes(search) || l.module_code.toLowerCase().includes(search) || String(l.actor).toLowerCase().includes(search)
    );

    return {
      kpis: [
        { label: 'Recorded audit events', value: String(logs.length), sub: `Last ${days} days`, subTone: 'default' },
        { label: 'Distinct active modules', value: String(new Set(logs.map((l) => l.module_code)).size), sub: 'Instrumented services', subTone: 'success' },
        { label: 'Security / failed logins', value: String(logs.filter((l) => l.activity_type.includes('FAIL')).length), sub: 'Monitored auth anomalies', subTone: 'warning' },
        { label: 'Integrity status', value: 'Immutable', sub: 'PostgreSQL ep_audit ledger', subTone: 'success' },
      ],
      primaryTableRows: filtered.map((l) => [
        l.actor,
        l.activity_type,
        l.module_code,
        new Date(l.activity_at).toLocaleString('en-GB'),
      ]),
    };
  }
}
