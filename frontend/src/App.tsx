// ==============================================================================
// EVEREST PASAL - FRONTEND MAIN APPLICATION ROOT
// Three Isolated Application Surfaces: Customer Website, Vendor Panel, Admin Panel
// Governed strictly by Authentication & Role-Based Access Control (RBAC)
// Route-level code splitting via React.lazy + Suspense for fast initial load
// ==============================================================================

import React, { Suspense, lazy } from 'react';
import { AuthProvider } from './context/AuthContext.js';
import { CartProvider } from './context/CartContext.js';
import { RouterProvider, useRouter } from './router/index.js';

// Layouts for the 3 distinct application surfaces
import { CustomerLayout } from './components/Layout/CustomerLayout.js';
import { VendorLayout } from './components/Layout/VendorLayout.js';
import { AdminLayout } from './components/Layout/AdminLayout.js';

// Authorization Guards
import { CustomerGuard, VendorGuard, AdminGuard } from './components/Auth/AuthGuards.js';

// Primary Storefront Landing (eager for instant Largest Contentful Paint)
import { StorefrontPage } from './pages/customer/StorefrontPage.js';

// Lazy-loaded Public & Customer Pages
const ProductDetailPage = lazy(() => import('./pages/customer/ProductDetailPage.js').then((m) => ({ default: m.ProductDetailPage })));
const CartCheckoutPage = lazy(() => import('./pages/customer/CartCheckoutPage.js').then((m) => ({ default: m.CartCheckoutPage })));
const OrderConfirmationPage = lazy(() => import('./pages/customer/OrderConfirmationPage.js').then((m) => ({ default: m.OrderConfirmationPage })));
const CustomerOrdersPage = lazy(() => import('./pages/customer/CustomerOrdersPage.js').then((m) => ({ default: m.CustomerOrdersPage })));
const MyAccountPage = lazy(() => import('./pages/customer/MyAccountPage.js').then((m) => ({ default: m.MyAccountPage })));
const OrderTrackingPage = lazy(() => import('./pages/customer/OrderTrackingPage.js').then((m) => ({ default: m.OrderTrackingPage })));
const ProductsPage = lazy(() => import('./pages/ProductsPage.js').then((m) => ({ default: m.ProductsPage })));
const LoginPage = lazy(() => import('./pages/LoginPage.js').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage.js').then((m) => ({ default: m.RegisterPage })));
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage.js').then((m) => ({ default: m.VerifyEmailPage })));

// Lazy-loaded Vendor Seller Center Pages
const VendorDashboardPage = lazy(() => import('./pages/vendor/VendorDashboardPage.js').then((m) => ({ default: m.VendorDashboardPage })));
const VendorProductsPage = lazy(() => import('./pages/vendor/VendorProductsPage.js').then((m) => ({ default: m.VendorProductsPage })));
const VendorOrdersPage = lazy(() => import('./pages/vendor/VendorOrdersPage.js').then((m) => ({ default: m.VendorOrdersPage })));
const VendorPOSBillingPage = lazy(() => import('./pages/vendor/VendorPOSBillingPage.js').then((m) => ({ default: m.VendorPOSBillingPage })));
const VendorCategoryUnitPage = lazy(() => import('./pages/vendor/VendorCategoryUnitPage.js').then((m) => ({ default: m.VendorCategoryUnitPage })));
const VendorPurchasesPage = lazy(() => import('./pages/vendor/VendorPurchasesPage.js').then((m) => ({ default: m.VendorPurchasesPage })));
const VendorCustomersPage = lazy(() => import('./pages/vendor/VendorCustomersPage.js').then((m) => ({ default: m.VendorCustomersPage })));
const VendorSuppliersPage = lazy(() => import('./pages/vendor/VendorSuppliersPage.js').then((m) => ({ default: m.VendorSuppliersPage })));
const VendorPaymentsPage = lazy(() => import('./pages/vendor/VendorPaymentsPage.js').then((m) => ({ default: m.VendorPaymentsPage })));
const VendorFinancePage = lazy(() => import('./pages/vendor/VendorFinancePage.js').then((m) => ({ default: m.VendorFinancePage })));
const VendorPromotionsPage = lazy(() => import('./pages/vendor/VendorPromotionsPage.js').then((m) => ({ default: m.VendorPromotionsPage })));
const VendorReportsPage = lazy(() => import('./pages/vendor/VendorReportsPage.js').then((m) => ({ default: m.VendorReportsPage })));
const VendorExpensesPage = lazy(() => import('./pages/vendor/VendorExpensesPage.js').then((m) => ({ default: m.VendorExpensesPage })));
const VendorBranchesPage = lazy(() => import('./pages/vendor/VendorBranchesPage.js').then((m) => ({ default: m.VendorBranchesPage })));
const VendorUsersRolesPage = lazy(() => import('./pages/vendor/VendorUsersRolesPage.js').then((m) => ({ default: m.VendorUsersRolesPage })));
const VendorSubscriptionPage = lazy(() => import('./pages/vendor/VendorSubscriptionPage.js').then((m) => ({ default: m.VendorSubscriptionPage })));
const VendorSettingsPage = lazy(() => import('./pages/vendor/VendorSettingsPage.js').then((m) => ({ default: m.VendorSettingsPage })));
const VendorFulfillmentPage = lazy(() => import('./pages/vendor/VendorFulfillmentPage.js').then((m) => ({ default: m.VendorFulfillmentPage })));
const VendorReturnsPage = lazy(() => import('./pages/vendor/VendorReturnsPage.js').then((m) => ({ default: m.VendorReturnsPage })));
const VendorInventoryPage = lazy(() => import('./pages/vendor/VendorInventoryPage.js').then((m) => ({ default: m.VendorInventoryPage })));
const VendorStorePage = lazy(() => import('./pages/vendor/VendorStorePage.js').then((m) => ({ default: m.VendorStorePage })));
const VendorInquiriesPage = lazy(() => import('./pages/vendor/VendorInquiriesPage.js').then((m) => ({ default: m.VendorInquiriesPage })));
const VendorReviewsPage = lazy(() => import('./pages/vendor/VendorReviewsPage.js').then((m) => ({ default: m.VendorReviewsPage })));

// Lazy-loaded Admin Control Center Pages
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage.js').then((m) => ({ default: m.AdminOverviewPage })));
const AdminSalesSummaryPage = lazy(() => import('./pages/admin/AdminSalesSummaryPage.js').then((m) => ({ default: m.AdminSalesSummaryPage })));
const AdminOrdersSummaryPage = lazy(() => import('./pages/admin/AdminOrdersSummaryPage.js').then((m) => ({ default: m.AdminOrdersSummaryPage })));
const AdminRevenueSummaryPage = lazy(() => import('./pages/admin/AdminRevenueSummaryPage.js').then((m) => ({ default: m.AdminRevenueSummaryPage })));
const AdminPendingApprovalsPage = lazy(() => import('./pages/admin/AdminPendingApprovalsPage.js').then((m) => ({ default: m.AdminPendingApprovalsPage })));
const AdminAlertsPage = lazy(() => import('./pages/admin/AdminAlertsPage.js').then((m) => ({ default: m.AdminAlertsPage })));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage.js').then((m) => ({ default: m.AdminProductsPage })));
const AdminProductApprovalsPage = lazy(() => import('./pages/admin/AdminProductApprovalsPage.js').then((m) => ({ default: m.AdminProductApprovalsPage })));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage.js').then((m) => ({ default: m.AdminCategoriesPage })));
const AdminBrandsPage = lazy(() => import('./pages/admin/AdminBrandsPage.js').then((m) => ({ default: m.AdminBrandsPage })));
const AdminAttributesPage = lazy(() => import('./pages/admin/AdminAttributesPage.js').then((m) => ({ default: m.AdminAttributesPage })));
const AdminInventoryOverviewPage = lazy(() => import('./pages/admin/AdminInventoryOverviewPage.js').then((m) => ({ default: m.AdminInventoryOverviewPage })));
const AdminStockAdjustmentsPage = lazy(() => import('./pages/admin/AdminStockAdjustmentsPage.js').then((m) => ({ default: m.AdminStockAdjustmentsPage })));
const AdminStockAvailabilityPage = lazy(() => import('./pages/admin/AdminStockAvailabilityPage.js').then((m) => ({ default: m.AdminStockAvailabilityPage })));
const AdminStockReservationsPage = lazy(() => import('./pages/admin/AdminStockReservationsPage.js').then((m) => ({ default: m.AdminStockReservationsPage })));
const AdminLowStockPage = lazy(() => import('./pages/admin/AdminLowStockPage.js').then((m) => ({ default: m.AdminLowStockPage })));
const AdminOutOfStockPage = lazy(() => import('./pages/admin/AdminOutOfStockPage.js').then((m) => ({ default: m.AdminOutOfStockPage })));
const AdminDamagedStockPage = lazy(() => import('./pages/admin/AdminDamagedStockPage.js').then((m) => ({ default: m.AdminDamagedStockPage })));
const AdminBannersPage = lazy(() => import('./pages/admin/AdminBannersPage.js').then((m) => ({ default: m.AdminBannersPage })));
const AdminVendorsPage = lazy(() => import('./pages/admin/AdminVendorsPage.js').then((m) => ({ default: m.AdminVendorsPage })));
const AdminVendorApplicationsPage = lazy(() => import('./pages/admin/AdminVendorApplicationsPage.js').then((m) => ({ default: m.AdminVendorApplicationsPage })));
const AdminCustomersPage = lazy(() => import('./pages/admin/AdminCustomersPage.js').then((m) => ({ default: m.AdminCustomersPage })));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage.js').then((m) => ({ default: m.AdminOrdersPage })));
const AdminOrderExceptionsPage = lazy(() => import('./pages/admin/AdminOrderExceptionsPage.js').then((m) => ({ default: m.AdminOrderExceptionsPage })));
const AdminPaymentsPage = lazy(() => import('./pages/admin/AdminPaymentsPage.js').then((m) => ({ default: m.AdminPaymentsPage })));
const AdminPaymentReconciliationPage = lazy(() => import('./pages/admin/AdminPaymentReconciliationPage.js').then((m) => ({ default: m.AdminPaymentReconciliationPage })));
const AdminPaymentGatewaysPage = lazy(() => import('./pages/admin/AdminPaymentGatewaysPage.js').then((m) => ({ default: m.AdminPaymentGatewaysPage })));
const AdminDeliveryDashboardPage = lazy(() => import('./pages/admin/AdminDeliveryDashboardPage.js').then((m) => ({ default: m.AdminDeliveryDashboardPage })));
const AdminReturnRequestsPage = lazy(() => import('./pages/admin/AdminReturnRequestsPage.js').then((m) => ({ default: m.AdminReturnRequestsPage })));
const AdminReturnApprovalsPage = lazy(() => import('./pages/admin/AdminReturnApprovalsPage.js').then((m) => ({ default: m.AdminReturnApprovalsPage })));
const AdminRefundRequestsPage = lazy(() => import('./pages/admin/AdminRefundRequestsPage.js').then((m) => ({ default: m.AdminRefundRequestsPage })));
const AdminRefundProcessingPage = lazy(() => import('./pages/admin/AdminRefundProcessingPage.js').then((m) => ({ default: m.AdminRefundProcessingPage })));
const AdminReturnInspectionsPage = lazy(() => import('./pages/admin/AdminReturnInspectionsPage.js').then((m) => ({ default: m.AdminReturnInspectionsPage })));
const AdminRefundHistoryPage = lazy(() => import('./pages/admin/AdminRefundHistoryPage.js').then((m) => ({ default: m.AdminRefundHistoryPage })));
const AdminAgentsPage = lazy(() => import('./pages/admin/AdminAgentsPage.js').then((m) => ({ default: m.AdminAgentsPage })));
const AdminAgentApplicationsPage = lazy(() => import('./pages/admin/AdminAgentApplicationsPage.js').then((m) => ({ default: m.AdminAgentApplicationsPage })));
const AdminAgentApprovalsPage = lazy(() => import('./pages/admin/AdminAgentApprovalsPage.js').then((m) => ({ default: m.AdminAgentApprovalsPage })));
const AdminAgentActivitiesPage = lazy(() => import('./pages/admin/AdminAgentActivitiesPage.js').then((m) => ({ default: m.AdminAgentActivitiesPage })));
const AdminAgentOrdersPage = lazy(() => import('./pages/admin/AdminAgentOrdersPage.js').then((m) => ({ default: m.AdminAgentOrdersPage })));
const AdminAgentCommissionsPage = lazy(() => import('./pages/admin/AdminAgentCommissionsPage.js').then((m) => ({ default: m.AdminAgentCommissionsPage })));
const AdminAgentEarningsPage = lazy(() => import('./pages/admin/AdminAgentEarningsPage.js').then((m) => ({ default: m.AdminAgentEarningsPage })));
const AdminInfluencersPage = lazy(() => import('./pages/admin/AdminInfluencersPage.js').then((m) => ({ default: m.AdminInfluencersPage })));
const AdminInfluencerApplicationsPage = lazy(() => import('./pages/admin/AdminInfluencerApplicationsPage.js').then((m) => ({ default: m.AdminInfluencerApplicationsPage })));
const AdminCampaignsPage = lazy(() => import('./pages/admin/AdminCampaignsPage.js').then((m) => ({ default: m.AdminCampaignsPage })));
const AdminReferralCodesPage = lazy(() => import('./pages/admin/AdminReferralCodesPage.js').then((m) => ({ default: m.AdminReferralCodesPage })));
const AdminTrackingLinksPage = lazy(() => import('./pages/admin/AdminTrackingLinksPage.js').then((m) => ({ default: m.AdminTrackingLinksPage })));
const AdminAttributionPage = lazy(() => import('./pages/admin/AdminAttributionPage.js').then((m) => ({ default: m.AdminAttributionPage })));
const AdminInfluencerCommissionsPage = lazy(() => import('./pages/admin/AdminInfluencerCommissionsPage.js').then((m) => ({ default: m.AdminInfluencerCommissionsPage })));
const AdminPerformanceReportsPage = lazy(() => import('./pages/admin/AdminPerformanceReportsPage.js').then((m) => ({ default: m.AdminPerformanceReportsPage })));
const AdminFinanceDashboardPage = lazy(() => import('./pages/admin/AdminFinanceDashboardPage.js').then((m) => ({ default: m.AdminFinanceDashboardPage })));
const AdminVendorSettlementsPage = lazy(() => import('./pages/admin/AdminVendorSettlementsPage.js').then((m) => ({ default: m.AdminVendorSettlementsPage })));
const AdminAgentSettlementsPage = lazy(() => import('./pages/admin/AdminAgentSettlementsPage.js').then((m) => ({ default: m.AdminAgentSettlementsPage })));
const AdminInfluencerSettlementsPage = lazy(() => import('./pages/admin/AdminInfluencerSettlementsPage.js').then((m) => ({ default: m.AdminInfluencerSettlementsPage })));
const AdminCommissionRulesPage = lazy(() => import('./pages/admin/AdminCommissionRulesPage.js').then((m) => ({ default: m.AdminCommissionRulesPage })));
const AdminPayoutRequestsPage = lazy(() => import('./pages/admin/AdminPayoutRequestsPage.js').then((m) => ({ default: m.AdminPayoutRequestsPage })));
const AdminPayoutApprovalsPage = lazy(() => import('./pages/admin/AdminPayoutApprovalsPage.js').then((m) => ({ default: m.AdminPayoutApprovalsPage })));
const AdminSettlementHistoryPage = lazy(() => import('./pages/admin/AdminSettlementHistoryPage.js').then((m) => ({ default: m.AdminSettlementHistoryPage })));
const AdminFinancialReportsPage = lazy(() => import('./pages/admin/AdminFinancialReportsPage.js').then((m) => ({ default: m.AdminFinancialReportsPage })));
const AdminPromotionsPage = lazy(() => import('./pages/admin/AdminPromotionsPage.js').then((m) => ({ default: m.AdminPromotionsPage })));
const AdminCouponsPage = lazy(() => import('./pages/admin/AdminCouponsPage.js').then((m) => ({ default: m.AdminCouponsPage })));
const AdminDiscountRulesPage = lazy(() => import('./pages/admin/AdminDiscountRulesPage.js').then((m) => ({ default: m.AdminDiscountRulesPage })));
const AdminMarketingCampaignsPage = lazy(() => import('./pages/admin/AdminMarketingCampaignsPage.js').then((m) => ({ default: m.AdminMarketingCampaignsPage })));
const AdminPromotionalOffersPage = lazy(() => import('./pages/admin/AdminPromotionalOffersPage.js').then((m) => ({ default: m.AdminPromotionalOffersPage })));
const AdminNotificationDashboardPage = lazy(() => import('./pages/admin/AdminNotificationDashboardPage.js').then((m) => ({ default: m.AdminNotificationDashboardPage })));
const AdminPushNotificationsPage = lazy(() => import('./pages/admin/AdminPushNotificationsPage.js').then((m) => ({ default: m.AdminPushNotificationsPage })));
const AdminEmailTemplatesPage = lazy(() => import('./pages/admin/AdminEmailTemplatesPage.js').then((m) => ({ default: m.AdminEmailTemplatesPage })));
const AdminSmsTemplatesPage = lazy(() => import('./pages/admin/AdminSmsTemplatesPage.js').then((m) => ({ default: m.AdminSmsTemplatesPage })));
const AdminWhatsAppTemplatesPage = lazy(() => import('./pages/admin/AdminWhatsAppTemplatesPage.js').then((m) => ({ default: m.AdminWhatsAppTemplatesPage })));
const AdminNotificationHistoryPage = lazy(() => import('./pages/admin/AdminNotificationHistoryPage.js').then((m) => ({ default: m.AdminNotificationHistoryPage })));
const AdminDeliveryLogsPage = lazy(() => import('./pages/admin/AdminDeliveryLogsPage.js').then((m) => ({ default: m.AdminDeliveryLogsPage })));
const AdminSupportDashboardPage = lazy(() => import('./pages/admin/AdminSupportDashboardPage.js').then((m) => ({ default: m.AdminSupportDashboardPage })));
const AdminCustomerTicketsPage = lazy(() => import('./pages/admin/AdminCustomerTicketsPage.js').then((m) => ({ default: m.AdminCustomerTicketsPage })));
const AdminVendorTicketsPage = lazy(() => import('./pages/admin/AdminVendorTicketsPage.js').then((m) => ({ default: m.AdminVendorTicketsPage })));
const AdminAgentTicketsPage = lazy(() => import('./pages/admin/AdminAgentTicketsPage.js').then((m) => ({ default: m.AdminAgentTicketsPage })));
const AdminComplaintsPage = lazy(() => import('./pages/admin/AdminComplaintsPage.js').then((m) => ({ default: m.AdminComplaintsPage })));
const AdminDisputesPage = lazy(() => import('./pages/admin/AdminDisputesPage.js').then((m) => ({ default: m.AdminDisputesPage })));
const AdminEscalationsPage = lazy(() => import('./pages/admin/AdminEscalationsPage.js').then((m) => ({ default: m.AdminEscalationsPage })));
const AdminSupportHistoryPage = lazy(() => import('./pages/admin/AdminSupportHistoryPage.js').then((m) => ({ default: m.AdminSupportHistoryPage })));
const AdminSalesReportsPage = lazy(() => import('./pages/admin/AdminSalesReportsPage.js').then((m) => ({ default: m.AdminSalesReportsPage })));
const AdminCustomerReportsPage = lazy(() => import('./pages/admin/AdminCustomerReportsPage.js').then((m) => ({ default: m.AdminCustomerReportsPage })));
const AdminVendorReportsPage = lazy(() => import('./pages/admin/AdminVendorReportsPage.js').then((m) => ({ default: m.AdminVendorReportsPage })));
const AdminProductReportsPage = lazy(() => import('./pages/admin/AdminProductReportsPage.js').then((m) => ({ default: m.AdminProductReportsPage })));
const AdminInventoryReportsPage = lazy(() => import('./pages/admin/AdminInventoryReportsPage.js').then((m) => ({ default: m.AdminInventoryReportsPage })));
const AdminOrderReportsPage = lazy(() => import('./pages/admin/AdminOrderReportsPage.js').then((m) => ({ default: m.AdminOrderReportsPage })));
const AdminPaymentReportsPage = lazy(() => import('./pages/admin/AdminPaymentReportsPage.js').then((m) => ({ default: m.AdminPaymentReportsPage })));
const AdminDeliveryReportsPage = lazy(() => import('./pages/admin/AdminDeliveryReportsPage.js').then((m) => ({ default: m.AdminDeliveryReportsPage })));
const AdminCommissionReportsPage = lazy(() => import('./pages/admin/AdminCommissionReportsPage.js').then((m) => ({ default: m.AdminCommissionReportsPage })));
const AdminCmsPerformanceReportsPage = lazy(() => import('./pages/admin/AdminCmsPerformanceReportsPage.js').then((m) => ({ default: m.AdminCmsPerformanceReportsPage })));
const AdminAuditReportsPage = lazy(() => import('./pages/admin/AdminAuditReportsPage.js').then((m) => ({ default: m.AdminAuditReportsPage })));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage.js').then((m) => ({ default: m.AdminUsersPage })));
const AdminRolesPage = lazy(() => import('./pages/admin/AdminRolesPage.js').then((m) => ({ default: m.AdminRolesPage })));
const AdminPermissionsPage = lazy(() => import('./pages/admin/AdminPermissionsPage.js').then((m) => ({ default: m.AdminPermissionsPage })));
const AdminRoleAssignmentsPage = lazy(() => import('./pages/admin/AdminRoleAssignmentsPage.js').then((m) => ({ default: m.AdminRoleAssignmentsPage })));
const AdminLoginSessionsPage = lazy(() => import('./pages/admin/AdminLoginSessionsPage.js').then((m) => ({ default: m.AdminLoginSessionsPage })));
const AdminAccessLogsPage = lazy(() => import('./pages/admin/AdminAccessLogsPage.js').then((m) => ({ default: m.AdminAccessLogsPage })));
const AdminAuditPage = lazy(() => import('./pages/admin/AdminAuditPage.js').then((m) => ({ default: m.AdminAuditPage })));
const AdminActivityAuditPage = lazy(() => import('./pages/admin/AdminActivityAuditPage.js').then((m) => ({ default: m.AdminActivityAuditPage })));
const AdminSecurityEventsPage = lazy(() => import('./pages/admin/AdminSecurityEventsPage.js').then((m) => ({ default: m.AdminSecurityEventsPage })));
const AdminFailedLoginsPage = lazy(() => import('./pages/admin/AdminFailedLoginsPage.js').then((m) => ({ default: m.AdminFailedLoginsPage })));
const AdminDataChangeHistoryPage = lazy(() => import('./pages/admin/AdminDataChangeHistoryPage.js').then((m) => ({ default: m.AdminDataChangeHistoryPage })));
const AdminSystemExceptionsPage = lazy(() => import('./pages/admin/AdminSystemExceptionsPage.js').then((m) => ({ default: m.AdminSystemExceptionsPage })));
const AdminOperationsOverviewPage = lazy(() => import('./pages/admin/AdminOperationsOverviewPage.js').then((m) => ({ default: m.AdminOperationsOverviewPage })));
const AdminIntegrationMonitoringPage = lazy(() => import('./pages/admin/AdminIntegrationMonitoringPage.js').then((m) => ({ default: m.AdminIntegrationMonitoringPage })));
const AdminWebhookLogsPage = lazy(() => import('./pages/admin/AdminWebhookLogsPage.js').then((m) => ({ default: m.AdminWebhookLogsPage })));
const AdminWebhookDeliveryDetailsPage = lazy(() => import('./pages/admin/AdminWebhookDeliveryDetailsPage.js').then((m) => ({ default: m.AdminWebhookDeliveryDetailsPage })));
const AdminBackgroundJobsPage = lazy(() => import('./pages/admin/AdminBackgroundJobsPage.js').then((m) => ({ default: m.AdminBackgroundJobsPage })));
const AdminJobExecutionDetailsPage = lazy(() => import('./pages/admin/AdminJobExecutionDetailsPage.js').then((m) => ({ default: m.AdminJobExecutionDetailsPage })));
const AdminErrorLogsPage = lazy(() => import('./pages/admin/AdminErrorLogsPage.js').then((m) => ({ default: m.AdminErrorLogsPage })));
const AdminErrorInvestigationPage = lazy(() => import('./pages/admin/AdminErrorInvestigationPage.js').then((m) => ({ default: m.AdminErrorInvestigationPage })));
const AdminSystemHealthPage = lazy(() => import('./pages/admin/AdminSystemHealthPage.js').then((m) => ({ default: m.AdminSystemHealthPage })));
const AdminBackupStatusPage = lazy(() => import('./pages/admin/AdminBackupStatusPage.js').then((m) => ({ default: m.AdminBackupStatusPage })));
const AdminRestoreBackupPage = lazy(() => import('./pages/admin/AdminRestoreBackupPage.js').then((m) => ({ default: m.AdminRestoreBackupPage })));
const SystemHealthPage = lazy(() => import('./pages/SystemHealthPage.js').then((m) => ({ default: m.SystemHealthPage })));

import './styles/dev-theme.css';

const RouteFallback: React.FC = () => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '320px',
      fontFamily: "'Poppins', sans-serif",
      fontSize: '13px',
      color: '#64748B',
      gap: '10px',
    }}
  >
    <span>Loading module...</span>
  </div>
);

class RouteErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unable to load this view.' };
  }

  componentDidCatch(error: Error) {
    const msg = String(error?.message || '');
    const isChunkErr =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('Loading chunk');
    if (isChunkErr && typeof window !== 'undefined') {
      const key = 'ep_chunk_reload_once';
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            margin: '32px auto',
            maxWidth: '460px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '6px',
            padding: '20px',
            textAlign: 'center',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <div style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', marginBottom: '6px' }}>
            Page failed to load
          </div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '14px' }}>
            {this.state.message}
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              backgroundColor: '#0B4EA2',
              color: '#FFFFFF',
              border: '1px solid #0B4EA2',
              borderRadius: '5px',
              padding: '7px 14px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const AppRouterContent: React.FC = () => {
  const { path, navigate } = useRouter();

  // ============================================================================
  // SURFACE 1: VENDOR SELLER CENTER (/vendor/*)
  // ============================================================================
  if (path.startsWith('/vendor')) {
    return (
      <VendorGuard>
        <VendorLayout>
          <RouteErrorBoundary>
            <Suspense fallback={<RouteFallback />}>
            {(path === '/vendor' || path === '/vendor/dashboard') && (
              <VendorDashboardPage onNavigate={(dest) => navigate(dest.startsWith('/vendor') ? dest : `/vendor/${dest.replace('vendor-', '')}`)} />
            )}
            {path === '/vendor/pos' && <VendorPOSBillingPage />}
            {(path === '/vendor/products' || path.startsWith('/vendor/products')) && <VendorProductsPage />}
            {(path === '/vendor/orders' || path.startsWith('/vendor/orders')) && <VendorOrdersPage />}
            {(path === '/vendor/categories-units' || path.startsWith('/vendor/categories') || path.startsWith('/vendor/attributes')) && <VendorCategoryUnitPage />}
            {(path === '/vendor/purchases' || path === '/vendor/purchase' || path.startsWith('/vendor/purchases')) && <VendorPurchasesPage />}
            {(path === '/vendor/inventory' || path.startsWith('/vendor/inventory')) && <VendorInventoryPage />}
            {(path === '/vendor/customers' || path.startsWith('/vendor/customers') || path.startsWith('/vendor/customer-segments')) && <VendorCustomersPage />}
            {path === '/vendor/suppliers' && <VendorSuppliersPage />}
            {(path === '/vendor/finance' || path === '/vendor/earnings' || path === '/vendor/payouts' || path.startsWith('/vendor/finance') || path.startsWith('/vendor/earnings') || path.startsWith('/vendor/payouts')) && <VendorFinancePage />}
            {(path === '/vendor/transactions' || path === '/vendor/payments' || path.startsWith('/vendor/transactions') || path.startsWith('/vendor/payments')) && <VendorPaymentsPage />}
            {(path === '/vendor/promotions' || path === '/vendor/coupons' || path === '/vendor/campaigns' || path === '/vendor/sponsored' || path.startsWith('/vendor/promotions') || path.startsWith('/vendor/coupons') || path.startsWith('/vendor/campaigns') || path.startsWith('/vendor/sponsored')) && <VendorPromotionsPage />}
            {(path === '/vendor/store' || path.startsWith('/vendor/store')) && <VendorStorePage />}
            {path === '/vendor/reviews' && <VendorReviewsPage />}
            {(path === '/vendor/reports' || path === '/vendor/analytics' || path === '/vendor/export' || path.startsWith('/vendor/reports') || path.startsWith('/vendor/analytics')) && <VendorReportsPage />}
            {path === '/vendor/expenses' && <VendorExpensesPage />}
            {path === '/vendor/branches' && <VendorBranchesPage />}
            {(path === '/vendor/users-roles' || path === '/vendor/team' || path === '/vendor/permissions' || path.startsWith('/vendor/users-roles') || path.startsWith('/vendor/team')) && <VendorUsersRolesPage />}
            {path === '/vendor/subscription' && <VendorSubscriptionPage />}
            {path === '/vendor/settings' && <VendorSettingsPage />}
            {path === '/vendor/fulfillment' && <VendorFulfillmentPage />}
            {(path === '/vendor/returns' || path.startsWith('/vendor/returns')) && <VendorReturnsPage />}
            {(path === '/vendor/inquiries' || path.startsWith('/vendor/inquiries')) && <VendorInquiriesPage />}
            {path === '/vendor/help' && <VendorSettingsPage />}
            </Suspense>
          </RouteErrorBoundary>
        </VendorLayout>
      </VendorGuard>
    );
  }

  // ============================================================================
  // SURFACE 2: ADMIN CONTROL CENTER (/admin/*)
  // ============================================================================
  if (path.startsWith('/admin')) {
    return (
      <AdminGuard>
        <AdminLayout>
          <Suspense fallback={<RouteFallback />}>
            {(path === '/admin' || path === '/admin/' || path === '/admin/overview' || path === '/admin/dashboard') && (
              <AdminOverviewPage />
            )}
            {(path === '/admin/sales-summary' || path === '/admin/sales') && <AdminSalesSummaryPage />}
            {path === '/admin/orders-summary' && <AdminOrdersSummaryPage />}
            {(path === '/admin/revenue-summary' || path === '/admin/revenue') && <AdminRevenueSummaryPage />}
            {(path === '/admin/pending-approvals' || path === '/admin/approvals') && <AdminPendingApprovalsPage />}
            {(path === '/admin/alerts-notifications' || path === '/admin/alerts') && <AdminAlertsPage />}
            {path === '/admin/products' && <AdminProductsPage />}
            {(path === '/admin/product-approvals' || path.startsWith('/admin/product-approvals')) && (
              <AdminProductApprovalsPage />
            )}
            {(path === '/admin/categories' || path.startsWith('/admin/categories')) && (
              <AdminCategoriesPage />
            )}
            {(path === '/admin/brands' || path.startsWith('/admin/brands')) && (
              <AdminBrandsPage />
            )}
            {(path === '/admin/attributes' || path.startsWith('/admin/attributes')) && (
              <AdminAttributesPage />
            )}
            {(path === '/admin/inventory' || path === '/admin/inventory/overview') && (
              <AdminInventoryOverviewPage />
            )}
            {path === '/admin/inventory/availability' && <AdminStockAvailabilityPage />}
            {path === '/admin/inventory/adjustments' && <AdminStockAdjustmentsPage />}
            {path === '/admin/inventory/reservations' && <AdminStockReservationsPage />}
            {path === '/admin/inventory/low-stock' && <AdminLowStockPage />}
            {path === '/admin/inventory/out-of-stock' && <AdminOutOfStockPage />}
            {path === '/admin/inventory/damaged' && <AdminDamagedStockPage />}
            {path === '/admin/banners' && <AdminBannersPage />}
            {path === '/admin/vendors' && <AdminVendorsPage />}
            {(path === '/admin/vendor-applications' ||
              path.startsWith('/admin/vendor-applications') ||
              path === '/admin/vendors/applications' ||
              path.startsWith('/admin/vendors/applications')) && <AdminVendorApplicationsPage />}
            {(path === '/admin/customers' || path.startsWith('/admin/customers')) && <AdminCustomersPage />}
            {(path === '/admin/orders' || path === '/admin/orders/all') && <AdminOrdersPage />}
            {(path === '/admin/orders/exceptions' || path.startsWith('/admin/orders/exceptions')) && (
              <AdminOrderExceptionsPage />
            )}
            {(path === '/admin/payments' || path === '/admin/payments/all') && <AdminPaymentsPage />}
            {(path === '/admin/payments/reconciliation' ||
              path.startsWith('/admin/payments/reconciliation')) && <AdminPaymentReconciliationPage />}
            {(path === '/admin/payments/gateways' ||
              path.startsWith('/admin/payments/gateways')) && <AdminPaymentGatewaysPage />}
            {(path === '/admin/delivery' ||
              path === '/admin/delivery/dashboard' ||
              path.startsWith('/admin/delivery') ||
              path === '/admin/logistics' ||
              path.startsWith('/admin/logistics')) && <AdminDeliveryDashboardPage />}
            {(path === '/admin/returns' ||
              path === '/admin/returns/requests' ||
              path.startsWith('/admin/returns/requests')) && <AdminReturnRequestsPage />}
            {(path === '/admin/returns/approvals' ||
              path.startsWith('/admin/returns/approvals')) && <AdminReturnApprovalsPage />}
            {(path === '/admin/returns/refund-requests' ||
              path.startsWith('/admin/returns/refund-requests')) && <AdminRefundRequestsPage />}
            {(path === '/admin/returns/processing' ||
              path.startsWith('/admin/returns/processing')) && <AdminRefundProcessingPage />}
            {(path === '/admin/returns/inspections' ||
              path.startsWith('/admin/returns/inspections')) && <AdminReturnInspectionsPage />}
            {(path === '/admin/returns/refund-history' ||
              path.startsWith('/admin/returns/refund-history') ||
              path === '/admin/returns/history') && <AdminRefundHistoryPage />}
            {(path === '/admin/agents' || path === '/admin/agents/all') && <AdminAgentsPage />}
            {(path === '/admin/agents/applications' || path.startsWith('/admin/agents/applications')) && (
              <AdminAgentApplicationsPage />
            )}
            {(path === '/admin/agents/approvals' || path.startsWith('/admin/agents/approvals')) && (
              <AdminAgentApprovalsPage />
            )}
            {(path === '/admin/agents/activities' || path.startsWith('/admin/agents/activities')) && (
              <AdminAgentActivitiesPage />
            )}
            {(path === '/admin/agents/orders' || path.startsWith('/admin/agents/orders')) && (
              <AdminAgentOrdersPage />
            )}
            {(path === '/admin/agents/commissions' || path.startsWith('/admin/agents/commissions')) && (
              <AdminAgentCommissionsPage />
            )}
            {(path === '/admin/agents/earnings' || path.startsWith('/admin/agents/earnings')) && (
              <AdminAgentEarningsPage />
            )}
            {(path === '/admin/influencers' || path === '/admin/influencers/all') && (
              <AdminInfluencersPage />
            )}
            {(path === '/admin/influencers/applications' || path.startsWith('/admin/influencers/applications')) && (
              <AdminInfluencerApplicationsPage />
            )}
            {(path === '/admin/influencers/campaigns' || path.startsWith('/admin/influencers/campaigns')) && (
              <AdminCampaignsPage />
            )}
            {(path === '/admin/influencers/referral-codes' || path.startsWith('/admin/influencers/referral-codes')) && (
              <AdminReferralCodesPage />
            )}
            {(path === '/admin/influencers/tracking-links' || path.startsWith('/admin/influencers/tracking-links')) && (
              <AdminTrackingLinksPage />
            )}
            {(path === '/admin/influencers/attribution' || path.startsWith('/admin/influencers/attribution')) && (
              <AdminAttributionPage />
            )}
            {(path === '/admin/influencers/commissions' || path.startsWith('/admin/influencers/commissions')) && (
              <AdminInfluencerCommissionsPage />
            )}
            {(path === '/admin/influencers/performance' || path.startsWith('/admin/influencers/performance') || path.startsWith('/admin/influencers/reports')) && (
              <AdminPerformanceReportsPage />
            )}
            {(path === '/admin/finance' ||
              path === '/admin/finance/' ||
              path === '/admin/finance/dashboard') && <AdminFinanceDashboardPage />}
            {path.startsWith('/admin/finance/vendor-settlements') && <AdminVendorSettlementsPage />}
            {path.startsWith('/admin/finance/agent-settlements') && <AdminAgentSettlementsPage />}
            {path.startsWith('/admin/finance/influencer-settlements') && <AdminInfluencerSettlementsPage />}
            {path.startsWith('/admin/finance/commission-rules') && <AdminCommissionRulesPage />}
            {path.startsWith('/admin/finance/payout-requests') && <AdminPayoutRequestsPage />}
            {path.startsWith('/admin/finance/payout-approvals') && <AdminPayoutApprovalsPage />}
            {path.startsWith('/admin/finance/settlement-history') && <AdminSettlementHistoryPage />}
            {(path.startsWith('/admin/finance/reports') || path.startsWith('/admin/finance/financial-reports')) && (
              <AdminFinancialReportsPage />
            )}
            {(path === '/admin/promotions' ||
              path === '/admin/promotions/' ||
              path === '/admin/promotions/register') && <AdminPromotionsPage />}
            {path.startsWith('/admin/promotions/coupons') && <AdminCouponsPage />}
            {path.startsWith('/admin/promotions/discount-rules') && <AdminDiscountRulesPage />}
            {(path.startsWith('/admin/promotions/campaigns') || path.startsWith('/admin/promotions/campaign-management')) && (
              <AdminMarketingCampaignsPage />
            )}
            {(path.startsWith('/admin/promotions/offers') || path.startsWith('/admin/promotions/promotional-offers')) && (
              <AdminPromotionalOffersPage />
            )}
            {(path === '/admin/notifications' ||
              path === '/admin/notifications/' ||
              path === '/admin/notifications/dashboard') && <AdminNotificationDashboardPage />}
            {path.startsWith('/admin/notifications/push') && <AdminPushNotificationsPage />}
            {path.startsWith('/admin/notifications/email-templates') && <AdminEmailTemplatesPage />}
            {path.startsWith('/admin/notifications/sms-templates') && <AdminSmsTemplatesPage />}
            {path.startsWith('/admin/notifications/whatsapp-templates') && <AdminWhatsAppTemplatesPage />}
            {path.startsWith('/admin/notifications/history') && <AdminNotificationHistoryPage />}
            {path.startsWith('/admin/notifications/delivery-logs') && <AdminDeliveryLogsPage />}
            {(path === '/admin/support' ||
              path === '/admin/support/' ||
              path === '/admin/support/dashboard') && <AdminSupportDashboardPage />}
            {path.startsWith('/admin/support/customer-tickets') && <AdminCustomerTicketsPage />}
            {path.startsWith('/admin/support/vendor-tickets') && <AdminVendorTicketsPage />}
            {path.startsWith('/admin/support/agent-tickets') && <AdminAgentTicketsPage />}
            {path.startsWith('/admin/support/complaints') && <AdminComplaintsPage />}
            {path.startsWith('/admin/support/disputes') && <AdminDisputesPage />}
            {path.startsWith('/admin/support/escalations') && <AdminEscalationsPage />}
            {path.startsWith('/admin/support/history') && <AdminSupportHistoryPage />}
            {(path === '/admin/reports' ||
              path === '/admin/reports/' ||
              path === '/admin/reports/sales') && <AdminSalesReportsPage />}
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
            {(path === '/admin/users' ||
              path === '/admin/users/' ||
              path === '/admin/users/admin-users') && <AdminUsersPage />}
            {path.startsWith('/admin/users/roles') && <AdminRolesPage />}
            {path.startsWith('/admin/users/permissions') && <AdminPermissionsPage />}
            {path.startsWith('/admin/users/role-assignments') && <AdminRoleAssignmentsPage />}
            {path.startsWith('/admin/users/login-sessions') && <AdminLoginSessionsPage />}
            {path.startsWith('/admin/users/access-logs') && <AdminAccessLogsPage />}
            {(path === '/admin/audits' || path === '/admin/audits/' || path === '/admin/audits/logs') && (
              <AdminAuditPage />
            )}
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
          </Suspense>
        </AdminLayout>
      </AdminGuard>
    );
  }

  // Dedicated Standalone Auth & Verification Pages
  if (path === '/login') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <LoginPage onSwitchToRegister={() => navigate('/register')} />
      </Suspense>
    );
  }
  if (path === '/register') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <RegisterPage onSwitchToLogin={() => navigate('/login')} />
      </Suspense>
    );
  }
  if (path === '/verify-email' || path === '/verify') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <VerifyEmailPage />
      </Suspense>
    );
  }

  // ============================================================================
  // SURFACE 3: CUSTOMER PUBLIC WEBSITE & SHOPPING STOREFRONT (Default)
  // ============================================================================
  return (
    <CustomerLayout>
      <Suspense fallback={<RouteFallback />}>
        {path.startsWith('/products/') && path !== '/products/' && (
          <ProductDetailPage productId={path.replace('/products/', '')} />
        )}

        {path === '/' && (
          <StorefrontPage onNavigateToCheckout={() => navigate('/cart')} />
        )}
        {(path === '/products' ||
          path === '/categories' ||
          path.startsWith('/category') ||
          path.startsWith('/categories/')) && <ProductsPage />}

        {path === '/cart' && (
          <CartCheckoutPage
            onOrderPlaced={(orderId) => navigate(`/order-confirmation/${encodeURIComponent(orderId)}`)}
            onContinueShopping={() => navigate('/')}
          />
        )}

        {path.startsWith('/order-confirmation/') && (
          <OrderConfirmationPage
            orderId={decodeURIComponent(path.replace('/order-confirmation/', ''))}
          />
        )}

        {(path.startsWith('/orders/') && path.includes('/track')) && (
          <OrderTrackingPage
            orderId={path.replace('/orders/', '').replace('/track', '') || 'EP-1048'}
          />
        )}
        {(path === '/track' || path === '/track-order') && (
          <OrderTrackingPage orderId="EP-1048" />
        )}

        {(path === '/account' || path === '/my-account' || path === '/orders' || path === '/profile' || path === '/wishlist' || path === '/addresses' || path === '/notifications') && (
          <MyAccountPage />
        )}
        {path === '/orders-legacy' && (
          <CustomerGuard>
            <CustomerOrdersPage />
          </CustomerGuard>
        )}
      </Suspense>
    </CustomerLayout>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <RouterProvider>
          <AppRouterContent />
        </RouterProvider>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
