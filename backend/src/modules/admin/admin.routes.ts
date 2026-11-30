// ==============================================================================
// EVEREST PASAL - ADMIN CONTROL CENTER ROUTES
// ==============================================================================

import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRoles } from '../../middleware/rbac.middleware.js';
import {
  getPlatformMetricsHandler,
  listVendorsHandler,
  createVendorAdminHandler,
  updateVendorStatusHandler,
  listVendorApplicationsHandler,
  getVendorApplicationDetailHandler,
  reviewVendorApplicationHandler,
  getPendingVendorsHandler,
  approveVendorHandler,
  rejectVendorHandler,
  suspendVendorHandler,
  listCustomersHandler,
  createCustomerHandler,
  updateCustomerStatusHandler,
  listAuditEventsHandler,
  getDashboardOverviewHandler,
  getDashboardSalesSummaryHandler,
  getDashboardOrdersSummaryHandler,
  getDashboardRevenueSummaryHandler,
  getDashboardPendingApprovalsHandler,
  approveDashboardPendingHandler,
  rejectDashboardPendingHandler,
  batchApproveDashboardPendingHandler,
  getDashboardAlertsHandler,
  markAlertReadHandler,
  snoozeAlertHandler,
  markAllAlertsReadHandler,
  listCatalogProductsHandler,
  createCatalogProductHandler,
  updateCatalogProductHandler,
  reviewCatalogProductHandler,
  listCategoriesHandler,
  createCategoryHandler,
  updateCategoryHandler,
  listBrandsHandler,
  createBrandHandler,
  updateBrandHandler,
  listAttributesHandler,
  createAttributeHandler,
  updateAttributeHandler,
  getInventoryOverviewHandler,
  getStockAvailabilityHandler,
  getStockAdjustmentsHandler,
  createStockAdjustmentHandler,
  reviewStockAdjustmentHandler,
  getStockReservationsHandler,
  getLowStockHandler,
  getOutOfStockHandler,
  getDamagedStockHandler,
  disposeDamagedStockHandler,
  listAdminOrdersHandler,
  createAdminOrderHandler,
  listOrderExceptionsHandler,
  createOrderExceptionHandler,
  resolveOrderRefundHandler,
  resolveOrderPaymentHandler,
  listPaymentsHandler,
  recordPaymentHandler,
  getPaymentReconciliationHandler,
  importBankStatementHandler,
  listPaymentGatewaysHandler,
  configurePaymentGatewayHandler,
  getDeliveryDashboardHandler,
  assignShipmentHandler,
  updateShipmentStatusHandler,
  getReturnRequestsHandler,
  createReturnRequestHandler,
  getReturnApprovalsHandler,
  approveReturnHandler,
  rejectReturnHandler,
  getReturnInspectionsHandler,
  submitInspectionHandler,
  getRefundRequestsHandler,
  authorizeRefundHandler,
  getRefundProcessingHandler,
  reconcilePayoutJobHandler,
  getRefundHistoryHandler,
  getAgentsHandler,
  getAgentByIdHandler,
  updateAgentStatusHandler,
  createAgentHandler,
  getAgentApplicationsHandler,
  assignAgentApplicationHandler,
  getAgentApprovalsHandler,
  approveAgentApplicationHandler,
  rejectAgentApplicationHandler,
  getAgentActivitiesHandler,
  getAgentOrdersHandler,
  getAgentCommissionsHandler,
  getAgentEarningsHandler,
  reviewAgentPayoutHandler,
  getFinanceDashboardHandler,
  actOnFinanceSettlementHandler,
  getAgentSettlementsHandler,
  createAgentPayoutRequestHandler,
  getCommissionRulesHandler,
  createCommissionRuleHandler,
  updateCommissionRuleHandler,
  getFinancialReportsHandler,
  generateFinancialReportHandler,
  getVendorSettlementsHandler,
  actOnVendorSettlementHandler,
  getInfluencerSettlementsHandler,
  actOnInfluencerSettlementHandler,
  getPayoutRequestsHandler,
  savePayoutRequestHandler,
  getPayoutApprovalsHandler,
  actOnPayoutApprovalHandler,
  getSettlementHistoryHandler,
  getPromotionsRegisterHandler,
  savePromotionActivityHandler,
  getCouponsRegisterHandler,
  saveCouponCodeHandler,
  getDiscountRulesHandler,
  saveDiscountRuleHandler,
  getMarketingCampaignsHandler,
  saveMarketingCampaignHandler,
  getPromotionalOffersHandler,
  savePromotionalOfferHandler,
  getNotificationDashboardHandler,
  actOnNotificationDashboardHandler,
  getPushNotificationsHandler,
  savePushNotificationHandler,
  getEmailTemplatesHandler,
  saveEmailTemplateHandler,
  getSmsTemplatesHandler,
  saveSmsTemplateHandler,
  getWhatsAppTemplatesHandler,
  saveWhatsAppTemplateHandler,
  getNotificationHistoryHandler,
  getDeliveryLogsHandler,
  retryDeliveryLogEventHandler,
  getSupportDashboardHandler,
  getCustomerTicketsHandler,
  saveCustomerTicketHandler,
  getVendorTicketsHandler,
  saveVendorTicketHandler,
  getAgentTicketsHandler,
  saveAgentTicketHandler,
  getSupportComplaintsHandler,
  saveSupportComplaintHandler,
  getSupportDisputesHandler,
  saveSupportDisputeHandler,
  getSupportEscalationsHandler,
  saveSupportEscalationHandler,
  getSupportHistoryHandler,
  actOnSupportHistoryHandler,
  getAnalyticsReportSuiteHandler,
  getUserAccessStateHandler,
  saveUserAccessStateHandler,
  getSecurityAuditStateHandler,
  saveSecurityAuditStateHandler,
  getSystemOpsStateHandler,
  saveSystemOpsStateHandler,
} from './admin.controller.js';
import {
  getAllBannersAdminHandler,
  createBannerHandler,
  updateBannerHandler,
  deleteBannerHandler,
  seedBannersHandler,
} from '../content/content.controller.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles('ADMIN', 'SUPER_ADMIN', 'PLATFORM_ADMIN', 'OPERATOR'));

