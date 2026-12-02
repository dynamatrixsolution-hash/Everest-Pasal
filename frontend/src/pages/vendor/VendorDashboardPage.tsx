// ==============================================================================
// EVEREST PASAL - VENDOR SELLER CENTER DASHBOARD
// Pixel-perfect match to Everest Pasal Vendor Panel Design Specifications
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { ApiClient } from '../../api/client.js';
import { useRouter } from '../../router/index.js';
import { Skeleton, SkeletonStatCards } from '../../components/Common/Skeleton.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { Plus, Package, Clock, Tag, Store, Download, Star, MoreVertical, ArrowRight } from 'lucide-react';

interface DashboardData {
  store?: {
    name: string;
    tradeName: string;
    isLive: boolean;
    rating: number;
    reviewsCount: number;
  };
  kpis?: {
    todayRevenue: {
      value: number;
      currency: string;
      trendPercentage: number;
      isPositive: boolean;
    };
    totalOrders: {
      value: number;
      trendPercentage: number;
      isPositive: boolean;
      comparisonText: string;
    };
    pendingOrders: {
      value: number;
      subtext: string;
      actionUrl: string;
    };
    productsSold: {
      value: number;
      trendPercentage: number;
      isPositive: boolean;
      comparisonText: string;
    };
    storeRating: {
      rating: number;
      maxRating: number;
      reviewsCount: number;
    };
  };
  orderOverview?: {
    newOrders: number;
    processing: number;
    readyToShip: number;
    completed: number;
    cancelled: number;
    total: number;
  };
  needsAttention?: Array<{
    id: string;
    text: string;
    actionLabel: string;
    actionUrl: string;
    type: string;
  }>;
  recentOrders?: Array<{
    id: string;
    order_no: string;
    customer_name: string;
    items_count: number;
    product_name?: string;
    product_image?: string;
    total_amount: number;
    status: string;
    created_at: string;
  }>;
  topSellingProducts?: Array<{
    rank: number;
    id: string;
    name: string;
    category: string;
    unitsSold: number;
    revenue: number;
    image: string;
  }>;
  salesChart?: Array<{
    day: string;
    revenue: number;
    orders: number;
  }>;
  storePerformance?: {
    storeViews: { value: number; trend: string };
    productViews: { value: number; trend: string };
    conversionRate: { value: string; trend: string };
    customerInquiries: { value: number; unread: number };
  };
}

