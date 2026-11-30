import React from 'react';
import { RouterProvider, useRouter } from './router/index.js';
import { AuthProvider } from './context/AuthContext.js';
import { AdminGuard } from './components/Auth/AuthGuards.js';
import { AdminLayout } from './components/Layout/AdminLayout.js';

import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.js';
import { AdminSalesSummaryPage } from './pages/admin/AdminSalesSummaryPage.js';
import { AdminOrdersSummaryPage } from './pages/admin/AdminOrdersSummaryPage.js';
import { AdminRevenueSummaryPage } from './pages/admin/AdminRevenueSummaryPage.js';
import { AdminPendingApprovalsPage } from './pages/admin/AdminPendingApprovalsPage.js';
import { AdminAlertsPage } from './pages/admin/AdminAlertsPage.js';
import { AdminProductsPage } from './pages/admin/AdminProductsPage.js';
import { AdminProductApprovalsPage } from './pages/admin/AdminProductApprovalsPage.js';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage.js';
import { AdminBrandsPage } from './pages/admin/AdminBrandsPage.js';
import { AdminAttributesPage } from './pages/admin/AdminAttributesPage.js';
import { AdminInventoryOverviewPage } from './pages/admin/AdminInventoryOverviewPage.js';
import { AdminStockAdjustmentsPage } from './pages/admin/AdminStockAdjustmentsPage.js';
import { AdminStockAvailabilityPage } from './pages/admin/AdminStockAvailabilityPage.js';
import { AdminStockReservationsPage } from './pages/admin/AdminStockReservationsPage.js';
import { AdminLowStockPage } from './pages/admin/AdminLowStockPage.js';
import { AdminOutOfStockPage } from './pages/admin/AdminOutOfStockPage.js';
import { AdminDamagedStockPage } from './pages/admin/AdminDamagedStockPage.js';
import { AdminBannersPage } from './pages/admin/AdminBannersPage.js';
import { AdminVendorsPage } from './pages/admin/AdminVendorsPage.js';
import { AdminVendorApplicationsPage } from './pages/admin/AdminVendorApplicationsPage.js';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage.js';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage.js';
import { AdminOrderExceptionsPage } from './pages/admin/AdminOrderExceptionsPage.js';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage.js';
import { AdminPaymentReconciliationPage } from './pages/admin/AdminPaymentReconciliationPage.js';
import { AdminPaymentGatewaysPage } from './pages/admin/AdminPaymentGatewaysPage.js';
import { AdminDeliveryDashboardPage } from './pages/admin/AdminDeliveryDashboardPage.js';
import { AdminReturnRequestsPage } from './pages/admin/AdminReturnRequestsPage.js';
import { AdminReturnApprovalsPage } from './pages/admin/AdminReturnApprovalsPage.js';
import { AdminRefundRequestsPage } from './pages/admin/AdminRefundRequestsPage.js';
import { AdminRefundProcessingPage } from './pages/admin/AdminRefundProcessingPage.js';
import { AdminReturnInspectionsPage } from './pages/admin/AdminReturnInspectionsPage.js';
import { AdminRefundHistoryPage } from './pages/admin/AdminRefundHistoryPage.js';
import { AdminAgentsPage } from './pages/admin/AdminAgentsPage.js';
import { AdminAgentApplicationsPage } from './pages/admin/AdminAgentApplicationsPage.js';
import { AdminAgentApprovalsPage } from './pages/admin/AdminAgentApprovalsPage.js';
import { AdminAgentActivitiesPage } from './pages/admin/AdminAgentActivitiesPage.js';
import { AdminAgentOrdersPage } from './pages/admin/AdminAgentOrdersPage.js';
import { AdminAgentCommissionsPage } from './pages/admin/AdminAgentCommissionsPage.js';
import { AdminAgentEarningsPage } from './pages/admin/AdminAgentEarningsPage.js';
import { AdminInfluencersPage } from './pages/admin/AdminInfluencersPage.js';
import { AdminInfluencerApplicationsPage } from './pages/admin/AdminInfluencerApplicationsPage.js';
import { AdminCampaignsPage } from './pages/admin/AdminCampaignsPage.js';
import { AdminReferralCodesPage } from './pages/admin/AdminReferralCodesPage.js';
import { AdminTrackingLinksPage } from './pages/admin/AdminTrackingLinksPage.js';
import { AdminAttributionPage } from './pages/admin/AdminAttributionPage.js';
import { AdminInfluencerCommissionsPage } from './pages/admin/AdminInfluencerCommissionsPage.js';
import { AdminPerformanceReportsPage } from './pages/admin/AdminPerformanceReportsPage.js';
import { AdminFinanceDashboardPage } from './pages/admin/AdminFinanceDashboardPage.js';
import { AdminVendorSettlementsPage } from './pages/admin/AdminVendorSettlementsPage.js';
import { AdminAgentSettlementsPage } from './pages/admin/AdminAgentSettlementsPage.js';
import { AdminInfluencerSettlementsPage } from './pages/admin/AdminInfluencerSettlementsPage.js';
import { AdminCommissionRulesPage } from './pages/admin/AdminCommissionRulesPage.js';
import { AdminPayoutRequestsPage } from './pages/admin/AdminPayoutRequestsPage.js';
import { AdminPayoutApprovalsPage } from './pages/admin/AdminPayoutApprovalsPage.js';
import { AdminSettlementHistoryPage } from './pages/admin/AdminSettlementHistoryPage.js';
import { AdminFinancialReportsPage } from './pages/admin/AdminFinancialReportsPage.js';
import { AdminPromotionsPage } from './pages/admin/AdminPromotionsPage.js';
import { AdminCouponsPage } from './pages/admin/AdminCouponsPage.js';
import { AdminDiscountRulesPage } from './pages/admin/AdminDiscountRulesPage.js';
import { AdminMarketingCampaignsPage } from './pages/admin/AdminMarketingCampaignsPage.js';
import { AdminPromotionalOffersPage } from './pages/admin/AdminPromotionalOffersPage.js';
import { AdminNotificationDashboardPage } from './pages/admin/AdminNotificationDashboardPage.js';
import { AdminPushNotificationsPage } from './pages/admin/AdminPushNotificationsPage.js';
import { AdminEmailTemplatesPage } from './pages/admin/AdminEmailTemplatesPage.js';
import { AdminSmsTemplatesPage } from './pages/admin/AdminSmsTemplatesPage.js';
import { AdminWhatsAppTemplatesPage } from './pages/admin/AdminWhatsAppTemplatesPage.js';
import { AdminNotificationHistoryPage } from './pages/admin/AdminNotificationHistoryPage.js';
import { AdminDeliveryLogsPage } from './pages/admin/AdminDeliveryLogsPage.js';
import { AdminSupportDashboardPage } from './pages/admin/AdminSupportDashboardPage.js';
import { AdminCustomerTicketsPage } from './pages/admin/AdminCustomerTicketsPage.js';
import { AdminVendorTicketsPage } from './pages/admin/AdminVendorTicketsPage.js';
import { AdminAgentTicketsPage } from './pages/admin/AdminAgentTicketsPage.js';
import { AdminComplaintsPage } from './pages/admin/AdminComplaintsPage.js';
import { AdminDisputesPage } from './pages/admin/AdminDisputesPage.js';
import { AdminEscalationsPage } from './pages/admin/AdminEscalationsPage.js';
import { AdminSupportHistoryPage } from './pages/admin/AdminSupportHistoryPage.js';
import { AdminSalesReportsPage } from './pages/admin/AdminSalesReportsPage.js';
import { AdminCustomerReportsPage } from './pages/admin/AdminCustomerReportsPage.js';
import { AdminVendorReportsPage } from './pages/admin/AdminVendorReportsPage.js';
import { AdminProductReportsPage } from './pages/admin/AdminProductReportsPage.js';
import { AdminInventoryReportsPage } from './pages/admin/AdminInventoryReportsPage.js';
import { AdminOrderReportsPage } from './pages/admin/AdminOrderReportsPage.js';
import { AdminPaymentReportsPage } from './pages/admin/AdminPaymentReportsPage.js';
import { AdminDeliveryReportsPage } from './pages/admin/AdminDeliveryReportsPage.js';
import { AdminCommissionReportsPage } from './pages/admin/AdminCommissionReportsPage.js';
import { AdminCmsPerformanceReportsPage } from './pages/admin/AdminCmsPerformanceReportsPage.js';
import { AdminAuditReportsPage } from './pages/admin/AdminAuditReportsPage.js';
import { AdminUsersPage } from './pages/admin/AdminUsersPage.js';
import { AdminRolesPage } from './pages/admin/AdminRolesPage.js';
import { AdminPermissionsPage } from './pages/admin/AdminPermissionsPage.js';
import { AdminRoleAssignmentsPage } from './pages/admin/AdminRoleAssignmentsPage.js';
import { AdminLoginSessionsPage } from './pages/admin/AdminLoginSessionsPage.js';
import { AdminAccessLogsPage } from './pages/admin/AdminAccessLogsPage.js';
import { AdminAuditPage } from './pages/admin/AdminAuditPage.js';
import { AdminActivityAuditPage } from './pages/admin/AdminActivityAuditPage.js';
import { AdminSecurityEventsPage } from './pages/admin/AdminSecurityEventsPage.js';
import { AdminFailedLoginsPage } from './pages/admin/AdminFailedLoginsPage.js';
import { AdminDataChangeHistoryPage } from './pages/admin/AdminDataChangeHistoryPage.js';
import { AdminSystemExceptionsPage } from './pages/admin/AdminSystemExceptionsPage.js';
import { AdminOperationsOverviewPage } from './pages/admin/AdminOperationsOverviewPage.js';
import { AdminIntegrationMonitoringPage } from './pages/admin/AdminIntegrationMonitoringPage.js';
import { AdminWebhookLogsPage } from './pages/admin/AdminWebhookLogsPage.js';
import { AdminWebhookDeliveryDetailsPage } from './pages/admin/AdminWebhookDeliveryDetailsPage.js';
import { AdminBackgroundJobsPage } from './pages/admin/AdminBackgroundJobsPage.js';
import { AdminJobExecutionDetailsPage } from './pages/admin/AdminJobExecutionDetailsPage.js';
import { AdminErrorLogsPage } from './pages/admin/AdminErrorLogsPage.js';
import { AdminErrorInvestigationPage } from './pages/admin/AdminErrorInvestigationPage.js';
import { AdminSystemHealthPage } from './pages/admin/AdminSystemHealthPage.js';
import { AdminBackupStatusPage } from './pages/admin/AdminBackupStatusPage.js';
import { AdminRestoreBackupPage } from './pages/admin/AdminRestoreBackupPage.js';
import { SystemHealthPage } from './pages/SystemHealthPage.js';
import { LoginPage } from './pages/LoginPage.js';