router.get('/metrics', getPlatformMetricsHandler);
router.get('/vendors', listVendorsHandler);
router.post('/vendors', createVendorAdminHandler);
router.put('/vendors/:id/status', updateVendorStatusHandler);
router.patch('/vendors/:id/status', updateVendorStatusHandler);
router.get('/vendors/pending', getPendingVendorsHandler);
router.post('/vendors/:id/approve', approveVendorHandler);
router.post('/vendors/:id/reject', rejectVendorHandler);
router.post('/vendors/:id/suspend', suspendVendorHandler);

// Vendor Applications
router.get('/vendor-applications', listVendorApplicationsHandler);
router.get('/vendor-applications/:id', getVendorApplicationDetailHandler);
router.post('/vendor-applications/:id/review', reviewVendorApplicationHandler);
router.get('/vendors/applications', listVendorApplicationsHandler);
router.get('/vendors/applications/:id', getVendorApplicationDetailHandler);
router.post('/vendors/applications/:id/review', reviewVendorApplicationHandler);

router.get('/customers', listCustomersHandler);
router.post('/customers', createCustomerHandler);
router.put('/customers/:id/status', updateCustomerStatusHandler);
router.patch('/customers/:id/status', updateCustomerStatusHandler);
router.get('/audits', listAuditEventsHandler);

// ==============================================================================
// Dashboard Sequential Screen Routes (Screens 1 to 6)
// ==============================================================================
router.get('/dashboard/overview', getDashboardOverviewHandler);
router.get('/dashboard/sales-summary', getDashboardSalesSummaryHandler);
router.get('/dashboard/orders-summary', getDashboardOrdersSummaryHandler);
router.get('/dashboard/revenue-summary', getDashboardRevenueSummaryHandler);
router.get('/dashboard/pending-approvals', getDashboardPendingApprovalsHandler);
router.post('/dashboard/approvals/:id/approve', approveDashboardPendingHandler);
router.post('/dashboard/approvals/:id/reject', rejectDashboardPendingHandler);
router.post('/dashboard/approvals/batch-approve', batchApproveDashboardPendingHandler);
router.get('/dashboard/alerts-notifications', getDashboardAlertsHandler);
router.post('/dashboard/alerts/:id/read', markAlertReadHandler);
router.post('/dashboard/alerts/:id/snooze', snoozeAlertHandler);
router.post('/dashboard/alerts/mark-all-read', markAllAlertsReadHandler);

// ==============================================================================
// Product & Catalog Management Suite Routes
// ==============================================================================
router.get('/catalog/products', listCatalogProductsHandler);
router.post('/catalog/products', createCatalogProductHandler);
router.put('/catalog/products/:id', updateCatalogProductHandler);
router.post('/catalog/products/:id/review', reviewCatalogProductHandler);

router.get('/catalog/categories', listCategoriesHandler);
router.post('/catalog/categories', createCategoryHandler);
router.put('/catalog/categories/:id', updateCategoryHandler);

router.get('/catalog/brands', listBrandsHandler);
router.post('/catalog/brands', createBrandHandler);
router.put('/catalog/brands/:id', updateBrandHandler);

