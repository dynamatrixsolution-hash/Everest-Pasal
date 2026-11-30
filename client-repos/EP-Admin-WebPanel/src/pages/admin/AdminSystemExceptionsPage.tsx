// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Security & Audit > System Exceptions
// Visual Source of Truth: media_1795925786362_db65471c.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Info,
  Eye,
  X,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface ExceptionIssueRow {
  id: string;
  signatureTitle: string;
  signatureSub: string;
  normalizedCode: string;
  serviceName: string;
  serviceEnvSub: string;
  environment: 'Production' | 'Staging';
  severity: 'High' | 'Medium' | 'Low';
  firstSeen: string;
  lastSeen: string;
  countImpactMain: string;
  occurrencesCount: number;
  requestsCount: number;
  affectedUsersText: string;
  state: 'Acknowledged' | 'Investigating' | 'New' | 'Resolved';
  ownerName: string;
  ownerRole: string;
  errorHeadline: string;
  stackLine1: string;
  stackLine2: string;
  stackLine3: string;
  dailyBuckets: { day: string; count: number }[];
  bucketFootnote: string;
}

const DAILY_EXCEPTIONS = [
  { day: '26 Oct', count: 10 },
  { day: '27 Oct', count: 14 },
  { day: '28 Oct', count: 16 },
  { day: '29 Oct', count: 22 },
  { day: '30 Oct', count: 18 },
  { day: '31 Oct', count: 26 },
  { day: '01 Nov*', count: 20 },
];

