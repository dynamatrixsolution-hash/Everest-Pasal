// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Product Reports
// Visual Source of Truth: media_1795923268294_11b0764e.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const PRODUCT_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'products',
  docRef: 'RPT-PRD-20261101',
  title: 'Product Reports',
  subtitle: 'Identify high-performing SKUs, compare category demand and understand product-level return exposure.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Daily grouping'],
  secondaryFilters: [
    {
      id: 'category',
      options: ['All categories', 'Electronics', 'Fashion', 'Home & living', 'Beauty', 'Grocery'],
      filterTableColIdx: 1,
    },
    { id: 'vendor', options: ['All vendors', 'Himalayan Electronics', 'Kathmandu Fashion House', 'Himalayan Home'] },
    { id: 'brand', options: ['All brands', 'Everest Direct', 'Himalayan', 'Wellness Hub'] },
    { id: 'status', options: ['Active & archived SKUs', 'Active SKUs only'] },
  ],
  kpis: [
    {
      label: 'SKUs with recognised sales',
      value: '420',
      sub: 'Of 1,200 listed SKUs · 35.0%',
    },
    {
      label: 'Units sold',
      value: '6,000',
      sub: '+20.0% vs prior 5,000',
      subTone: 'success',
    },
    {
      label: 'Net product sales',
      value: 'NPR 11,100,000',
      sub: '+20.0% vs prior NPR 9,250,000',
    },
    {
      label: 'Units returned',
      value: '180',
      sub: '3.0% of 6,000 sold units · cohort basis',
    },
  ],
  banner: {
    tone: 'info',
    title: 'Track revenue and return quality together',
    description:
      'Net sales are transaction-period amounts. Return rates follow units sold during the period, observed through 01 Nov; recent sales have incomplete return windows.',
  },
  trendChart: {
    title: 'Units sold trend',
    subtitle: 'Weekly recognised units · Total 6,000',
    primaryLegend: 'Units sold',
    unitLabel: 'Units',
    yMax: 1955,
    yTicks: ['1,955', '977.5', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 1200, primaryLabel: '1,200' },
      { period: '12–18 Oct', primaryVal: 1500, primaryLabel: '1,500' },
      { period: '19–25 Oct', primaryVal: 1600, primaryLabel: '1,600' },
      { period: '26 Oct–01 Nov', primaryVal: 1700, primaryLabel: '1,700' },
    ],
  },
  mixCard: {
    title: 'Category net sales share',
    subtitle: 'All categories · Total NPR 11.10 million',
    items: [
      { label: 'Electronics', stat: '40% · NPR 4.44m', pct: 40 },
      { label: 'Fashion & accessories', stat: '25% · NPR 2.775m', pct: 25 },
      { label: 'Home & living', stat: '15% · NPR 1.665m', pct: 15 },
      { label: 'Grocery + beauty', stat: '20% · NPR 2.22m', pct: 20 },
    ],
  },
  primaryTable: {
    id: 'sku-ranking',
    title: 'SKU performance ranking',
    subtitle: 'Top 6 of 420 selling SKUs + remaining 414 combined · Ranked by net sales',
    headers: ['PRODUCT / SKU', 'CATEGORY', 'UNITS', 'NET SALES · NPR', 'RETURNED UNITS', 'RETURN RATE'],
    rows: [
      ['Wireless earbuds / EL-1042', 'Electronics', '400', '1,400,000', '12', '3.00%'],
      ['Cotton kurta / FA-2201', 'Fashion', '600', '1,200,000', '18', '3.00%'],
      ['Rice cooker 1.8L / EL-1078', 'Electronics', '350', '980,000', '7', '2.00%'],
      ['Steel cookware set / HM-3012', 'Home & living', '500', '750,000', '15', '3.00%'],
      ['Daily skin care kit / BW-4106', 'Beauty', '450', '670,000', '12', '2.67%'],
      ['Organic tea gift box / GR-5008', 'Grocery', '300', '600,000', '6', '2.00%'],
      ['Other 414 selling SKUs', 'All categories', '3,400', '5,500,000', '110', '3.24%'],
    ],
    summaryRow: ['All 420 selling SKUs', 'All categories', '6,000', '11,100,000', '180', '3.00%'],
    footerLeft: 'Showing all 7 groups · Totals reflect the selected filters',
  },
  secondaryTable: {
    id: 'category-demand',
    title: 'Category demand & returns',
    subtitle: 'Complete category breakdown · All 6,000 units sold in selected period',
    headers: ['CATEGORY', 'SELLING SKUS', 'SOLD UNITS', 'NET SALES · NPR', 'RETURNED UNITS', 'RETURN RATE'],
    rows: [
      ['Electronics', '90', '1,500', '4,440,000', '45', '3.00%'],
      ['Fashion & accessories', '140', '1,800', '2,775,000', '72', '4.00%'],
      ['Home & living', '60', '1,000', '1,665,000', '25', '2.50%'],
      ['Grocery & essentials', '80', '1,200', '1,110,000', '24', '2.00%'],
      ['Beauty & wellness', '50', '500', '1,110,000', '14', '2.80%'],
    ],
    summaryRow: ['All categories', '420', '6,000', '11,100,000', '180', '3.00%'],
    footerLeft: 'Showing all 5 groups · Totals reflect the selected filters',
  },
  definitions: [
    {
      heading: 'SKU identity',
      body: 'Variants are counted as separate SKUs. Archived products remain included when they have recognised transactions in the selected period.',
    },
    {
      heading: 'Units and returns',
      body: 'Sold units are before returns. Returned units are accepted returns from the sold-unit cohort; return rate = returned units ÷ sold units.',
    },
    {
      heading: 'Financial scope',
      body: 'Net sales = gross merchandise sales less discounts and recognised refunds. Amounts exclude delivery, tax and platform fees. Unit returns may be refunded later.',
    },
  ],
};

export const AdminProductReportsPage: React.FC = () => <AdminReportSuiteView spec={PRODUCT_REPORT_SPEC} />;
