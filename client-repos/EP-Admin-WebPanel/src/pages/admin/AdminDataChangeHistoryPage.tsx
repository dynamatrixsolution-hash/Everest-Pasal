// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Security & Audit > Data Change History
// Visual Source of Truth: media_1795925786350_b7cd6a30.jpg
// ==============================================================================

import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Download,
  Info,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface FieldDiffRow {
  field: string;
  changeType: 'Updated' | 'Added' | 'Removed';
  previousVal: string;
  newVal: string;
  redacted?: boolean;
}

interface DataMutationRecord {
  id: string;
  timeVersionShort: string;
  fullHeaderSubtitle: string;
  moduleFilterKey: string;
  moduleEntityTop: string;
  recordId: string;
  recordSub: string;
  changedFieldsTop: string;
  changedFieldsSub: string;
  changeTypeFilter: string;
  actorName: string;
  actorSub: string;
  actorCategory: 'Staff changes' | 'Service changes';
  reasonTop: string;
  reasonRefCode: string;
  reasonDetail: string;
  auditId: string;
  correlationId: string;
  prevVersionLabel: string;
  newVersionLabel: string;
  diffs: FieldDiffRow[];
}

const MUTATION_HISTORY: DataMutationRecord[] = [
  {
    id: 'CHG-261101-019',
    timeVersionShort: '01 Nov · 10:12:34 · v18 → v19',
    fullHeaderSubtitle: 'Himalayan tea · 250 g · CHG-261101-019 · 01 Nov 2026, 10:12:34 NPT',
    moduleFilterKey: 'Product & Catalog',
    moduleEntityTop: 'Product & Catalog · Product',
    recordId: 'PRD-10482',
    recordSub: 'PRD-10482 · Himalayan tea 250 g',
    changedFieldsTop: 'price · pricing_note',
    changedFieldsSub: '1 updated · 1 added',
    changeTypeFilter: 'Added',
    actorName: 'Anita Shrestha',
    actorSub: 'Catalog Admin · ADM-014',
    actorCategory: 'Staff changes',
    reasonTop: 'Catalog price review',
    reasonRefCode: 'CAT-318',
    reasonDetail: 'Festival packaging revision · CAT-318',
    auditId: 'AUD-261101-0842',
    correlationId: 'COR-NP-7F2A',
    prevVersionLabel: 'PREVIOUS · VERSION 18',
    newVersionLabel: 'NEW · VERSION 19',
    diffs: [
      {
        field: 'price',
        changeType: 'Updated',
        previousVal: 'NPR 1,280.00',
        newVal: 'NPR 1,350.00',
      },
      {
        field: 'pricing_note',
        changeType: 'Added',
        previousVal: '— Field not present',
        newVal: 'Festival packaging revision',
      },
    ],
  },
  {
    id: 'CHG-261101-018',
    timeVersionShort: '01 Nov · 10:08:17 · v6 → v7',
    fullHeaderSubtitle: 'Himalayan Home settlement · CHG-261101-018 · 01 Nov 2026, 10:08:17 NPT',
    moduleFilterKey: 'Finance',
    moduleEntityTop: 'Finance · Settlement',
    recordId: 'SET-261031-208',
    recordSub: 'SET-261031-208 · Himalayan Home',
    changedFieldsTop: 'reconciliation_note',
    changedFieldsSub: '1 updated',
    changeTypeFilter: 'Updated',
    actorName: 'Bikash Rai',
    actorSub: 'Finance Admin · ADM-009',
    actorCategory: 'Staff changes',
    reasonTop: 'Bank reference matched',
    reasonRefCode: 'FIN-204',
    reasonDetail: 'Bank reference matched · FIN-204',
    auditId: 'AUD-261101-0841',
    correlationId: 'COR-NP-7F29',
    prevVersionLabel: 'PREVIOUS · VERSION 6',
    newVersionLabel: 'NEW · VERSION 7',
    diffs: [
      {
        field: 'reconciliation_note',
        changeType: 'Updated',
        previousVal: 'Awaiting NCHL batch confirmation',
        newVal: 'Matched NCHL ref NCHL-261101-882',
      },
    ],
  },
  {
    id: 'CHG-261101-017',
    timeVersionShort: '01 Nov · 10:03:08 · v41 → v42',
    fullHeaderSubtitle: 'Kathmandu warehouse stock · CHG-261101-017 · 01 Nov 2026, 10:03:08 NPT',
    moduleFilterKey: 'Inventory',
    moduleEntityTop: 'Inventory · Stock item',
    recordId: 'SKU-TEA-250',
    recordSub: 'SKU-TEA-250 · WH-KTM-02',
    changedFieldsTop: 'available_quantity',
    changedFieldsSub: '1 updated · 120 → 144',
    changeTypeFilter: 'Updated',
    actorName: 'svc-inventory-sync',
    actorSub: 'Service Identity',
    actorCategory: 'Service changes',
    reasonTop: 'Goods received sync',
    reasonRefCode: 'GRN-KTM-1101-06',
    reasonDetail: 'Goods received sync · GRN-KTM-1101-06',
    auditId: 'AUD-261101-0839',
    correlationId: 'COR-NP-7F27',
    prevVersionLabel: 'PREVIOUS · VERSION 41',
    newVersionLabel: 'NEW · VERSION 42',
    diffs: [
      {
        field: 'available_quantity',
        changeType: 'Updated',
        previousVal: '120 units',
        newVal: '144 units',
      },
    ],
  },
  {
    id: 'CHG-261101-016',
    timeVersionShort: '01 Nov · 09:54:20 · v3 → v4',
    fullHeaderSubtitle: 'Customer support case · CHG-261101-016 · 01 Nov 2026, 09:54:20 NPT',
    moduleFilterKey: 'Support',
    moduleEntityTop: 'Support · Customer case',
    recordId: 'CT-261101-014',
    recordSub: 'CT-261101-014',
    changedFieldsTop: 'category · internal_tag',
    changedFieldsSub: '1 updated · 1 removed',
    changeTypeFilter: 'Removed',
    actorName: 'Nisha Gurung',
    actorSub: 'Support Admin · ADM-018',
    actorCategory: 'Staff changes',
    reasonTop: 'Case reclassification',
    reasonRefCode: 'SUP-118',
    reasonDetail: 'Case reclassification · SUP-118',
    auditId: 'AUD-261101-0837',
    correlationId: 'COR-NP-7F25',
    prevVersionLabel: 'PREVIOUS · VERSION 3',
    newVersionLabel: 'NEW · VERSION 4',
    diffs: [
      {
        field: 'category',
        changeType: 'Updated',
        previousVal: 'Delivery',
        newVal: 'Refund',
      },
      {
        field: 'internal_tag',
        changeType: 'Removed',
        previousVal: '"delivery-delay"',
        newVal: '— (removed)',
      },
    ],
  },
  {
    id: 'CHG-261101-015',
    timeVersionShort: '01 Nov · 09:39:11 · v8 → v9',
    fullHeaderSubtitle: 'Koshi Organics contact profile · CHG-261101-015 · 01 Nov 2026, 09:39:11 NPT',
    moduleFilterKey: 'Vendor',
    moduleEntityTop: 'Vendor · Contact profile',
    recordId: 'VEN-00318',
    recordSub: 'VEN-00318 · Koshi Organics',
    changedFieldsTop: 'contact_phone',
    changedFieldsSub: '1 updated · Values redacted',
    changeTypeFilter: 'Redacted',
    actorName: 'Anita Shrestha',
    actorSub: 'Catalog Admin · ADM-014',
    actorCategory: 'Staff changes',
    reasonTop: 'Verified vendor request',
    reasonRefCode: 'VEN-812',
    reasonDetail: 'Verified vendor request · VEN-812',
    auditId: 'AUD-261101-0834',
    correlationId: 'COR-NP-7F22',
    prevVersionLabel: 'PREVIOUS · VERSION 8',
    newVersionLabel: 'NEW · VERSION 9',
    diffs: [
      {
        field: 'contact_phone',
        changeType: 'Updated',
        previousVal: '[REDACTED]',
        newVal: '[REDACTED]',
        redacted: true,
      },
    ],
  },
  {
    id: 'CHG-261101-014',
    timeVersionShort: '01 Nov · 09:31:09 · v12 → v13',
    fullHeaderSubtitle: 'Kathmandu warehouse bin · CHG-261101-014 · 01 Nov 2026, 09:31:09 NPT',
    moduleFilterKey: 'Inventory',
    moduleEntityTop: 'Inventory · Warehouse',
    recordId: 'WH-KTM-02',
    recordSub: 'WH-KTM-02 · Kathmandu',
    changedFieldsTop: 'bin_location',
    changedFieldsSub: '1 updated · B-04 → B-07',
    changeTypeFilter: 'Updated',
    actorName: 'Suman Adhikari',
    actorSub: 'Inventory Admin · ADM-026',
    actorCategory: 'Staff changes',
    reasonTop: 'Warehouse re-slotting',
    reasonRefCode: 'INV-097',
    reasonDetail: 'Warehouse re-slotting · INV-097',
    auditId: 'AUD-261101-0832',
    correlationId: 'COR-NP-7F20',
    prevVersionLabel: 'PREVIOUS · VERSION 12',
    newVersionLabel: 'NEW · VERSION 13',
    diffs: [
      {
        field: 'bin_location',
        changeType: 'Updated',
        previousVal: 'B-04',
        newVal: 'B-07',
      },
    ],
  },
];

