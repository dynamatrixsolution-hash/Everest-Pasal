// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Security & Audit > Admin Activity
// Visual Source of Truth: media_1795925786359_1b645d50.jpg
// ==============================================================================

import React, { useState, useMemo, useEffect } from 'react';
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

interface AdminStaffActivityRow {
  id: string;
  name: string;
  adminCode: string;
  role: string;
  eventsCount: number;
  modulesLabel: string;
  primaryModule: string;
  activityMixTop: string;
  activityMixSub: string;
  actionTypeGroup: string;
  recentTime: string;
  recentDesc: string;
  contextAuditId: string;
}

const DAILY_VOLUME = [
  { day: '26 Oct', total: 412, committed: 180 },
  { day: '27 Oct', total: 438, committed: 192 },
  { day: '28 Oct', total: 490, committed: 214 },
  { day: '29 Oct', total: 526, committed: 234 },
  { day: '30 Oct', total: 474, committed: 208 },
  { day: '31 Oct', total: 484, committed: 212 },
  { day: '01 Nov*', total: 424, committed: 184 },
];

const MODULE_DISTRIBUTION = [
  { label: 'Product & Catalog', valueText: '1,082 · 33.3%', pct: 33.3 },
  { label: 'Orders', valueText: '824 · 25.4%', pct: 25.4 },
  { label: 'Finance & Payments', valueText: '612 · 18.8%', pct: 18.8 },
  { label: 'Support / other modules', valueText: '730 · 22.5%', pct: 22.5 },
];

const ACTION_DISTRIBUTION = [
  { label: 'Read / view', valueText: '1,798 · 55.3%', pct: 55.3 },
  { label: 'Update', valueText: '1,034 · 31.8%', pct: 31.8 },
  { label: 'Create', valueText: '348 · 10.7%', pct: 10.7 },
  { label: 'Approve', valueText: '138 · 4.2%', pct: 4.2 },
];

const RECENT_ACTIONS = [
  {
    time: '10:12 NPT',
    title: 'Anita Shrestha updated Himalayan tea',
    sub: 'PRD-10482 · 2 fields · CHG-261101-019 · COR-NP-7F2A',
  },
  {
    time: '10:08 NPT',
    title: 'Bikash Rai updated settlement reconciliation note',
    sub: 'SET-261031-208 · CHG-261101-018 · COR-NP-7F29',
  },
  {
    time: '10:05 NPT',
    title: 'Prakash Karki attempted a restricted role update',
    sub: 'Denied by role policy · AUD-261101-0840 · No data change',
  },
  {
    time: '09:54 NPT',
    title: 'Nisha Gurung reclassified a support case',
    sub: 'CT-261101-014 · CHG-261101-016 · COR-NP-7F25',
  },
];

const STAFF_ACTIVITY: AdminStaffActivityRow[] = [
  {
    id: 'ADM-014',
    name: 'Anita Shrestha',
    adminCode: 'ADM-014',
    role: 'Catalog Admin',
    eventsCount: 604,
    modulesLabel: 'Catalog · Vendors',
    primaryModule: 'Product & Catalog',
    activityMixTop: '386 reads · 218 changes',
    activityMixSub: 'Create, update, approve',
    actionTypeGroup: 'Update',
    recentTime: '01 Nov · 10:12:34',
    recentDesc: 'Updated PRD-10482',
    contextAuditId: 'AUD-261101-0842',
  },
  {
    id: 'ADM-009',
    name: 'Bikash Rai',
    adminCode: 'ADM-009',
    role: 'Finance Admin',
    eventsCount: 482,
    modulesLabel: 'Finance · Payments',
    primaryModule: 'Finance & Payments',
    activityMixTop: '288 reads · 194 changes',
    activityMixSub: 'Settlement and payment records',
    actionTypeGroup: 'Update',
    recentTime: '01 Nov · 10:08:17',
    recentDesc: 'Updated SET-261031-208',
    contextAuditId: 'AUD-261101-0841',
  },
  {
    id: 'ADM-021',
    name: 'Prakash Karki',
    adminCode: 'ADM-021',
    role: 'Operations Admin',
    eventsCount: 436,
    modulesLabel: 'Orders · User & Access',
    primaryModule: 'Orders',
    activityMixTop: '253 reads · 178 changes',
    activityMixSub: '5 denied actions · No mutation',
    actionTypeGroup: 'Read / view',
    recentTime: '01 Nov · 10:05:42',
    recentDesc: 'Role update denied',
    contextAuditId: 'AUD-261101-0840',
  },
  {
    id: 'ADM-018',
    name: 'Nisha Gurung',
    adminCode: 'ADM-018',
    role: 'Support Admin',
    eventsCount: 398,
    modulesLabel: 'Support Management',
    primaryModule: 'Support / other modules',
    activityMixTop: '214 reads · 184 changes',
    activityMixSub: 'Case routing and classification',
    actionTypeGroup: 'Update',
    recentTime: '01 Nov · 09:54:20',
    recentDesc: 'Recategorized CT-261101-014',
    contextAuditId: 'AUD-261101-0837',
  },
  {
    id: 'ADM-001',
    name: 'Rajesh Sharma',
    adminCode: 'ADM-001',
    role: 'Super Admin',
    eventsCount: 356,
    modulesLabel: 'Reports · System Settings',
    primaryModule: 'Support / other modules',
    activityMixTop: '205 reads · 148 changes',
    activityMixSub: '3 attempted · Awaiting outcome',
    actionTypeGroup: 'Approve',
    recentTime: '01 Nov · 09:58:51',
    recentDesc: 'Requested sales export',
    contextAuditId: 'AUD-261101-0838',
  },
  {
    id: 'ADM-026',
    name: 'Suman Adhikari',
    adminCode: 'ADM-026',
    role: 'Inventory Admin',
    eventsCount: 282,
    modulesLabel: 'Inventory Management',
    primaryModule: 'Product & Catalog',
    activityMixTop: '146 reads · 136 changes',
    activityMixSub: 'Warehouse and stock records',
    actionTypeGroup: 'Update',
    recentTime: '01 Nov · 09:31:09',
    recentDesc: 'Updated WH-KTM-02 location',
    contextAuditId: 'AUD-261101-0832',
  },
];

