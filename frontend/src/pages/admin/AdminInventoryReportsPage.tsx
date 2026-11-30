// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Reports & Analytics > Inventory Reports
// Visual Source of Truth: media_1795923268284_46d5b18c.png
// ==============================================================================

import React from 'react';
import { AdminReportSuiteView, AdminReportSuiteSpec } from '../../components/Common/AdminReportSuiteView.js';

const INVENTORY_REPORT_SPEC: AdminReportSuiteSpec = {
  reportKey: 'inventory',
  docRef: 'RPT-INV-20261101',
  title: 'Inventory Reports',
  subtitle: 'Review stock availability, replenishment risk and warehouse movements at a consistent inventory snapshot.',
  primaryDateOptions: ['As of 01 Nov 2026, 23:59', 'As of 25 Oct 2026, 23:59'],
  compareOptions: ['Compare snapshot: 04 Oct 2026', 'Compare snapshot: 06 Sep 2026'],
  groupingOptions: ['Movement: 05 Oct–01 Nov', 'Movement: Last 7 days'],
  secondaryFilters: [
    {
      id: 'warehouse',
      options: [
        'All warehouses',
        'Kathmandu · Balaju',
        'Lalitpur · Imadol',
        'Pokhara · Industrial Area',
        'Biratnagar · Rani',
      ],
      filterTableColIdx: 0,
    },
    { id: 'category', options: ['All categories', 'Electronics', 'Fashion', 'Home & living', 'Grocery'] },
    { id: 'stockStatus', options: ['All stock statuses', 'Healthy', 'Low stock', 'Out of stock'] },
    { id: 'vendor', options: ['All vendors', 'Himalayan Electronics', 'Kathmandu Fashion House', 'Terai Organics'] },
  ],
  kpis: [
    {
      label: 'On-hand stock · units',
      value: '18,000',
      sub: '+1,000 vs 04 Oct snapshot',
    },
    {
      label: 'Reserved stock · units',
      value: '2,400',
      sub: 'Allocated to open orders',
    },
    {
      label: 'Available stock · units',
      value: '15,600',
      sub: '18,000 on-hand − 2,400 reserved',
    },
    {
      label: 'Replenishment risk · SKUs',
      value: '120',
      sub: '84 low stock + 36 out of stock',
      valueTone: 'danger',
      subTone: 'danger',
    },
  ],
  banner: {
    tone: 'info',
    title: 'Inventory is an as-of snapshot; movement covers 05 Oct–01 Nov',
    description:
      'Opening 17,000 + receipts 7,000 + saleable returns 180 − shipments 6,000 − adjustments 180 = closing 18,000 units. Prior snapshot: 04 Oct, 23:59 NPT.',
  },
  trendChart: {
    title: 'Receipts & outbound movement',
    subtitle: 'Weekly movement · 7,000 received / 6,000 shipped units',
    primaryLegend: 'Receipts',
    secondaryLegend: 'Shipments',
    unitLabel: 'Units',
    yMax: 2300,
    yTicks: ['2,300', '1,150', '0'],
    bars: [
      { period: '05–11 Oct', primaryVal: 1500, primaryLabel: '1,500', secondaryVal: 1200, secondaryLabel: '1,200' },
      { period: '12–18 Oct', primaryVal: 1800, primaryLabel: '1,800', secondaryVal: 1500, secondaryLabel: '1,500' },
      { period: '19–25 Oct', primaryVal: 1700, primaryLabel: '1,700', secondaryVal: 1600, secondaryLabel: '1,600' },
      { period: '26 Oct–01 Nov', primaryVal: 2000, primaryLabel: '2,000', secondaryVal: 1700, secondaryLabel: '1,700' },
    ],
  },
  mixCard: {
    title: 'SKU availability health',
    subtitle: '1,200 listed SKUs · Aggregated across warehouses',
    items: [
      { label: 'Healthy · above reorder point', stat: '1,080 · 90%', pct: 90 },
      { label: 'Low · available > 0 and ≤ threshold', stat: '84 · 7%', pct: 7 },
      { label: 'Out of stock · available = 0', stat: '36 · 3%', pct: 3 },
    ],
    footnote:
      'Risk is based on available units, not on-hand units. A fully reserved SKU can be out of stock even with physical inventory.',
  },
  primaryTable: {
    id: 'warehouse-balances',
    title: 'Warehouse stock balances',
    subtitle: 'All 4 warehouses · Snapshot 01 Nov 2026, 23:59 NPT · Units',
    headers: ['WAREHOUSE', 'ON HAND', 'RESERVED', 'AVAILABLE', 'SHARE OF ON HAND', 'STOCK VALUE · NPR'],
    rows: [
      ['Kathmandu · Balaju', '10,000', '1,400', '8,600', '55.6%', '12,000,000'],
      ['Lalitpur · Imadol', '4,000', '500', '3,500', '22.2%', '4,800,000'],
      ['Pokhara · Industrial Area', '2,500', '300', '2,200', '13.9%', '3,000,000'],
      ['Biratnagar · Rani', '1,500', '200', '1,300', '8.3%', '1,800,000'],
    ],
    summaryRow: ['All warehouses', '18,000', '2,400', '15,600', '100.0%', '21,600,000'],
    footerLeft: 'Showing all 4 groups · Totals reflect the selected filters',
  },
  secondaryTable: {
    id: 'replenishment-watchlist',
    title: 'Replenishment watchlist',
    subtitle: 'Illustrative 6 of 120 at-risk SKUs · All-warehouse totals for each SKU · Units',
    headers: ['PRODUCT / SKU', 'ON HAND', 'RESERVED', 'AVAILABLE', 'REORDER POINT', 'STOCK STATUS', 'LEAD TIME'],
    rows: [
      ['Wireless earbuds / EL-1042', '28', '20', '8', '40', 'Low stock', '7 days'],
      ['Cotton kurta · M / FA-2201', '18', '14', '4', '30', 'Low stock', '5 days'],
      ['Rice cooker / EL-1078', '12', '12', '0', '25', 'Out of stock', '10 days'],
      ['Steel cookware / HM-3012', '16', '10', '6', '25', 'Low stock', '6 days'],
      ['Skin care kit / BW-4106', '0', '0', '0', '20', 'Out of stock', '8 days'],
      ['Organic tea / GR-5008', '35', '25', '10', '50', 'Low stock', '4 days'],
    ],
    footerLeft: 'Showing 6 sample SKUs, not the full risk list · No sample totals are presented',
  },
  definitions: [
    {
      heading: 'Availability equation',
      body: 'Available = on hand − reserved in every row. On hand includes physical saleable stock; reserved is a subset, not an additional quantity. In-transit supply is excluded.',
    },
    {
      heading: 'Movement reconciliation',
      body: 'Saleable returns add 180 units; stock-count and damage adjustments remove 180. Movement units are posted by warehouse timestamp, not sales recognition time.',
    },
    {
      heading: 'Valuation and risk',
      body: 'Stock value uses illustrative weighted-average cost, NPR 1,200 per unit. SKU health uses the sum across warehouses and SKU-specific reorder points, not warehouse-SKU counts.',
    },
  ],
};

export const AdminInventoryReportsPage: React.FC = () => <AdminReportSuiteView spec={INVENTORY_REPORT_SPEC} />;
