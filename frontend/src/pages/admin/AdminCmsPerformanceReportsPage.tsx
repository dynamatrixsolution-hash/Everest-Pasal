// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > CMS Performance Reports
// Visual Source of Truth: media_1795923268219_54b934c4.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const CMS_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'cms-performance',
  docRef: 'RPT-CMS-20261101',
  title: 'CMS Performance Reports',
  subtitle: 'Measure published content reach, outbound engagement and traffic contribution using transparent event definitions.',
  primaryDateOptions: ['05 Oct–01 Nov 2026', 'Last 7 days', 'September 2026'],
  compareOptions: ['Compare: 07 Sep–04 Oct 2026', 'Compare: Prior year period'],
  groupingOptions: ['Weekly grouping', 'Daily grouping'],
  secondaryFilters: [
    {
      id: 'contentType',
      options: ['All content types', 'Campaign', 'Collection', 'Story', 'Guide'],
      filterTableColIdx: 1,
    },
    {
      id: 'trafficSource',
      options: ['All traffic sources', 'Organic search', 'In-app discovery', 'Direct', 'Social referral', 'Email campaigns'],
    },
    { id: 'device', options: ['All devices', 'Mobile app', 'Mobile web', 'Desktop'] },
    { id: 'publishState', options: ['Published content only', 'Include archived'] },
  ],
  kpis: [
    {
      label: 'Content views',
      value: '120,000',
      sub: '+20.0% vs prior 100,000',
    },
    {
      label: 'Unique content visitors',
      value: '80,000',
      sub: '+14.3% vs prior 70,000',
    },
    {
      label: 'Outbound CTA clicks',
      value: '9,600',
      sub: '+28.0% vs prior 7,500',
      subTone: 'success',
    },
    {
      label: 'Content CTR',
      value: '8.00%',
      sub: '9,600 clicks ÷ 120,000 views · +0.50 pp',
    },
  ],
  banner: {
    tone: 'info',
    title: 'CTR uses content views as its denominator, not unique visitors',
    description:
      'A view is a tracked content-page load; a click is an outbound product, category or campaign CTA event. Repeat views and clicks are counted. Bot traffic and internal admin previews are excluded.',
  },
  trendChart: {
    title: 'Content reach trend',
    subtitle: 'Weekly content-page views · Total 120,000',
    primaryLegend: 'Content views',
    unitLabel: 'Thousand views',
    yMax: 42,
    yTicks: ['42', '21', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 24, primaryLabel: '24' },
      { period: '12–18 Oct', primaryVal: 28, primaryLabel: '28' },
      { period: '19–25 Oct', primaryVal: 32, primaryLabel: '32' },
      { period: '26 Oct–01 Nov', primaryVal: 36, primaryLabel: '36' },
    ],
  },
  mixCard: {
    title: 'Traffic source mix',
    subtitle: 'Share of 120,000 content views · Session acquisition source',
    items: [
      { label: 'Organic search', stat: '42,000 · 35%', pct: 35 },
      { label: 'In-app discovery', stat: '36,000 · 30%', pct: 30 },
      { label: 'Direct', stat: '24,000 · 20%', pct: 20 },
      { label: 'Social + email', stat: '18,000 · 15%', pct: 15 },
    ],
    footnote:
      'Each view has one source. Unique visitors can use multiple sources and must not be summed across source or content rows.',
  },
  primaryTable: {
    id: 'content-ranking',
    title: 'Content performance ranking',
    subtitle: 'All 6 published content pages with tracked views · Ranked by views · Unique visitors are non-additive',
    headers: ['CONTENT TITLE', 'TYPE', 'VIEWS', 'UNIQUE VISITORS', 'CTA CLICKS', 'CTR', 'PUBLISHED'],
    rows: [
      ['Tihar gifting guide 2026', 'Campaign', '30,000', '22,000', '3,000', '10.00%', '18 Oct 2026'],
      ['Dashain home essentials', 'Collection', '25,000', '18,000', '2,500', '10.00%', '05 Oct 2026'],
      ['Buy local, support Nepal', 'Story', '20,000', '15,000', '1,200', '6.00%', '08 Oct 2026'],
      ['Winter wardrobe edit', 'Collection', '18,000', '13,000', '1,440', '8.00%', '21 Oct 2026'],
      ['Kitchen buying guide', 'Guide', '15,000', '11,000', '900', '6.00%', '12 Oct 2026'],
      ['Meet our artisan partners', 'Story', '12,000', '9,000', '560', '4.67%', '15 Oct 2026'],
    ],
    summaryRow: ['All measured content', '6 pages', '120,000', '80,000 distinct', '9,600', '8.00%', '—'],
    footerLeft: 'Row visitors overlap; 80,000 is the de-duplicated site-wide visitor total, not the sum of row visitors',
  },
  secondaryTable: {
    id: 'source-engagement',
    title: 'Source engagement quality',
    subtitle: 'Complete traffic-source breakdown · View-attributed outbound CTA clicks',
    headers: ['TRAFFIC SOURCE', 'CONTENT VIEWS', 'SHARE OF VIEWS', 'CTA CLICKS', 'CTR', 'PRIOR CTR'],
    rows: [
      ['Organic search', '42,000', '35.0%', '2,940', '7.00%', '6.50%'],
      ['In-app discovery', '36,000', '30.0%', '3,600', '10.00%', '9.50%'],
      ['Direct', '24,000', '20.0%', '1,440', '6.00%', '5.80%'],
      ['Social referral', '12,000', '10.0%', '960', '8.00%', '7.50%'],
      ['Email campaigns', '6,000', '5.0%', '660', '11.00%', '10.50%'],
    ],
    summaryRow: ['All sources', '120,000', '100.0%', '9,600', '8.00%', '7.50%'],
    footerLeft: 'Showing all 5 groups · Totals reflect the selected filters',
  },
  definitions: [
    {
      heading: 'Event scope',
      body: 'Content views include campaign, collection, guide and story pages managed in CMS. Product-detail and checkout page views are excluded. Clicks are not purchases.',
    },
    {
      heading: 'Visitor identity',
      body: 'Unique analytics visitor ID, de-duplicated across the selected 28 days. Anonymous visitors are included. Multiple devices may represent the same person more than once.',
    },
    {
      heading: 'CTR calculation',
      body: 'CTR = outbound CTA click events ÷ content-page view events × 100. Source and content rankings use the same view-attribution model; percentages are rounded to 2 decimals.',
    },
  ],
};

export const AdminCmsPerformanceReportsPage: React.FC = () => <AdminReportSuiteView spec={CMS_REPORT_SPEC} />;