export const VendorDashboardPage: React.FC<{ onNavigate?: (dest: string) => void }> = ({ onNavigate }) => {
  const { navigate } = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | 'month'>('7d');

  const handleNav = (dest: string) => {
    if (onNavigate) {
      onNavigate(dest);
    } else {
      navigate(dest);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchDashboard = async () => {
      try {
        const res = await ApiClient.get<DashboardData>(`/api/v1/vendor/dashboard/summary?timeframe=${timeframe}`);
        if (isMounted && res) {
          setData(res);
        }
      } catch (err) {
        // Fallback gracefully to design mock data
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    fetchDashboard();
    return () => {
      isMounted = false;
    };
  }, [timeframe]);

  const fmtNPR = (num: number) => `NPR ${num.toLocaleString()}`;

  // Dynamic values from backend API (preserving 0 values with ?? instead of ||)
  const kpis = {
    todayRevenue: data ? (data.kpis?.todayRevenue?.value ?? 0) : 0,
    todayRevenueTrend: data ? (data.kpis?.todayRevenue?.trendPercentage ?? 0) : 0,
    totalOrders: data ? (data.kpis?.totalOrders?.value ?? 0) : 0,
    totalOrdersTrend: data ? (data.kpis?.totalOrders?.trendPercentage ?? 0) : 0,
    pendingOrders: data ? (data.kpis?.pendingOrders?.value ?? 0) : 0,
    productsSold: data ? (data.kpis?.productsSold?.value ?? 0) : 0,
    productsSoldTrend: data ? (data.kpis?.productsSold?.trendPercentage ?? 0) : 0,
    rating: data ? (data.kpis?.storeRating?.rating ?? 4.8) : 4.8,
    reviewsCount: data ? (data.kpis?.storeRating?.reviewsCount ?? 0) : 0,
  };

  const orderOverview = data?.orderOverview ?? {
    newOrders: 0,
    processing: 0,
    readyToShip: 0,
    completed: 0,
    cancelled: 0,
    total: 0,
  };

  const needsAttentionList =
    data?.needsAttention && data.needsAttention.length > 0
      ? data.needsAttention
      : [
          {
            id: 'all-clear',
            text: 'All store operations are up to date',
            actionLabel: '[View Products]',
            actionUrl: '/vendor/products',
            type: 'info',
          },
        ];

  const recentOrdersList = data?.recentOrders ?? [];

  const topProductsList = data?.topSellingProducts ?? [];

  const perf = {
    storeViews: data?.storePerformance?.storeViews?.value ?? 0,
    storeViewsTrend: data?.storePerformance?.storeViews?.trend ?? '↑ 0% this week',
    productViews: data?.storePerformance?.productViews?.value ?? 0,
    productViewsTrend: data?.storePerformance?.productViews?.trend ?? '↑ 0% this week',
    conversionRate: data?.storePerformance?.conversionRate?.value ?? '0.0%',
    conversionRateTrend: data?.storePerformance?.conversionRate?.trend ?? '0.0% vs last week',
    customerInquiries: data?.storePerformance?.customerInquiries?.value ?? 0,
    unreadInquiries: data?.storePerformance?.customerInquiries?.unread ?? 0,
  };

  const renderStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('processing')) {
      return (
        <span style={{ backgroundColor: '#EFF6FF', color: '#0B4EA2', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px' }}>
          Processing
        </span>
      );
    }
    if (s.includes('ready')) {
      return (
        <span style={{ backgroundColor: '#ECFDF5', color: '#059669', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px' }}>
          Ready to ship
        </span>
      );
    }
    if (s.includes('complete') || s.includes('deliver')) {
      return (
        <span style={{ backgroundColor: '#ECFDF5', color: '#059669', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px' }}>
          {status}
        </span>
      );
    }
    if (s.includes('pending') || s.includes('confirm')) {
      return (
        <span style={{ backgroundColor: '#FEF3C7', color: '#D97706', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px' }}>
          {status}
        </span>
      );
    }
    if (s.includes('cancel')) {
      return (
        <span style={{ backgroundColor: '#FEF2F2', color: '#DC2626', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px' }}>
          Cancelled
        </span>
      );
    }
    return (
      <span style={{ backgroundColor: '#F1F5F9', color: '#475569', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px' }}>
        {status}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
        {/* Row 1: Top 5 KPI Stat Cards */}
        <SkeletonStatCards count={5} columns={5} />

        {/* Row 2: Store Alert Banner */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '16px', border: '1px solid #ECECEC' }}>
          <Skeleton width="40%" height="18px" />
          <Skeleton width="70%" height="12px" style={{ marginTop: '8px' }} />
        </div>

        {/* Row 3: Order Overview & Needs Attention */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '14px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '18px', border: '1px solid #ECECEC', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Skeleton width="30%" height="16px" />
            <Skeleton width="100%" height="80px" />
          </div>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '18px', border: '1px solid #ECECEC', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Skeleton width="40%" height="16px" />
            <Skeleton width="100%" height="80px" />
          </div>
        </div>

        {/* Row 4: Recent Orders & Top Selling Products */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '14px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '18px', border: '1px solid #ECECEC' }}>
            <Skeleton width="30%" height="18px" style={{ marginBottom: '16px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Skeleton width="25%" height="14px" />
                  <Skeleton width="30%" height="14px" />
                  <Skeleton width="20%" height="14px" />
                </div>
              ))}
            </div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '18px', border: '1px solid #ECECEC' }}>
            <Skeleton width="40%" height="18px" style={{ marginBottom: '16px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <Skeleton width="40px" height="40px" borderRadius="6px" />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <Skeleton width="70%" height="14px" />
                    <Skeleton width="40%" height="11px" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 5: Store Performance */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '14px', border: '1px solid #ECECEC', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Skeleton width="50%" height="12px" />
              <Skeleton width="70%" height="22px" />
              <Skeleton width="40%" height="10px" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const chartPoints =
    Array.isArray(data?.salesChart) && data.salesChart.length > 0
      ? data.salesChart
      : [
          { day: 'Mon', revenue: 0, orders: 0 },
          { day: 'Tue', revenue: 0, orders: 0 },
          { day: 'Wed', revenue: 0, orders: 0 },
          { day: 'Thu', revenue: 0, orders: 0 },
          { day: 'Fri', revenue: 0, orders: 0 },
          { day: 'Sat', revenue: 0, orders: 0 },
          { day: 'Sun', revenue: 0, orders: 0 },
        ];
  const maxChartRev = Math.max(1, ...chartPoints.map((pt) => Number(pt.revenue || 0)));
  const chartSvgPoints = chartPoints.map((pt, idx) => {
    const x = chartPoints.length > 1 ? 24 + (idx * 472) / (chartPoints.length - 1) : 260;
    const y = 128 - (Number(pt.revenue || 0) / maxChartRev) * 96;
    return { x, y, ...pt };
  });
  const linePath = chartSvgPoints.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
  const areaPath =
    chartSvgPoints.length > 0
      ? `${linePath} L ${chartSvgPoints[chartSvgPoints.length - 1].x.toFixed(1)} 136 L ${chartSvgPoints[0].x.toFixed(1)} 136 Z`
      : '';
  const totalOverviewBase = Math.max(
    1,
    orderOverview.total ||
      orderOverview.newOrders +
        orderOverview.processing +
        orderOverview.readyToShip +
        orderOverview.completed +
        orderOverview.cancelled
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      <style>{`
        .ep-dash-split-main { display: grid; grid-template-columns: 1.85fr 1.15fr; gap: 12px; }
        .ep-dash-split-tables { display: grid; grid-template-columns: 1.55fr 1fr; gap: 12px; }
        @media (max-width: 1024px) {
          .ep-dash-split-main, .ep-dash-split-tables { grid-template-columns: 1fr; }
        }
        .ep-dash-table-row:hover { background-color: #F8FAFC; }
      `}</style>

      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#0F172A', margin: 0, lineHeight: 1.25 }}>Seller Dashboard</h1>
          <p style={{ fontSize: '12px', color: '#64748B', margin: '2px 0 0 0' }}>Live store revenue, fulfillment queue, and top products</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            style={{ height: '34px', padding: '0 10px', borderRadius: '5px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 500, color: '#0F172A', cursor: 'pointer', outline: 'none' }}
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="month">This Month</option>
          </select>
          <button
            onClick={() =>
              openExportDialog({
                filename: `Vendor_Dashboard_Summary_${new Date().toISOString().slice(0, 10)}`,
                title: 'Everest Pasal - Vendor Store Executive Summary',
                headers: ['KPI / Order Metric', 'Value', 'Comparison / Status'],
                rows: [
                  ["Today's Revenue", fmtNPR(kpis.todayRevenue), `${kpis.todayRevenueTrend}%`],
                  ['Total Orders', kpis.totalOrders, `${kpis.totalOrdersTrend}%`],
                  ['Pending Orders', kpis.pendingOrders, 'Action required'],
                  ['Products Sold', kpis.productsSold, `${kpis.productsSoldTrend}%`],
                  ['Store Rating', `${kpis.rating} / 5.0`, `${kpis.reviewsCount} reviews`],
                  ...recentOrdersList.map((ro) => [`Order ${ro.order_no}`, fmtNPR(ro.total_amount), ro.status]),
                ],
              })
            }
            style={{ height: '34px', padding: '0 12px', borderRadius: '5px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 500, color: '#0F172A', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={14} color="#475569" />
            <span>Export Summary</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ROW 1: TOP 5 COMPACT KPI CARDS */}
      {/* ========================================================================= */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '4px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', color: '#64748B' }}>
            Today&apos;s Revenue
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
            {fmtNPR(kpis.todayRevenue)}
          </div>
          <div style={{ fontSize: '11px', fontWeight: 500, color: '#059669' }}>
            ↑ {kpis.todayRevenueTrend}% vs prev. period
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '4px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', color: '#64748B' }}>
            Total Orders
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
            {kpis.totalOrders}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
            <span style={{ fontWeight: 500, color: kpis.totalOrdersTrend >= 0 ? '#059669' : '#DC2626' }}>
              {kpis.totalOrdersTrend >= 0 ? '↑' : '↓'} {Math.abs(kpis.totalOrdersTrend)}%
            </span>
            <span style={{ color: '#64748B' }}>vs prev. period</span>
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: kpis.pendingOrders > 0 ? '1px solid #FCA5A5' : '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '4px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', color: kpis.pendingOrders > 0 ? '#DC2626' : '#64748B' }}>
            Pending Orders
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: kpis.pendingOrders > 0 ? '#DC2626' : '#0F172A', lineHeight: 1.2 }}>
            {kpis.pendingOrders}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            {kpis.pendingOrders > 0 ? 'Requires processing' : 'Queue clear'}
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '4px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', color: '#64748B' }}>
            Products Sold
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
            {kpis.productsSold}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
            <span style={{ fontWeight: 500, color: '#059669' }}>
              ↑ {kpis.productsSoldTrend}%
            </span>
            <span style={{ color: '#64748B' }}>vs prev. period</span>
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '4px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px', color: '#64748B' }}>
            Store Rating
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
            {kpis.rating} / 5
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
            <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={12} fill={n <= Math.round(kpis.rating) ? '#F4A261' : 'none'} color="#F4A261" />
              ))}
            </div>
            <span style={{ fontSize: '11px', color: '#64748B' }}>({kpis.reviewsCount} reviews)</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ROW 2: COMPACT QUICK ACTIONS */}
      {/* ========================================================================= */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '8px' }}>
        <button
          onClick={() => handleNav('/vendor/products')}
          style={{
            backgroundColor: '#0B4EA2',
            borderRadius: '5px',
            padding: '8px 12px',
            color: '#FFFFFF',
            border: '1px solid #0B4EA2',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          <Plus size={14} />
          <span>Add product</span>
        </button>

        <button
          onClick={() => handleNav('/vendor/orders')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '5px',
            padding: '8px 12px',
            color: '#0F172A',
            border: '1px solid #E2E8F0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <Plus size={14} color="#64748B" />
          <span>Create order</span>
        </button>

        <button
          onClick={() => handleNav('/vendor/inventory')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '5px',
            padding: '8px 12px',
            color: '#0F172A',
            border: '1px solid #E2E8F0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <Package size={14} color="#64748B" />
          <span>Update inventory</span>
        </button>

        <button
          onClick={() => handleNav('/vendor/orders')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '5px',
            padding: '8px 12px',
            color: '#0F172A',
            border: '1px solid #E2E8F0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <Clock size={14} color="#64748B" />
          <span>View pending</span>
        </button>

        <button
          onClick={() => handleNav('/vendor/promotions')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '5px',
            padding: '8px 12px',
            color: '#0F172A',
            border: '1px solid #E2E8F0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <Tag size={14} color="#64748B" />
          <span>Create promotion</span>
        </button>

        <button
          onClick={() => handleNav('/')}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '5px',
            padding: '8px 12px',
            color: '#0F172A',
            border: '1px solid #E2E8F0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <Store size={14} color="#64748B" />
          <span>View storefront</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ROW 3: SALES OVERVIEW + (NEEDS ATTENTION & ORDER OVERVIEW) */}
      {/* ========================================================================= */}
      <div className="ep-dash-split-main">
        {/* Left: Data-driven Sales overview chart */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '14px 16px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: '14.5px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Sales overview</h2>
              <p style={{ fontSize: '11.5px', color: '#64748B', margin: '2px 0 0 0' }}>Daily store revenue and order volume</p>
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              {([
                { id: '7d', label: 'Last 7 days' },
                { id: '30d', label: 'Last 30 days' },
                { id: 'month', label: 'This month' },
              ] as const).map((tf) => (
                <button
                  key={tf.id}
                  onClick={() => setTimeframe(tf.id)}
                  style={{
                    border: timeframe === tf.id ? '1px solid #0B4EA2' : '1px solid #E2E8F0',
                    backgroundColor: timeframe === tf.id ? '#0B4EA2' : '#FFFFFF',
                    color: timeframe === tf.id ? '#FFFFFF' : '#475569',
                    fontWeight: timeframe === tf.id ? 600 : 500,
                    fontSize: '11px',
                    padding: '4px 9px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ height: '155px', width: '100%', position: 'relative', margin: '10px 0 4px 0' }}>
            <svg viewBox="0 0 520 148" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              <defs>
                <linearGradient id="epDashSalesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0B4EA2" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#0B4EA2" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              {[32, 66, 100, 136].map((yPos) => (
                <line key={yPos} x1="20" y1={yPos} x2="500" y2={yPos} stroke="#F1F5F9" strokeWidth="1" />
              ))}
              {areaPath && <path d={areaPath} fill="url(#epDashSalesFill)" />}
              {linePath && <path d={linePath} fill="none" stroke="#0B4EA2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
              {chartSvgPoints.map((pt) => (
                <g key={pt.day}>
                  <circle cx={pt.x} cy={pt.y} r="3.5" fill="#FFFFFF" stroke="#0B4EA2" strokeWidth="2" />
                  <title>{`${pt.day}: ${fmtNPR(Number(pt.revenue || 0))} (${pt.orders} orders)`}</title>
                </g>
              ))}
            </svg>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B', padding: '0 8px' }}>
            {chartPoints.map((pt) => (
              <span key={pt.day}>{pt.day}</span>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #F1F5F9', fontSize: '11px', color: '#64748B' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#0B4EA2' }}></span>
              <span style={{ fontWeight: 500, color: '#0F172A' }}>Revenue (NPR)</span>
            </div>
            <div>
              Total: <strong style={{ color: '#0F172A' }}>{fmtNPR(chartPoints.reduce((s, p) => s + Number(p.revenue || 0), 0))}</strong>
            </div>
          </div>
        </div>

        {/* Right: Needs Attention & Order Overview Stack */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: needsAttentionList.some((n) => n.type === 'warning') ? '1px solid #FCA5A5' : '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#DC2626' }}></span>
              <h3 style={{ fontSize: '13.5px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Needs attention</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11.5px' }}>
              {needsAttentionList.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div style={{ color: '#475569' }}>{item.text.replace('• ', '')}</div>
                  <span
                    onClick={() => handleNav(item.actionUrl)}
                    style={{ color: '#0B4EA2', fontWeight: 600, cursor: 'pointer', fontSize: '11px', whiteSpace: 'nowrap' }}
                  >
                    {item.actionLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0', flex: 1 }}>
            <h3 style={{ fontSize: '13.5px', fontWeight: 600, color: '#0F172A', margin: '0 0 8px 0' }}>Order overview</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[
                { label: 'New orders', count: orderOverview.newOrders, color: '#0B4EA2' },
                { label: 'Processing', count: orderOverview.processing, color: '#0A3871' },
                { label: 'Ready to ship', count: orderOverview.readyToShip, color: '#059669' },
                { label: 'Completed', count: orderOverview.completed, color: '#475569' },
                { label: 'Cancelled', count: orderOverview.cancelled, color: '#DC2626' },
              ].map((row) => {
                const pct = Math.min(100, Math.round((row.count / totalOverviewBase) * 100));
                return (
                  <div key={row.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', width: '100px' }}>
                      <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: row.color }}></span>
                      {row.label}
                    </div>
                    <div style={{ flex: 1, margin: '0 10px', height: '4px', backgroundColor: '#F1F5F9', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', backgroundColor: row.color, borderRadius: '2px' }}></div>
                    </div>
                    <span style={{ fontWeight: 600, color: '#0F172A', width: '20px', textAlign: 'right' }}>{row.count}</span>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #F1F5F9' }}>
              <span
                onClick={() => handleNav('/vendor/orders')}
                style={{ color: '#0B4EA2', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <span>View all orders</span>
                <ArrowRight size={12} />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ROW 4: RECENT ORDERS TABLE + TOP-SELLING PRODUCTS */}
      {/* ========================================================================= */}
      <div className="ep-dash-split-tables">
        {/* Left: Recent Orders Table */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '14px 16px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h2 style={{ fontSize: '14.5px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Recent orders</h2>
            <span
              onClick={() => handleNav('/vendor/orders')}
              style={{ color: '#0B4EA2', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <span>View all orders</span>
              <ArrowRight size={12} />
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ color: '#64748B', textAlign: 'left', borderBottom: '1px solid #E2E8F0', fontSize: '11px' }}>
                  <th style={{ padding: '8px 8px 8px 0', fontWeight: 600 }}>Order ID</th>
                  <th style={{ padding: '8px', fontWeight: 600 }}>Customer</th>
                  <th style={{ padding: '8px', fontWeight: 600 }}>Items</th>
                  <th style={{ padding: '8px', fontWeight: 600 }}>Total</th>
                  <th style={{ padding: '8px', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '8px', fontWeight: 600 }}>Date</th>
                  <th style={{ padding: '8px 0 8px 8px', fontWeight: 600, textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentOrdersList.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '20px 0', textAlign: 'center', color: '#64748B', fontSize: '12px' }}>
                      No orders received for this store yet.
                    </td>
                  </tr>
                ) : (
                  recentOrdersList.map((o) => (
                    <tr key={o.id || o.order_no} className="ep-dash-table-row" style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '9px 8px 9px 0', fontWeight: 600, color: '#0F172A', cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => handleNav(`/vendor/orders?id=${o.id}`)}>
                        #{o.order_no}
                      </td>
                      <td style={{ padding: '9px 8px', fontWeight: 500, color: '#0F172A', whiteSpace: 'nowrap' }}>
                        {o.customer_name}
                      </td>
                      <td style={{ padding: '9px 8px', color: '#0F172A' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {o.product_image && (
                            <img
                              src={o.product_image}
                              alt={o.product_name || 'Ordered product'}
                              style={{ width: '28px', height: '28px', borderRadius: '4px', objectFit: 'cover', border: '1px solid #E2E8F0', flexShrink: 0 }}
                            />
                          )}
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '12px', fontWeight: 500, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}>
                              {o.product_name || `${o.items_count} item${o.items_count > 1 ? 's' : ''}`}
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                              {o.items_count} item{o.items_count > 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '9px 8px', fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap' }}>
                        {fmtNPR(Number(o.total_amount))}
                      </td>
                      <td style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>
                        {renderStatusBadge(o.status)}
                      </td>
                      <td style={{ padding: '9px 8px', color: '#64748B', fontSize: '11px', whiteSpace: 'nowrap' }}>
                        {o.created_at}
                      </td>
                      <td style={{ padding: '9px 0 9px 8px', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => handleNav(`/vendor/orders?id=${o.id}`)}
                          title="View order"
                          style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '2px', display: 'inline-flex', alignItems: 'center' }}
                        >
                          <MoreVertical size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Top-selling products */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '14px 16px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h2 style={{ fontSize: '14.5px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Top-selling products</h2>
            <span
              onClick={() => handleNav('/vendor/reports')}
              style={{ color: '#0B4EA2', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <span>View analytics</span>
              <ArrowRight size={12} />
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {topProductsList.length === 0 ? (
              <div style={{ padding: '20px 0', textAlign: 'center', color: '#64748B', fontSize: '12px' }}>
                No products sold yet. Add products to your store catalog.
              </div>
            ) : (
              topProductsList.map((p) => (
                <div key={p.rank} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingBottom: '8px', borderBottom: '1px solid #F1F5F9' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', width: '12px', flexShrink: 0 }}>{p.rank}</span>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '4px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e: any) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 500, color: '#0F172A', lineHeight: '1.25', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{p.category} • {p.unitsSold} sold</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap' }}>
                    {fmtNPR(p.revenue)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ROW 5: COMPACT STORE PERFORMANCE */}
      {/* ========================================================================= */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>Store Views</div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '4px', gap: '8px' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A' }}>{perf.storeViews.toLocaleString()}</div>
            <div style={{ fontSize: '11px', fontWeight: 500, color: '#059669' }}>{perf.storeViewsTrend}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>Product Views</div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '4px', gap: '8px' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A' }}>{perf.productViews.toLocaleString()}</div>
            <div style={{ fontSize: '11px', fontWeight: 500, color: '#059669' }}>{perf.productViewsTrend}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>Conversion Rate</div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '4px', gap: '8px' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A' }}>{perf.conversionRate}</div>
            <div style={{ fontSize: '11px', fontWeight: 500, color: '#059669' }}>{perf.conversionRateTrend}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: perf.unreadInquiries > 0 ? '1px solid #FCA5A5' : '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>Customer Inquiries</div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '4px', gap: '8px' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A' }}>{perf.customerInquiries}</div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: perf.unreadInquiries > 0 ? '#DC2626' : '#64748B' }}>{perf.unreadInquiries} unread</div>
          </div>
        </div>
      </div>
    </div>
  );
};