export const AdminActivityAuditPage: React.FC = () => {
  const { navigate } = useRouter();

  const [staffRows, setStaffRows] = useState<AdminStaffActivityRow[]>(STAFF_ACTIVITY);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('26 Oct–01 Nov 2026');
  const [moduleFilter, setModuleFilter] = useState('All modules');
  const [adminFilter, setAdminFilter] = useState('All administrators');
  const [actionFilter, setActionFilter] = useState('All action types');
  const [selectedStaffId, setSelectedStaffId] = useState('ADM-014');
  const [modalRow, setModalRow] = useState<AdminStaffActivityRow | null>(null);

  useEffect(() => {
    ApiClient.get('/api/v1/admin/security-audit/admin-activity')
      .then((res: any) => {
        const live = res?.data?.liveRecords || res?.liveRecords || res?.data?.records || [];
        if (Array.isArray(live) && live.length > 0) {
          const grouped = new Map<string, AdminStaffActivityRow>();
          for (const ev of live) {
            const name = ev.actor_name || 'Platform Admin';
            const existing = grouped.get(name);
            if (!existing) {
              grouped.set(name, {
                id: String(ev.id || name).slice(0, 10),
                name,
                adminCode: ev.actor_role || 'ADMIN',
                role: ev.actor_email || 'Administrator',
                eventsCount: 1,
                modulesLabel: ev.module_code || 'PLATFORM',
                primaryModule: ev.module_code || 'Product & Catalog',
                activityMixTop: '1 live action recorded',
                activityMixSub: ev.activity_type || 'Audit event',
                actionTypeGroup: 'Update',
                recentTime: ev.activity_at ? new Date(ev.activity_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Live',
                recentDesc: ev.activity_type || 'Action logged',
                contextAuditId: String(ev.id || '').slice(0, 12),
              });
            } else {
              existing.eventsCount += 1;
              existing.activityMixTop = `${existing.eventsCount} live actions recorded`;
            }
          }
          const next = Array.from(grouped.values());
          if (next.length > 0) {
            setStaffRows(next);
            setSelectedStaffId(next[0].id);
          }
        }
      })
      .catch(() => {});
  }, []);

  const filteredStaff = useMemo(() => {
    return staffRows.filter((row) => {
      if (moduleFilter !== 'All modules' && row.primaryModule !== moduleFilter) return false;
      if (adminFilter !== 'All administrators' && row.name !== adminFilter) return false;
      if (actionFilter !== 'All action types' && row.actionTypeGroup !== actionFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${row.name} ${row.adminCode} ${row.role} ${row.modulesLabel} ${row.recentDesc} ${row.contextAuditId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staffRows, moduleFilter, adminFilter, actionFilter, searchQuery]);

  const selectedStaff = useMemo(() => {
    return staffRows.find((s) => s.id === selectedStaffId) || staffRows[0];
  }, [staffRows, selectedStaffId]);

  const resetFilters = () => {
    setSearchQuery('');
    setDateRange('26 Oct–01 Nov 2026');
    setModuleFilter('All modules');
    setAdminFilter('All administrators');
    setActionFilter('All action types');
  };

  const handleExport = () => {
    openExportDialog({
      title: 'Admin Activity — Staff Governance Summary',
      subtitle: `${dateRange} · Service identities excluded · NPT`,
      filename: 'everest-pasal-admin-activity',
      headers: ['Administrator', 'Admin ID', 'Role', 'Events (7d)', 'Modules', 'Activity Mix', 'Most Recent Action', 'Context Audit ID'],
      rows: filteredStaff.map((r) => [
        r.name,
        r.adminCode,
        r.role,
        String(r.eventsCount),
        r.modulesLabel,
        r.activityMixTop,
        `${r.recentTime} (${r.recentDesc})`,
        r.contextAuditId,
      ]),
    });
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {/* Header */}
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
            Admin Activity
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Understand staff activity across modules, review administrative actions and trace recent changes. Service identities are excluded.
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
          Export report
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
            minWidth: '240px',
            flex: '0 1 265px',
          }}
        >
          <Search size={14} color="#94A3B8" />
          <input
            type="text"
            placeholder="Search administrator or action"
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
          }}
        >
          <option value="All modules">All modules</option>
          <option value="Product & Catalog">Product &amp; Catalog</option>
          <option value="Orders">Orders</option>
          <option value="Finance & Payments">Finance &amp; Payments</option>
          <option value="Support / other modules">Support / other modules</option>
        </select>

        <select
          value={adminFilter}
          onChange={(e) => setAdminFilter(e.target.value)}
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7px 12px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option value="All administrators">All administrators</option>
          {STAFF_ACTIVITY.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7px 12px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option value="All action types">All action types</option>
          <option value="Read / view">Read / view</option>
          <option value="Update">Update</option>
          <option value="Create">Create</option>
          <option value="Approve">Approve</option>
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
            Staff action events · 7 days
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>
            3,248
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>
            Includes reads, changes and denied attempts
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
            Active administrators
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>
            18
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>
            Distinct staff with at least one action
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
            Modules accessed
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>
            9
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>
            Across assigned administrative roles
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
            Committed staff changes
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>
            1,424
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>
            Subset of 2,846 total data changes
          </div>
        </div>
      </div>

      {/* Two-Column Charts Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.6fr) minmax(290px, 1fr)',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        {/* Left: Administrative Action Volume */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '18px 20px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                Administrative action volume
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Daily events · 26 Oct–01 Nov 2026 · NPT
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/audits')}
              style={{
                background: 'none',
                border: 'none',
                color: '#0B4EA2',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              View event ledger →
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '11px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <span style={{ color: '#0B4EA2', fontWeight: 600 }}>● All staff actions · 3,248</span>
            <span style={{ color: '#4B8B8B', fontWeight: 600 }}>● Committed changes · 1,424</span>
            <span style={{ color: '#94A3B8' }}>*Through 10:30 NPT</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'stretch', gap: '10px', height: '148px' }}>
            {/* Y Axis */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                fontSize: '10px',
                color: '#94A3B8',
                paddingBottom: '22px',
                width: '24px',
              }}
            >
              <span>400</span>
              <span>200</span>
              <span>0</span>
            </div>

            {/* Bars */}
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: '10px',
                alignItems: 'end',
                borderBottom: '1px solid #F1F5F9',
                paddingBottom: '6px',
              }}
            >
              {DAILY_VOLUME.map((d) => {
                const maxVal = 560;
                const hTotal = Math.round((d.total / maxVal) * 105);
                const hComm = Math.round((d.committed / maxVal) * 105);
                return (
                  <div key={d.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748B', marginBottom: '4px', fontWeight: 500 }}>
                      {d.total}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '108px' }}>
                      <div
                        style={{
                          width: '18px',
                          height: `${hTotal}px`,
                          backgroundColor: '#0B4EA2',
                          borderRadius: '3px 3px 0 0',
                        }}
                      />
                      <div
                        style={{
                          width: '14px',
                          height: `${hComm}px`,
                          backgroundColor: '#6BA292',
                          borderRadius: '3px 3px 0 0',
                        }}
                      />
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '6px' }}>{d.day}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Module Distribution */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
              Module distribution
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              3,248 events · Counted once by originating module
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {MODULE_DISTRIBUTION.map((m) => (
                <div key={m.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
                    <span style={{ color: '#1E293B', fontWeight: 500 }}>{m.label}</span>
                    <span style={{ color: '#0F172A', fontWeight: 700 }}>{m.valueText}</span>
                  </div>
                  <div style={{ height: '6px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${m.pct}%`,
                        height: '100%',
                        backgroundColor: '#0B4EA2',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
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
            Activity volume is not a productivity or performance score
          </div>
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            Counts reflect role, workflow and review needs. One action event is not one completed task; use the ledger to understand execution context.
          </div>
        </div>
      </div>

      {/* Per-Administrator Activity Table */}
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
            Per-administrator activity
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            18 active staff · Selected: {selectedStaff.name} · No service identities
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
                <th style={{ padding: '11px 20px' }}>Administrator / Role</th>
                <th style={{ padding: '11px 14px' }}>Events / Modules</th>
                <th style={{ padding: '11px 14px' }}>Activity Mix</th>
                <th style={{ padding: '11px 14px' }}>Most Recent Action (NPT)</th>
                <th style={{ padding: '11px 20px' }}>Context</th>
              </tr>
            </thead>
            <tbody>
              {filteredStaff.map((row) => {
                const isSelected = row.id === selectedStaff.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedStaffId(row.id)}
                    style={{
                      backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                      borderBottom: '1px solid #F1F5F9',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '13px 20px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                        {row.name}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {row.adminCode} · {row.role}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>
                        {row.eventsCount}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {row.modulesLabel}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>
                        {row.activityMixTop}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {row.activityMixSub}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>
                        {row.recentTime}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {row.recentDesc}
                      </div>
                    </td>
                    <td style={{ padding: '13px 20px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStaffId(row.id);
                          setModalRow(row);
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
                        View activity
                      </button>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {row.contextAuditId}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div
          style={{
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11.5px',
            color: '#64748B',
          }}
        >
          <span>Showing 1–{filteredStaff.length} of 18 · 6 per page</span>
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
            <span>of 3</span>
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

      {/* Bottom Two-Column Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.55fr) minmax(290px, 1fr)',
          gap: '16px',
          marginBottom: '18px',
        }}
      >
        {/* Left: Recent Administrative Actions */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '18px 22px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
            Recent administrative actions
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
            01 Nov 2026 · Latest staff activity, not authentication sessions
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {RECENT_ACTIONS.map((item) => (
              <div
                key={item.time + item.title}
                style={{ display: 'grid', gridTemplateColumns: '68px 14px 1fr', alignItems: 'start', gap: '8px' }}
              >
                <span style={{ fontSize: '11px', color: '#64748B', paddingTop: '2px' }}>{item.time}</span>
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    backgroundColor: '#0B4EA2',
                    marginTop: '6px',
                  }}
                />
                <div>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{item.title}</div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Action Distribution */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
              Action distribution
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              3,248 staff events · Classified by requested action
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
              {ACTION_DISTRIBUTION.map((a) => (
                <div key={a.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
                    <span style={{ color: '#1E293B', fontWeight: 500 }}>{a.label}</span>
                    <span style={{ color: '#0F172A', fontWeight: 700 }}>{a.valueText}</span>
                  </div>
                  <div style={{ height: '6px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${a.pct}%`,
                        height: '100%',
                        backgroundColor: '#0B4EA2',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '14px', lineHeight: 1.5 }}>
            Update and create include 84 non-committed attempts. Completed reads are not data changes.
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

      {/* Staff Activity Modal */}
      {modalRow && (
        <div
          onClick={() => setModalRow(null)}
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
              maxWidth: '500px',
              padding: '22px 24px',
              boxShadow: '0 20px 40px rgba(15,23,42,0.18)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                  {modalRow.name} · {modalRow.adminCode}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>{modalRow.role}</div>
              </div>
              <button
                type="button"
                onClick={() => setModalRow(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px', fontSize: '12px', display: 'grid', gap: '8px', marginBottom: '16px' }}>
              <div><strong>7-day volume:</strong> {modalRow.eventsCount} events ({modalRow.activityMixTop})</div>
              <div><strong>Modules accessed:</strong> {modalRow.modulesLabel}</div>
              <div><strong>Execution breakdown:</strong> {modalRow.activityMixSub}</div>
              <div><strong>Latest recorded action:</strong> {modalRow.recentTime} · {modalRow.recentDesc}</div>
              <div><strong>Latest audit ID:</strong> {modalRow.contextAuditId}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setModalRow(null);
                  navigate('/admin/audits');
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
                Open Event Ledger
              </button>
              <button
                type="button"
                onClick={() => setModalRow(null)}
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
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
