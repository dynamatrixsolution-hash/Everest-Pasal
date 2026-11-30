// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Security & Audit > Audit Logs
// Visual Source of Truth: media_1795925786361_37f5caf8.jpg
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
import { useRouter } from '../../router/index.js';

interface AuditLedgerEvent {
  id: string;
  timeShort: string;
  timeFull: string;
  actorName: string;
  actorCode: string;
  actorRole: string;
  actorCategory: 'Human administrators' | 'Service identities';
  module: string;
  actionSummary: string;
  eventSummaryLine: string;
  targetId: string;
  targetSub: string;
  targetVersion: string;
  maskedIp: string;
  sourceLabel: string;
  outcome: 'Completed' | 'Denied' | 'Attempted';
  executionDetail: string;
  correlationId: string;
  correlationSub: string;
  reasonRef: string;
  linkedChangeId?: string;
  sourceFootnote: string;
}

const INITIAL_AUDIT_LEDGER: AuditLedgerEvent[] = [
  {
    id: 'AUD-261101-0842',
    timeShort: '01 Nov · 10:12:34',
    timeFull: '01 Nov 2026, 10:12:34 NPT',
    actorName: 'Anita Shrestha',
    actorCode: 'ADM-014',
    actorRole: 'Catalog Admin',
    actorCategory: 'Human administrators',
    module: 'Product & Catalog',
    actionSummary: 'Update product · Completed',
    eventSummaryLine: 'Product record updated successfully',
    targetId: 'PRD-10482',
    targetSub: 'Himalayan tea · 250 g',
    targetVersion: 'PRD-10482 · v18 → v19',
    maskedIp: '203.0.113.**',
    sourceLabel: 'Admin web · Kathmandu',
    outcome: 'Completed',
    executionDetail: 'Completed · 2 fields changed',
    correlationId: 'COR-NP-7F2A',
    correlationSub: 'COR-NP-7F2A',
    reasonRef: 'Price review · CAT-318',
    linkedChangeId: 'CHG-261101-019',
    sourceFootnote:
      'Source: admin web · Kathmandu · 203.0.113.** · Linked change CHG-261101-019 records the committed values; this ledger preserves the event context.',
  },
  {
    id: 'AUD-261101-0841',
    timeShort: '01 Nov · 10:08:17',
    timeFull: '01 Nov 2026, 10:08:17 NPT',
    actorName: 'Bikash Rai',
    actorCode: 'ADM-009',
    actorRole: 'Finance Admin',
    actorCategory: 'Human administrators',
    module: 'Finance & Settlements',
    actionSummary: 'Update settlement note',
    eventSummaryLine: 'Settlement reconciliation note updated',
    targetId: 'SET-261031-208',
    targetSub: 'Himalayan Home',
    targetVersion: 'SET-261031-208 · v6 → v7',
    maskedIp: '198.51.100.**',
    sourceLabel: 'Admin web · Lalitpur',
    outcome: 'Completed',
    executionDetail: 'Completed · 1 field changed',
    correlationId: 'COR-NP-7F29',
    correlationSub: 'COR-NP-7F29',
    reasonRef: 'Bank reference matched · FIN-204',
    linkedChangeId: 'CHG-261101-018',
    sourceFootnote:
      'Source: admin web · Lalitpur · 198.51.100.** · Linked change CHG-261101-018 records the committed settlement note revision.',
  },
  {
    id: 'AUD-261101-0840',
    timeShort: '01 Nov · 10:05:42',
    timeFull: '01 Nov 2026, 10:05:42 NPT',
    actorName: 'Prakash Karki',
    actorCode: 'ADM-021',
    actorRole: 'Operations Admin',
    actorCategory: 'Human administrators',
    module: 'User & Access',
    actionSummary: 'Attempt role update',
    eventSummaryLine: 'Restricted role update denied by RBAC policy',
    targetId: 'ADM-022',
    targetSub: 'Restricted role assignment',
    targetVersion: 'ADM-022 · Unchanged',
    maskedIp: '203.0.113.**',
    sourceLabel: 'Admin web · Pokhara',
    outcome: 'Denied',
    executionDetail: 'Denied · No record mutation',
    correlationId: 'COR-NP-7F28',
    correlationSub: 'COR-NP-7F28',
    reasonRef: 'RBAC policy check · SEC-261101-004',
    sourceFootnote:
      'Source: admin web · Pokhara · 203.0.113.** · Denied by role policy; no committed version exists in Data Change History.',
  },
  {
    id: 'AUD-261101-0839',
    timeShort: '01 Nov · 10:03:08',
    timeFull: '01 Nov 2026, 10:03:08 NPT',
    actorName: 'svc-inventory-sync',
    actorCode: 'SVC-INV-01',
    actorRole: 'Service Identity',
    actorCategory: 'Service identities',
    module: 'Inventory',
    actionSummary: 'Update stock quantity',
    eventSummaryLine: 'Automated goods-received stock sync completed',
    targetId: 'SKU-TEA-250',
    targetSub: 'Kathmandu warehouse',
    targetVersion: 'SKU-TEA-250 · v41 → v42',
    maskedIp: '10.20.*.*',
    sourceLabel: 'Internal job · Scheduler',
    outcome: 'Completed',
    executionDetail: 'Completed · Quantity 120 → 144',
    correlationId: 'COR-NP-7F27',
    correlationSub: 'COR-NP-7F27',
    reasonRef: 'Goods received sync · GRN-KTM-1101-06',
    linkedChangeId: 'CHG-261101-017',
    sourceFootnote:
      'Source: internal job · Scheduler · 10.20.*.* · Linked change CHG-261101-017 records the committed stock increment.',
  },
  {
    id: 'AUD-261101-0838',
    timeShort: '01 Nov · 09:58:51',
    timeFull: '01 Nov 2026, 09:58:51 NPT',
    actorName: 'Rajesh Sharma',
    actorCode: 'ADM-001',
    actorRole: 'Super Admin',
    actorCategory: 'Human administrators',
    module: 'Reports & Analytics',
    actionSummary: 'Request report export',
    eventSummaryLine: 'Report export job queued and awaiting completion',
    targetId: 'RPT-SALES-1031',
    targetSub: 'October sales summary',
    targetVersion: 'RPT-SALES-1031 · Snapshot job',
    maskedIp: '203.0.113.**',
    sourceLabel: 'Admin web · Kathmandu',
    outcome: 'Attempted',
    executionDetail: 'Attempted · Export worker running',
    correlationId: 'COR-NP-7F26',
    correlationSub: 'COR-NP-7F26 · Pending',
    reasonRef: 'Monthly close review · RPT-1031',
    sourceFootnote:
      'Source: admin web · Kathmandu · 203.0.113.** · Export job queued at snapshot; no record mutation occurs on read-only exports.',
  },
  {
    id: 'AUD-261101-0837',
    timeShort: '01 Nov · 09:54:20',
    timeFull: '01 Nov 2026, 09:54:20 NPT',
    actorName: 'Nisha Gurung',
    actorCode: 'ADM-018',
    actorRole: 'Support Admin',
    actorCategory: 'Human administrators',
    module: 'Support Management',
    actionSummary: 'Update case category',
    eventSummaryLine: 'Customer support case reclassified to refund workflow',
    targetId: 'CT-261101-014',
    targetSub: 'Delivery → Refund',
    targetVersion: 'CT-261101-014 · v3 → v4',
    maskedIp: '198.51.100.**',
    sourceLabel: 'Admin web · Bhaktapur',
    outcome: 'Completed',
    executionDetail: 'Completed · 1 updated, 1 removed',
    correlationId: 'COR-NP-7F25',
    correlationSub: 'COR-NP-7F25',
    reasonRef: 'Case reclassification · SUP-118',
    linkedChangeId: 'CHG-261101-016',
    sourceFootnote:
      'Source: admin web · Bhaktapur · 198.51.100.** · Linked change CHG-261101-016 records the category update and tag removal.',
  },
  {
    id: 'AUD-261101-0836',
    timeShort: '01 Nov · 09:47:09',
    timeFull: '01 Nov 2026, 09:47:09 NPT',
    actorName: 'Anita Shrestha',
    actorCode: 'ADM-014',
    actorRole: 'Catalog Admin',
    actorCategory: 'Human administrators',
    module: 'Vendor Management',
    actionSummary: 'View vendor profile',
    eventSummaryLine: 'Vendor profile read recorded for catalog verification',
    targetId: 'VEN-00318',
    targetSub: 'Koshi Organics',
    targetVersion: 'VEN-00318 · v9 (read-only)',
    maskedIp: '203.0.113.**',
    sourceLabel: 'Admin web · Kathmandu',
    outcome: 'Completed',
    executionDetail: 'Completed · Read-only access',
    correlationId: 'COR-NP-7F24',
    correlationSub: 'COR-NP-7F24 · Read only',
    reasonRef: 'Catalog supplier audit · VEN-318',
    sourceFootnote:
      'Source: admin web · Kathmandu · 203.0.113.** · Read-only inspection completed; no fields were altered.',
  },
];

