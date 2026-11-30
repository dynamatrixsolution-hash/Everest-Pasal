// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Customer Reports
// Visual Source of Truth: media_1795923268235_21db3bee.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const CUSTOMER_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'customers',
  docRef: 'RPT-CUS-20261101',
  title: 'Customer Reports',
  subtitle: 'Track customer acquisition, purchasing behaviour and repeat purchase retention across defined cohorts.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Cohort grouping'],
  secondaryFilters: [
    { id: 'source', options: ['All acquisition sources', 'Organic search', 'Mobile app install', 'Referral'] },
    {
      id: 'segment',
      options: [
        'All customer segments',
        'First-time purchasers',
        'Loyal · 4+ lifetime orders',
        'Repeat · 2–3 lifetime orders',
        'Reactivated · 90+ days inactive',
      ],
      filterTableColIdx: 0,
    },
    { id: 'province', options: ['All provinces', 'Bagmati', 'Gandaki', 'Koshi', 'Lumbini'] },
    { id: 'scope', options: ['Registered accounts', 'Verified accounts only'] },
  ],
  kpis: [
    {
      label: 'Registered customers · as of 01 Nov',
      value: '24,000',
      sub: '22,800 opening + 1,200 new accounts',
    },
    {
      label: 'Purchasing customers · period',
      value: '2,400',
      sub: '+20.0% vs prior 2,000',
      subTone: 'success',
    },
    {
      label: 'New purchasing customers',
      value: '900',
      sub: '37.5% of purchasing customers',
    },
    {
      label: 'Returning customers',
      value: '1,500',
      sub: '62.5% · First purchase before 05 Oct',
    },
  ],
  banner: {
    tone: 'info',
    title: '1,200 new accounts · 900 first-time purchasers · 1,500 returning purchasers',
    description:
      'Account registrations and first purchases are different events. New purchasers may have registered before the period. Guests and test accounts are excluded.',
  },
  trendChart: {
    title: 'Customer acquisition trend',
    subtitle: 'New registrations · Total 1,200 accounts',
    primaryLegend: 'New accounts',
    unitLabel: 'Accounts',
    yMax: 426,
    yTicks: ['426', '213', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 250, primaryLabel: '250' },
      { period: '12–18 Oct', primaryVal: 300, primaryLabel: '300' },
      { period: '19–25 Oct', primaryVal: 280, primaryLabel: '280' },
      { period: '26 Oct–01 Nov', primaryVal: 370, primaryLabel: '370' },
    ],
  },
  mixCard: {
    title: 'Purchasing customer mix',
    subtitle: 'Unique customers with recognised sales during the period',
    items: [
      { label: 'New purchasers', stat: '900 · 37.5%', pct: 37.5 },
      { label: 'Returning purchasers', stat: '1,500 · 62.5%', pct: 62.5 },
    ],
    footnote:
      '2,400 distinct purchasers placed 3,000 sales orders. Each account appears once in the mix, regardless of the number of orders.',
  },
  primaryTable: {
    id: 'segments',
    title: 'Customer segment performance',
    subtitle: 'All 4 mutually exclusive segments · Net sales in NPR',
    headers: ['SEGMENT', 'CUSTOMERS', 'SHARE', 'SALES ORDERS', 'NET SALES · NPR', 'ORDERS / CUSTOMER'],
    rows: [
      ['First-time purchasers', '900', '37.5%', '1,050', '3,600,000', '1.17'],
      ['Loyal · 4+ lifetime orders', '600', '25.0%', '900', '3,600,000', '1.50'],
      ['Repeat · 2–3 lifetime orders', '500', '20.8%', '650', '2,400,000', '1.30'],
      ['Reactivated · 90+ days inactive', '400', '16.7%', '400', '1,500,000', '1.00'],
    ],
    summaryRow: ['All purchasers', '2,400', '100.0%', '3,000', '11,100,000', '1.25'],
    footerLeft: 'Showing all 4 groups · Totals reflect the selected filters',
  },
  secondaryTable: {
    id: 'cohorts-28d',
    title: '28-day repeat purchase cohorts',
    subtitle: 'Mature prior-period first-purchase cohorts · Full 28-day follow-up available by 01 Nov',
    headers: [
      'FIRST-PURCHASE COHORT',
      'FIRST-TIME BUYERS',
      'REPEAT WITHIN 28D',
      'NO REPEAT WITHIN 28D',
      'REPEAT RATE',
      'OBSERVATION ENDED',
    ],
    rows: [
      ['07–13 Sep 2026', '160', '56', '104', '35.0%', '05–11 Oct'],
      ['14–20 Sep 2026', '180', '54', '126', '30.0%', '12–18 Oct'],
      ['21–27 Sep 2026', '200', '50', '150', '25.0%', '19–25 Oct'],
      ['28 Sep–04 Oct 2026', '210', '42', '168', '20.0%', '26 Oct–01 Nov'],
    ],
    summaryRow: ['Mature cohorts', '750', '202', '548', '26.9%', '28-day follow-up'],
    footerLeft: '750 first-time buyers from the comparison period · Current-period cohorts are excluded until mature',
  },
  definitions: [
    {
      heading: 'Customer identity',
      body: 'Distinct registered customer ID. Purchasing customers have recognised sales in the period. New means first-ever purchase; returning means an earlier first purchase.',
    },
    {
      heading: 'Segment precedence',
      body: 'New first, then reactivated if the preceding purchase was 90+ days earlier, then loyal (4+ lifetime orders), otherwise repeat. Segments use period-end order history.',
    },
    {
      heading: 'Retention denominator',
      body: 'Repeat rate = cohort customers with a second purchase within 28 days of their first ÷ all first-time buyers in that cohort. It is not account-login retention.',
    },
  ],
};

export const AdminCustomerReportsPage: React.FC = () => <AdminReportSuiteView spec={CUSTOMER_REPORT_SPEC} />;