const INITIAL_ISSUES: ExceptionIssueRow[] = [
  {
    id: 'EXC-014',
    signatureTitle: 'EXC-014 · GatewayTimeout',
    signatureSub: 'Payment callback upstream timeout',
    normalizedCode: 'PAY-CB-504',
    serviceName: 'payments-api',
    serviceEnvSub: 'Payments · Production',
    environment: 'Production',
    severity: 'High',
    firstSeen: '26 Oct · 08:12',
    lastSeen: '01 Nov · 10:18',
    countImpactMain: '48 / 37',
    occurrencesCount: 48,
    requestsCount: 37,
    affectedUsersText: '9 distinct signed-in users',
    state: 'Acknowledged',
    ownerName: 'Sujan Maharjan',
    ownerRole: 'Platform Engineer',
    errorHeadline: 'GatewayTimeout: upstream response exceeded 5,000 ms',
    stackLine1: 'CallbackHandler.handle → PaymentGatewayClient.confirm',
    stackLine2: 'POST /api/payments/callback · HTTP 504 · Release 2026.10.30.2',
    stackLine3: 'Sample request REQ-NP-9032 · Trace TRC-NP-422 · Payload and headers omitted',
    dailyBuckets: [
      { day: '26', count: 3 },
      { day: '27', count: 4 },
      { day: '28', count: 5 },
      { day: '29', count: 8 },
      { day: '30', count: 6 },
      { day: '31', count: 12 },
      { day: '01', count: 10 },
    ],
    bucketFootnote:
      'Acknowledged at 10:21 by Sujan Maharjan. Reviewing provider latency and retry timing; no security incident is inferred.',
  },
  {
    id: 'EXC-011',
    signatureTitle: 'EXC-011 · NullStockLocation',
    signatureSub: 'Warehouse location mapping missing',
    normalizedCode: 'INV-LOC-422',
    serviceName: 'inventory-worker',
    serviceEnvSub: 'Inventory · Production',
    environment: 'Production',
    severity: 'Medium',
    firstSeen: '27 Oct · 14:28',
    lastSeen: '01 Nov · 10:03',
    countImpactMain: '18 / 14',
    occurrencesCount: 18,
    requestsCount: 14,
    affectedUsersText: 'Background sync worker (0 signed-in users)',
    state: 'Investigating',
    ownerName: 'Sujan Maharjan',
    ownerRole: 'Platform Engineer',
    errorHeadline: 'NullStockLocation: bin reference missing on inbound SKU sync',
    stackLine1: 'StockSyncJob.applyBatch → WarehouseBinResolver.lookup',
    stackLine2: 'Job queue inv.sync.nepal · Release 2026.10.30.2',
    stackLine3: 'Sample job JOB-INV-1103 · Trace TRC-NP-415 · Payload omitted',
    dailyBuckets: [
      { day: '26', count: 0 },
      { day: '27', count: 3 },
      { day: '28', count: 2 },
      { day: '29', count: 4 },
      { day: '30', count: 3 },
      { day: '31', count: 4 },
      { day: '01', count: 2 },
    ],
    bucketFootnote:
      'Investigating missing bin mappings on newly onboarded Kathmandu shelf slots.',
  },
  {
    id: 'EXC-009',
    signatureTitle: 'EXC-009 · SettlementParseError',
    signatureSub: 'Bank statement date format mismatch',
    normalizedCode: 'FIN-IMP-400',
    serviceName: 'finance-import',
    serviceEnvSub: 'Finance · Production',
    environment: 'Production',
    severity: 'Medium',
    firstSeen: '28 Oct · 09:04',
    lastSeen: '01 Nov · 08:52',
    countImpactMain: '12 / 10',
    occurrencesCount: 12,
    requestsCount: 10,
    affectedUsersText: '2 internal finance operators',
    state: 'New',
    ownerName: 'Unassigned',
    ownerRole: 'Owner needed',
    errorHeadline: 'SettlementParseError: unexpected BS/AD date column delimiter',
    stackLine1: 'StatementCsvParser.parseRow → DateNormalizer.toIsoNpt',
    stackLine2: 'POST /api/v1/admin/payments/reconciliation/import · HTTP 400',
    stackLine3: 'Sample request REQ-NP-8841 · Trace TRC-NP-398 · File contents omitted',
    dailyBuckets: [
      { day: '26', count: 0 },
      { day: '27', count: 0 },
      { day: '28', count: 2 },
      { day: '29', count: 3 },
      { day: '30', count: 2 },
      { day: '31', count: 3 },
      { day: '01', count: 2 },
    ],
    bucketFootnote:
      'Untriaged parser failure when importing manual CSV bank exports with mixed date formats.',
  },
  {
    id: 'EXC-008',
    signatureTitle: 'EXC-008 · CarrierTimeout',
    signatureSub: 'Delivery quote provider unavailable',
    normalizedCode: 'LOG-QT-503',
    serviceName: 'logistics-api',
    serviceEnvSub: 'Delivery · Production',
    environment: 'Production',
    severity: 'Medium',
    firstSeen: '29 Oct · 11:17',
    lastSeen: '01 Nov · 09:40',
    countImpactMain: '10 / 8',
    occurrencesCount: 10,
    requestsCount: 8,
    affectedUsersText: '3 signed-in checkout users',
    state: 'Investigating',
    ownerName: 'Kiran Shrestha',
    ownerRole: 'Backend Engineer',
    errorHeadline: 'CarrierTimeout: regional courier rate endpoint timed out after 3,000 ms',
    stackLine1: 'ShippingQuoteService.fetchRates → RegionalCourierAdapter.quote',
    stackLine2: 'POST /api/shipping/quote · Fallback rate table used',
    stackLine3: 'Sample request REQ-NP-8910 · Trace TRC-NP-404 · Payload omitted',
    dailyBuckets: [
      { day: '26', count: 0 },
      { day: '27', count: 0 },
      { day: '28', count: 0 },
      { day: '29', count: 3 },
      { day: '30', count: 2 },
      { day: '31', count: 3 },
      { day: '01', count: 2 },
    ],
    bucketFootnote:
      'Fallback zone rate table served automatically while Kiran reviews courier timeout settings.',
  },
  {
    id: 'EXC-006',
    signatureTitle: 'EXC-006 · SearchIndexUnavailable',
    signatureSub: 'Catalog read index connection failure',
    normalizedCode: 'CAT-IDX-503',
    serviceName: 'search-api',
    serviceEnvSub: 'Catalog · Production',
    environment: 'Production',
    severity: 'High',
    firstSeen: '30 Oct · 07:31',
    lastSeen: '31 Oct · 19:05',
    countImpactMain: '9 / 7',
    occurrencesCount: 9,
    requestsCount: 7,
    affectedUsersText: '0 signed-in users (read replica failover)',
    state: 'Resolved',
    ownerName: 'Kiran Shrestha',
    ownerRole: 'Backend Engineer',
    errorHeadline: 'SearchIndexUnavailable: replica pool exhausted during re-index',
    stackLine1: 'CatalogSearchRouter.query → ReadIndexPool.acquire',
    stackLine2: 'GET /api/products/search · Resolved in Release 2026.10.31.1',
    stackLine3: 'Sample request REQ-NP-8612 · Trace TRC-NP-361 · Payload omitted',
    dailyBuckets: [
      { day: '26', count: 0 },
      { day: '27', count: 0 },
      { day: '28', count: 0 },
      { day: '29', count: 0 },
      { day: '30', count: 5 },
      { day: '31', count: 4 },
      { day: '01', count: 0 },
    ],
    bucketFootnote:
      'Resolved on 31 Oct via connection pool cap adjustment; zero occurrences on 01 Nov.',
  },
  {
    id: 'EXC-003',
    signatureTitle: 'EXC-003 · InvalidFixtureFormat',
    signatureSub: 'Import test fixture schema mismatch',
    normalizedCode: 'CAT-STG-422',
    serviceName: 'catalog-import',
    serviceEnvSub: 'Catalog · Staging',
    environment: 'Staging',
    severity: 'Low',
    firstSeen: '31 Oct · 13:42',
    lastSeen: '31 Oct · 14:07',
    countImpactMain: '6 / 4',
    occurrencesCount: 6,
    requestsCount: 4,
    affectedUsersText: 'QA test account only (Staging)',
    state: 'Resolved',
    ownerName: 'Asha Tamang',
    ownerRole: 'QA Engineer',
    errorHeadline: 'InvalidFixtureFormat: staging product import fixture missing unit_code',
    stackLine1: 'BulkProductImporter.validateSchema → StagingFixtureRunner',
    stackLine2: 'Staging environment · Release 2026.11.01-rc1',
    stackLine3: 'Sample request REQ-STG-114 · Payload omitted',
    dailyBuckets: [
      { day: '26', count: 0 },
      { day: '27', count: 0 },
      { day: '28', count: 0 },
      { day: '29', count: 0 },
      { day: '30', count: 0 },
      { day: '31', count: 6 },
      { day: '01', count: 0 },
    ],
    bucketFootnote:
      'Staging QA fixture updated by Asha Tamang; production unaffected.',
  },
];

