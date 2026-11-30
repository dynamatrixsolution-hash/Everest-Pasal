// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER LAYOUT
// Pixel-perfect reproduction of Master Admin screenshots
// ==============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useRouter, Link } from '../../router/index.js';
import { BrandLogo } from '../Common/BrandLogo.js';
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  Warehouse,
  ShoppingCart,
  CreditCard,
  Truck,
  RotateCcw,
  Headphones,
  Star,
  Wallet,
  Tag,
  FileText,
  Bell,
  HelpCircle,
  BarChart3,
  ShieldCheck,
  Settings,
  Lock,
  Cpu,
  Search,
  ChevronDown,
  ChevronRight,
  LogOut,
  User as UserIcon,
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { path, navigate } = useRouter();

  // Profile dropdown, profile & settings panels
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [accountPanel, setAccountPanel] = useState<'profile' | 'settings' | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const [prefs, setPrefs] = useState<{ emailAlerts: boolean; smsCritical: boolean; compactTables: boolean; language: string }>(() => {
    try {
      const saved = localStorage.getItem('ep_admin_prefs');
      if (saved) return JSON.parse(saved);
    } catch {
      /* ignore */
    }
    return { emailAlerts: true, smsCritical: true, compactTables: false, language: 'English' };
  });
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) setProfileMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setAccountPanel(null);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    setProfileMenuOpen(false);
  }, [path]);

  const savePrefs = () => {
    try {
      localStorage.setItem('ep_admin_prefs', JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 2200);
  };

  // Navigation search filter
  const [navSearch, setNavSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [path]);
  const [isDashboardOpen, setIsDashboardOpen] = useState(true);
  const [isCustomerOpen, setIsCustomerOpen] = useState(true);
  const [isVendorOpen, setIsVendorOpen] = useState(true);
  const [isCatalogOpen, setIsCatalogOpen] = useState(true);
  const [isInventoryOpen, setIsInventoryOpen] = useState(true);
  const [isOrderOpen, setIsOrderOpen] = useState(true);
  const [isPaymentOpen, setIsPaymentOpen] = useState(true);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(true);
  const [isReturnsOpen, setIsReturnsOpen] = useState(true);
  const [isAgentsOpen, setIsAgentsOpen] = useState(true);
  const [isInfluencersOpen, setIsInfluencersOpen] = useState(true);
  const [isFinanceOpen, setIsFinanceOpen] = useState(true);
  const [isPromotionsOpen, setIsPromotionsOpen] = useState(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(true);
  const [isSupportOpen, setIsSupportOpen] = useState(true);
  const [isReportsOpen, setIsReportsOpen] = useState(true);
  const [isUsersAccessOpen, setIsUsersAccessOpen] = useState(true);
  const [isSecurityAuditOpen, setIsSecurityAuditOpen] = useState(true);
  const [isSystemOpsOpen, setIsSystemOpsOpen] = useState(true);

  const isCustomerPath = path.startsWith('/admin/customers');
  const isVendorPath =
    path.startsWith('/admin/vendors') ||
    path.startsWith('/admin/vendor-applications');
  const isCatalogPath =
    path.startsWith('/admin/products') ||
    path.startsWith('/admin/product-approvals') ||
    path.startsWith('/admin/categories') ||
    path.startsWith('/admin/brands') ||
    path.startsWith('/admin/attributes');
  const isInventoryPath = path.startsWith('/admin/inventory');
  const isOrderPath = path.startsWith('/admin/orders');
  const isPaymentPath = path.startsWith('/admin/payments');
  const isDeliveryPath = path.startsWith('/admin/delivery') || path.startsWith('/admin/logistics');
  const isReturnsPath = path.startsWith('/admin/returns');
  const isAgentsPath = path.startsWith('/admin/agents');
  const isInfluencersPath = path.startsWith('/admin/influencer');
  const isFinancePath = path.startsWith('/admin/finance');
  const isPromotionsPath = path.startsWith('/admin/promotions');
  const isNotificationsPath = path.startsWith('/admin/notifications');
  const isSupportPath = path.startsWith('/admin/support');
  const isReportsPath = path.startsWith('/admin/reports');
  const isUsersAccessPath = path.startsWith('/admin/users');
  const isSecurityAuditPath = path.startsWith('/admin/audits') || path.startsWith('/admin/security');
  const isSystemOpsPath = path.startsWith('/admin/operations');
  const isDashboardPath =
    path === '/admin' ||
    path === '/admin/' ||
    path === '/admin/overview' ||
    path === '/admin/dashboard' ||
    path.startsWith('/admin/sales-summary') ||
    path.startsWith('/admin/orders-summary') ||
    path.startsWith('/admin/revenue-summary') ||
    path.startsWith('/admin/pending-approvals') ||
    path.startsWith('/admin/alerts-notifications');

  // Determine current page title for breadcrumb
  const getBreadcrumbTitle = () => {
    if (path === '/admin/sales-summary') return 'Sales Summary';
    if (path === '/admin/orders-summary') return 'Orders Summary';
    if (path === '/admin/revenue-summary') return 'Revenue Summary';
    if (path === '/admin/pending-approvals') return 'Pending Approvals';
    if (path === '/admin/alerts-notifications') return 'Alerts & Notifications';
    if (path === '/admin/products') return 'Products & Catalog';
    if (path === '/admin/banners') return 'Content Management (CMS)';
    if (path === '/admin/vendors') return 'Vendor Management';
    if (path === '/admin/customers') return 'Customer Management';
    if (path === '/admin/orders') return 'Order Management';
    if (path === '/admin/audits') return 'Security & Audit';
    if (path === '/admin/health') return 'System Operations';
    return 'Dashboard';
  };

  const dashboardSubItems = [
    { label: 'Overview', to: '/admin' },
    { label: 'Sales Summary', to: '/admin/sales-summary' },
    { label: 'Orders Summary', to: '/admin/orders-summary' },
    { label: 'Revenue Summary', to: '/admin/revenue-summary' },
    { label: 'Pending Approvals', to: '/admin/pending-approvals' },
    { label: 'Alerts & Notifications', to: '/admin/alerts-notifications' },
  ];

  const marketplaceItems: { label: string; to: string; icon: any }[] = [];

  const businessItems: { label: string; to: string; icon: any }[] = [];

  const contentItems = [
    { label: 'Content Management (...', to: '/admin/banners', icon: FileText },
    { label: 'Support Management', to: '/admin/support', icon: HelpCircle },
  ];

  const analyticsItems: { label: string; to: string; icon: any }[] = [];

  const isCurrentSubItem = (itemTo: string) => {
    if (itemTo === '/admin') {
      return path === '/admin' || path === '/admin/' || path === '/admin/overview' || path === '/admin/dashboard';
    }
    return path === itemTo;
  };

  const isCurrentParent = (itemTo: string) => path.startsWith(itemTo);

  return (
    <div
      className="ep-admin-shell"
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#F8FAFC',
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {mobileMenuOpen && (
        <div
          className="ep-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      {/* ================================================================ */}
      {/* LEFT SIDEBAR (Width 260px, White, Clean Borders) */}
      {/* ================================================================ */}
      <aside
        className="ep-admin-sidebar"
        data-open={mobileMenuOpen ? 'true' : 'false'}
        style={{
          width: '260px',
          minWidth: '260px',
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid #F1F5F9',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 50,
        }}
      >
        {/* Brand Logo Header */}
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid #F8FAFC',
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <BrandLogo variant="horizontal" height={36} />
        </div>

        {/* Navigation Search */}
        <div style={{ padding: '12px 16px 8px 16px', flexShrink: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '6px 10px',
              gap: '8px',
            }}
          >
            <Search size={14} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search navigation"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: '12px',
                color: '#1E293B',
                width: '100%',
                fontFamily: "'Poppins', sans-serif",
              }}
            />
          </div>
        </div>

        {/* Scrollable Navigation Groups */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            padding: '8px 12px 24px 12px',
          }}
        >
          {/* GROUP 1: MARKETPLACE MANAGEMENT */}
          <div style={{ marginBottom: '16px' }}>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#94A3B8',
                letterSpacing: '0.6px',
                padding: '6px 8px',
                textTransform: 'uppercase',
              }}
            >
              MARKETPLACE MANAGEMENT
            </div>

            {/* Dashboard Navigation Group */}
            {isDashboardPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsDashboardOpen(!isDashboardOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <LayoutDashboard size={16} color="#FFFFFF" />
                    <span>Dashboard</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isDashboardOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                    }}
                  />
                </div>

                {/* Dashboard Sub-Items */}
                {isDashboardOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {dashboardSubItems.map((sub) => {
                      const active = isCurrentSubItem(sub.to);
                      return (
                        <div
                          key={sub.to}
                          onClick={() => navigate(sub.to)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '7.5px 12px',
                            margin: '2px 0',
                            fontSize: '12.5px',
                            fontWeight: active ? 600 : 500,
                            color: active ? '#E63946' : '#475569',
                            borderLeft: active ? '3px solid #E63946' : '3px solid transparent',
                            borderRadius: '0 6px 6px 0',
                            backgroundColor: active ? '#FFF1F2' : 'transparent',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {sub.label}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <LayoutDashboard size={15} color="#64748B" />
                  <span>Dashboard</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}


            {/* Customer Management Navigation Group */}
            {isCustomerPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsCustomerOpen(!isCustomerOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Users size={16} color="#FFFFFF" />
                    <span>Customer Management</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isCustomerOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                    }}
                  />
                </div>

                {/* Customer Management Sub-Items */}
                {isCustomerOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    <div
                      onClick={() => navigate('/admin/customers')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: '#E63946',
                        borderLeft: '3px solid #E63946',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: '#FFF1F2',
                        cursor: 'pointer',
                      }}
                    >
                      All Customers
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/customers')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Users size={15} color="#64748B" />
                  <span>Customer Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}


            {/* Vendor Management Navigation Group */}
            {isVendorPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsVendorOpen(!isVendorOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Store size={16} color="#FFFFFF" />
                    <span>Vendor Management</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isVendorOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                    }}
                  />
                </div>

                {/* Vendor Management Sub-Items */}
                {isVendorOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {/* All Vendors */}
                    <div
                      onClick={() => navigate('/admin/vendors')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path === '/admin/vendors' ? 600 : 500,
                        color: path === '/admin/vendors' ? '#E63946' : '#475569',
                        borderLeft: path === '/admin/vendors' ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path === '/admin/vendors' ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>All Vendors</span>
                    </div>

                    {/* Vendor Applications with Pink Badge 37 */}
                    <div
                      onClick={() => navigate('/admin/vendor-applications')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight:
                          path.startsWith('/admin/vendor-applications') ||
                          path.startsWith('/admin/vendors/applications')
                            ? 600
                            : 500,
                        color:
                          path.startsWith('/admin/vendor-applications') ||
                          path.startsWith('/admin/vendors/applications')
                            ? '#E63946'
                            : '#475569',
                        borderLeft:
                          path.startsWith('/admin/vendor-applications') ||
                          path.startsWith('/admin/vendors/applications')
                            ? '3px solid #E63946'
                            : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor:
                          path.startsWith('/admin/vendor-applications') ||
                          path.startsWith('/admin/vendors/applications')
                            ? '#FFF1F2'
                            : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Vendor Applications</span>
                      <span
                        style={{
                          backgroundColor: '#FFE4E6',
                          color: '#E63946',
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '1px 6px',
                          borderRadius: '9999px',
                        }}
                      >
                        37
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/vendors')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Store size={15} color="#64748B" />
                  <span>Vendor Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}


            {/* Product & Catalog Management Navigation Group */}
            {isCatalogPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsCatalogOpen(!isCatalogOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Package size={16} color="#FFFFFF" />
                    <span>Product & Catalog Man...</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isCatalogOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                    }}
                  />
                </div>

                {/* Sub-Items */}
                {isCatalogOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {/* All Products */}
                    <div
                      onClick={() => navigate('/admin/products')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path === '/admin/products' ? 600 : 500,
                        color: path === '/admin/products' ? '#E63946' : '#475569',
                        borderLeft: path === '/admin/products' ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path === '/admin/products' ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>All Products</span>
                    </div>

                    {/* Product Approvals with Pink Badge 58 */}
                    <div
                      onClick={() => navigate('/admin/product-approvals')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/product-approvals') ? 600 : 500,
                        color: path.startsWith('/admin/product-approvals') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/product-approvals') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/product-approvals') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Product Approvals</span>
                      <span
                        style={{
                          backgroundColor: '#FFE4E6',
                          color: '#E63946',
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '1px 6px',
                          borderRadius: '9999px',
                        }}
                      >
                        58
                      </span>
                    </div>

                    {/* Categories */}
                    <div
                      onClick={() => navigate('/admin/categories')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/categories') ? 600 : 500,
                        color: path.startsWith('/admin/categories') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/categories') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/categories') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Categories</span>
                    </div>

                    {/* Brands */}
                    <div
                      onClick={() => navigate('/admin/brands')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/brands') ? 600 : 500,
                        color: path.startsWith('/admin/brands') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/brands') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/brands') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Brands</span>
                    </div>

                    {/* Attributes */}
                    <div
                      onClick={() => navigate('/admin/attributes')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/attributes') ? 600 : 500,
                        color: path.startsWith('/admin/attributes') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/attributes') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/attributes') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Attributes</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/products')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Package size={15} color="#64748B" />
                  <span>Product & Catalog Man...</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}


            {/* Inventory Management Navigation Group */}
            {isInventoryPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsInventoryOpen(!isInventoryOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Warehouse size={16} color="#FFFFFF" />
                    <span>Inventory Management</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isInventoryOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                    }}
                  />
                </div>

                {/* Sub-Items */}
                {isInventoryOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {/* Inventory Overview */}
                    <div
                      onClick={() => navigate('/admin/inventory')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path === '/admin/inventory' || path === '/admin/inventory/overview' ? 600 : 500,
                        color: path === '/admin/inventory' || path === '/admin/inventory/overview' ? '#E63946' : '#475569',
                        borderLeft: path === '/admin/inventory' || path === '/admin/inventory/overview' ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path === '/admin/inventory' || path === '/admin/inventory/overview' ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Inventory Overview</span>
                    </div>

                    {/* Stock Availability */}
                    <div
                      onClick={() => navigate('/admin/inventory/availability')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/inventory/availability') ? 600 : 500,
                        color: path.startsWith('/admin/inventory/availability') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/inventory/availability') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/inventory/availability') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Stock Availability</span>
                    </div>

                    {/* Stock Adjustments */}
                    <div
                      onClick={() => navigate('/admin/inventory/adjustments')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/inventory/adjustments') ? 600 : 500,
                        color: path.startsWith('/admin/inventory/adjustments') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/inventory/adjustments') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/inventory/adjustments') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Stock Adjustments</span>
                    </div>

                    {/* Stock Reservations */}
                    <div
                      onClick={() => navigate('/admin/inventory/reservations')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/inventory/reservations') ? 600 : 500,
                        color: path.startsWith('/admin/inventory/reservations') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/inventory/reservations') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/inventory/reservations') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Stock Reservations</span>
                    </div>

                    {/* Low Stock */}
                    <div
                      onClick={() => navigate('/admin/inventory/low-stock')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/inventory/low-stock') ? 600 : 500,
                        color: path.startsWith('/admin/inventory/low-stock') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/inventory/low-stock') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/inventory/low-stock') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Low Stock</span>
                    </div>

                    {/* Out of Stock */}
                    <div
                      onClick={() => navigate('/admin/inventory/out-of-stock')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/inventory/out-of-stock') ? 600 : 500,
                        color: path.startsWith('/admin/inventory/out-of-stock') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/inventory/out-of-stock') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/inventory/out-of-stock') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Out of Stock</span>
                    </div>

                    {/* Damaged Stock */}
                    <div
                      onClick={() => navigate('/admin/inventory/damaged')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/inventory/damaged') ? 600 : 500,
                        color: path.startsWith('/admin/inventory/damaged') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/inventory/damaged') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/inventory/damaged') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Damaged Stock</span>
                    </div>

                    {/* Inventory Movements */}
                    <div
                      onClick={() => navigate('/admin/inventory/movements')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/inventory/movements') ? 600 : 500,
                        color: path.startsWith('/admin/inventory/movements') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/inventory/movements') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/inventory/movements') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Inventory Movements</span>
                    </div>

                    {/* Stock Reconciliation */}
                    <div
                      onClick={() => navigate('/admin/inventory/reconciliation')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.startsWith('/admin/inventory/reconciliation') ? 600 : 500,
                        color: path.startsWith('/admin/inventory/reconciliation') ? '#E63946' : '#475569',
                        borderLeft: path.startsWith('/admin/inventory/reconciliation') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.startsWith('/admin/inventory/reconciliation') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Stock Reconciliation</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/inventory')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Warehouse size={15} color="#64748B" />
                  <span>Inventory Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}


            {/* ORDER MANAGEMENT NAVIGATION GROUP (Screens 23 & 24) */}
            {isOrderPath ? (
              <div style={{ margin: '2px 0' }}>
                <div
                  onClick={() => setIsOrderOpen(!isOrderOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#E63946',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <ShoppingCart size={15} color="#FFFFFF" />
                    <span>Order Management</span>
                  </div>
                  <ChevronDown size={14} color="#FFFFFF" />
                </div>

                {isOrderOpen && (
                  <div style={{ paddingLeft: '8px', marginTop: '2px' }}>
                    {/* All Orders */}
                    <div
                      onClick={() => navigate('/admin/orders')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: !path.includes('/exceptions') ? 600 : 500,
                        color: !path.includes('/exceptions') ? '#E63946' : '#475569',
                        borderLeft: !path.includes('/exceptions') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: !path.includes('/exceptions') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>All Orders</span>
                    </div>

                    {/* Order Exceptions */}
                    <div
                      onClick={() => navigate('/admin/orders/exceptions')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/exceptions') ? 600 : 500,
                        color: path.includes('/exceptions') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/exceptions') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/exceptions') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Order Exceptions</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/orders')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShoppingCart size={15} color="#64748B" />
                  <span>Order Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}


            {/* PAYMENT MANAGEMENT NAVIGATION GROUP (Screens 25, 26, 27) */}
            {isPaymentPath ? (
              <div style={{ margin: '2px 0' }}>
                <div
                  onClick={() => setIsPaymentOpen(!isPaymentOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#E63946',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CreditCard size={15} color="#FFFFFF" />
                    <span>Payment Management</span>
                  </div>
                  <ChevronDown size={14} color="#FFFFFF" />
                </div>

                {isPaymentOpen && (
                  <div style={{ paddingLeft: '8px', marginTop: '2px' }}>
                    {/* All Payments */}
                    <div
                      onClick={() => navigate('/admin/payments')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path === '/admin/payments' || path === '/admin/payments/all' ? 600 : 500,
                        color: path === '/admin/payments' || path === '/admin/payments/all' ? '#E63946' : '#475569',
                        borderLeft: path === '/admin/payments' || path === '/admin/payments/all' ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path === '/admin/payments' || path === '/admin/payments/all' ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>All Payments</span>
                    </div>

                    {/* Payment Reconciliation */}
                    <div
                      onClick={() => navigate('/admin/payments/reconciliation')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/reconciliation') ? 600 : 500,
                        color: path.includes('/reconciliation') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/reconciliation') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/reconciliation') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Payment Reconciliation</span>
                    </div>

                    {/* Payment Gateways */}
                    <div
                      onClick={() => navigate('/admin/payments/gateways')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/gateways') ? 600 : 500,
                        color: path.includes('/gateways') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/gateways') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/gateways') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Payment Gateways</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/payments')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CreditCard size={15} color="#64748B" />
                  <span>Payment Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* DELIVERY & LOGISTICS NAVIGATION GROUP (Screen 28: Delivery Dashboard) */}
            {isDeliveryPath ? (
              <div style={{ margin: '2px 0' }}>
                <div
                  onClick={() => setIsDeliveryOpen(!isDeliveryOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#E63946',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Truck size={15} color="#FFFFFF" />
                    <span>Delivery & Logistics</span>
                  </div>
                  <ChevronDown size={14} color="#FFFFFF" />
                </div>

                {isDeliveryOpen && (
                  <div style={{ paddingLeft: '8px', marginTop: '2px' }}>
                    {/* Delivery Dashboard */}
                    <div
                      onClick={() => navigate('/admin/delivery')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path === '/admin/delivery' || path === '/admin/delivery/dashboard' || path === '/admin/logistics' ? 600 : 500,
                        color: path === '/admin/delivery' || path === '/admin/delivery/dashboard' || path === '/admin/logistics' ? '#E63946' : '#475569',
                        borderLeft: path === '/admin/delivery' || path === '/admin/delivery/dashboard' || path === '/admin/logistics' ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path === '/admin/delivery' || path === '/admin/delivery/dashboard' || path === '/admin/logistics' ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Delivery Dashboard</span>
                    </div>

                    {/* Shipments */}
                    <div
                      onClick={() => navigate('/admin/delivery/shipments')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/shipments') ? 600 : 500,
                        color: path.includes('/shipments') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/shipments') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/shipments') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Shipments</span>
                    </div>

                    {/* Delivery Partners */}
                    <div
                      onClick={() => navigate('/admin/delivery/partners')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/partners') ? 600 : 500,
                        color: path.includes('/partners') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/partners') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/partners') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Delivery Partners</span>
                    </div>

                    {/* Delivery Zones */}
                    <div
                      onClick={() => navigate('/admin/delivery/zones')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/zones') ? 600 : 500,
                        color: path.includes('/zones') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/zones') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/zones') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Delivery Zones</span>
                    </div>

                    {/* Delivery Charges */}
                    <div
                      onClick={() => navigate('/admin/delivery/charges')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/charges') ? 600 : 500,
                        color: path.includes('/charges') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/charges') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/charges') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Delivery Charges</span>
                    </div>

                    {/* Tracking */}
                    <div
                      onClick={() => navigate('/admin/delivery/tracking')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/tracking') ? 600 : 500,
                        color: path.includes('/tracking') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/tracking') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/tracking') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Tracking</span>
                    </div>

                    {/* Failed Deliveries */}
                    <div
                      onClick={() => navigate('/admin/delivery/failed')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/failed') ? 600 : 500,
                        color: path.includes('/failed') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/failed') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/failed') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Failed Deliveries</span>
                    </div>

                    {/* Return to Origin */}
                    <div
                      onClick={() => navigate('/admin/delivery/returns')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/returns') ? 600 : 500,
                        color: path.includes('/returns') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/returns') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/returns') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Return to Origin</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/delivery')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Truck size={15} color="#64748B" />
                  <span>Delivery & Logistics</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* RETURNS & REFUNDS NAVIGATION GROUP (Screens 29, 30, 31, 32, 33, 34) */}
            {isReturnsPath ? (
              <div style={{ margin: '2px 0' }}>
                <div
                  onClick={() => setIsReturnsOpen(!isReturnsOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#E63946',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <RotateCcw size={15} color="#FFFFFF" />
                    <span>Returns & Refunds</span>
                  </div>
                  <ChevronDown size={14} color="#FFFFFF" />
                </div>

                {isReturnsOpen && (
                  <div style={{ paddingLeft: '8px', marginTop: '2px' }}>
                    {/* Return Requests */}
                    <div
                      onClick={() => navigate('/admin/returns')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path === '/admin/returns' || path === '/admin/returns/requests' ? 600 : 500,
                        color: path === '/admin/returns' || path === '/admin/returns/requests' ? '#E63946' : '#475569',
                        borderLeft: path === '/admin/returns' || path === '/admin/returns/requests' ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path === '/admin/returns' || path === '/admin/returns/requests' ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Return Requests</span>
                    </div>

                    {/* Return Approvals */}
                    <div
                      onClick={() => navigate('/admin/returns/approvals')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/approvals') ? 600 : 500,
                        color: path.includes('/approvals') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/approvals') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/approvals') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Return Approvals</span>
                    </div>

                    {/* Refund Requests */}
                    <div
                      onClick={() => navigate('/admin/returns/refund-requests')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/refund-requests') ? 600 : 500,
                        color: path.includes('/refund-requests') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/refund-requests') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/refund-requests') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Refund Requests</span>
                    </div>

                    {/* Refund Processing */}
                    <div
                      onClick={() => navigate('/admin/returns/processing')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/processing') ? 600 : 500,
                        color: path.includes('/processing') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/processing') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/processing') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Refund Processing</span>
                    </div>

                    {/* Return Inspections */}
                    <div
                      onClick={() => navigate('/admin/returns/inspections')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/inspections') ? 600 : 500,
                        color: path.includes('/inspections') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/inspections') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/inspections') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Return Inspections</span>
                    </div>

                    {/* Refund History */}
                    <div
                      onClick={() => navigate('/admin/returns/refund-history')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7.5px 12px',
                        margin: '2px 0',
                        fontSize: '12.5px',
                        fontWeight: path.includes('/refund-history') ? 600 : 500,
                        color: path.includes('/refund-history') ? '#E63946' : '#475569',
                        borderLeft: path.includes('/refund-history') ? '3px solid #E63946' : '3px solid transparent',
                        borderRadius: '0 6px 6px 0',
                        backgroundColor: path.includes('/refund-history') ? '#FFF1F2' : 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Refund History</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/returns')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <RotateCcw size={15} color="#64748B" />
                  <span>Returns & Refunds</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}
          </div>

          {/* GROUP 2: BUSINESS & PARTNERS */}
          <div style={{ marginBottom: '16px' }}>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#94A3B8',
                letterSpacing: '0.6px',
                padding: '6px 8px',
                textTransform: 'uppercase',
              }}
            >
              BUSINESS & PARTNERS
            </div>

            {/* Agent Management Navigation Group (Screens 35 - 41) */}
            {isAgentsPath ? (
              <div style={{ margin: '2px 0' }}>
                <div
                  onClick={() => setIsAgentsOpen(!isAgentsOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#E63946',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Headphones size={15} color="#FFFFFF" />
                    <span>Agent Management</span>
                  </div>
                  <ChevronDown size={14} color="#FFFFFF" />
                </div>

                {isAgentsOpen && (
                  <div style={{ paddingLeft: '8px', marginTop: '2px' }}>
                    {[
                      { label: 'All Agents', to: '/admin/agents', active: path === '/admin/agents' || path === '/admin/agents/all' },
                      { label: 'Agent Applications', to: '/admin/agents/applications', active: path.includes('/applications') },
                      { label: 'Agent Approvals', to: '/admin/agents/approvals', active: path.includes('/approvals') },
                      { label: 'Agent Activities', to: '/admin/agents/activities', active: path.includes('/activities') },
                      { label: 'Agent Orders', to: '/admin/agents/orders', active: path.includes('/orders') },
                      { label: 'Agent Commissions', to: '/admin/agents/commissions', active: path.includes('/commissions') },
                      { label: 'Agent Earnings', to: '/admin/agents/earnings', active: path.includes('/earnings') },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/agents')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Headphones size={15} color="#64748B" />
                  <span>Agent Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* Influencer Management Navigation Group */}
            {isInfluencersPath ? (
              <div style={{ margin: '2px 0' }}>
                <div
                  onClick={() => setIsInfluencersOpen(!isInfluencersOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#E63946',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Star size={15} color="#FFFFFF" />
                    <span>Influencer Management</span>
                  </div>
                  <ChevronDown size={14} color="#FFFFFF" />
                </div>

                {isInfluencersOpen && (
                  <div style={{ paddingLeft: '8px', marginTop: '2px' }}>
                    {[
                      { label: 'All Influencers', to: '/admin/influencers', active: path === '/admin/influencers' || path === '/admin/influencers/all' },
                      { label: 'Influencer Applications', to: '/admin/influencers/applications', active: path.includes('/applications') },
                      { label: 'Campaigns', to: '/admin/influencers/campaigns', active: path.includes('/campaigns') },
                      { label: 'Referral Codes', to: '/admin/influencers/referral-codes', active: path.includes('/referral-codes') },
                      { label: 'Tracking Links', to: '/admin/influencers/tracking-links', active: path.includes('/tracking-links') },
                      { label: 'Attribution', to: '/admin/influencers/attribution', active: path.includes('/attribution') },
                      { label: 'Influencer Commissions', to: '/admin/influencers/commissions', active: path.includes('/commissions') },
                      { label: 'Performance Reports', to: '/admin/influencers/performance', active: path.includes('/performance') || path.includes('/reports') },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/influencers')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Star size={15} color="#64748B" />
                  <span>Influencer Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* Finance & Settlements Navigation Group */}
            {isFinancePath ? (
              <div style={{ margin: '2px 0' }}>
                <div
                  onClick={() => setIsFinanceOpen(!isFinanceOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#E63946',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Wallet size={15} color="#FFFFFF" />
                    <span>Finance & Settlements</span>
                  </div>
                  <ChevronDown size={14} color="#FFFFFF" />
                </div>

                {isFinanceOpen && (
                  <div style={{ paddingLeft: '8px', marginTop: '2px' }}>
                    {[
                      {
                        label: 'Finance Dashboard',
                        to: '/admin/finance',
                        active: path === '/admin/finance' || path === '/admin/finance/' || path === '/admin/finance/dashboard',
                      },
                      {
                        label: 'Vendor Settlements',
                        to: '/admin/finance/vendor-settlements',
                        active: path.includes('/vendor-settlements'),
                      },
                      {
                        label: 'Agent Settlements',
                        to: '/admin/finance/agent-settlements',
                        active: path.includes('/agent-settlements'),
                      },
                      {
                        label: 'Influencer Settlements',
                        to: '/admin/finance/influencer-settlements',
                        active: path.includes('/influencer-settlements'),
                      },
                      {
                        label: 'Commission Rules',
                        to: '/admin/finance/commission-rules',
                        active: path.includes('/commission-rules'),
                      },
                      {
                        label: 'Payout Requests',
                        to: '/admin/finance/payout-requests',
                        active: path.includes('/payout-requests'),
                      },
                      {
                        label: 'Payout Approvals',
                        to: '/admin/finance/payout-approvals',
                        active: path.includes('/payout-approvals'),
                      },
                      {
                        label: 'Settlement History',
                        to: '/admin/finance/settlement-history',
                        active: path.includes('/settlement-history'),
                      },
                      {
                        label: 'Financial Reports',
                        to: '/admin/finance/reports',
                        active: path.includes('/reports') || path.includes('/financial-reports'),
                      },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/finance')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Wallet size={15} color="#64748B" />
                  <span>Finance & Settlements</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* Promotions & Marketing Navigation Group */}
            {isPromotionsPath ? (
              <div style={{ margin: '2px 0' }}>
                <div
                  onClick={() => setIsPromotionsOpen(!isPromotionsOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    backgroundColor: '#E63946',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Tag size={15} color="#FFFFFF" />
                    <span>Promotions & Marketing</span>
                  </div>
                  <ChevronDown size={14} color="#FFFFFF" />
                </div>

                {isPromotionsOpen && (
                  <div style={{ paddingLeft: '8px', marginTop: '2px' }}>
                    {[
                      {
                        label: 'Promotions',
                        to: '/admin/promotions',
                        active: path === '/admin/promotions' || path === '/admin/promotions/' || path === '/admin/promotions/register',
                      },
                      {
                        label: 'Coupons',
                        to: '/admin/promotions/coupons',
                        active: path.includes('/coupons'),
                      },
                      {
                        label: 'Discount Rules',
                        to: '/admin/promotions/discount-rules',
                        active: path.includes('/discount-rules'),
                      },
                      {
                        label: 'Campaign Management',
                        to: '/admin/promotions/campaigns',
                        active: path.includes('/campaigns') || path.includes('/campaign-management'),
                      },
                      {
                        label: 'Promotional Offers',
                        to: '/admin/promotions/offers',
                        active: path.includes('/offers') || path.includes('/promotional-offers'),
                      },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/promotions')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Tag size={15} color="#64748B" />
                  <span>Promotions & Marketing</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {businessItems.map((item) => {
              const IconComp = item.icon;
              const active = isCurrentParent(item.to);
              return (
                <div
                  key={item.to}
                  onClick={() => navigate(item.to)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    margin: '2px 0',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: active ? 600 : 500,
                    color: active ? '#0F172A' : '#475569',
                    backgroundColor: active ? '#F1F5F9' : 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <IconComp size={15} color={active ? '#E63946' : '#64748B'} />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight size={13} color="#94A3B8" />
                </div>
              );
            })}
          </div>

          {/* GROUP 3: CONTENT & COMMUNICATION */}
          <div style={{ marginBottom: '16px' }}>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#94A3B8',
                letterSpacing: '0.6px',
                padding: '6px 8px',
                textTransform: 'uppercase',
              }}
            >
              CONTENT & COMMUNICATION
            </div>

            {/* Content Management (CMS) */}
            <div
              onClick={() => navigate('/admin/banners')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 10px',
                margin: '2px 0',
                borderRadius: '7px',
                fontSize: '12.5px',
                fontWeight: isCurrentParent('/admin/banners') ? 600 : 500,
                color: isCurrentParent('/admin/banners') ? '#0F172A' : '#475569',
                backgroundColor: isCurrentParent('/admin/banners') ? '#F1F5F9' : 'transparent',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={15} color={isCurrentParent('/admin/banners') ? '#E63946' : '#64748B'} />
                <span>Content Management (...</span>
              </div>
              <ChevronRight size={13} color="#94A3B8" />
            </div>

            {/* Notifications & Communication Navigation Group */}
            {isNotificationsPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Bell size={16} color="#FFFFFF" style={{ flexShrink: 0 }} />
                    <span style={{ lineHeight: 1.25 }}>Notifications &amp; Communication</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isNotificationsOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                      flexShrink: 0,
                    }}
                  />
                </div>

                {isNotificationsOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {[
                      {
                        label: 'Notification Dashboard',
                        to: '/admin/notifications',
                        active:
                          path === '/admin/notifications' ||
                          path === '/admin/notifications/' ||
                          path === '/admin/notifications/dashboard',
                      },
                      {
                        label: 'Push Notifications',
                        to: '/admin/notifications/push',
                        active: path.includes('/notifications/push'),
                      },
                      {
                        label: 'Email Templates',
                        to: '/admin/notifications/email-templates',
                        active: path.includes('/notifications/email-templates'),
                      },
                      {
                        label: 'SMS Templates',
                        to: '/admin/notifications/sms-templates',
                        active: path.includes('/notifications/sms-templates'),
                      },
                      {
                        label: 'WhatsApp Templates',
                        to: '/admin/notifications/whatsapp-templates',
                        active: path.includes('/notifications/whatsapp-templates'),
                      },
                      {
                        label: 'Notification History',
                        to: '/admin/notifications/history',
                        active: path.includes('/notifications/history'),
                      },
                      {
                        label: 'Delivery Logs',
                        to: '/admin/notifications/delivery-logs',
                        active: path.includes('/notifications/delivery-logs'),
                      },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/notifications')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Bell size={15} color="#64748B" />
                  <span>Notifications &amp; Communica...</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* Support Management Navigation Group */}
            {isSupportPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsSupportOpen(!isSupportOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <HelpCircle size={16} color="#FFFFFF" style={{ flexShrink: 0 }} />
                    <span style={{ lineHeight: 1.25 }}>Support Management</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isSupportOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                      flexShrink: 0,
                    }}
                  />
                </div>

                {isSupportOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {[
                      {
                        label: 'Support Dashboard',
                        to: '/admin/support',
                        active:
                          path === '/admin/support' ||
                          path === '/admin/support/' ||
                          path === '/admin/support/dashboard',
                      },
                      {
                        label: 'Customer Tickets',
                        to: '/admin/support/customer-tickets',
                        active: path.includes('/support/customer-tickets'),
                      },
                      {
                        label: 'Vendor Tickets',
                        to: '/admin/support/vendor-tickets',
                        active: path.includes('/support/vendor-tickets'),
                      },
                      {
                        label: 'Agent Tickets',
                        to: '/admin/support/agent-tickets',
                        active: path.includes('/support/agent-tickets'),
                      },
                      {
                        label: 'Complaints',
                        to: '/admin/support/complaints',
                        active: path.includes('/support/complaints'),
                      },
                      {
                        label: 'Disputes',
                        to: '/admin/support/disputes',
                        active: path.includes('/support/disputes'),
                      },
                      {
                        label: 'Escalations',
                        to: '/admin/support/escalations',
                        active: path.includes('/support/escalations'),
                      },
                      {
                        label: 'Support History',
                        to: '/admin/support/history',
                        active: path.includes('/support/history'),
                      },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/support')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <HelpCircle size={15} color="#64748B" />
                  <span>Support Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}
          </div>

          {/* GROUP 4: ANALYTICS & ADMINISTRATION */}
          <div style={{ marginBottom: '16px' }}>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#94A3B8',
                letterSpacing: '0.6px',
                padding: '6px 8px',
                textTransform: 'uppercase',
              }}
            >
              ANALYTICS & ADMINISTRATION
            </div>

            {/* Reports & Analytics Navigation Group */}
            {isReportsPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsReportsOpen(!isReportsOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <BarChart3 size={16} color="#FFFFFF" style={{ flexShrink: 0 }} />
                    <span style={{ lineHeight: 1.25 }}>Reports &amp; Analytics</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isReportsOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                      flexShrink: 0,
                    }}
                  />
                </div>

                {isReportsOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {[
                      {
                        label: 'Sales Reports',
                        to: '/admin/reports',
                        active:
                          path === '/admin/reports' ||
                          path === '/admin/reports/' ||
                          path === '/admin/reports/sales',
                      },
                      {
                        label: 'Customer Reports',
                        to: '/admin/reports/customers',
                        active: path.includes('/reports/customers'),
                      },
                      {
                        label: 'Vendor Reports',
                        to: '/admin/reports/vendors',
                        active: path.includes('/reports/vendors'),
                      },
                      {
                        label: 'Product Reports',
                        to: '/admin/reports/products',
                        active: path.includes('/reports/products'),
                      },
                      {
                        label: 'Inventory Reports',
                        to: '/admin/reports/inventory',
                        active: path.includes('/reports/inventory'),
                      },
                      {
                        label: 'Order Reports',
                        to: '/admin/reports/orders',
                        active: path.includes('/reports/orders'),
                      },
                      {
                        label: 'Payment Reports',
                        to: '/admin/reports/payments',
                        active: path.includes('/reports/payments'),
                      },
                      {
                        label: 'Delivery Reports',
                        to: '/admin/reports/delivery',
                        active: path.includes('/reports/delivery'),
                      },
                      {
                        label: 'Commission Reports',
                        to: '/admin/reports/commissions',
                        active: path.includes('/reports/commissions'),
                      },
                      {
                        label: 'CMS Performance Reports',
                        to: '/admin/reports/cms-performance',
                        active: path.includes('/reports/cms-performance'),
                      },
                      {
                        label: 'Audit Reports',
                        to: '/admin/reports/audits',
                        active: path.includes('/reports/audits'),
                      },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/reports')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <BarChart3 size={15} color="#64748B" />
                  <span>Reports &amp; Analytics</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* User & Access Management Navigation Group */}
            {isUsersAccessPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsUsersAccessOpen(!isUsersAccessOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <ShieldCheck size={16} color="#FFFFFF" style={{ flexShrink: 0 }} />
                    <span style={{ lineHeight: 1.25 }}>User &amp; Access Management</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isUsersAccessOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                      flexShrink: 0,
                    }}
                  />
                </div>

                {isUsersAccessOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {[
                      {
                        label: 'Admin Users',
                        to: '/admin/users',
                        active:
                          path === '/admin/users' ||
                          path === '/admin/users/' ||
                          path === '/admin/users/admin-users',
                      },
                      {
                        label: 'Roles',
                        to: '/admin/users/roles',
                        active: path.includes('/users/roles'),
                      },
                      {
                        label: 'Permissions',
                        to: '/admin/users/permissions',
                        active: path.includes('/users/permissions'),
                      },
                      {
                        label: 'Role Assignments',
                        to: '/admin/users/role-assignments',
                        active: path.includes('/users/role-assignments'),
                      },
                      {
                        label: 'Login Sessions',
                        to: '/admin/users/login-sessions',
                        active: path.includes('/users/login-sessions'),
                      },
                      {
                        label: 'Access Logs',
                        to: '/admin/users/access-logs',
                        active: path.includes('/users/access-logs'),
                      },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/users')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldCheck size={15} color="#64748B" />
                  <span>User &amp; Access Management</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* System Settings Link */}
            <div
              onClick={() => navigate('/admin/settings')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 10px',
                margin: '2px 0',
                borderRadius: '7px',
                fontSize: '12.5px',
                fontWeight: isCurrentParent('/admin/settings') ? 600 : 500,
                color: isCurrentParent('/admin/settings') ? '#0F172A' : '#475569',
                backgroundColor: isCurrentParent('/admin/settings') ? '#F1F5F9' : 'transparent',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Settings size={15} color={isCurrentParent('/admin/settings') ? '#E63946' : '#64748B'} />
                <span>System Settings</span>
              </div>
              <ChevronRight size={13} color="#94A3B8" />
            </div>

            {/* Security & Audit Navigation Group */}
            {isSecurityAuditPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsSecurityAuditOpen(!isSecurityAuditOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Lock size={16} color="#FFFFFF" style={{ flexShrink: 0 }} />
                    <span style={{ lineHeight: 1.25 }}>Security &amp; Audit</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isSecurityAuditOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                      flexShrink: 0,
                    }}
                  />
                </div>

                {isSecurityAuditOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {[
                      {
                        label: 'Audit Logs',
                        to: '/admin/audits',
                        active:
                          path === '/admin/audits' ||
                          path === '/admin/audits/' ||
                          path === '/admin/audits/logs',
                      },
                      {
                        label: 'Admin Activity',
                        to: '/admin/audits/admin-activity',
                        active: path.includes('/audits/admin-activity'),
                      },
                      {
                        label: 'Security Events',
                        to: '/admin/audits/security-events',
                        active: path.includes('/audits/security-events'),
                      },
                      {
                        label: 'Failed Login Attempts',
                        to: '/admin/audits/failed-logins',
                        active: path.includes('/audits/failed-logins'),
                      },
                      {
                        label: 'Data Change History',
                        to: '/admin/audits/data-changes',
                        active: path.includes('/audits/data-changes'),
                      },
                      {
                        label: 'System Exceptions',
                        to: '/admin/audits/system-exceptions',
                        active: path.includes('/audits/system-exceptions'),
                      },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/audits')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Lock size={15} color="#64748B" />
                  <span>Security &amp; Audit</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {/* System Operations Navigation Group */}
            {isSystemOpsPath ? (
              <div style={{ marginBottom: '6px' }}>
                <div
                  onClick={() => setIsSystemOpsOpen(!isSystemOpsOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#E63946',
                    color: '#FFFFFF',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Cpu size={16} color="#FFFFFF" style={{ flexShrink: 0 }} />
                    <span style={{ lineHeight: 1.25 }}>System Operations</span>
                  </div>
                  <ChevronDown
                    size={15}
                    color="#FFFFFF"
                    style={{
                      transform: isSystemOpsOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.2s',
                      flexShrink: 0,
                    }}
                  />
                </div>

                {isSystemOpsOpen && (
                  <div style={{ marginTop: '4px', paddingLeft: '8px' }}>
                    {[
                      { label: 'Overview', to: '/admin/operations', active: path === '/admin/operations' || path === '/admin/operations/' },
                      { label: 'Integration Monitoring', to: '/admin/operations/integrations', active: path.includes('/operations/integrations') },
                      { label: 'Webhook Logs', to: '/admin/operations/webhooks', active: path.includes('/operations/webhooks') },
                      { label: 'Background Jobs', to: '/admin/operations/jobs', active: path.includes('/operations/jobs') },
                      { label: 'Error Logs', to: '/admin/operations/errors', active: path.includes('/operations/errors') },
                      { label: 'System Health', to: '/admin/operations/health', active: path.includes('/operations/health') },
                      { label: 'Backup Status', to: '/admin/operations/backups', active: path.includes('/operations/backups') },
                    ].map((sub) => (
                      <div
                        key={sub.to}
                        onClick={() => navigate(sub.to)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7.5px 12px',
                          margin: '2px 0',
                          fontSize: '12.5px',
                          fontWeight: sub.active ? 600 : 500,
                          color: sub.active ? '#E63946' : '#475569',
                          borderLeft: sub.active ? '3px solid #E63946' : '3px solid transparent',
                          borderRadius: '0 6px 6px 0',
                          backgroundColor: sub.active ? '#FFF1F2' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{sub.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                onClick={() => navigate('/admin/operations')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  margin: '2px 0',
                  borderRadius: '7px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: '#475569',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Cpu size={15} color="#64748B" />
                  <span>System Operations</span>
                </div>
                <ChevronRight size={13} color="#94A3B8" />
              </div>
            )}

            {analyticsItems.map((item) => {
              const IconComp = item.icon;
              const active = isCurrentParent(item.to);
              return (
                <div
                  key={item.to}
                  onClick={() => navigate(item.to)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    margin: '2px 0',
                    borderRadius: '7px',
                    fontSize: '12.5px',
                    fontWeight: active ? 600 : 500,
                    color: active ? '#0F172A' : '#475569',
                    backgroundColor: active ? '#F1F5F9' : 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <IconComp size={15} color={active ? '#E63946' : '#64748B'} />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight size={13} color="#94A3B8" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar Bottom Profile Card */}
        <div
          style={{
            padding: '12px 14px',
            borderTop: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FFFFFF',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt="Rajesh Sharma"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1.5px solid #E2E8F0',
              }}
            />
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                {user?.fullName || 'Rajesh Sharma'}
              </div>
              <div style={{ fontSize: '10.5px', color: '#64748B' }}>Super Admin</div>
            </div>
          </div>
          <button
            onClick={() => logout()}
            title="Sign Out"
            style={{
              background: 'none',
              border: 'none',
              color: '#64748B',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* ================================================================ */}
      {/* MAIN CONTENT AREA */}
      {/* ================================================================ */}
      <div
        className="ep-admin-main-wrap"
        style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column', minWidth: 0 }}
      >
        {/* Top Header Bar */}
        <header
          style={{
            height: '60px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
            position: 'sticky',
            top: 0,
            zIndex: 40,
          }}
          className="ep-admin-header"
        >
          {/* Left Breadcrumb */}
          <div style={{ fontSize: '12.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <button
              type="button"
              className="ep-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <span>Everest Pasal</span>
            <span style={{ color: '#CBD5E1' }}>/</span>
            {isCustomerPath ? (
              <>
                <span>Customer Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>All Customers</span>
              </>
            ) : path.startsWith('/admin/vendor-applications') || path.startsWith('/admin/vendors/applications') ? (
              <>
                <span>Vendor Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>Vendor Applications</span>
              </>
            ) : path.startsWith('/admin/vendors') ? (
              <>
                <span>Vendor Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>All Vendors</span>
              </>
            ) : path.startsWith('/admin/product-approvals') ? (
              <>
                <span>Product & Catalog Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>Product Approvals</span>
              </>
            ) : path.startsWith('/admin/categories') ? (
              <>
                <span>Product & Catalog Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>Categories</span>
              </>
            ) : path.startsWith('/admin/brands') ? (
              <>
                <span>Product & Catalog Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>Brands</span>
              </>
            ) : path.startsWith('/admin/attributes') ? (
              <>
                <span>Product & Catalog Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>Attributes</span>
              </>
            ) : path.startsWith('/admin/products') ? (
              <>
                <span>Product & Catalog Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>All Products</span>
              </>
            ) : isInventoryPath ? (
              <>
                <span>Inventory Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/adjustments')
                    ? 'Stock Adjustments'
                    : path.includes('/availability')
                    ? 'Stock Availability'
                    : path.includes('/reservations')
                    ? 'Stock Reservations'
                    : path.includes('/low-stock')
                    ? 'Low Stock'
                    : path.includes('/out-of-stock')
                    ? 'Out of Stock'
                    : path.includes('/damaged')
                    ? 'Damaged Stock'
                    : 'Inventory Overview'}
                </span>
              </>
            ) : isOrderPath ? (
              <>
                <span>Order Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/exceptions') ? 'Order Exceptions' : 'All Orders'}
                </span>
              </>
            ) : isPaymentPath ? (
              <>
                <span>Payment Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/reconciliation')
                    ? 'Payment Reconciliation'
                    : path.includes('/gateways')
                    ? 'Payment Gateways'
                    : 'All Payments'}
                </span>
              </>
            ) : isDeliveryPath ? (
              <>
                <span>Delivery & Logistics</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/shipments')
                    ? 'Shipments'
                    : path.includes('/partners')
                    ? 'Delivery Partners'
                    : path.includes('/zones')
                    ? 'Delivery Zones'
                    : path.includes('/charges')
                    ? 'Delivery Charges'
                    : path.includes('/tracking')
                    ? 'Tracking'
                    : path.includes('/failed')
                    ? 'Failed Deliveries'
                    : path.includes('/returns')
                    ? 'Return to Origin'
                    : 'Delivery Dashboard'}
                </span>
              </>
            ) : isReturnsPath ? (
              <>
                <span>Returns & Refunds</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/approvals')
                    ? 'Return Approvals'
                    : path.includes('/refund-requests')
                    ? 'Refund Requests'
                    : path.includes('/processing')
                    ? 'Refund Processing'
                    : path.includes('/inspections')
                    ? 'Return Inspections'
                    : path.includes('/refund-history')
                    ? 'Refund History'
                    : 'Return Requests'}
                </span>
              </>
            ) : isAgentsPath ? (
              <>
                <span>Agent Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/applications')
                    ? 'Agent Applications'
                    : path.includes('/approvals')
                    ? 'Agent Approvals'
                    : path.includes('/activities')
                    ? 'Agent Activities'
                    : path.includes('/orders')
                    ? 'Agent Orders'
                    : path.includes('/commissions')
                    ? 'Agent Commissions'
                    : path.includes('/earnings')
                    ? 'Agent Earnings'
                    : 'All Agents'}
                </span>
              </>
            ) : isInfluencersPath ? (
              <>
                <span>Influencer Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/applications')
                    ? 'Influencer Applications'
                    : path.includes('/campaigns')
                    ? 'Campaigns'
                    : path.includes('/referral-codes')
                    ? 'Referral Codes'
                    : path.includes('/tracking-links')
                    ? 'Tracking Links'
                    : path.includes('/attribution')
                    ? 'Attribution'
                    : path.includes('/commissions')
                    ? 'Influencer Commissions'
                    : path.includes('/performance') || path.includes('/reports')
                    ? 'Performance Reports'
                    : 'All Influencers'}
                </span>
              </>
            ) : isFinancePath ? (
              <>
                <span>Finance & Settlement</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/vendor-settlements')
                    ? 'Vendor Settlements'
                    : path.includes('/agent-settlements')
                    ? 'Agent Settlements'
                    : path.includes('/influencer-settlements')
                    ? 'Influencer Settlements'
                    : path.includes('/commission-rules')
                    ? 'Commission Rules'
                    : path.includes('/payout-requests')
                    ? 'Payout Requests'
                    : path.includes('/payout-approvals')
                    ? 'Payout Approvals'
                    : path.includes('/settlement-history')
                    ? 'Settlement History'
                    : path.includes('/reports') || path.includes('/financial-reports')
                    ? 'Financial Reports'
                    : 'Finance Dashboard'}
                </span>
              </>
            ) : isPromotionsPath ? (
              <>
                <span>Promotions & Marketing</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/coupons')
                    ? 'Coupons'
                    : path.includes('/discount-rules')
                    ? 'Discount Rules'
                    : path.includes('/campaigns') || path.includes('/campaign-management')
                    ? 'Campaign Management'
                    : path.includes('/offers') || path.includes('/promotional-offers')
                    ? 'Promotional Offers'
                    : 'Promotions'}
                </span>
              </>
            ) : isNotificationsPath ? (
              <>
                <span>Notifications &amp; Communication</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/push')
                    ? 'Push Notifications'
                    : path.includes('/email-templates')
                    ? 'Email Templates'
                    : path.includes('/sms-templates')
                    ? 'SMS Templates'
                    : path.includes('/whatsapp-templates')
                    ? 'WhatsApp Templates'
                    : path.includes('/history')
                    ? 'Notification History'
                    : path.includes('/delivery-logs')
                    ? 'Delivery Logs'
                    : 'Notification Dashboard'}
                </span>
              </>
            ) : isSupportPath ? (
              <>
                <span>Support Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/customer-tickets')
                    ? 'Customer Tickets'
                    : path.includes('/vendor-tickets')
                    ? 'Vendor Tickets'
                    : path.includes('/agent-tickets')
                    ? 'Agent Tickets'
                    : path.includes('/complaints')
                    ? 'Complaints'
                    : path.includes('/disputes')
                    ? 'Disputes'
                    : path.includes('/escalations')
                    ? 'Escalations'
                    : path.includes('/history')
                    ? 'Support History'
                    : 'Support Dashboard'}
                </span>
              </>
            ) : isReportsPath ? (
              <>
                <span>Reports &amp; Analytics</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/reports/customers')
                    ? 'Customer Reports'
                    : path.includes('/reports/vendors')
                    ? 'Vendor Reports'
                    : path.includes('/reports/products')
                    ? 'Product Reports'
                    : path.includes('/reports/inventory')
                    ? 'Inventory Reports'
                    : path.includes('/reports/orders')
                    ? 'Order Reports'
                    : path.includes('/reports/payments')
                    ? 'Payment Reports'
                    : path.includes('/reports/delivery')
                    ? 'Delivery Reports'
                    : path.includes('/reports/commissions')
                    ? 'Commission Reports'
                    : path.includes('/reports/cms-performance')
                    ? 'CMS Performance Reports'
                    : path.includes('/reports/audits')
                    ? 'Audit Reports'
                    : 'Sales Reports'}
                </span>
              </>
            ) : isUsersAccessPath ? (
              <>
                <span>User &amp; Access Management</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/users/roles')
                    ? 'Roles'
                    : path.includes('/users/permissions')
                    ? 'Permissions'
                    : path.includes('/users/role-assignments')
                    ? 'Role Assignments'
                    : path.includes('/users/login-sessions')
                    ? 'Login Sessions'
                    : path.includes('/users/access-logs')
                    ? 'Access Logs'
                    : 'Admin Users'}
                </span>
              </>
            ) : isSystemOpsPath ? (
              <>
                <span>System Operations</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/operations/integrations')
                    ? 'Integration Monitoring'
                    : path.includes('/operations/webhooks/details')
                    ? 'Webhook Delivery Details'
                    : path.includes('/operations/webhooks')
                    ? 'Webhook Logs'
                    : path.includes('/operations/jobs/details')
                    ? 'Job Execution Details'
                    : path.includes('/operations/jobs')
                    ? 'Background Jobs'
                    : path.includes('/operations/errors/investigation')
                    ? 'Error Investigation'
                    : path.includes('/operations/errors')
                    ? 'Error Logs'
                    : path.includes('/operations/health')
                    ? 'System Health'
                    : path.includes('/operations/backups/restore')
                    ? 'Restore Backup'
                    : path.includes('/operations/backups')
                    ? 'Backup Status'
                    : 'Operations Overview'}
                </span>
              </>
            ) : isSecurityAuditPath ? (
              <>
                <span>Security &amp; Audit</span>
                <span style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontWeight: 600, color: '#0F172A' }}>
                  {path.includes('/audits/admin-activity')
                    ? 'Admin Activity'
                    : path.includes('/audits/security-events')
                    ? 'Security Events'
                    : path.includes('/audits/failed-logins')
                    ? 'Failed Login Attempts'
                    : path.includes('/audits/data-changes')
                    ? 'Data Change History'
                    : path.includes('/audits/system-exceptions')
                    ? 'System Exceptions'
                    : 'Audit Logs'}
                </span>
              </>
            ) : (
              <span style={{ fontWeight: 600, color: '#0F172A' }}>{getBreadcrumbTitle()}</span>
            )}
          </div>

          {/* Right Actions & Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            {/* Global Search Bar */}
            {!isNotificationsPath && !isSupportPath && !isReportsPath && !isUsersAccessPath && !isSecurityAuditPath && !isSystemOpsPath && (
            <div
              className="ep-header-search"
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '6px 12px',
                gap: '8px',
                width: '260px',
              }}
            >
              <Search size={14} color="#94A3B8" />
              <input
                type="text"
                placeholder={
                  isInfluencersPath
                    ? path.includes('/applications')
                      ? 'Search applicant or social handle'
                      : path.includes('/campaigns')
                      ? 'Search campaign name'
                      : path.includes('/referral-codes')
                      ? 'Search code or influencer'
                      : path.includes('/tracking-links')
                      ? 'Search link or influencer'
                      : path.includes('/attribution')
                      ? 'Search order, creator or source'
                      : path.includes('/commissions')
                      ? 'Search influencer or payout ID'
                      : path.includes('/performance') || path.includes('/reports')
                      ? 'Search influencer or campaign'
                      : 'Search name, handle or email'
                    : isFinancePath
                    ? path.includes('/vendor-settlements')
                      ? 'Search vendor, ID or settlement'
                      : path.includes('/agent-settlements')
                      ? 'Search agent, ID or settlement'
                      : path.includes('/influencer-settlements')
                      ? 'Search influencer, ID or settlement'
                      : path.includes('/commission-rules')
                      ? 'Search rule name or ID'
                      : path.includes('/payout-requests')
                      ? 'Search payout ID or partner'
                      : path.includes('/payout-approvals')
                      ? 'Search request or partner'
                      : path.includes('/settlement-history')
                      ? 'Search settlement or bank reference'
                      : path.includes('/reports') || path.includes('/financial-reports')
                      ? 'Search report name or ID'
                      : 'Search transaction or partner'
                    : isPromotionsPath
                    ? path.includes('/coupons')
                      ? 'Search coupon code or campaign'
                      : path.includes('/discount-rules')
                      ? 'Search rule name or ID'
                      : path.includes('/campaigns')
                      ? 'Search campaign or owner'
                      : path.includes('/offers')
                      ? 'Search offer name or ID'
                      : 'Search promotion name or ID'
                    : isAgentsPath
                    ? path.includes('/activities')
                      ? 'Search event, agent or record ID'
                      : path.includes('/applications') || path.includes('/approvals')
                      ? 'Search applicant or application ID'
                      : path.includes('/orders')
                      ? 'Search order ID, customer or agent...'
                      : path.includes('/commissions')
                      ? 'Search commission ID, order or agent...'
                      : path.includes('/earnings')
                      ? 'Search statement ID, payout or agent...'
                      : 'Search agent ID, name, email or phone...'
                    : isReturnsPath
                    ? 'Search return ID, order or customer...'
                    : isDeliveryPath
                    ? 'Search shipment, partner or zone...'
                    : isPaymentPath
                    ? path.includes('/gateways')
                      ? 'Search gateways or payment metho...'
                      : 'Search payment, order or customer...'
                    : isOrderPath
                    ? 'Search order ID, customer or vendor...'
                    : isInventoryPath
                    ? 'Search SKU, product, vendor, wareho...'
                    : path.startsWith('/admin/vendor-applications') || path.startsWith('/admin/vendors/applications')
                    ? 'Search applications by vendor, store...'
                    : path.startsWith('/admin/vendors')
                    ? 'Search vendors, stores, contacts...'
                    : isCatalogPath
                    ? 'Search vendors, stores, contacts...'
                    : isCustomerPath
                    ? 'Search customers, emails, phone...'
                    : 'Search orders, vendors, products...'
                }
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontSize: '12px',
                  color: '#1E293B',
                  width: '100%',
                  fontFamily: "'Poppins', sans-serif",
                }}
              />
            </div>
            )}

            {/* Notification Bell with Red Badge */}
            <div style={{ position: 'relative', cursor: 'pointer', color: '#64748B' }}>
              <Bell size={18} />
              <span
                style={{
                  position: 'absolute',
                  top: '-3px',
                  right: '-3px',
                  width: '7px',
                  height: '7px',
                  backgroundColor: '#E63946',
                  borderRadius: '50%',
                  border: '1px solid #FFFFFF',
                }}
              />
            </div>

            {/* Help Icon */}
            <div style={{ cursor: 'pointer', color: '#64748B' }}>
              <HelpCircle size={18} />
            </div>

            {/* User Avatar + Dropdown Pill */}
            <div ref={profileMenuRef} style={{ position: 'relative' }}>
              <div
                role="button"
                tabIndex={0}
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setProfileMenuOpen((v) => !v);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  padding: '4px 6px',
                  borderRadius: '6px',
                  backgroundColor: profileMenuOpen ? '#F1F5F9' : 'transparent',
                }}
              >
                <img
                  src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt={user?.fullName || 'Admin User'}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                  }}
                />
                <div style={{ textAlign: 'left', lineHeight: 1.15 }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                    {user?.fullName || 'Rajesh Sharma'}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#64748B' }}>Super Admin</div>
                </div>
                <ChevronDown
                  size={13}
                  color="#64748B"
                  style={{ transform: profileMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                />
              </div>

              {profileMenuOpen && (
                <div
                  role="menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    width: '248px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    boxShadow: '0 12px 28px rgba(15,23,42,0.14)',
                    padding: '6px',
                    zIndex: 80,
                    fontFamily: "'Poppins', sans-serif",
                  }}
                >
                  <div style={{ padding: '10px 12px 12px 12px', borderBottom: '1px solid #F1F5F9', marginBottom: '6px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{user?.fullName || 'Rajesh Sharma'}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px', wordBreak: 'break-all' }}>
                      {user?.email || 'Super Admin'}
                    </div>
                  </div>
                  {[
                    { key: 'profile', label: 'My Profile', icon: <UserIcon size={15} />, onClick: () => { setProfileMenuOpen(false); setAccountPanel('profile'); } },
                    { key: 'settings', label: 'Settings', icon: <Settings size={15} />, onClick: () => { setProfileMenuOpen(false); setAccountPanel('settings'); } },
                  ].map((item) => (
                    <div
                      key={item.key}
                      role="menuitem"
                      onClick={item.onClick}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '7px', fontSize: '12.5px', fontWeight: 500, color: '#334155', cursor: 'pointer' }}
                    >
                      <span style={{ color: '#64748B', display: 'flex' }}>{item.icon}</span>
                      {item.label}
                    </div>
                  ))}
                  <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '6px 0' }} />
                  <div
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logout();
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FFF1F2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '7px', fontSize: '12.5px', fontWeight: 600, color: '#E63946', cursor: 'pointer' }}
                  >
                    <LogOut size={15} />
                    Logout
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {accountPanel && (
          <div
            onClick={() => setAccountPanel(null)}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 120, padding: '16px', fontFamily: "'Poppins', sans-serif" }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', width: '100%', maxWidth: '460px', padding: '22px 24px', boxShadow: '0 20px 40px rgba(15,23,42,0.18)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>
                  {accountPanel === 'profile' ? 'My Profile' : 'Settings'}
                </div>
                <button type="button" onClick={() => setAccountPanel(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748B' }}>×</button>
              </div>

              {accountPanel === 'profile' ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                    <img
                      src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                      alt={user?.fullName || 'Profile'}
                      style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{user?.fullName || 'Rajesh Sharma'}</div>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>{user?.email || 'Super Admin'}</div>
                    </div>
                  </div>
                  {[
                    ['Role', 'Super Admin · Protected'],
                    ['Department', 'Administration'],
                    ['Account status', 'Active'],
                    ['MFA', 'Enrolled · Password + TOTP'],
                    ['Last sign-in', '03 Nov 2026 · 09:00 NPT'],
                    ['Time zone', 'NPT (UTC+05:45)'],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '10px', padding: '9px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
                      <span style={{ color: '#64748B' }}>{k}</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>{v}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                    <button
                      type="button"
                      onClick={() => { setAccountPanel(null); navigate('/admin/users'); }}
                      style={{ padding: '8px 14px', borderRadius: '7px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Open Admin Users
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountPanel(null)}
                      style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Close
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {([
                    ['emailAlerts', 'Email alerts for operational incidents'],
                    ['smsCritical', 'SMS for critical security events'],
                    ['compactTables', 'Compact table density'],
                  ] as const).map(([key, label]) => (
                    <label key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px', cursor: 'pointer' }}>
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={prefs[key]}
                        onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })}
                      />
                    </label>
                  ))}
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 0', fontSize: '12.5px' }}>
                    <span>Language</span>
                    <select
                      value={prefs.language}
                      onChange={(e) => setPrefs({ ...prefs, language: e.target.value })}
                      style={{ padding: '7px 10px', border: '1px solid #CBD5E1', borderRadius: '7px', fontSize: '12.5px' }}
                    >
                      <option>English</option>
                      <option>नेपाली</option>
                    </select>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '14px' }}>
                    <span style={{ fontSize: '11.5px', color: '#047857', fontWeight: 600 }}>{prefsSaved ? 'Preferences saved' : ''}</span>
                    <span style={{ display: 'inline-flex', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => setAccountPanel(null)}
                        style={{ padding: '8px 14px', borderRadius: '7px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={savePrefs}
                        style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Save settings
                      </button>
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Page Body Viewport */}
        <main className="ep-admin-main" style={{ flex: 1, padding: '24px 28px', minWidth: 0 }}>{children}</main>
      </div>
    </div>
  );
};
