// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Vendor Reports
// Visual Source of Truth: media_1795923268299_a4d87dce.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const VENDOR_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'vendors',
  docRef: 'RPT-VND-20261101',
  title: 'Vendor Reports',
  subtitle: 'Compare vendor contribution, fulfilment quality and return performance across the marketplace.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Monthly grouping'],
  secondaryFilters: [
    {
      id: 'vendor',
      options: [
        'All vendors',
        'Himalayan Electronics',
        'Kathmandu Fashion House',
        'Himalayan Home',
        'Pokhara Essentials',
        'Lalitpur Beauty Co.',
        'Bhaktapur Craft Collective',
        'Terai Fresh Mart',
      ],
      filterTableColIdx: 0,
    },
    { id: 'category', options: ['All categories', 'Electronics', 'Fashion', 'Home & living', 'Grocery'] },
    { id: 'province', options: ['All provinces', 'Bagmati', 'Gandaki', 'Koshi'] },
    { id: 'outcome', options: ['All fulfilment outcomes', 'Fulfilled on time', 'Returned'] },
  ],
  kpis: [
    {
      label: 'Selling vendors',
      value: '96',
      sub: 'Of 120 approved vendors · 80.0% active',
    },
    {
      label: 'Vendor net sales',
      value: 'NPR 11,100,000',
      sub: '+20.0% vs prior NPR 9,250,000',
      subTone: 'success',
    },
    {
      label: 'Fulfilled vendor orders',
      value: '2,700 / 3,000',
      sub: '90.0% fulfilment · +2.0 pp vs prior',
    },
    {
      label: 'Returned vendor orders',
      value: '90',
      sub: '3.33% of 2,700 fulfilled orders',
    },
  ],
  banner: {
    tone: 'info',
    title: '300 vendor-assigned orders remain in processing at the cutoff',
    description:
      'Cohort: 3,000 recognised, vendor-assigned orders placed 05 Oct–01 Nov, observed at 01 Nov, 23:59. Excludes 300 pre-allocation cancellations. This sample contains single-vendor orders.',
  },
  trendChart: {
    title: 'Vendor orders & fulfilment',
    subtitle: 'Placed-week cohort · All 96 selling vendors',
    primaryLegend: 'Placed · 3,000',
    secondaryLegend: 'Fulfilled · 2,700',
    unitLabel: 'Vendor orders',
    yMax: 978,
    yTicks: ['978', '489', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 600, primaryLabel: '600', secondaryVal: 540, secondaryLabel: '540' },
      { period: '12–18 Oct', primaryVal: 750, primaryLabel: '750', secondaryVal: 675, secondaryLabel: '675' },
      { period: '19–25 Oct', primaryVal: 800, primaryLabel: '800', secondaryVal: 720, secondaryLabel: '720' },
      { period: '26 Oct–01 Nov', primaryVal: 850, primaryLabel: '850', secondaryVal: 765, secondaryLabel: '765' },
    ],
  },
  mixCard: {
    title: 'Vendor sales concentration',
    subtitle: 'Share of NPR 11,100,000 net sales',
    items: [
      { label: 'Top 3 vendors', stat: 'NPR 5,900,000 · 53.2%', pct: 53.2 },
      { label: 'Vendors ranked 4–7', stat: 'NPR 3,900,000 · 35.1%', pct: 35.1 },
      { label: 'Other 89 selling vendors', stat: 'NPR 1,300,000 · 11.7%', pct: 11.7 },
    ],
    footnote:
      '24 approved vendors had no recognised sales in this period. They are excluded from the ranking, not from the approved-vendor base.',
  },
  primaryTable: {
    id: 'ranked-vendors',
    title: 'Ranked vendor performance',
    subtitle: 'Top 7 vendors + aggregate of other 89 · Net sales in NPR · Ranked by net sales',
    headers: ['VENDOR', 'NET SALES', 'ORDERS', 'FULFILLED', 'FULFILMENT RATE', 'RETURNED', 'RETURN RATE'],
    rows: [
      ['Himalayan Electronics', '2,400,000', '600', '558', '93.0%', '18', '3.23%'],
      ['Kathmandu Fashion House', '2,000,000', '500', '450', '90.0%', '15', '3.33%'],
      ['Himalayan Home', '1,500,000', '400', '352', '88.0%', '12', '3.41%'],
      ['Pokhara Essentials', '1,200,000', '350', '315', '90.0%', '10', '3.17%'],
      ['Lalitpur Beauty Co.', '1,100,000', '300', '264', '88.0%', '9', '3.41%'],
      ['Bhaktapur Craft Collective', '900,000', '250', '225', '90.0%', '8', '3.56%'],
      ['Terai Fresh Mart', '700,000', '200', '176', '88.0%', '6', '3.41%'],
      ['Other 89 selling vendors', '1,300,000', '400', '360', '90.0%', '12', '3.33%'],
    ],
    summaryRow: ['All 96 selling vendors', '11,100,000', '3,000', '2,700', '90.0%', '90', '3.33%'],
    footerLeft: 'Showing all 8 groups · Totals reflect the selected filters',
  },
  secondaryTable: {
    id: 'fulfilment-quality',
    title: 'Fulfilment quality summary',
    subtitle: 'All vendors · Selected vendor-order cohort',
    headers: ['MEASURE', 'ELIGIBLE ORDERS', 'MEETING MEASURE', 'RATE', 'PRIOR RATE', 'INTERPRETATION'],
    rows: [
      ['On-time dispatch', '2,700 dispatched', '2,550 on time', '94.4%', '93.0%', 'Within vendor dispatch SLA'],
      ['Order fulfilment', '3,000 placed', '2,700 dispatched', '90.0%', '88.0%', 'Includes orders still in transit'],
      ['Confirmed returns', '2,700 fulfilled', '90 returned', '3.33%', '3.60%', 'At least one accepted return'],
    ],
    footerLeft: 'Returns and SLA performance are independent measures; they must not be summed',
  },
  definitions: [
    {
      heading: 'Vendor-order grain',
      body: 'A marketplace order may split into vendor sub-orders. This report counts sub-orders. Fulfilled means handed to a carrier, not necessarily delivered.',
    },
    {
      heading: 'Rates and observation',
      body: 'Fulfilment = dispatched ÷ placed. Return rate = fulfilled sub-orders with accepted returns ÷ fulfilled. Recent cohorts may not have completed their return window.',
    },
    {
      heading: 'Revenue basis',
      body: 'Net merchandise sales follow recognition dates, while operational rates follow placed-date cohorts. Vendor commission and settlement deductions are excluded.',
    },
  ],
};

export const AdminVendorReportsPage: React.FC = () => <AdminReportSuiteView spec={VENDOR_REPORT_SPEC} />;