router.get('/catalog/attributes', listAttributesHandler);
router.post('/catalog/attributes', createAttributeHandler);
router.put('/catalog/attributes/:id', updateAttributeHandler);

// ==============================================================================
// Inventory Management Suite Routes
// ==============================================================================
router.get('/inventory/overview', getInventoryOverviewHandler);
router.get('/inventory/availability', getStockAvailabilityHandler);
router.get('/inventory/adjustments', getStockAdjustmentsHandler);
router.post('/inventory/adjustments', createStockAdjustmentHandler);
router.post('/inventory/adjustments/:id/review', reviewStockAdjustmentHandler);
router.get('/inventory/reservations', getStockReservationsHandler);
router.get('/inventory/low-stock', getLowStockHandler);
router.get('/inventory/out-of-stock', getOutOfStockHandler);
router.get('/inventory/damaged', getDamagedStockHandler);
router.post('/inventory/damaged/:sku/disposition', disposeDamagedStockHandler);

// ==============================================================================
// Order Management Suite Routes (Screens 23 & 24)
// ==============================================================================
router.get('/orders', listAdminOrdersHandler);
router.post('/orders', createAdminOrderHandler);
router.get('/orders/exceptions', listOrderExceptionsHandler);
router.post('/orders/exceptions', createOrderExceptionHandler);
router.post('/orders/:id/refund', resolveOrderRefundHandler);
router.post('/orders/:id/payment', resolveOrderPaymentHandler);

// ==============================================================================
// Payment Management Suite Routes (Screens 25, 26, 27)
// ==============================================================================
router.get('/payments', listPaymentsHandler);
router.post('/payments', recordPaymentHandler);
router.get('/payments/reconciliation', getPaymentReconciliationHandler);
router.post('/payments/reconciliation/import', importBankStatementHandler);
router.get('/payments/gateways', listPaymentGatewaysHandler);
router.post('/payments/gateways/:id/configure', configurePaymentGatewayHandler);

// ==============================================================================
// Delivery & Logistics Suite Routes (Screen 28: Delivery Dashboard)
// ==============================================================================
router.get('/delivery/dashboard', getDeliveryDashboardHandler);
router.post('/delivery/assign', assignShipmentHandler);
router.put('/delivery/shipments/:id/status', updateShipmentStatusHandler);

// ==============================================================================
// Returns & Refunds Suite Routes (Screens 29, 30, 31, 32, 33, 34)
// ==============================================================================
router.get('/returns/requests', getReturnRequestsHandler);
router.post('/returns/requests', createReturnRequestHandler);
router.get('/returns/approvals', getReturnApprovalsHandler);
router.post('/returns/approvals/:id/approve', approveReturnHandler);
router.post('/returns/approvals/:id/reject', rejectReturnHandler);
router.get('/returns/inspections', getReturnInspectionsHandler);
router.post('/returns/inspections/:id', submitInspectionHandler);
router.get('/returns/refund-requests', getRefundRequestsHandler);
router.post('/returns/refund-requests/:id/authorize', authorizeRefundHandler);
router.get('/returns/processing', getRefundProcessingHandler);
router.post('/returns/processing/:id/reconcile', reconcilePayoutJobHandler);
router.get('/returns/refund-history', getRefundHistoryHandler);

// Agent Management (Screens 35 - 41)
router.get('/agents', getAgentsHandler);
router.post('/agents', createAgentHandler);
router.get('/agents/applications', getAgentApplicationsHandler);
router.post('/agents/applications/:id/assign', assignAgentApplicationHandler);
router.get('/agents/approvals', getAgentApprovalsHandler);
router.post('/agents/approvals/:id/approve', approveAgentApplicationHandler);
router.post('/agents/approvals/:id/reject', rejectAgentApplicationHandler);
router.get('/agents/activities', getAgentActivitiesHandler);
router.get('/agents/orders', getAgentOrdersHandler);
router.get('/agents/commissions', getAgentCommissionsHandler);
router.get('/agents/earnings', getAgentEarningsHandler);
router.post('/agents/earnings/payouts/:id/review', reviewAgentPayoutHandler);
router.get('/agents/:id', getAgentByIdHandler);
router.put('/agents/:id/status', updateAgentStatusHandler);

