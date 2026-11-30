// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Payment Reports
// Visual Source of Truth: media_1795923268288_deaf788c.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const PAYMENT_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'payments',
  docRef: 'RPT-PAY-20261101',
  title: 'Payment Reports',
  subtitle: 'Separate attempts from successful collections and reconcile captured, refunded and net collected funds.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Daily grouping'],
  secondaryFilters: [
    {
      id: 'method',
      options: ['All payment methods', 'eSewa', 'Khalti', 'Visa / Mastercard', 'Bank transfer', 'Cash on delivery'],
      filterTableColIdx: 0,
    },
    { id: 'outcome', options: ['All attempt outcomes', 'Successful', 'Unsuccessful'] },
    { id: 'reconciliation', options: ['All reconciliation statuses', 'Matched', 'Awaiting settlement', 'Manual review'] },
    { id: 'basis', options: ['Collection-date basis', 'Settlement-date basis'] },
  ],
  kpis: [
    {
      label: 'Payment / collection attempts',
      value: '3,600',
      sub: '3,000 successful · 600 unsuccessful',
    },
    {
      label: 'Attempt success rate',
      value: '83.33%',
      sub: '3,000 ÷ 3,600 · +1.33 pp vs prior',
    },
    {
      label: 'Captured / collected',
      value: 'NPR 11,400,000',
      sub: 'NPR 300,000 refunded in period',
    },
    {
      label: 'Net collected',
      value: 'NPR 11,100,000',
      sub: 'Captured less refunds · +20.0%',
      subTone: 'success',
    },
  ],
  banner: {
    tone: 'warning',
    title: '12 reconciliation exceptions · NPR 120,000 awaiting ledger-to-bank matching',
    description:
      'NPR 10,980,000 matched + NPR 120,000 unmatched = NPR 11,100,000 net collected. Exceptions reflect settlement timing or missing references; they are not additional sales or proven losses.',
  },
  trendChart: {
    title: 'Collected & net funds trend',
    subtitle: 'Collection-date transactions · Captured NPR 11.40m / net NPR 11.10m',
    primaryLegend: 'Captured / collected',
    secondaryLegend: 'Net after refunds',
    unitLabel: 'NPR million',
    yMax: 4,
    yTicks: ['4', '2', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 2.18, primaryLabel: '2.18', secondaryVal: 2.1, secondaryLabel: '2.1' },
      { period: '12–18 Oct', primaryVal: 2.76, primaryLabel: '2.76', secondaryVal: 2.7, secondaryLabel: '2.7' },
      { period: '19–25 Oct', primaryVal: 3.09, primaryLabel: '3.09', secondaryVal: 3.0, secondaryLabel: '3' },
      { period: '26 Oct–01 Nov', primaryVal: 3.37, primaryLabel: '3.37', secondaryVal: 3.3, secondaryLabel: '3.3' },
    ],
  },
  mixCard: {
    title: 'Successful payment mix',
    subtitle: '3,000 successful captures and COD collections',
    items: [
      { label: 'eSewa', stat: '1,080 · 36%', pct: 36 },
      { label: 'Khalti', stat: '810 · 27%', pct: 27 },
      { label: 'Cards', stat: '510 · 17%', pct: 17 },
      { label: 'Bank transfer', stat: '270 · 9%', pct: 9 },
      { label: 'Cash on delivery', stat: '330 · 11%', pct: 11 },
    ],
  },
  primaryTable: {
    id: 'method-reconciliation',
    title: 'Payment method reconciliation',
    subtitle: 'All methods · Amounts in NPR · Attempts include retries; each success is a unique capture / collection',
    headers: ['METHOD', 'ATTEMPTS', 'SUCCESSFUL', 'SUCCESS RATE', 'CAPTURED', 'REFUNDED', 'NET COLLECTED'],
    rows: [
      ['eSewa', '1,200', '1,080', '90.00%', '4,104,000', '108,000', '3,996,000'],
      ['Khalti', '900', '810', '90.00%', '3,078,000', '81,000', '2,997,000'],
      ['Visa / Mastercard', '600', '510', '85.00%', '1,938,000', '51,000', '1,887,000'],
      ['Bank transfer', '300', '270', '90.00%', '1,026,000', '27,000', '999,000'],
      ['Cash on delivery', '600', '330', '55.00%', '1,254,000', '33,000', '1,221,000'],
    ],
    summaryRow: ['All methods', '3,600', '3,000', '83.33%', '11,400,000', '300,000', '11,100,000'],
    footerLeft: 'Showing all 5 groups · Totals reflect the selected filters · Read-only report',
  },
  secondaryTable: {
    id: 'reconciliation-exceptions',
    title: 'Reconciliation exceptions',
    subtitle: 'Illustrative 4 of 12 unmatched records · Amounts are already included in net collected',
    headers: ['PAYMENT REFERENCE', 'METHOD', 'COLLECTED · NPT', 'AMOUNT · NPR', 'EXCEPTION', 'RECONCILIATION STATUS'],
    rows: [
      ['PAY-261101-0842', 'eSewa', '01 Nov · 20:42', '18,500', 'Bank reference delayed', 'Awaiting settlement'],
      ['PAY-261101-0791', 'Khalti', '01 Nov · 18:10', '12,000', 'Gateway / bank date gap', 'Pending match'],
      ['PAY-261031-0635', 'Bank transfer', '31 Oct · 15:08', '9,500', 'Missing payment reference', 'Manual review'],
      ['COD-261101-0412', 'COD', '01 Nov · 16:30', '6,000', 'Carrier deposit pending', 'Awaiting deposit'],
    ],
    footerLeft: '4 sample records shown · All 12 exceptions total NPR 120,000 · No double-counting in method totals',
  },
  definitions: [
    {
      heading: 'Attempts vs success',
      body: 'Attempts include failed, abandoned and retried payments. COD attempts are collection attempts. Success rate uses all 3,600 attempts, not unique orders.',
    },
    {
      heading: 'Collection reconciliation',
      body: 'Captured includes gateway captures and received COD cash. Net collected = captured less completed refunds. It excludes gateway fees, payouts and uncollected COD.',
    },
    {
      heading: 'Period and matching',
      body: 'Collections and refunds use their own posting dates, not order creation dates. Bank matching status is observed at the data refresh; unmatched funds are not removed from net.',
    },
  ],
};

export const AdminPaymentReportsPage: React.FC = () => <AdminReportSuiteView spec={PAYMENT_REPORT_SPEC} />;
