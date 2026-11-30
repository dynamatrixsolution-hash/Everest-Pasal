// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Audit Reports
// Visual Source of Truth: media_1795923268266_19e23f36.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const AUDIT_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'audits',
  docRef: 'RPT-AUD-20261101',
  title: 'Audit Reports',
  subtitle: 'Review administrative activity, sensitive change attempts and immutable event records without implying confirmed incidents.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Daily grouping'],
  secondaryFilters: [
    {
      id: 'actor',
      options: ['All actors & roles', 'Rajesh Sharma', 'Anita Shrestha', 'Bikash Rai', 'Prakash Karki', 'Nisha Gurung'],
      filterTableColIdx: 1,
    },
    {
      id: 'module',
      options: ['All modules', 'Access', 'Products', 'Payments', 'Settings', 'CMS', 'Inventory'],
      filterTableColIdx: 3,
    },
    { id: 'actionType', options: ['All action types', 'Role / permission', 'Price / inventory', 'Refund / payout'] },
    {
      id: 'result',
      options: ['All results', 'Success', 'Failed'],
      filterTableColIdx: 6,
    },
    { id: 'sensitivity', options: ['Sensitivity: all', 'Sensitivity: sensitive only'] },
  ],
  kpis: [
    {
      label: 'Administrative events',
      value: '4,800',
      sub: '+14.3% vs prior 4,200 events',
    },
    {
      label: 'Distinct administrative actors',
      value: '18',
      sub: 'Human admin accounts · No service jobs',
    },
    {
      label: 'Sensitive change attempts',
      value: '240',
      sub: '228 successful · 12 failed · 5.0% of events',
    },
    {
      label: 'Failed administrative actions',
      value: '96',
      sub: '2.00% of events · Not proven incidents',
      subTone: 'warning',
    },
  ],
  banner: {
    tone: 'warning',
    title: 'A failed action is an outcome, not a confirmed security incident',
    description:
      '4,704 successful + 96 failed = 4,800 events. Sensitive changes are a subset of these events, not an additional total. Review context and authorisation before drawing conclusions.',
  },
  trendChart: {
    title: 'Administrative action trend',
    subtitle: 'Weekly event volume · Failed actions: 20 / 24 / 25 / 27 by week',
    primaryLegend: 'All events · 4,800',
    unitLabel: 'Events',
    yMax: 1553,
    yTicks: ['1,553', '776.5', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 1100, primaryLabel: '1,100' },
      { period: '12–18 Oct', primaryVal: 1200, primaryLabel: '1,200' },
      { period: '19–25 Oct', primaryVal: 1200, primaryLabel: '1,200' },
      { period: '26 Oct–01 Nov', primaryVal: 1300, primaryLabel: '1,300' },
    ],
  },
  mixCard: {
    title: 'Activity by module group',
    subtitle: 'All 4,800 administrative events',
    items: [
      { label: 'Product & inventory', stat: '1,920 · 40%', pct: 40 },
      { label: 'Orders & payments', stat: '1,440 · 30%', pct: 30 },
      { label: 'Users & access', stat: '960 · 20%', pct: 20 },
      { label: 'CMS & system settings', stat: '480 · 10%', pct: 10 },
    ],
    footnote:
      'Sensitive action: permission / role changes, payout-setting updates and integration credential changes. Secret values are never displayed.',
  },
  primaryTable: {
    id: 'event-records',
    title: 'Read-only administrative event records',
    subtitle: 'Illustrative 8 of 4,800 events · Newest first · All timestamps NPT (UTC+05:45) · IPs masked',
    headers: ['TIMESTAMP · NPT', 'ACTOR', 'ROLE', 'MODULE', 'ACTION', 'TARGET', 'RESULT', 'MASKED IP'],
    rows: [
      [
        { text: '01 Nov 2026', subText: '22:41:12' },
        'Rajesh Sharma',
        'Super Admin',
        'Access',
        'Role permissions updated',
        'ROLE-VENDOR-OPS',
        'Success',
        '103.69.*.*',
      ],
      [
        { text: '01 Nov 2026', subText: '22:31:08' },
        'Anita Shrestha',
        'Catalog Mgr',
        'Products',
        'Product price updated',
        'SKU-EL-1042',
        'Success',
        '27.34.*.*',
      ],
      [
        { text: '01 Nov 2026', subText: '22:08:54' },
        'Bikash Rai',
        'Finance Mgr',
        'Payments',
        'Refund approved',
        'REF-261101-084',
        'Success',
        '110.44.*.*',
      ],
      [
        { text: '01 Nov 2026', subText: '21:52:40' },
        'Prakash Karki',
        'Operations',
        'Access',
        'Role assignment denied',
        'USR-ADMIN-042',
        { text: 'Failed', tone: 'danger' },
        '103.69.*.*',
      ],
      [
        { text: '01 Nov 2026', subText: '21:35:21' },
        'Rajesh Sharma',
        'Super Admin',
        'Settings',
        'Payout rule updated',
        'RULE-PAYOUT-07',
        'Success',
        '103.69.*.*',
      ],
      [
        { text: '01 Nov 2026', subText: '21:18:09' },
        'Nisha Gurung',
        'Content Mgr',
        'CMS',
        'Content published',
        'CMS-TIHAR-2026',
        'Success',
        '27.34.*.*',
      ],
      [
        { text: '01 Nov 2026', subText: '20:54:33' },
        'Anita Shrestha',
        'Catalog Mgr',
        'Inventory',
        'Stock adjustment posted',
        'ADJ-BAL-00418',
        'Success',
        '27.34.*.*',
      ],
      [
        { text: '01 Nov 2026', subText: '20:32:16' },
        'Bikash Rai',
        'Finance Mgr',
        'Payments',
        'Refund rejected by rule',
        'REF-261101-079',
        { text: 'Failed', tone: 'danger' },
        '110.44.*.*',
      ],
    ],
    footerLeft: 'Showing 8 sample records, not an exhaustive log · Read-only · Export controls are static',
  },
  secondaryTable: {
    id: 'actor-summary',
    title: 'Administrative actor summary',
    subtitle: 'Top 3 actors by event volume + remaining 15 actors · Complete event totals',
    headers: ['ACTOR', 'ROLE', 'ALL EVENTS', 'SUCCESSFUL', 'FAILED', 'SENSITIVE ATTEMPTS'],
    rows: [
      ['Rajesh Sharma', 'Super Admin', '1,200', '1,176', '24', '100'],
      ['Anita Shrestha', 'Catalog Manager', '900', '882', '18', '60'],
      ['Bikash Rai', 'Finance Manager', '720', '706', '14', '40'],
      ['Other 15 administrators', 'Multiple roles', '1,980', '1,940', '40', '40'],
    ],
    summaryRow: ['All 18 actors', 'All roles', '4,800', '4,704', '96', '240'],
    footerLeft: 'Showing all 4 groups · Totals reflect the selected filters',
  },
  definitions: [
    {
      heading: 'Audit grain and scope',
      body: 'One recorded administrative action attempt per event. Human admin actions only; automated jobs and storefront customer activity are excluded. Failed actions include validation and access denials.',
    },
    {
      heading: 'Sensitive classification',
      body: 'A rule-based flag for role / permission, payout configuration or integration credential changes. 240 attempts comprise 228 successes and 12 failures; the flag is not an incident verdict.',
    },
    {
      heading: 'Privacy and integrity',
      body: 'NPT timestamps are explicit. IP addresses show only the first two octets. Targets use internal IDs; secret values and personal contact information are omitted. Records have no edit or delete controls.',
    },
  ],
};

export const AdminAuditReportsPage: React.FC = () => <AdminReportSuiteView spec={AUDIT_REPORT_SPEC} />;