export const AdminDataChangeHistoryPage: React.FC = () => {
  const { navigate } = useRouter();

  const [historyRows, setHistoryRows] = useState<DataMutationRecord[]>(MUTATION_HISTORY);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('26 Oct–01 Nov 2026');
  const [moduleFilter, setModuleFilter] = useState('All modules');
  const [actorFilter, setActorFilter] = useState('All actors');
  const [changeTypeFilter, setChangeTypeFilter] = useState('All change types');
  const [selectedId, setSelectedId] = useState('CHG-261101-019');

  useEffect(() => {
    ApiClient.get('/api/v1/admin/security-audit/data-change-history')
      .then((res: any) => {
        const live = res?.data?.liveRecords || res?.liveRecords || res?.data?.records || [];
        if (Array.isArray(live) && live.length > 0) {
        const mapped: DataMutationRecord[] = live.map((ev: any, idx: number) => ({
          id: `CHG-${String(ev.id || idx).slice(0, 8).toUpperCase()}`,
          timeVersionShort: ev.activity_at ? new Date(ev.activity_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Live',
          fullHeaderSubtitle: `${ev.module_code || 'PLATFORM'} · ${ev.activity_type || 'Update'}`,
          moduleFilterKey: ev.module_code || 'Catalog',
          moduleEntityTop: ev.module_code || 'PLATFORM',
          recordId: ev.reference_id || String(ev.id || idx).slice(0, 10),
          recordSub: ev.reference_type || ev.activity_type || 'Database Record',
          changedFieldsTop: ev.activity_type || 'Mutation committed',
          changedFieldsSub: 'PostgreSQL ep_audit',
          changeTypeFilter: 'Updated',
          actorName: ev.actor_name || 'Administrator',
          actorSub: ev.actor_email || 'Staff account',
          actorCategory: 'Staff changes',
          reasonTop: ev.activity_type || 'Operational update',
          reasonRefCode: ev.reference_type || 'DB',
          reasonDetail: 'Committed via API endpoint and persisted in PostgreSQL ep_audit',
          auditId: String(ev.id || '').slice(0, 12),
          correlationId: String(ev.reference_id || ev.id || '').slice(0, 12),
          prevVersionLabel: 'Prior',
          newVersionLabel: 'Committed',
          diffs: [
            {
              field: 'metadata_json',
              changeType: 'Updated',
              previousVal: 'Prior state',
              newVal: ev.metadata_json ? JSON.stringify(ev.metadata_json) : ev.activity_type || 'Committed',
            },
          ],
        }));
          setHistoryRows(mapped);
          setSelectedId(mapped[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const filteredRecords = useMemo(() => {
    return historyRows.filter((r) => {
      if (moduleFilter !== 'All modules' && r.moduleFilterKey !== moduleFilter) return false;
      if (actorFilter !== 'All actors') {
        if (actorFilter === 'Staff changes' || actorFilter === 'Service changes') {
          if (r.actorCategory !== actorFilter) return false;
        } else if (r.actorName !== actorFilter) {
          return false;
        }
      }
      if (changeTypeFilter !== 'All change types' && r.changeTypeFilter !== changeTypeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${r.id} ${r.recordId} ${r.recordSub} ${r.changedFieldsTop} ${r.actorName} ${r.auditId} ${r.correlationId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [historyRows, moduleFilter, actorFilter, changeTypeFilter, searchQuery]);

  const selectedRecord = useMemo(() => {
    return filteredRecords.find((r) => r.id === selectedId) || historyRows.find((r) => r.id === selectedId) || historyRows[0];
  }, [filteredRecords, historyRows, selectedId]);

  const resetFilters = () => {
    setSearchQuery('');
    setDateRange('26 Oct–01 Nov 2026');
    setModuleFilter('All modules');
    setActorFilter('All actors');
    setChangeTypeFilter('All change types');
  };

  const handleExport = () => {
    openExportDialog({
      title: 'Data Change History — Committed Record Mutations',
      subtitle: `${dateRange} · Sensitive fields redacted · NPT`,
      filename: 'everest-pasal-data-change-history',
      headers: ['Change ID', 'Time / Version', 'Module / Entity', 'Record', 'Changed Fields', 'Changed By', 'Reason', 'Audit / Correlation'],
      rows: filteredRecords.map((r) => [
        r.id,
        r.timeVersionShort,
        r.moduleEntityTop,
        r.recordSub,
        `${r.changedFieldsTop} (${r.changedFieldsSub})`,
        `${r.actorName} (${r.actorSub})`,
        `${r.reasonTop} · ${r.reasonRefCode}`,
        `${r.auditId} · ${r.correlationId}`,
      ]),
    });
  };

  const renderDiffBadge = (type: FieldDiffRow['changeType']) => {
    const map = {
      Updated: { bg: '#EFF6FF', color: '#1D4ED8' },
      Added: { bg: '#ECFDF5', color: '#047857' },
      Removed: { bg: '#FEF2F2', color: '#B91C1C' },
    }[type];
    return (
      <span style={{ display: 'inline-block', marginTop: '4px', padding: '2px 8px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 600, backgroundColor: map.bg, color: map.color }}>
        {type}
      </span>
    );
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#0F172A' }}>
            Data Change History
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Inspect committed record mutations and versioned field comparisons. Viewing history does not restore or roll back data.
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
          Export history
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
            placeholder="Search record, entity or change ID"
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

        <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All modules">All modules</option>
          <option value="Product & Catalog">Product &amp; Catalog</option>
          <option value="Finance">Finance</option>
          <option value="Inventory">Inventory</option>
          <option value="Support">Support</option>
          <option value="Vendor">Vendor</option>
        </select>

        <select value={actorFilter} onChange={(e) => setActorFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All actors">All actors</option>
          <option value="Staff changes">Staff changes</option>
          <option value="Service changes">Service changes</option>
          <option value="Anita Shrestha">Anita Shrestha</option>
          <option value="Bikash Rai">Bikash Rai</option>
          <option value="Nisha Gurung">Nisha Gurung</option>
          <option value="Suman Adhikari">Suman Adhikari</option>
        </select>

        <select value={changeTypeFilter} onChange={(e) => setChangeTypeFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All change types">All change types</option>
          <option value="Updated">Updated</option>
          <option value="Added">Added</option>
          <option value="Removed">Removed</option>
          <option value="Redacted">Redacted</option>
        </select>

        <button type="button" onClick={resetFilters} style={{ background: 'none', border: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: '4px 6px', fontFamily: "'Poppins', sans-serif" }}>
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
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Committed changes · 7 days</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>2,846</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Mutation events only; excludes reads and denials</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Distinct records changed</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>1,128</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>A record may have multiple versions</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Actor source</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>1,424 / 1,422</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Staff changes / service changes</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Redacted field changes</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>94</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Sensitive values hidden in comparisons</div>
        </div>
      </div>

      {/* Info Banner */}
      <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
        <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
            Only committed versions appear in this history
          </div>
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            AUD-261101-0840 was denied by policy and has no change record. Sensitive fields remain redacted in previous and new values. All comparisons are read-only.
          </div>
        </div>
      </div>

      {/* Record Mutation History Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden', marginBottom: '18px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Record mutation history</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            2,846 committed changes · Newest first · Exact versions preserved
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                <th style={{ padding: '11px 20px' }}>Change / Time / Version</th>
                <th style={{ padding: '11px 14px' }}>Module / Entity / Record</th>
                <th style={{ padding: '11px 14px' }}>Changed Fields</th>
                <th style={{ padding: '11px 14px' }}>Changed By</th>
                <th style={{ padding: '11px 14px' }}>Reason / Reference</th>
                <th style={{ padding: '11px 14px' }}>Audit / Correlation</th>
                <th style={{ padding: '11px 20px' }}>View</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((r) => {
                const isSelected = r.id === selectedRecord.id;
                return (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedId(r.id)}
                    style={{ backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF', borderBottom: '1px solid #F1F5F9', cursor: 'pointer' }}
                  >
                    <td style={{ padding: '13px 20px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{r.id}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{r.timeVersionShort}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{r.moduleEntityTop}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{r.recordSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{r.changedFieldsTop}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{r.changedFieldsSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{r.actorName}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{r.actorSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{r.reasonTop}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{r.reasonRefCode}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{r.auditId}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{r.correlationId}</div>
                    </td>
                    <td style={{ padding: '13px 20px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0B4EA2' }}>Compare →</div>
                      {isSelected && <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Selected</div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748B' }}>
          <span>Showing 1–{filteredRecords.length} of 2,846 · 6 per page</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button type="button" style={{ padding: '5px 11px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', color: '#475569', cursor: 'pointer' }}>Previous</button>
            <span style={{ padding: '4px 10px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#0B4EA2', fontWeight: 700, fontSize: '11.5px' }}>1</span>
            <span>of 475</span>
            <button type="button" style={{ padding: '5px 11px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', color: '#0F172A', fontWeight: 600, cursor: 'pointer' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Selected Versioned Comparison Card */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 24px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
              Selected comparison · {selectedRecord.recordId}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              {selectedRecord.fullHeaderSubtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/audits')}
            style={{ background: 'none', border: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
          >
            View audit event →
          </button>
        </div>

        {/* 4-Col Metadata */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Module / entity</div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
              {selectedRecord.moduleEntityTop.replace(' · ', ' / ')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Changed by</div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
              {selectedRecord.actorName} · {selectedRecord.actorSub.split('·')[0].trim()}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Reason / reference</div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{selectedRecord.reasonDetail}</div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Evidence link</div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
              {selectedRecord.auditId} · {selectedRecord.correlationId}
            </div>
          </div>
        </div>

        {/* Diff Table */}
        <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '14px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(160px, 0.75fr) minmax(200px, 1.1fr) minmax(200px, 1.1fr)',
              backgroundColor: '#F8FAFC',
              borderBottom: '1px solid #E2E8F0',
              padding: '10px 16px',
              fontSize: '10.5px',
              fontWeight: 700,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
            }}
          >
            <div>Field / Change Type</div>
            <div>{selectedRecord.prevVersionLabel}</div>
            <div>{selectedRecord.newVersionLabel}</div>
          </div>

          {selectedRecord.diffs.map((d, idx) => (
            <div
              key={d.field}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(160px, 0.75fr) minmax(200px, 1.1fr) minmax(200px, 1.1fr)',
                gap: '12px',
                padding: '14px 16px',
                borderBottom: idx < selectedRecord.diffs.length - 1 ? '1px solid #F1F5F9' : 'none',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{d.field}</div>
                {renderDiffBadge(d.changeType)}
              </div>

              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: '7px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  color: d.previousVal.startsWith('—') ? '#94A3B8' : '#334155',
                }}
              >
                {d.previousVal}
              </div>

              <div
                style={{
                  backgroundColor:
                    d.changeType === 'Removed'
                      ? '#FEF2F2'
                      : d.redacted
                      ? '#F1F5F9'
                      : '#ECFDF5',
                  borderRadius: '7px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color:
                    d.changeType === 'Removed'
                      ? '#B91C1C'
                      : d.redacted
                      ? '#475569'
                      : '#0F172A',
                }}
              >
                {d.newVal}
              </div>
            </div>
          ))}
        </div>

        {/* Legend Pills + Footnote */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
          <span style={{ padding: '2px 9px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 600, backgroundColor: '#ECFDF5', color: '#047857' }}>
            Added · new field
          </span>
          <span style={{ padding: '2px 9px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 600, backgroundColor: '#EFF6FF', color: '#1D4ED8' }}>
            Updated · value changed
          </span>
          <span style={{ padding: '2px 9px', borderRadius: '999px', fontSize: '10.5px', fontWeight: 600, backgroundColor: '#FEF2F2', color: '#B91C1C' }}>
            Removed · new value is —
          </span>
          <span style={{ fontSize: '11px', color: '#64748B' }}>
            Removed example: internal_tag in CHG-261101-016.
          </span>
        </div>

        <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.55 }}>
          Removal example · CHG-261101-016: internal_tag changed from &quot;delivery-delay&quot; to — (removed). Sensitive comparisons show [REDACTED] in both value columns, including contact_phone in CHG-261101-015.
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#94A3B8', paddingTop: '4px', flexWrap: 'wrap', gap: '8px' }}>
        <span>Illustrative data · Private details masked · Static controls only · All times NPT</span>
        <span>Everest Pasal / Security &amp; Audit</span>
      </div>
    </div>
  );
};