// Finance & Settlements Suite Routes
router.get('/finance/dashboard', getFinanceDashboardHandler);
router.post('/finance/payouts/:id/action', actOnFinanceSettlementHandler);
router.get('/finance/agent-settlements', getAgentSettlementsHandler);
router.post('/finance/agent-settlements/payout-request', createAgentPayoutRequestHandler);
router.get('/finance/commission-rules', getCommissionRulesHandler);
router.post('/finance/commission-rules', createCommissionRuleHandler);
router.put('/finance/commission-rules/:code', updateCommissionRuleHandler);
router.get('/finance/reports', getFinancialReportsHandler);
router.post('/finance/reports/generate', generateFinancialReportHandler);
router.get('/finance/vendor-settlements', getVendorSettlementsHandler);
router.post('/finance/vendor-settlements/action', actOnVendorSettlementHandler);
router.get('/finance/influencer-settlements', getInfluencerSettlementsHandler);
router.post('/finance/influencer-settlements/action', actOnInfluencerSettlementHandler);
router.get('/finance/payout-requests', getPayoutRequestsHandler);
router.post('/finance/payout-requests', savePayoutRequestHandler);
router.get('/finance/payout-approvals', getPayoutApprovalsHandler);
router.post('/finance/payout-approvals/action', actOnPayoutApprovalHandler);
router.get('/finance/settlement-history', getSettlementHistoryHandler);

// Promotions & Marketing Suite Routes
router.get('/promotions/register', getPromotionsRegisterHandler);
router.post('/promotions/register', savePromotionActivityHandler);
router.get('/promotions/coupons', getCouponsRegisterHandler);
router.post('/promotions/coupons', saveCouponCodeHandler);
router.get('/promotions/discount-rules', getDiscountRulesHandler);
router.post('/promotions/discount-rules', saveDiscountRuleHandler);
router.get('/promotions/campaigns', getMarketingCampaignsHandler);
router.post('/promotions/campaigns', saveMarketingCampaignHandler);
router.get('/promotions/offers', getPromotionalOffersHandler);
router.post('/promotions/offers', savePromotionalOfferHandler);

// Notifications & Communication Suite Routes
router.get('/notifications/dashboard', getNotificationDashboardHandler);
router.post('/notifications/dashboard/action', actOnNotificationDashboardHandler);
router.get('/notifications/push', getPushNotificationsHandler);
router.post('/notifications/push', savePushNotificationHandler);
router.get('/notifications/email-templates', getEmailTemplatesHandler);
router.post('/notifications/email-templates', saveEmailTemplateHandler);
router.get('/notifications/sms-templates', getSmsTemplatesHandler);
router.post('/notifications/sms-templates', saveSmsTemplateHandler);
router.get('/notifications/whatsapp-templates', getWhatsAppTemplatesHandler);
router.post('/notifications/whatsapp-templates', saveWhatsAppTemplateHandler);
router.get('/notifications/history', getNotificationHistoryHandler);
router.get('/notifications/delivery-logs', getDeliveryLogsHandler);
router.post('/notifications/delivery-logs/retry', retryDeliveryLogEventHandler);

// Support Management Suite Routes
router.get('/support/dashboard', getSupportDashboardHandler);
router.get('/support/customer-tickets', getCustomerTicketsHandler);
router.post('/support/customer-tickets', saveCustomerTicketHandler);
router.get('/support/vendor-tickets', getVendorTicketsHandler);
router.post('/support/vendor-tickets', saveVendorTicketHandler);
router.get('/support/agent-tickets', getAgentTicketsHandler);
router.post('/support/agent-tickets', saveAgentTicketHandler);
router.get('/support/complaints', getSupportComplaintsHandler);
router.post('/support/complaints', saveSupportComplaintHandler);
router.get('/support/disputes', getSupportDisputesHandler);
router.post('/support/disputes', saveSupportDisputeHandler);
router.get('/support/escalations', getSupportEscalationsHandler);
router.post('/support/escalations', saveSupportEscalationHandler);
router.get('/support/history', getSupportHistoryHandler);
router.post('/support/history/action', actOnSupportHistoryHandler);

// Reports & Analytics Suite Routes
router.get('/reports/:reportKey', getAnalyticsReportSuiteHandler);

// User & Access Management Suite Routes
router.get('/users-access/:section', getUserAccessStateHandler);
router.post('/users-access/:section', saveUserAccessStateHandler);

// Security & Audit Suite Routes
router.get('/security-audit/:section', getSecurityAuditStateHandler);
router.post('/security-audit/:section', saveSecurityAuditStateHandler);

// System Operations Suite Routes
router.get('/system-operations/:section', getSystemOpsStateHandler);
router.post('/system-operations/:section', saveSystemOpsStateHandler);

// Super Admin Dynamic Hero Banner Management
router.get('/banners', getAllBannersAdminHandler);
router.post('/banners', createBannerHandler);
router.put('/banners/:id', updateBannerHandler);
router.delete('/banners/:id', deleteBannerHandler);
router.post('/banners/seed', seedBannersHandler);

export default router;