import './styles/dev-theme.css';

const AdminRouterContent: React.FC = () => {
  const { path } = useRouter();

  if (path === '/login') {
    return <LoginPage onSwitchToRegister={() => {}} />;
  }

  return (
    <AdminGuard>
      <AdminLayout>
        {(path === '/' || path === '/admin' || path === '/admin/' || path === '/admin/overview' || path === '/admin/dashboard') && (
          <AdminOverviewPage />
        )}
        {(path === '/admin/sales-summary' || path === '/admin/sales') && <AdminSalesSummaryPage />}
        {path === '/admin/orders-summary' && <AdminOrdersSummaryPage />}
        {(path === '/admin/revenue-summary' || path === '/admin/revenue') && <AdminRevenueSummaryPage />}
        {(path === '/admin/pending-approvals' || path === '/admin/approvals') && <AdminPendingApprovalsPage />}
        {(path === '/admin/alerts-notifications' || path === '/admin/alerts') && <AdminAlertsPage />}
        {path === '/admin/products' && <AdminProductsPage />}
        {(path === '/admin/product-approvals' || path.startsWith('/admin/product-approvals')) && <AdminProductApprovalsPage />}
        {(path === '/admin/categories' || path.startsWith('/admin/categories')) && <AdminCategoriesPage />}
        {(path === '/admin/brands' || path.startsWith('/admin/brands')) && <AdminBrandsPage />}
        {(path === '/admin/attributes' || path.startsWith('/admin/attributes')) && <AdminAttributesPage />}
        {path === '/admin/inventory' && <AdminInventoryOverviewPage />}
        {path === '/admin/inventory/adjustments' && <AdminStockAdjustmentsPage />}
        {path === '/admin/inventory/availability' && <AdminStockAvailabilityPage />}
        {path === '/admin/inventory/reservations' && <AdminStockReservationsPage />}
        {path === '/admin/inventory/low-stock' && <AdminLowStockPage />}
        {path === '/admin/inventory/out-of-stock' && <AdminOutOfStockPage />}
        {path === '/admin/inventory/damaged' && <AdminDamagedStockPage />}
        {path === '/admin/banners' && <AdminBannersPage />}
        {(path === '/admin/vendors' || path === '/admin/vendors/all') && <AdminVendorsPage />}
        {(path === '/admin/vendor-applications' || path.startsWith('/admin/vendor-applications')) && <AdminVendorApplicationsPage />}
        {(path === '/admin/customers' || path.startsWith('/admin/customers')) && <AdminCustomersPage />}
        {(path === '/admin/orders' || path === '/admin/orders/all') && <AdminOrdersPage />}
        {(path === '/admin/orders/exceptions' || path.startsWith('/admin/orders/exceptions')) && <AdminOrderExceptionsPage />}
        {(path === '/admin/payments' || path === '/admin/payments/all') && <AdminPaymentsPage />}
        {(path === '/admin/payments/reconciliation' || path.startsWith('/admin/payments/reconciliation')) && <AdminPaymentReconciliationPage />}
        {(path === '/admin/payments/gateways' || path.startsWith('/admin/payments/gateways')) && <AdminPaymentGatewaysPage />}
        {(path === '/admin/delivery' || path.startsWith('/admin/delivery') || path.startsWith('/admin/logistics')) && <AdminDeliveryDashboardPage />}
        {(path === '/admin/returns' || path === '/admin/returns/requests' || path.startsWith('/admin/returns/requests')) && <AdminReturnRequestsPage />}
        {(path === '/admin/returns/approvals' || path.startsWith('/admin/returns/approvals')) && <AdminReturnApprovalsPage />}
        {(path === '/admin/returns/refund-requests' || path.startsWith('/admin/returns/refund-requests')) && <AdminRefundRequestsPage />}
        {(path === '/admin/returns/processing' || path.startsWith('/admin/returns/processing')) && <AdminRefundProcessingPage />}
        {(path === '/admin/returns/inspections' || path.startsWith('/admin/returns/inspections')) && <AdminReturnInspectionsPage />}
        {(path === '/admin/returns/refund-history' || path.startsWith('/admin/returns/refund-history') || path === '/admin/returns/history') && <AdminRefundHistoryPage />}
        {(path === '/admin/agents' || path === '/admin/agents/all') && <AdminAgentsPage />}
        {(path === '/admin/agents/applications' || path.startsWith('/admin/agents/applications')) && <AdminAgentApplicationsPage />}
        {(path === '/admin/agents/approvals' || path.startsWith('/admin/agents/approvals')) && <AdminAgentApprovalsPage />}
        {(path === '/admin/agents/activities' || path.startsWith('/admin/agents/activities')) && <AdminAgentActivitiesPage />}
        {(path === '/admin/agents/orders' || path.startsWith('/admin/agents/orders')) && <AdminAgentOrdersPage />}
        {(path === '/admin/agents/commissions' || path.startsWith('/admin/agents/commissions')) && <AdminAgentCommissionsPage />}
        {(path === '/admin/agents/earnings' || path.startsWith('/admin/agents/earnings')) && <AdminAgentEarningsPage />}
        {(path === '/admin/influencers' || path === '/admin/influencers/all') && <AdminInfluencersPage />}
        {(path === '/admin/influencers/applications' || path.startsWith('/admin/influencers/applications')) && <AdminInfluencerApplicationsPage />}
        {(path === '/admin/influencers/campaigns' || path.startsWith('/admin/influencers/campaigns')) && <AdminCampaignsPage />}
        {(path === '/admin/influencers/referral-codes' || path.startsWith('/admin/influencers/referral-codes')) && <AdminReferralCodesPage />}
        {(path === '/admin/influencers/tracking-links' || path.startsWith('/admin/influencers/tracking-links')) && <AdminTrackingLinksPage />}
        {(path === '/admin/influencers/attribution' || path.startsWith('/admin/influencers/attribution')) && <AdminAttributionPage />}
        {(path === '/admin/influencers/commissions' || path.startsWith('/admin/influencers/commissions')) && <AdminInfluencerCommissionsPage />}
        {(path === '/admin/influencers/performance' || path.startsWith('/admin/influencers/performance') || path.startsWith('/admin/influencers/reports')) && <AdminPerformanceReportsPage />}
        {(path === '/admin/finance' || path === '/admin/finance/' || path === '/admin/finance/dashboard') && <AdminFinanceDashboardPage />}
        {path.startsWith('/admin/finance/vendor-settlements') && <AdminVendorSettlementsPage />}
        {path.startsWith('/admin/finance/agent-settlements') && <AdminAgentSettlementsPage />}
        {path.startsWith('/admin/finance/influencer-settlements') && <AdminInfluencerSettlementsPage />}
        {path.startsWith('/admin/finance/commission-rules') && <AdminCommissionRulesPage />}
        {path.startsWith('/admin/finance/payout-requests') && <AdminPayoutRequestsPage />}
        {path.startsWith('/admin/finance/payout-approvals') && <AdminPayoutApprovalsPage />}
        {path.startsWith('/admin/finance/settlement-history') && <AdminSettlementHistoryPage />}
        {(path.startsWith('/admin/finance/reports') || path.startsWith('/admin/finance/financial-reports')) && <AdminFinancialReportsPage />}
        {(path === '/admin/promotions' || path === '/admin/promotions/' || path === '/admin/promotions/register') && <AdminPromotionsPage />}
        {path.startsWith('/admin/promotions/coupons') && <AdminCouponsPage />}
        {path.startsWith('/admin/promotions/discount-rules') && <AdminDiscountRulesPage />}
        {(path.startsWith('/admin/promotions/campaigns') || path.startsWith('/admin/promotions/campaign-management')) && <AdminMarketingCampaignsPage />}
        {(path.startsWith('/admin/promotions/offers') || path.startsWith('/admin/promotions/promotional-offers')) && <AdminPromotionalOffersPage />}
        {(path === '/admin/notifications' || path === '/admin/notifications/' || path === '/admin/notifications/dashboard') && <AdminNotificationDashboardPage />}
        {path.startsWith('/admin/notifications/push') && <AdminPushNotificationsPage />}
        {path.startsWith('/admin/notifications/email-templates') && <AdminEmailTemplatesPage />}
        {path.startsWith('/admin/notifications/sms-templates') && <AdminSmsTemplatesPage />}
        {path.startsWith('/admin/notifications/whatsapp-templates') && <AdminWhatsAppTemplatesPage />}
        {path.startsWith('/admin/notifications/history') && <AdminNotificationHistoryPage />}
        {path.startsWith('/admin/notifications/delivery-logs') && <AdminDeliveryLogsPage />}
        {(path === '/admin/support' || path === '/admin/support/' || path === '/admin/support/dashboard') && <AdminSupportDashboardPage />}
        {path.startsWith('/admin/support/customer-tickets') && <AdminCustomerTicketsPage />}
        {path.startsWith('/admin/support/vendor-tickets') && <AdminVendorTicketsPage />}
        {path.startsWith('/admin/support/agent-tickets') && <AdminAgentTicketsPage />}
        {path.startsWith('/admin/support/complaints') && <AdminComplaintsPage />}
        {path.startsWith('/admin/support/disputes') && <AdminDisputesPage />}
        {path.startsWith('/admin/support/escalations') && <AdminEscalationsPage />}
        {path.startsWith('/admin/support/history') && <AdminSupportHistoryPage />}
        {(path === '/admin/reports' || path === '/admin/reports/' || path === '/admin/reports/sales') && <AdminSalesReportsPage />}
        {path.startsWith('/admin/reports/customers') && <AdminCustomerReportsPage />}
        {path.startsWith('/admin/reports/vendors') && <AdminVendorReportsPage />}
        {path.startsWith('/admin/reports/products') && <AdminProductReportsPage />}
        {path.startsWith('/admin/reports/inventory') && <AdminInventoryReportsPage />}
        {path.startsWith('/admin/reports/orders') && <AdminOrderReportsPage />}
        {path.startsWith('/admin/reports/payments') && <AdminPaymentReportsPage />}
        {path.startsWith('/admin/reports/delivery') && <AdminDeliveryReportsPage />}
        {path.startsWith('/admin/reports/commissions') && <AdminCommissionReportsPage />}
        {path.startsWith('/admin/reports/cms-performance') && <AdminCmsPerformanceReportsPage />}
        {path.startsWith('/admin/reports/audits') && <AdminAuditReportsPage />}
        {(path === '/admin/users' || path === '/admin/users/' || path === '/admin/users/admin-users') && <AdminUsersPage />}
        {path.startsWith('/admin/users/roles') && <AdminRolesPage />}
        {path.startsWith('/admin/users/permissions') && <AdminPermissionsPage />}
        {path.startsWith('/admin/users/role-assignments') && <AdminRoleAssignmentsPage />}
        {path.startsWith('/admin/users/login-sessions') && <AdminLoginSessionsPage />}
        {path.startsWith('/admin/users/access-logs') && <AdminAccessLogsPage />}
        {(path === '/admin/audits' || path === '/admin/audits/' || path === '/admin/audits/logs') && <AdminAuditPage />}
        {path.startsWith('/admin/audits/admin-activity') && <AdminActivityAuditPage />}
        {path.startsWith('/admin/audits/security-events') && <AdminSecurityEventsPage />}
        {path.startsWith('/admin/audits/failed-logins') && <AdminFailedLoginsPage />}
        {path.startsWith('/admin/audits/data-changes') && <AdminDataChangeHistoryPage />}
        {path.startsWith('/admin/audits/system-exceptions') && <AdminSystemExceptionsPage />}
        {(path === '/admin/operations' || path === '/admin/operations/') && <AdminOperationsOverviewPage />}
        {path === '/admin/operations/integrations' && <AdminIntegrationMonitoringPage />}
        {path === '/admin/operations/webhooks' && <AdminWebhookLogsPage />}
        {path === '/admin/operations/webhooks/details' && <AdminWebhookDeliveryDetailsPage />}
        {path === '/admin/operations/jobs' && <AdminBackgroundJobsPage />}
        {path === '/admin/operations/jobs/details' && <AdminJobExecutionDetailsPage />}
        {path === '/admin/operations/errors' && <AdminErrorLogsPage />}
        {path === '/admin/operations/errors/investigation' && <AdminErrorInvestigationPage />}
        {path === '/admin/operations/health' && <AdminSystemHealthPage />}
        {path === '/admin/operations/backups' && <AdminBackupStatusPage />}
        {path === '/admin/operations/backups/restore' && <AdminRestoreBackupPage />}
        {path === '/admin/health' && <SystemHealthPage />}
      </AdminLayout>
    </AdminGuard>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <RouterProvider>
        <AdminRouterContent />
      </RouterProvider>
    </AuthProvider>
  );
};
export default App;