export const AdminAuditPage: React.FC = () => {
  const { navigate } = useRouter();

  const [ledger, setLedger] = useState<AuditLedgerEvent[]>(INITIAL_AUDIT_LEDGER);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('26 Oct–01 Nov 2026');
  const [moduleFilter, setModuleFilter] = useState('All modules');
  const [actorFilter, setActorFilter] = useState('All actors');
  const [outcomeFilter, setOutcomeFilter] = useState('All outcomes');
  const [selectedId, setSelectedId] = useState<string>('AUD-261101-0842');
  const [contextModalEvent, setContextModalEvent] = useState<AuditLedgerEvent | null>(null);

  useEffect(() => {
    ApiClient.get('/api/v1/admin/security-audit/audit-logs')
      .then((res: any) => {
        const list = res?.records || res?.data?.records;
        if (Array.isArray(list) && list.length > 0) setLedger(list);
      })
      .catch(() => {});
  }, []);

  const filteredEvents = useMemo(() => {
    return ledger.filter((ev) => {
      if (moduleFilter !== 'All modules' && ev.module !== moduleFilter) return false;
      if (actorFilter !== 'All actors') {
        if (actorFilter === 'Human administrators' || actorFilter === 'Service identities') {
          if (ev.actorCategory !== actorFilter) return false;
        } else if (ev.actorName !== actorFilter) {
          return false;
        }
      }
      if (outcomeFilter !== 'All outcomes' && ev.outcome !== outcomeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${ev.id} ${ev.actorName} ${ev.actorCode} ${ev.module} ${ev.targetId} ${ev.targetSub} ${ev.correlationId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [ledger, moduleFilter, actorFilter, outcomeFilter, searchQuery]);

  const selectedEvent = useMemo(() => {
    return (
      filteredEvents.find((e) => e.id === selectedId) ||
      ledger.find((e) => e.id === selectedId) ||
      INITIAL_AUDIT_LEDGER[0]
    );
  }, [filteredEvents, ledger, selectedId]);

  const resetFilters = () => {
    setSearchQuery('');
    setDateRange('26 Oct–01 Nov 2026');
    setModuleFilter('All modules');
    setActorFilter('All actors');
    setOutcomeFilter('All outcomes');
  };

  const handleExport = () => {
    openExportDialog({
      title: 'Audit Logs — Administrative Event Ledger',
      subtitle: `${dateRange} · Nepal marketplace · NPT (UTC+05:45)`,
      filename: 'everest-pasal-audit-ledger',
      headers: ['Event ID', 'Time (NPT)', 'Actor', 'Role', 'Module', 'Action', 'Target', 'Masked IP', 'Outcome', 'Correlation ID'],
      rows: filteredEvents.map((e) => [
        e.id,
        e.timeShort,
        e.actorName,
        e.actorRole,
        e.module,
        e.actionSummary,
        `${e.targetId} (${e.targetSub})`,
        e.maskedIp,
        e.outcome,
        e.correlationId,
      ]),
    });
  };

  const renderOutcomePill = (outcome: AuditLedgerEvent['outcome']) => {
    const map: Record<AuditLedgerEvent['outcome'], { bg: string; color: string }> = {
      Completed: { bg: '#ECFDF5', color: '#047857' },
      Denied: { bg: '#FEF2F2', color: '#B91C1C' },
      Attempted: { bg: '#FFFBEB', color: '#B45309' },
    };
    const st = map[outcome];
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 10px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: st.bg,
          color: st.color,
        }}
      >
        {outcome}
      </span>
    );
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '12px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#0F172A' }}>
            Audit Logs
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Trace administrative and service events across the marketplace. Audit records are read-only and retained as evidence.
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
          Export ledger
        </button>
      </div>

      {/* Reference Time Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '11.5px',
          color: '#64748B',
          marginBottom: '14px',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <span>Reference time · 01 Nov 2026, 10:30 NPT (UTC+05:45)</span>
        <span>Nepal marketplace · 26 Oct–01 Nov 2026</span>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7px 12px',
            minWidth: '250px',
            flex: '0 1 275px',
          }}
        >
          <Search size={14} color="#94A3B8" />
          <input
            type="text"
            placeholder="Search event, target or correlation ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              width: '100%',
              fontSize: '12px',
              color: '#0F172A',
              fontFamily: "'Poppins', sans-serif",
            }}
          />
        </div>

        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7px 12px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
            cursor: 'pointer',
          }}
        >
          <option value="26 Oct–01 Nov 2026">26 Oct–01 Nov 2026</option>
          <option value="Last 24 hours">Last 24 hours</option>
          <option value="Last 30 days">Last 30 days</option>
        </select>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7px 12px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
            cursor: 'pointer',
          }}
        >
          <option value="All modules">All modules</option>
          <option value="Product & Catalog">Product &amp; Catalog</option>
          <option value="Finance & Settlements">Finance &amp; Settlements</option>
          <option value="User & Access">User &amp; Access</option>
          <option value="Inventory">Inventory</option>
          <option value="Reports & Analytics">Reports &amp; Analytics</option>
          <option value="Support Management">Support Management</option>
          <option value="Vendor Management">Vendor Management</option>
        </select>

        <select
          value={actorFilter}
          onChange={(e) => setActorFilter(e.target.value)}
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7px 12px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
            cursor: 'pointer',
          }}
        >
          <option value="All actors">All actors</option>
          <option value="Human administrators">Human administrators</option>
          <option value="Service identities">Service identities</option>
          <option value="Anita Shrestha">Anita Shrestha</option>
          <option value="Bikash Rai">Bikash Rai</option>
          <option value="Prakash Karki">Prakash Karki</option>
          <option value="Rajesh Sharma">Rajesh Sharma</option>
          <option value="Nisha Gurung">Nisha Gurung</option>
          <option value="svc-inventory-sync">svc-inventory-sync</option>
        </select>

        <select
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value)}
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7px 12px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
            cursor: 'pointer',
          }}
        >
          <option value="All outcomes">All outcomes</option>
          <option value="Completed">Completed</option>
          <option value="Denied">Denied</option>
          <option value="Attempted">Attempted</option>
        </select>

        <button
          type="button"
          onClick={resetFilters}
          style={{
            background: 'none',
            border: 'none',
            color: '#0B4EA2',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            padding: '4px 6px',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          Reset filters
        </button>
      </div>

      {/* 4-Column KPI Summary Card */}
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
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
            Recorded events · 7 days
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>
            12,486
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>
            Human and service activity, not unique users
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
            Completed events
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>
            11,932
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>
            Includes reads and 2,846 committed changes
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
            Denied actions
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.15 }}>
            186
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>
            Policy prevented the requested operation
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
            Attempted · not completed
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>
            368
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>
            No completed outcome recorded at snapshot
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div
        style={{
          backgroundColor: '#EFF6FF',
          border: '1px solid #DBEAFE',
          borderRadius: '10px',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
          marginBottom: '18px',
        }}
      >
        <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
            Outcomes describe execution, not record mutations
          </div>
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            Completed reads do not change data. Attempted or denied actions are not committed changes and do not appear in Data Change History.
          </div>
        </div>
      </div>

      {/* Main Administrative Event Ledger Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          overflow: 'hidden',
          marginBottom: '18px',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
            Administrative event ledger
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            12,486 events · All actors · Newest first · Selected event highlighted
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr
                style={{
                  backgroundColor: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0',
                  fontSize: '10.5px',
                  fontWeight: 700,
                  color: '#64748B',
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                }}
              >
                <th style={{ padding: '11px 20px' }}>Event ID / Time (NPT)</th>
                <th style={{ padding: '11px 14px' }}>Actor / Role</th>
                <th style={{ padding: '11px 14px' }}>Module / Action</th>
                <th style={{ padding: '11px 14px' }}>Target Record</th>
                <th style={{ padding: '11px 14px' }}>Masked IP / Source</th>
                <th style={{ padding: '11px 14px' }}>Outcome</th>
                <th style={{ padding: '11px 20px' }}>Detail / Correlation</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((ev) => {
                const isSelected = ev.id === selectedEvent.id;
                return (
                  <tr
                    key={ev.id}
                    onClick={() => setSelectedId(ev.id)}
                    style={{
                      backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                      borderBottom: '1px solid #F1F5F9',
                      cursor: 'pointer',
                      transition: 'background-color 0.12s ease',
                    }}
                  >
                    <td style={{ padding: '13px 20px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                        {ev.id}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {ev.timeShort}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>
                        {ev.actorName}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {ev.actorRole}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>
                        {ev.module}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {ev.actionSummary}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>
                        {ev.targetId}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {ev.targetSub}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>
                        {ev.maskedIp}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {ev.sourceLabel}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>{renderOutcomePill(ev.outcome)}</td>
                    <td style={{ padding: '13px 20px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(ev.id);
                          setContextModalEvent(ev);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#0B4EA2',
                          cursor: 'pointer',
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        <Eye size={13} />
                        View event
                      </button>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {ev.correlationSub}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div
          style={{
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '11.5px',
            color: '#64748B',
          }}
        >
          <span>Showing 1–{filteredEvents.length} of 12,486 · 7 per page</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              style={{
                padding: '5px 11px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              Previous
            </button>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                backgroundColor: '#EFF6FF',
                color: '#0B4EA2',
                fontWeight: 700,
                fontSize: '11.5px',
              }}
            >
              1
            </span>
            <span>of 1,784</span>
            <button
              type="button"
              style={{
                padding: '5px 11px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                color: '#0F172A',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Selected Event Detail Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '20px 24px',
          marginBottom: '18px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '18px',
          }}
        >
          <div>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
              Selected event · {selectedEvent.id}
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
              {selectedEvent.eventSummaryLine} · {selectedEvent.timeFull}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin/audits/data-changes')}
            style={{
              background: 'none',
              border: 'none',
              color: '#0B4EA2',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            View linked change →
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.85fr) minmax(240px, 0.9fr)',
            gap: '20px',
            alignItems: 'stretch',
          }}
        >
          {/* Left 3x2 Metadata Grid */}
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(140px, 1fr))',
                gap: '16px 20px',
                marginBottom: '16px',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>
                  Actor / identity
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                  {selectedEvent.actorName} · {selectedEvent.actorCode}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>
                  Effective role
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                  {selectedEvent.actorRole}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>
                  Target / version
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                  {selectedEvent.targetVersion}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>
                  Execution
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                  {selectedEvent.executionDetail}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>
                  Correlation ID
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                  {selectedEvent.correlationId}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>
                  Reason / reference
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                  {selectedEvent.reasonRef}
                </div>
              </div>
            </div>

            <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.55 }}>
              {selectedEvent.sourceFootnote}
            </div>
          </div>

          {/* Right Read-Only Evidence Box */}
          <div
            style={{
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '10px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <span
                style={{
                  display: 'inline-block',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: 600,
                  backgroundColor:
                    selectedEvent.outcome === 'Denied'
                      ? '#FEF2F2'
                      : selectedEvent.outcome === 'Attempted'
                      ? '#FFFBEB'
                      : '#ECFDF5',
                  color:
                    selectedEvent.outcome === 'Denied'
                      ? '#B91C1C'
                      : selectedEvent.outcome === 'Attempted'
                      ? '#B45309'
                      : '#047857',
                  marginBottom: '10px',
                }}
              >
                {selectedEvent.outcome} · read-only evidence
              </span>
              <p style={{ fontSize: '11.5px', color: '#475569', margin: 0, lineHeight: 1.55 }}>
                No credentials or full network addresses are shown. Audit records cannot be edited or deleted here.
              </p>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setContextModalEvent(selectedEvent)}
                style={{
                  padding: '7px 14px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '7px',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0F172A',
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                View event context
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '11px',
          color: '#94A3B8',
          paddingTop: '4px',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <span>Illustrative data · Private details masked · Static controls only · All times NPT</span>
        <span>Everest Pasal / Security &amp; Audit</span>
      </div>

      {/* Immutable Event Context Modal */}
      {contextModalEvent && (
        <div
          onClick={() => setContextModalEvent(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '560px',
              padding: '22px 24px',
              boxShadow: '0 20px 40px rgba(15,23,42,0.18)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                  Immutable Audit Evidence · {contextModalEvent.id}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>{contextModalEvent.timeFull}</div>
              </div>
              <button
                type="button"
                onClick={() => setContextModalEvent(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <pre
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '14px',
                fontSize: '11.5px',
                color: '#1E293B',
                overflowX: 'auto',
                lineHeight: 1.55,
                margin: '0 0 16px 0',
              }}
            >
              {JSON.stringify(
                {
                  eventId: contextModalEvent.id,
                  timestampNpt: contextModalEvent.timeFull,
                  actor: `${contextModalEvent.actorName} (${contextModalEvent.actorCode})`,
                  role: contextModalEvent.actorRole,
                  module: contextModalEvent.module,
                  target: contextModalEvent.targetVersion,
                  outcome: contextModalEvent.outcome,
                  correlationId: contextModalEvent.correlationId,
                  linkedChange: contextModalEvent.linkedChangeId || null,
                  maskedSourceIp: contextModalEvent.maskedIp,
                  immutableLedger: true,
                },
                null,
                2
              )}
            </pre>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              {contextModalEvent.linkedChangeId && (
                <button
                  type="button"
                  onClick={() => {
                    setContextModalEvent(null);
                    navigate('/admin/audits/data-changes');
                  }}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '7px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#0B4EA2',
                    cursor: 'pointer',
                  }}
                >
                  Inspect {contextModalEvent.linkedChangeId}
                </button>
              )}
              <button
                type="button"
                onClick={() => setContextModalEvent(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '7px',
                  border: 'none',
                  backgroundColor: '#0B4EA2',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
