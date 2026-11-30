// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Order Reports
// Visual Source of Truth: media_1795923268281_d6ac1319.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const ORDER_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'orders',
  docRef: 'RPT-ORD-20261101',
  title: 'Order Reports',
  subtitle: 'Analyse placed-order cohorts, lifecycle outcomes and processing speed without mixing reporting populations.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Daily grouping'],
  secondaryFilters: [
    {
      id: 'status',
      options: ['All order statuses', 'Completed', 'In transit', 'Delivery failed', 'Processing', 'Cancelled'],
      filterTableColIdx: 0,
    },
    { id: 'channel', options: ['All channels', 'Mobile app', 'Website', 'Agent-assisted'] },
    { id: 'province', options: ['All provinces', 'Bagmati', 'Gandaki', 'Koshi', 'Lumbini'] },
    { id: 'cohort', options: ['Placed-date cohort', 'Confirmed-date cohort'] },
  ],
  kpis: [
    {
      label: 'Orders placed',
      value: '3,300',
      sub: '+20.0% vs prior 2,750 orders',
    },
    {
      label: 'Completed orders',
      value: '2,400',
      sub: '72.73% of placed cohort · +2.73 pp',
      subTone: 'success',
    },
    {
      label: 'Cancelled orders',
      value: '300',
      sub: '9.09% of placed cohort',
    },
    {
      label: 'Median processing time',
      value: '4.2 h',
      sub: 'Confirmed → dispatch · 2,700 dispatched',
    },
  ],
  banner: {
    tone: 'info',
    title: 'One placed-date cohort, five mutually exclusive outcomes',
    description:
      '3,300 orders placed 05 Oct–01 Nov; status observed at 01 Nov, 23:59. 300 cancelled before vendor allocation; 3,000 recognised sales orders remain. Recent orders have had less time to complete.',
  },
  trendChart: {
    title: 'Placed & completed orders by cohort week',
    subtitle: 'Completion is the status at the reporting cutoff, not the delivery-date volume',
    primaryLegend: 'Placed · 3,300',
    secondaryLegend: 'Completed · 2,400',
    unitLabel: 'Orders',
    yMax: 1076,
    yTicks: ['1,076', '538', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 660, primaryLabel: '660', secondaryVal: 480, secondaryLabel: '480' },
      { period: '12–18 Oct', primaryVal: 825, primaryLabel: '825', secondaryVal: 600, secondaryLabel: '600' },
      { period: '19–25 Oct', primaryVal: 880, primaryLabel: '880', secondaryVal: 640, secondaryLabel: '640' },
      { period: '26 Oct–01 Nov', primaryVal: 935, primaryLabel: '935', secondaryVal: 680, secondaryLabel: '680' },
    ],
  },
  mixCard: {
    title: 'Order status mix',
    subtitle: 'All 3,300 placed orders · At reporting cutoff',
    items: [
      { label: 'Completed', stat: '2,400 · 72.73%', pct: 72.73 },
      { label: 'In transit + delivery failed', stat: '300 · 9.09%', pct: 9.09 },
      { label: 'Processing', stat: '300 · 9.09%', pct: 9.09 },
      { label: 'Cancelled', stat: '300 · 9.09%', pct: 9.09 },
    ],
    footnote: 'Delivery failed remains an open fulfilment outcome; it is not an order cancellation.',
  },
  primaryTable: {
    id: 'lifecycle-breakdown',
    title: 'Order lifecycle breakdown',
    subtitle: 'All placed orders · Weekly columns use order creation date · Counts',
    headers: ['CURRENT STATUS', '05–11 OCT', '12–18 OCT', '19–25 OCT', '26 OCT–01 NOV', 'PERIOD TOTAL', 'COHORT SHARE'],
    rows: [
      ['Completed', '480', '600', '640', '680', '2,400', '72.73%'],
      ['In transit', '48', '60', '64', '68', '240', '7.27%'],
      ['Delivery failed', '12', '15', '16', '17', '60', '1.82%'],
      ['Processing', '60', '75', '80', '85', '300', '9.09%'],
      ['Cancelled', '60', '75', '80', '85', '300', '9.09%'],
    ],
    summaryRow: ['All placed orders', '660', '825', '880', '935', '3,300', '100.00%'],
    footerLeft: 'Showing all 5 groups · Totals reflect the selected filters',
  },
  secondaryTable: {
    id: 'processing-milestones',
    title: 'Processing time by milestone',
    subtitle: 'Selected placed-order cohort · Only records with both milestone timestamps · Hours',
    headers: ['MILESTONE INTERVAL', 'ELIGIBLE ORDERS', 'MEDIAN · H', 'P90 · H', 'PRIOR MEDIAN · H', 'MEASUREMENT RULE'],
    rows: [
      ['Placed → confirmed', '3,000', '0.3', '1.2', '0.4', 'Excludes cancelled orders'],
      ['Confirmed → dispatch', '2,700', '4.2', '11.5', '4.8', 'Excludes not-yet-dispatched'],
      ['Dispatch → completed', '2,400', '38.4', '72.0', '40.8', 'Only completed deliveries'],
    ],
    footerLeft: 'P90 = 90% of eligible orders completed the interval within this duration · Intervals are not additive',
  },
  definitions: [
    {
      heading: 'Outcome denominators',
      body: 'Completion rate = 2,400 ÷ 3,300. Cancellation rate = 300 ÷ 3,300. Status rows are mutually exclusive and sum to all placed orders.',
    },
    {
      heading: 'Processing cohort',
      body: 'Median and P90 use elapsed clock hours, not working hours. Only milestones observed by cutoff are included; open intervals are not treated as zero.',
    },
    {
      heading: 'Cross-report scope',
      body: 'Sales and vendor reports cover 3,000 recognised, vendor-assigned orders. Delivery covers 2,700 dispatched orders. Payment attempts can exceed orders due to retries.',
    },
  ],
};

export const AdminOrderReportsPage: React.FC = () => <AdminReportSuiteView spec={ORDER_REPORT_SPEC} />;
