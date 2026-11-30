// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Delivery Reports
// Visual Source of Truth: media_1795923268267_206a2ec8.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const DELIVERY_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'delivery',
  docRef: 'RPT-DLV-20261101',
  title: 'Delivery Reports',
  subtitle: 'Monitor dispatched-order outcomes, delivery speed and on-time performance by carrier and destination.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Daily grouping'],
  secondaryFilters: [
    {
      id: 'carrier',
      options: ['All carriers', 'Nepal Can Move', 'Pathao Parcel', 'Upaya', 'Everest Local Fleet'],
      filterTableColIdx: 0,
    },
    {
      id: 'region',
      options: [
        'All destination regions',
        'Kathmandu Valley',
        'Other Bagmati + Gandaki',
        'Koshi + Madhesh',
        'Lumbini + Karnali + Sudurpashchim',
      ],
    },
    { id: 'status', options: ['All delivery statuses', 'Delivered', 'In transit', 'Delivery failed'] },
    { id: 'cohort', options: ['Dispatch-date cohort', 'Delivered-date view'] },
  ],
  kpis: [
    {
      label: 'Dispatched orders',
      value: '2,700',
      sub: '+20.0% vs prior 2,250',
    },
    {
      label: 'Delivered orders',
      value: '2,400',
      sub: '88.89% of dispatch cohort',
    },
    {
      label: 'Eligible on-time rate',
      value: '92.00%',
      sub: '2,116 on time ÷ 2,300 eligible',
      subTone: 'success',
    },
    {
      label: 'Median delivery duration',
      value: '1.6 days',
      sub: 'Dispatch → delivered · 2,400 orders',
    },
  ],
  banner: {
    tone: 'info',
    title: 'On-time denominator excludes 100 delivered orders without a valid promised timestamp',
    description:
      '2,400 delivered = 2,300 eligible + 100 excluded. Eligible: 2,116 on time + 184 late. In-transit and failed deliveries are not counted as on-time or late.',
  },
  trendChart: {
    title: 'Dispatch & delivery outcomes',
    subtitle: 'Dispatch-week cohort · Status observed 01 Nov, 23:59 NPT',
    primaryLegend: 'Dispatched · 2,700',
    secondaryLegend: 'Delivered · 2,400',
    unitLabel: 'Orders',
    yMax: 880,
    yTicks: ['880', '440', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 540, primaryLabel: '540', secondaryVal: 480, secondaryLabel: '480' },
      { period: '12–18 Oct', primaryVal: 675, primaryLabel: '675', secondaryVal: 600, secondaryLabel: '600' },
      { period: '19–25 Oct', primaryVal: 720, primaryLabel: '720', secondaryVal: 640, secondaryLabel: '640' },
      { period: '26 Oct–01 Nov', primaryVal: 765, primaryLabel: '765', secondaryVal: 680, secondaryLabel: '680' },
    ],
  },
  mixCard: {
    title: 'Dispatch cohort status',
    subtitle: 'All 2,700 dispatched orders · Mutually exclusive',
    items: [
      { label: 'Delivered', stat: '2,400 · 88.89%', pct: 88.89 },
      { label: 'In transit', stat: '240 · 8.89%', pct: 8.89 },
      { label: 'Delivery failed', stat: '60 · 2.22%', pct: 2.22 },
    ],
    footnote:
      'Failed means the latest delivery attempt failed and the order has not subsequently been delivered. It does not prove loss or cancellation.',
  },
  primaryTable: {
    id: 'carrier-performance',
    title: 'Carrier delivery performance',
    subtitle: 'All 4 carriers · Counts and eligible on-time rates · Selected dispatch cohort',
    headers: ['CARRIER', 'DISPATCHED', 'DELIVERED', 'IN TRANSIT', 'FAILED', 'ON TIME / ELIGIBLE', 'ON-TIME RATE'],
    rows: [
      ['Nepal Can Move', '1,350', '1,200', '120', '30', '1,058 / 1,150', '92.00%'],
      ['Pathao Parcel', '810', '720', '72', '18', '639 / 690', '92.61%'],
      ['Upaya', '405', '360', '36', '9', '317 / 345', '91.88%'],
      ['Everest Local Fleet', '135', '120', '12', '3', '102 / 115', '88.70%'],
    ],
    summaryRow: ['All carriers', '2,700', '2,400', '240', '60', '2,116 / 2,300', '92.00%'],
    footerLeft: 'Showing all 4 groups · Totals reflect the selected filters',
  },
  secondaryTable: {
    id: 'region-duration',
    title: 'Destination region & delivery duration',
    subtitle: 'All destination regions · Durations use delivered orders only · Clock days',
    headers: ['DESTINATION REGION', 'DISPATCHED', 'DELIVERED', 'IN TRANSIT', 'FAILED', 'MEDIAN · DAYS', 'P90 · DAYS'],
    rows: [
      ['Kathmandu Valley', '1,350', '1,200', '120', '30', '1.1', '2.0'],
      ['Other Bagmati + Gandaki', '675', '600', '60', '15', '2.0', '3.5'],
      ['Koshi + Madhesh', '405', '360', '36', '9', '2.5', '4.2'],
      ['Lumbini + Karnali + Sudurpashchim', '270', '240', '24', '6', '3.0', '5.0'],
    ],
    summaryRow: ['All regions', '2,700', '2,400', '240', '60', '1.6', '3.8'],
    footerLeft: 'Overall median and P90 are computed from underlying deliveries, not averages of regional percentiles',
  },
  definitions: [
    {
      heading: 'Dispatch cohort',
      body: 'Orders handed to a carrier between 05 Oct and 01 Nov. Outcomes are measured at period end. This is not a count of all deliveries completed during the period.',
    },
    {
      heading: 'On-time eligibility',
      body: 'Eligible = delivered with a valid promised-delivery timestamp. On time means delivered at or before that timestamp. 100 missing-promise records are excluded.',
    },
    {
      heading: 'Duration measurement',
      body: 'Elapsed clock days from dispatch scan to delivery confirmation. Only delivered orders are eligible. Failed attempts and in-transit orders do not contribute to the median.',
    },
  ],
};

export const AdminDeliveryReportsPage: React.FC = () => <AdminReportSuiteView spec={DELIVERY_REPORT_SPEC} />;
