// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Sales Reports
// Visual Source of Truth: media_1795923268297_fc0c2ed5.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const SALES_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'sales',
  docRef: 'RPT-SLS-20261101',
  title: 'Sales Reports',
  subtitle: 'Reconcile merchandise sales, monitor growth and understand the categories and channels driving revenue.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Daily grouping'],
  secondaryFilters: [
    {
      id: 'category',
      options: [
        'All categories',
        'Electronics',
        'Fashion & accessories',
        'Home & living',
        'Grocery & essentials',
        'Beauty & wellness',
      ],
      filterTableColIdx: 0,
    },
    { id: 'channel', options: ['All channels', 'Mobile app', 'Website', 'Agent-assisted'] },
    { id: 'vendor', options: ['All vendors', 'Himalayan Electronics', 'Kathmandu Fashion House', 'Himalayan Home'] },
    { id: 'basis', options: ['Recognised sales', 'Net merchandise basis'] },
  ],
  kpis: [
    {
      label: 'Gross merchandise sales',
      value: 'NPR 12,000,000',
      sub: '+20.0% vs prior NPR 10,000,000',
    },
    {
      label: 'Net merchandise sales',
      value: 'NPR 11,100,000',
      sub: '+20.0% vs prior NPR 9,250,000',
      subTone: 'success',
    },
    {
      label: 'Sales orders',
      value: '3,000',
      sub: '+20.0% vs prior 2,500 orders',
    },
    {
      label: 'Average order value',
      value: 'NPR 3,700',
      sub: 'Net sales ÷ 3,000 sales orders · unchanged',
    },
  ],
  banner: {
    tone: 'info',
    title: 'NPR 12,000,000 gross − 600,000 discounts − 300,000 refunds = NPR 11,100,000 net',
    description:
      'Recognised merchandise transactions in the selected period. Shipping, tax, cancelled orders and platform commission are excluded.',
  },
  trendChart: {
    title: 'Net sales trend',
    subtitle: 'Weekly recognised sales · Total NPR 11.10 million',
    primaryLegend: 'Net sales',
    unitLabel: 'NPR million',
    yMax: 4,
    yTicks: ['4', '2', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 2.1, primaryLabel: '2.1' },
      { period: '12–18 Oct', primaryVal: 2.7, primaryLabel: '2.7' },
      { period: '19–25 Oct', primaryVal: 3.0, primaryLabel: '3' },
      { period: '26 Oct–01 Nov', primaryVal: 3.3, primaryLabel: '3.3' },
    ],
  },
  mixCard: {
    title: 'Sales by channel',
    subtitle: 'Share of net merchandise sales',
    items: [
      { label: 'Mobile app', stat: 'NPR 6,660,000 · 60%', pct: 60 },
      { label: 'Website', stat: 'NPR 3,330,000 · 30%', pct: 30 },
      { label: 'Agent-assisted', stat: 'NPR 1,110,000 · 10%', pct: 10 },
    ],
    footnote: 'Channel is assigned at order creation. All channels are included; each order has exactly one channel.',
  },
  primaryTable: {
    id: 'category-reconciliation',
    title: 'Category sales reconciliation',
    subtitle: 'All 5 categories · Amounts in NPR · Sorted by net sales',
    headers: ['CATEGORY', 'ORDERS', 'GROSS SALES', 'DISCOUNTS', 'REFUNDS', 'NET SALES', 'AOV'],
    rows: [
      ['Electronics', '1,100', '4,800,000', '240,000', '120,000', '4,440,000', '4,036.36'],
      ['Fashion & accessories', '700', '3,000,000', '150,000', '75,000', '2,775,000', '3,964.29'],
      ['Home & living', '500', '1,800,000', '90,000', '45,000', '1,665,000', '3,330.00'],
      ['Grocery & essentials', '400', '1,200,000', '60,000', '30,000', '1,110,000', '2,775.00'],
      ['Beauty & wellness', '300', '1,200,000', '60,000', '30,000', '1,110,000', '3,700.00'],
    ],
    summaryRow: ['All categories', '3,000', '12,000,000', '600,000', '300,000', '11,100,000', '3,700.00'],
    footerLeft: 'Showing all 5 groups · Totals reflect the selected filters',
  },
  secondaryTable: {
    id: 'weekly-sales',
    title: 'Weekly sales detail',
    subtitle: 'All 4 reporting weeks · Refunds attributed to refund recognition date',
    headers: ['WEEK · 2026', 'ORDERS', 'GROSS · NPR', 'DISCOUNT · NPR', 'REFUND · NPR', 'NET · NPR', 'AOV · NPR'],
    rows: [
      ['05–11 Oct', '600', '2,300,000', '120,000', '80,000', '2,100,000', '3,500.00'],
      ['12–18 Oct', '750', '2,900,000', '140,000', '60,000', '2,700,000', '3,600.00'],
      ['19–25 Oct', '800', '3,250,000', '160,000', '90,000', '3,000,000', '3,750.00'],
      ['26 Oct–01 Nov', '850', '3,550,000', '180,000', '70,000', '3,300,000', '3,882.35'],
    ],
    summaryRow: ['Period total', '3,000', '12,000,000', '600,000', '300,000', '11,100,000', '3,700.00'],
    footerLeft: 'Showing all 4 groups · Totals reflect the selected filters',
  },
  definitions: [
    {
      heading: 'Recognition basis',
      body: 'Sales orders have at least one recognised merchandise line. Refunds can relate to older orders; this is a transaction-period view, not cash collected.',
    },
    {
      heading: 'AOV and comparison',
      body: 'AOV = net merchandise sales ÷ sales orders. Prior period is 07 Sep–04 Oct, the preceding 28 days. Amounts are rounded to 2 decimals.',
    },
    {
      heading: 'Category allocation',
      body: 'Orders are assigned to their highest-value category so the order counts are additive. Sales amounts follow individual merchandise lines.',
    },
  ],
};

export const AdminSalesReportsPage: React.FC = () => <AdminReportSuiteView spec={SALES_REPORT_SPEC} />;
