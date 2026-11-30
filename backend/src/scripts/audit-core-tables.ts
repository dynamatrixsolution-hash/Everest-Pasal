import { prisma } from '../db.js';

async function main() {
  const tables = [
    'ep_system.tb_ep_system_company_company_master',
    'ep_identity.tb_ep_identity_user_user_master',
    'ep_identity.tb_ep_identity_role_role_master',
    'ep_customer.tb_ep_customer_profile_customer_master',
    'ep_customer.tb_ep_customer_address_address_detail',
    'ep_merchant.tb_ep_merchant_vendor_merchant_master',
    'ep_merchant.tb_ep_merchant_store_store_master',
    'ep_merchant.tb_ep_merchant_prd_listing_master',
    'ep_catalog.tb_ep_catalog_cat_category_master',
    'ep_catalog.tb_ep_catalog_brand_brand_master',
    'ep_catalog.tb_ep_catalog_prd_product_master',
    'ep_catalog.tb_ep_catalog_attr_attribute_master',
    'ep_inventory.tb_ep_inventory_wh_warehouse_master',
    'ep_inventory.tb_ep_inventory_stk_stock_item_master',
    'ep_inventory.tb_ep_inventory_stk_stock_adjustment_txn',
    'ep_commerce.tb_ep_commerce_ord_order_master',
    'ep_commerce.tb_ep_commerce_ord_order_item_detail',
    'ep_payment.tb_ep_payment_txn_payment_transaction_txn',
    'ep_payment.tb_ep_payment_provider_provider_master',
    'ep_logistics.tb_ep_logistics_carrier_carrier_master',
    'ep_logistics.tb_ep_logistics_shp_shipment_master',
    'ep_returns.tb_ep_returns_req_return_request_master',
    'ep_finance.tb_ep_finance_payout_merchant_payout_master',
    'ep_finance.tb_ep_finance_settlement_merchant_settlement_master',
    'ep_kyc.tb_ep_kyc_case_verification_case_master',
    'ep_audit.tb_ep_audit_activity_activity_log',
    'ep_content.tb_ep_content_banner_banner_master',
  ];

  console.log('TABLE ROW COUNTS ACROSS ALL CORE ENTERPRISE SCHEMAS:');
  for (const t of tables) {
    try {
      const res: any = await prisma.$queryRawUnsafe(`SELECT count(*)::int as cnt FROM ${t};`);
      console.log(`  ${t.padEnd(65)} : ${res[0]?.cnt || 0}`);
    } catch (e: any) {
      console.log(`  ${t.padEnd(65)} : ERROR (${e.message.split('\n')[0]})`);
    }
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('Audit failed:', err);
  process.exit(1);
});
