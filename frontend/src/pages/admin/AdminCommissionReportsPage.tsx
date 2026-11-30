// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Commission Reports
// Visual Source of Truth: media_1795923268268_fede0407.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const COMMISSION_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'commissions',
  docRef: 'RPT-COM-20261101',
  title: 'Commission Reports',
  subtitle: 'Separate platform fee revenue from agent and influencer earnings, approvals and payout progress.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Monthly grouping'],
  secondaryFilters: [
    {
      id: 'stakeholderType',
      options: ['All stakeholder types', 'Agent', 'Influencer'],
      filterTableColIdx: 1,
    },
    { id: 'approval', options: ['All approval statuses', 'Approved', 'Awaiting approval'] },
    { id: 'payout', options: ['All payout statuses', 'Paid', 'Approved unpaid'] },
    { id: 'cohort', options: ['Accrual-date cohort', 'Payout-date view'] },
  ],
  kpis: [
    {
      label: 'Platform fees accrued',
      value: 'NPR 1,110,000',
      sub: '10% of NPR 11,100,000 fee base',
    },
    {
      label: 'Partner earnings accrued',
      value: 'NPR 333,000',
      sub: 'Agents 222,000 · Influencers 111,000',
    },
    {
      label: 'Partner earnings approved',
      value: 'NPR 270,000',
      sub: 'Cumulative approved · includes paid',
    },
    {
      label: 'Partner earnings paid',
      value: 'NPR 216,000',
      sub: '64.86% of accrued earnings',
    },
  ],
  banner: {
    tone: 'info',
    title: 'Platform fees are revenue; partner earnings are payable obligations',
    description:
      'Do not add these as a single commission expense. Of NPR 333,000 partner accruals: 63,000 await approval, 54,000 are approved but unpaid and 216,000 have been paid.',
  },
  trendChart: {
    title: 'Partner earnings accrual trend',
    subtitle: 'By recognition week · Agents NPR 222k / influencers NPR 111k',
    primaryLegend: 'Agent earnings',
    secondaryLegend: 'Influencer earnings',
    unitLabel: 'NPR thousand',
    yMax: 76,
    yTicks: ['76', '38', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 42, primaryLabel: '42', secondaryVal: 21, secondaryLabel: '21' },
      { period: '12–18 Oct', primaryVal: 54, primaryLabel: '54', secondaryVal: 27, secondaryLabel: '27' },
      { period: '19–25 Oct', primaryVal: 60, primaryLabel: '60', secondaryVal: 30, secondaryLabel: '30' },
      { period: '26 Oct–01 Nov', primaryVal: 66, primaryLabel: '66', secondaryVal: 33, secondaryLabel: '33' },
    ],
  },
  mixCard: {
    title: 'Partner earnings lifecycle',
    subtitle: 'Mutually exclusive states · NPR 333,000 accrued',
    items: [
      { label: 'Awaiting approval', stat: 'NPR 63,000 · 18.92%', pct: 18.92 },
      { label: 'Approved, unpaid', stat: 'NPR 54,000 · 16.22%', pct: 16.22 },
      { label: 'Paid', stat: 'NPR 216,000 · 64.86%', pct: 64.86 },
    ],
    footnote:
      'Approved KPI includes paid amounts: 54,000 + 216,000 = 270,000. Remaining payable = 333,000 − 216,000 = NPR 117,000.',
  },
  primaryTable: {
    id: 'partner-ledger',
    title: 'Agent & influencer earnings ledger',
    subtitle: 'Top 2 partners per type + remaining partners aggregated · Selected accrual cohort · NPR',
    headers: [
      'STAKEHOLDER',
      'TYPE',
      'ACCRUED',
      'APPROVED INCL. PAID',
      'PAID',
      'AWAITING APPROVAL',
      'APPROVED UNPAID',
    ],
    rows: [
      ['Dipak Tamang', 'Agent', '100,000', '80,000', '60,000', '20,000', '20,000'],
      ['Sita Adhikari', 'Agent', '72,000', '60,000', '50,000', '12,000', '10,000'],
      ['Other 18 agents', 'Agent', '50,000', '40,000', '34,000', '10,000', '6,000'],
      ['Nisha Gurung', 'Influencer', '50,000', '40,000', '30,000', '10,000', '10,000'],
      ['Aayush Shrestha', 'Influencer', '36,000', '30,000', '25,000', '6,000', '5,000'],
      ['Other 10 influencers', 'Influencer', '25,000', '20,000', '17,000', '5,000', '3,000'],
    ],
    summaryRow: ['20 agents + 12 influencers', 'All partners', '333,000', '270,000', '216,000', '63,000', '54,000'],
    footerLeft: 'Showing all 6 groups · Totals reflect the selected filters',
  },
  secondaryTable: {
    id: 'platform-fee-category',
    title: 'Platform fee revenue by category',
    subtitle: 'All categories · Fees net of refund-related reversals · Excludes partner earnings',
    headers: ['CATEGORY', 'NET FEE BASE · NPR', 'FEE RATE', 'FEES ACCRUED · NPR', 'PRIOR FEES · NPR', 'CHANGE'],
    rows: [
      ['Electronics', '4,440,000', '10.0%', '444,000', '370,000', '+20.0%'],
      ['Fashion & accessories', '2,775,000', '10.0%', '277,500', '231,250', '+20.0%'],
      ['Home & living', '1,665,000', '10.0%', '166,500', '138,750', '+20.0%'],
      ['Grocery & essentials', '1,110,000', '10.0%', '111,000', '92,500', '+20.0%'],
      ['Beauty & wellness', '1,110,000', '10.0%', '111,000', '92,500', '+20.0%'],
    ],
    summaryRow: ['All categories', '11,100,000', '10.0%', '1,110,000', '925,000', '+20.0%'],
    footerLeft: 'Showing all 5 groups · Totals reflect the selected filters',
  },
  definitions: [
    {
      heading: 'Accrued, approved, paid',
      body: 'Accrued is earned in the period. Approved is the subset authorised by cutoff, including amounts already paid. Paid is the subset disbursed by cutoff, not all cash payouts in the period.',
    },
    {
      heading: 'Fee and earnings basis',
      body: 'Illustrative contract rates: platform 10%, agents 2%, influencers 1% on eligible net sales. The sample assumes the full NPR 11.1m base is eligible for each programme.',
    },
    {
      heading: 'Reversals and obligations',
      body: 'Accruals are net of recognised refund reversals. Partner earnings are separate obligations, not deductions from platform fee revenue in this view. All amounts exclude tax.',
    },
  ],
};

export const AdminCommissionReportsPage: React.FC = () => <AdminReportSuiteView spec={COMMISSION_REPORT_SPEC} />;