export const AdminSystemExceptionsPage: React.FC = () => {
  const [issues, setIssues] = useState<ExceptionIssueRow[]>(INITIAL_ISSUES);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('26 Oct–01 Nov 2026');
  const [serviceFilter, setServiceFilter] = useState('All services');
  const [envFilter, setEnvFilter] = useState('All environments');
  const [severityFilter, setSeverityFilter] = useState('All severities');
  const [stateFilter, setStateFilter] = useState('All states');

  const [selectedId, setSelectedId] = useState('EXC-014');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [ownerSelect, setOwnerSelect] = useState('Sujan Maharjan');
  const [occurrencesModalOpen, setOccurrencesModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/security-audit/system-exceptions')
      .then((res: any) => {
        const list = res?.records || res?.data?.records;
        if (Array.isArray(list) && list.length > 0) setIssues(list);
      })
      .catch(() => {});
  }, []);

  const persist = (next: ExceptionIssueRow[]) => {
    setIssues(next);
    ApiClient.post('/api/v1/admin/security-audit/system-exceptions', { records: next }).catch(() => {});
  };

  const filteredIssues = useMemo(() => {
    return issues.filter((iss) => {
      if (serviceFilter !== 'All services' && iss.serviceName !== serviceFilter) return false;
      if (envFilter !== 'All environments' && iss.environment !== envFilter) return false;
      if (severityFilter !== 'All severities' && iss.severity !== severityFilter) return false;
      if (stateFilter !== 'All states' && iss.state !== stateFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${iss.id} ${iss.signatureTitle} ${iss.signatureSub} ${iss.serviceName} ${iss.normalizedCode} ${iss.ownerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [issues, serviceFilter, envFilter, severityFilter, stateFilter, searchQuery]);

  const selectedIssue = useMemo(() => {
    return (
      filteredIssues.find((i) => i.id === selectedId) ||
      issues.find((i) => i.id === selectedId) ||
      INITIAL_ISSUES[0]
    );
  }, [filteredIssues, issues, selectedId]);

  const resetFilters = () => {
    setSearchQuery('');
    setDateRange('26 Oct–01 Nov 2026');
    setServiceFilter('All services');
    setEnvFilter('All environments');
    setSeverityFilter('All severities');
    setStateFilter('All states');
  };

  const handleAcknowledge = () => {
    const next = issues.map((iss) =>
      iss.id === selectedIssue.id
        ? {
            ...iss,
            state: 'Acknowledged' as const,
            ownerName: iss.ownerName === 'Unassigned' ? 'Sujan Maharjan' : iss.ownerName,
            ownerRole: iss.ownerName === 'Unassigned' ? 'Platform Engineer' : iss.ownerRole,
          }
        : iss
    );
    persist(next);
    showToast(`Exception ${selectedIssue.id} acknowledged.`);
  };

  const handleConfirmOwner = () => {
    const roleMap: Record<string, string> = {
      'Sujan Maharjan': 'Platform Engineer',
      'Kiran Shrestha': 'Backend Engineer',
      'Asha Tamang': 'QA Engineer',
    };
    const next = issues.map((iss) =>
      iss.id === selectedIssue.id
        ? {
            ...iss,
            ownerName: ownerSelect,
            ownerRole: roleMap[ownerSelect] || 'Platform Engineer',
            state: iss.state === 'New' ? ('Investigating' as const) : iss.state,
          }
        : iss
    );
    persist(next);
    setAssignModalOpen(false);
    showToast(`Owner ${ownerSelect} assigned to ${selectedIssue.id}.`);
  };

  const handleExport = () => {
    openExportDialog({
      title: 'System Exceptions — Grouped Application Signatures',
      subtitle: `${dateRange} · Sanitized operational evidence · NPT`,
      filename: 'everest-pasal-system-exceptions',
      headers: ['Exception ID', 'Signature', 'Service / Env', 'Severity', 'First / Last Seen', 'Count / Impact', 'State', 'Owner'],
      rows: filteredIssues.map((i) => [
        i.id,
        `${i.signatureTitle} (${i.signatureSub})`,
        `${i.serviceName} (${i.serviceEnvSub})`,
        i.severity,
        `${i.firstSeen} → ${i.lastSeen}`,
        `${i.countImpactMain} occurrences/requests`,
        i.state,
        i.ownerName,
      ]),
    });
  };

  const renderSeverityPill = (sev: ExceptionIssueRow['severity']) => {
    const map = {
      High: { bg: '#FEF2F2', color: '#B91C1C' },
      Medium: { bg: '#FFFBEB', color: '#B45309' },
      Low: { bg: '#F1F5F9', color: '#475569' },
    }[sev];
    return (
      <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: map.bg, color: map.color }}>
        {sev}
      </span>
    );
  };

  const renderStatePill = (st: ExceptionIssueRow['state']) => {
    const map = {
      Acknowledged: { bg: '#EFF6FF', color: '#1D4ED8' },
      Investigating: { bg: '#EFF6FF', color: '#1D4ED8' },
      New: { bg: '#F1F5F9', color: '#334155' },
      Resolved: { bg: '#ECFDF5', color: '#047857' },
    }[st];
    return (
      <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: map.bg, color: map.color }}>
        {st}
      </span>
    );
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '10px 16px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 500,
            zIndex: 120,
            boxShadow: '0 10px 25px rgba(15,23,42,0.25)',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#0F172A' }}>
            System Exceptions
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Monitor grouped application failures, request impact and operational investigations. Exceptions are not automatically security incidents.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '8px 15px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#1E293B',
            cursor: 'pointer',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <Download size={14} />
          Export issues
        </button>
      </div>

      {/* Reference Time */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748B', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
        <span>Reference time · 01 Nov 2026, 10:30 NPT (UTC+05:45)</span>
        <span>Nepal marketplace · 26 Oct–01 Nov 2026</span>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7px 12px',
            minWidth: '245px',
            flex: '0 1 275px',
          }}
        >
          <Search size={14} color="#94A3B8" />
          <input
            type="text"
            placeholder="Search signature, issue or request ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '12px', color: '#0F172A', fontFamily: "'Poppins', sans-serif" }}
          />
        </div>

        <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="26 Oct–01 Nov 2026">26 Oct–01 Nov 2026</option>
          <option value="Last 24 hours">Last 24 hours</option>
          <option value="Last 30 days">Last 30 days</option>
        </select>

        <select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All services">All services</option>
          <option value="payments-api">payments-api</option>
          <option value="inventory-worker">inventory-worker</option>
          <option value="finance-import">finance-import</option>
          <option value="logistics-api">logistics-api</option>
          <option value="search-api">search-api</option>
          <option value="catalog-import">catalog-import</option>
        </select>

        <select value={envFilter} onChange={(e) => setEnvFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All environments">All environments</option>
          <option value="Production">Production</option>
          <option value="Staging">Staging</option>
        </select>

        <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All severities">All severities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All states">All states</option>
          <option value="New">New</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="Investigating">Investigating</option>
          <option value="Resolved">Resolved</option>
        </select>

        <button type="button" onClick={resetFilters} style={{ background: 'none', border: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: '4px 6px', fontFamily: "'Poppins', sans-serif" }}>
          Reset filters
        </button>
      </div>

      {/* 4-Column KPI Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '18px 24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '16px',
        }}
      >
        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Grouped exception signatures</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>17</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>14 production · 3 staging grouped issues</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Exception occurrences · 7 days</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>126</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>118 request-linked · 8 background events</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Distinct affected requests</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>94</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>A request can produce several occurrences</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>High-severity issues</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.15 }}>4</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Operational impact, not security classification</div>
        </div>
      </div>

      {/* Two-Column Charts / Investigation Health Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(290px, 1fr)', gap: '16px', marginBottom: '18px' }}>
        {/* Left: Exception Occurrence Trend */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Exception occurrence trend</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '8px' }}>
            Daily occurrences · All environments · NPT
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '11px', marginBottom: '16px' }}>
            <span style={{ color: '#0B4EA2', fontWeight: 600 }}>● All exception occurrences · 126</span>
            <span style={{ color: '#94A3B8' }}>*Through 10:30 NPT</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'stretch', gap: '10px', height: '140px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '10px', color: '#94A3B8', paddingBottom: '22px', width: '22px' }}>
              <span>30</span>
              <span>15</span>
              <span>0</span>
            </div>

            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', alignItems: 'end', borderBottom: '1px solid #F1F5F9', paddingBottom: '6px' }}>
              {DAILY_EXCEPTIONS.map((d) => {
                const h = Math.round((d.count / 30) * 96);
                return (
                  <div key={d.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748B', marginBottom: '4px', fontWeight: 500 }}>{d.count}</div>
                    <div style={{ height: '100px', display: 'flex', alignItems: 'flex-end' }}>
                      <div style={{ width: '24px', height: `${h}px`, backgroundColor: '#0B4EA2', borderRadius: '3px 3px 0 0' }} />
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '6px' }}>{d.day}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Investigation Health */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Investigation health</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              17 grouped issues · Snapshot at 10:30 NPT
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>New / untriaged</div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>7 issues</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>Acknowledged / investigating</div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>6 issues</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>Resolved</div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>4 issues</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>Affected signed-in users</div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>12 distinct users</div>
              </div>
            </div>
          </div>

          <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5, marginTop: '14px' }}>
            Users, requests and occurrences are separate measures. Anonymous requests and background jobs may not have a user identity.
          </div>
        </div>
      </div>

      {/* Grouped Application Exceptions Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden', marginBottom: '18px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Grouped application exceptions</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            17 signatures · Grouped by service + environment + normalized stack
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                <th style={{ padding: '11px 20px' }}>Exception ID / Signature</th>
                <th style={{ padding: '11px 14px' }}>Service / Environment</th>
                <th style={{ padding: '11px 14px' }}>Severity</th>
                <th style={{ padding: '11px 14px' }}>First / Last Seen (NPT)</th>
                <th style={{ padding: '11px 14px' }}>Count / Impact</th>
                <th style={{ padding: '11px 14px' }}>Investigation State</th>
                <th style={{ padding: '11px 14px' }}>Owner</th>
                <th style={{ padding: '11px 20px' }}>Detail</th>
              </tr>
            </thead>
            <tbody>
              {filteredIssues.map((iss) => {
                const isSelected = iss.id === selectedIssue.id;
                return (
                  <tr
                    key={iss.id}
                    onClick={() => setSelectedId(iss.id)}
                    style={{ backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF', borderBottom: '1px solid #F1F5F9', cursor: 'pointer' }}
                  >
                    <td style={{ padding: '13px 20px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{iss.signatureTitle}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{iss.signatureSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{iss.serviceName}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{iss.serviceEnvSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>{renderSeverityPill(iss.severity)}</td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{iss.firstSeen}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{iss.lastSeen}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{iss.countImpactMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Occurrences / requests</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>{renderStatePill(iss.state)}</td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{iss.ownerName}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{iss.ownerRole}</div>
                    </td>
                    <td style={{ padding: '13px 20px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(iss.id);
                          setOccurrencesModalOpen(true);
                        }}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', padding: 0, fontSize: '12px', fontWeight: 600, color: '#0B4EA2', cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
                      >
                        <Eye size={13} />
                        View issue
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748B' }}>
          <span>Showing 1–{filteredIssues.length} of 17 · 6 per page</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button type="button" style={{ padding: '5px 11px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', color: '#475569', cursor: 'pointer' }}>Previous</button>
            <span style={{ padding: '4px 10px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#0B4EA2', fontWeight: 700, fontSize: '11.5px' }}>1</span>
            <span>of 3</span>
            <button type="button" style={{ padding: '5px 11px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', color: '#0F172A', fontWeight: 600, cursor: 'pointer' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Bottom Two-Column Issue Detail & Occurrences */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(290px, 1fr)', gap: '16px', marginBottom: '16px' }}>
        {/* Left: Selected Issue */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
            Selected issue · {selectedIssue.id}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '12px' }}>
            {selectedIssue.signatureTitle.split('·')[1]?.trim()} · {selectedIssue.serviceName} · {selectedIssue.environment} · Normalized signature {selectedIssue.normalizedCode}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
            <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: '#FEF2F2', color: '#B91C1C' }}>
              {selectedIssue.severity} · Operational
            </span>
            {renderStatePill(selectedIssue.state)}
            <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 500, backgroundColor: '#F1F5F9', color: '#334155' }}>
              Owner: {selectedIssue.ownerName}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))', gap: '14px', marginBottom: '14px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Occurrences / requests</div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                {selectedIssue.occurrencesCount} events / {selectedIssue.requestsCount} distinct requests
              </div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Affected users</div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{selectedIssue.affectedUsersText}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>First / last seen</div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                {selectedIssue.firstSeen.replace(' · ', ' ')} / {selectedIssue.lastSeen.replace(' · ', ' ')}
              </div>
            </div>
          </div>

          {/* Sanitized Stack Card */}
          <div
            style={{
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '13px 15px',
              marginBottom: '16px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>
              {selectedIssue.errorHeadline}
            </div>
            <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.55 }}>
              <div>{selectedIssue.stackLine1}</div>
              <div>{selectedIssue.stackLine2}</div>
              <div>{selectedIssue.stackLine3}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setOccurrencesModalOpen(true)}
              style={{ padding: '7px 15px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
            >
              View occurrences
            </button>
            <button
              type="button"
              onClick={() => setAssignModalOpen(true)}
              style={{ padding: '7px 14px', borderRadius: '7px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#0F172A', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
            >
              Assign owner
            </button>
            <button
              type="button"
              onClick={handleAcknowledge}
              style={{ padding: '7px 14px', borderRadius: '7px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#0F172A', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
            >
              Acknowledge
            </button>
          </div>
        </div>

        {/* Right: Selected Issue Occurrences Chart */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Selected issue · occurrences</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '8px' }}>
              {selectedIssue.occurrencesCount} occurrences · Daily buckets, oldest to newest
            </div>
            <div style={{ fontSize: '11px', color: '#0B4EA2', fontWeight: 600, marginBottom: '16px' }}>
              ● {selectedIssue.id} only · 26 Oct–01 Nov NPT
            </div>

            <div style={{ display: 'flex', alignItems: 'stretch', gap: '8px', height: '132px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '10px', color: '#94A3B8', paddingBottom: '20px', width: '18px' }}>
                <span>14</span>
                <span>7</span>
                <span>0</span>
              </div>

              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', alignItems: 'end', borderBottom: '1px solid #F1F5F9', paddingBottom: '5px' }}>
                {selectedIssue.dailyBuckets.map((b) => {
                  const h = Math.max(b.count > 0 ? 8 : 2, Math.round((b.count / 14) * 90));
                  return (
                    <div key={b.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ fontSize: '9.5px', color: '#64748B', marginBottom: '3px' }}>{b.count}</div>
                      <div style={{ height: '92px', display: 'flex', alignItems: 'flex-end' }}>
                        <div style={{ width: '20px', height: `${h}px`, backgroundColor: b.count > 0 ? '#0B4EA2' : '#E2E8F0', borderRadius: '3px 3px 0 0' }} />
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748B', marginTop: '5px' }}>{b.day}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5, marginTop: '12px' }}>
            {selectedIssue.bucketFootnote}
          </div>
        </div>
      </div>

      {/* Bottom Info Banner */}
      <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
        <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
            Sanitized operational evidence only
          </div>
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            Routine exceptions are not confirmed breaches. Request headers, payloads and credentials are omitted; this view provides no restart, clear-all or destructive system controls.
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#94A3B8', paddingTop: '4px', flexWrap: 'wrap', gap: '8px' }}>
        <span>Illustrative data · Private details masked · Static controls only · All times NPT</span>
        <span>Everest Pasal / Security &amp; Audit</span>
      </div>

      {/* Assign Owner Modal */}
      {assignModalOpen && (
        <div
          onClick={() => setAssignModalOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', width: '100%', maxWidth: '420px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>Assign Owner · {selectedIssue.id}</div>
              <button type="button" onClick={() => setAssignModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '6px' }}>Engineering owner</label>
            <select
              value={ownerSelect}
              onChange={(e) => setOwnerSelect(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginBottom: '18px', fontFamily: "'Poppins', sans-serif" }}
            >
              <option value="Sujan Maharjan">Sujan Maharjan · Platform Engineer</option>
              <option value="Kiran Shrestha">Kiran Shrestha · Backend Engineer</option>
              <option value="Asha Tamang">Asha Tamang · QA Engineer</option>
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setAssignModalOpen(false)} style={{ padding: '8px 14px', borderRadius: '7px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="button" onClick={handleConfirmOwner} style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Save owner
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Occurrences Modal */}
      {occurrencesModalOpen && (
        <div
          onClick={() => setOccurrencesModalOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', width: '100%', maxWidth: '540px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>{selectedIssue.signatureTitle}</div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>Normalized signature {selectedIssue.normalizedCode}</div>
              </div>
              <button type="button" onClick={() => setOccurrencesModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px', fontSize: '12px', lineHeight: 1.6, marginBottom: '16px' }}>
              <div><strong>Headline:</strong> {selectedIssue.errorHeadline}</div>
              <div><strong>Call path:</strong> {selectedIssue.stackLine1}</div>
              <div><strong>Endpoint / runtime:</strong> {selectedIssue.stackLine2}</div>
              <div><strong>Sample trace:</strong> {selectedIssue.stackLine3}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setOccurrencesModalOpen(false)} style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
