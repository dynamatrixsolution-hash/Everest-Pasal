// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// User & Access Management > Roles
// Visual Source of Truth: media_1795924398191_141f8dad.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  Copy,
  Eye,
  Edit3,
  ShieldCheck,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface RoleDefinitionRow {
  id: string;
  name: string;
  purpose: string;
  defaultScope: string;
  scopeSub: string;
  permissionsCount: number;
  modulesCount: number;
  usersCount: number;
  assignedStaffLabel: string;
  roleType: 'System' | 'Custom';
  status: 'Active';
  updatedDate: string;
  updatedBy: string;
  savedTimestamp: string;
  capabilities: { label: string; stat: string; pct: number }[];
  guardrails: { title: string; body: string }[];
}

const INITIAL_ROLES: RoleDefinitionRow[] = [
  {
    id: 'ROL-01',
    name: 'Super Admin',
    purpose: 'Platform administration and access governance',
    defaultScope: 'All Nepal resources',
    scopeSub: 'Narrowed per assignment',
    permissionsCount: 96,
    modulesCount: 9,
    usersCount: 1,
    assignedStaffLabel: 'Rajesh Sharma',
    roleType: 'System',
    status: 'Active',
    updatedDate: '01 Oct 2026',
    updatedBy: 'System baseline',
    savedTimestamp: 'System baseline · Immutable',
    capabilities: [
      { label: 'User & access management', stat: '12 / 12 capabilities', pct: 100 },
      { label: 'Finance & settlements', stat: '18 / 18 capabilities', pct: 100 },
      { label: 'Support, orders & returns', stat: '36 / 36 capabilities', pct: 100 },
      { label: 'Catalog, reports & audit', stat: '30 / 30 capabilities', pct: 100 },
    ],
    guardrails: [
      {
        title: 'Granted · Full administrative baseline',
        body: 'Includes role creation, settlement approval and security policy configuration.',
      },
      {
        title: 'Protected · Self-lockout prevention',
        body: 'Last Super Admin cannot suspend their own account or revoke their own Super Admin grant.',
      },
      {
        title: 'Audited · Sensitive mutations',
        body: 'Every permission, payout rule and credential update writes an immutable audit event.',
      },
    ],
  },
  {
    id: 'ROL-02',
    name: 'Finance Manager',
    purpose: 'Reconciliation, payouts and settlement approvals',
    defaultScope: 'Nepal settlements',
    scopeSub: 'Narrowed per assignment',
    permissionsCount: 18,
    modulesCount: 5,
    usersCount: 1,
    assignedStaffLabel: 'Bikash Rai',
    roleType: 'Custom',
    status: 'Active',
    updatedDate: '30 Oct 2026',
    updatedBy: 'Rajesh Sharma',
    savedTimestamp: 'Saved 30 Oct 2026, 15:20 NPT',
    capabilities: [
      { label: 'Finance & settlements', stat: '8 / 8 capabilities', pct: 100 },
      { label: 'Payments & refunds', stat: '6 / 8 capabilities', pct: 75 },
      { label: 'Reports & analytics', stat: '3 / 12 capabilities', pct: 25 },
      { label: 'Vendors & orders', stat: '1 / 12 capabilities', pct: 10 },
    ],
    guardrails: [
      {
        title: 'Granted · Settlement & refund approval',
        body: 'Authorises vendor settlements, payout batches and high-value refunds > NPR 25,000.',
      },
      {
        title: 'Not granted · Role management',
        body: 'Cannot create roles, modify permissions or invite administrative staff.',
      },
      {
        title: 'Not granted · Catalog mutation',
        body: 'Read-only visibility on order lines; cannot edit SKU prices or stock.',
      },
    ],
  },
  {
    id: 'ROL-03',
    name: 'Support Manager',
    purpose: 'Resolve customer cases and approve returns',
    defaultScope: 'All support queues',
    scopeSub: 'Narrowed per assignment',
    permissionsCount: 22,
    modulesCount: 7,
    usersCount: 2,
    assignedStaffLabel: 'Anita Shrestha · Nisha Gurung',
    roleType: 'Custom',
    status: 'Active',
    updatedDate: '02 Nov 2026',
    updatedBy: 'Rajesh Sharma',
    savedTimestamp: 'Saved 02 Nov 2026, 16:45 NPT',
    capabilities: [
      { label: 'Support', stat: '6 / 6 capabilities', pct: 100 },
      { label: 'Orders & returns', stat: '8 / 12 capabilities', pct: 67 },
      { label: 'Customers & vendors', stat: '5 / 12 capabilities', pct: 42 },
      { label: 'Reports & access logs', stat: '3 / 12 capabilities', pct: 25 },
    ],
    guardrails: [
      {
        title: 'Granted · Returns approval',
        body: 'Approve support-led refunds up to NPR 25,000. Finance retains settlement approval.',
      },
      {
        title: 'Not granted · Role management',
        body: 'Cannot create roles, grant access or manage admin accounts.',
      },
      {
        title: 'Not granted · Settlement approval',
        body: 'Finance approval and payout exports are outside this role.',
      },
    ],
  },
  {
    id: 'ROL-04',
    name: 'Catalog Manager',
    purpose: 'Maintain products, categories and catalog quality',
    defaultScope: 'Nepal catalog',
    scopeSub: 'Narrowed per assignment',
    permissionsCount: 16,
    modulesCount: 4,
    usersCount: 1,
    assignedStaffLabel: 'Prakash Karki',
    roleType: 'Custom',
    status: 'Active',
    updatedDate: '28 Oct 2026',
    updatedBy: 'Rajesh Sharma',
    savedTimestamp: 'Saved 28 Oct 2026, 11:10 NPT',
    capabilities: [
      { label: 'Products & categories', stat: '8 / 8 capabilities', pct: 100 },
      { label: 'Inventory & stock', stat: '5 / 8 capabilities', pct: 63 },
      { label: 'Vendor listings', stat: '2 / 6 capabilities', pct: 33 },
      { label: 'Catalog reports', stat: '1 / 6 capabilities', pct: 17 },
    ],
    guardrails: [
      {
        title: 'Granted · Product moderation & stock adjustments',
        body: 'Approve vendor SKUs, manage category taxonomy and post verified stock counts.',
      },
      {
        title: 'Not granted · Financial settlements',
        body: 'No access to payout approvals, bank reconciliation or refund disbursement.',
      },
      {
        title: 'Not granted · User access governance',
        body: 'Cannot modify staff roles or view other administrators’ sessions.',
      },
    ],
  },
  {
    id: 'ROL-05',
    name: 'Analyst',
    purpose: 'Read-only operational reporting and exports',
    defaultScope: 'Nepal reporting',
    scopeSub: 'Narrowed per assignment',
    permissionsCount: 10,
    modulesCount: 5,
    usersCount: 2,
    assignedStaffLabel: 'Nisha Gurung · Suman Adhikari',
    roleType: 'System',
    status: 'Active',
    updatedDate: '01 Oct 2026',
    updatedBy: 'System baseline',
    savedTimestamp: 'System baseline · Immutable',
    capabilities: [
      { label: 'Reports & analytics', stat: '6 / 6 capabilities', pct: 100 },
      { label: 'Orders & inventory read', stat: '2 / 12 capabilities', pct: 17 },
      { label: 'Catalog & vendor read', stat: '2 / 12 capabilities', pct: 17 },
      { label: 'Write / approve actions', stat: '0 / 66 capabilities', pct: 2 },
    ],
    guardrails: [
      {
        title: 'Granted · Aggregated reporting & CSV exports',
        body: 'Read-only access to cohort reports and masked operational exports.',
      },
      {
        title: 'Not granted · Any write or approval capability',
        body: 'Zero create, edit, delete or approve permissions across all modules.',
      },
      {
        title: 'Protected · System baseline',
        body: 'Duplicate Analyst to create a department-specific reporting role.',
      },
    ],
  },
];

export const AdminRolesPage: React.FC = () => {
  const { navigate } = useRouter();

  const [roles, setRoles] = useState<RoleDefinitionRow[]>(INITIAL_ROLES);
  const [selectedId, setSelectedId] = useState('ROL-03'); // Support Manager selected matching screenshot
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All role types');

  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'duplicate' | null>(null);
  const [formName, setFormName] = useState('');
  const [formPurpose, setFormPurpose] = useState('');
  const [formScope, setFormScope] = useState('All support queues');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/users-access/roles')
      .then((res: any) => {
        const list = res?.records || res?.data?.records;
        if (Array.isArray(list) && list.length > 0) setRoles(list);
      })
      .catch(() => {});
  }, []);

  const persist = (next: RoleDefinitionRow[]) => {
    setRoles(next);
    ApiClient.post('/api/v1/admin/users-access/roles', { records: next }).catch(() => {});
  };

  const filteredRoles = useMemo(() => {
    return roles.filter((r) => {
      if (typeFilter !== 'All role types' && r.roleType !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.name.toLowerCase().includes(q) && !r.purpose.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [roles, typeFilter, searchQuery]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedId) || roles[2] || roles[0],
    [roles, selectedId]
  );

  const openCreateModal = () => {
    setFormName('');
    setFormPurpose('');
    setFormScope('Nepal catalog');
    setModalMode('create');
  };

  const openDuplicateModal = (source: RoleDefinitionRow) => {
    setSelectedId(source.id);
    setFormName(`${source.name} (Copy)`);
    setFormPurpose(source.purpose);
    setFormScope(source.defaultScope);
    setModalMode('duplicate');
  };

  const openEditModal = (target: RoleDefinitionRow) => {
    setSelectedId(target.id);
    if (target.roleType === 'System') {
      showToast(`${target.name} is a protected system baseline. Duplicate it to customise.`);
      return;
    }
    setFormName(target.name);
    setFormPurpose(target.purpose);
    setFormScope(target.defaultScope);
    setModalMode('edit');
  };

  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPurpose.trim()) return;
    if (modalMode === 'edit') {
      const next = roles.map((r) =>
        r.id === selectedRole.id
          ? {
              ...r,
              name: formName.trim(),
              purpose: formPurpose.trim(),
              defaultScope: formScope.trim(),
              updatedDate: '03 Nov 2026',
              updatedBy: 'Rajesh Sharma',
              savedTimestamp: 'Saved 03 Nov 2026, 10:30 NPT',
            }
          : r
      );
      persist(next);
      showToast(`Updated custom role "${formName.trim()}"`);
    } else {
      const nextId = `ROL-0${roles.length + 1}`;
      const base = modalMode === 'duplicate' ? selectedRole : roles[2];
      const created: RoleDefinitionRow = {
        ...base,
        id: nextId,
        name: formName.trim(),
        purpose: formPurpose.trim(),
        defaultScope: formScope.trim(),
        usersCount: 0,
        assignedStaffLabel: 'No active assignments yet',
        roleType: 'Custom',
        updatedDate: '03 Nov 2026',
        updatedBy: 'Rajesh Sharma',
        savedTimestamp: 'Saved 03 Nov 2026, 10:30 NPT',
      };
      persist([...roles, created]);
      setSelectedId(nextId);
      showToast(`Created custom role "${created.name}"`);
    }
    setModalMode(null);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-role-definitions-nov-2026',
      title: 'Everest Pasal — Role Definitions & Capability Bundles',
      subtitle: 'Reference time · 03 Nov 2026, 10:30 NPT',
      docReference: 'IAM-ROL-20261103',
      headers: ['Role', 'Purpose', 'Default Scope', 'Permissions', 'Active Users', 'Type', 'Last Updated'],
      rows: filteredRoles.map((r) => [
        r.name,
        r.purpose,
        r.defaultScope,
        `${r.permissionsCount} of 96`,
        String(r.usersCount),
        `${r.roleType} · ${r.status}`,
        `${r.updatedDate} (${r.updatedBy})`,
      ]),
      totals: {
        'Role Definitions': String(roles.length),
        'System Baselines': String(roles.filter((r) => r.roleType === 'System').length),
        'Custom Roles': String(roles.filter((r) => r.roleType === 'Custom').length),
        'Active Assignments': '7',
      },
    });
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
            padding: '12px 18px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 9999,
          }}
        >
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMsg}</span>
        </div>
      )}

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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Roles</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Define reusable access bundles. Assign people and resource scopes separately in Role Assignments.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={handleExport}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 15px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#0F172A',
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            <Download size={14} color="#475569" />
            <span>Export roles</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 16px',
              backgroundColor: '#0B4EA2',
              border: '1px solid #0B4EA2',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#FFFFFF',
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            <Plus size={14} />
            <span>Create role</span>
          </button>
        </div>
      </div>

      {/* Reference Time */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '11.5px',
          color: '#64748B',
          marginBottom: '14px',
        }}
      >
        <span>Reference time · 03 Nov 2026, 10:30 NPT (UTC+05:45)</span>
        <span>Internal administration · Nepal marketplace</span>
      </div>

      {/* 4-Column KPI Strip */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '20px 24px',
          marginBottom: '16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Role definitions</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>{roles.length}</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>All {roles.length} roles are active</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>System roles</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>
            {roles.filter((r) => r.roleType === 'System').length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Protected baselines · Not deletable</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Custom roles</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>
            {roles.filter((r) => r.roleType === 'Custom').length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Finance · Support · Catalog</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Active assignments</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>7</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>6 active staff · Nisha has 2 roles</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div
          style={{
            flex: '0 1 280px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '8px 12px',
          }}
        >
          <Search size={14} color="#64748B" />
          <input
            type="text"
            placeholder="Search role name or purpose"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              width: '100%',
              fontSize: '12px',
              fontFamily: "'Poppins', sans-serif",
            }}
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option value="All role types">All role types</option>
          <option value="System">System</option>
          <option value="Custom">Custom</option>
        </select>

        <select
          style={{
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option>Status: Active</option>
          <option>Status: All</option>
        </select>

        <select
          style={{
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option>All modules</option>
          <option>Support</option>
          <option>Finance &amp; Settlements</option>
          <option>Catalog</option>
          <option>Reports &amp; Analytics</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setTypeFilter('All role types');
          }}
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
          Reset filters
        </button>
      </div>

      {/* Role Definitions Table Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          marginBottom: '16px',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '16px 22px', borderBottom: '1px solid #F1F5F9' }}>
          <div style={{ fontSize: '14px', fontWeight: 700 }}>Role definitions</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
            Assigned users counts include active direct assignments only; pending invitations are excluded.
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'ROLE / PURPOSE',
                  'DEFAULT SCOPE',
                  'PERMISSIONS',
                  'USERS',
                  'TYPE / STATUS',
                  'LAST UPDATED',
                  'ACTIONS',
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '11px 18px',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      color: '#64748B',
                      letterSpacing: '0.4px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRoles.map((row) => {
                const isSelected = row.id === selectedRole.id;
                const isSys = row.roleType === 'System';
                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '13.5px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{row.name}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.purpose}</div>
                    </td>
                    <td style={{ padding: '13.5px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.defaultScope}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.scopeSub}</div>
                    </td>
                    <td style={{ padding: '13.5px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{row.permissionsCount}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>of 96 available</div>
                    </td>
                    <td style={{ padding: '13.5px 18px', fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                      {row.usersCount}
                    </td>
                    <td style={{ padding: '13.5px 18px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            padding: '3px 9px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: isSys ? '#E0F2FE' : '#F1F5F9',
                            color: isSys ? '#0369A1' : '#475569',
                          }}
                        >
                          {row.roleType}
                        </span>
                        <span
                          style={{
                            padding: '3px 9px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: '#DCFCE7',
                            color: '#15803D',
                          }}
                        >
                          {row.status}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '13.5px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.updatedDate}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.updatedBy}</div>
                    </td>
                    <td style={{ padding: '13.5px 18px' }}>
                      {isSys ? (
                        <div>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <Eye size={13} color="#0B4EA2" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedId(row.id);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#0B4EA2',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: 0,
                                fontFamily: "'Poppins', sans-serif",
                              }}
                            >
                              View
                            </button>
                            <span style={{ color: '#94A3B8' }}>·</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openDuplicateModal(row);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#0B4EA2',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: 0,
                                fontFamily: "'Poppins', sans-serif",
                              }}
                            >
                              Duplicate
                            </button>
                          </div>
                          <div style={{ fontSize: '10.5px', color: '#94A3B8', marginTop: '2px' }}>
                            Protected definition
                          </div>
                        </div>
                      ) : isSelected ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(row);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#0B4EA2',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            padding: 0,
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        >
                          Selected · Edit
                        </button>
                      ) : (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <Edit3 size={13} color="#0B4EA2" />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(row);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#0B4EA2',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                              fontFamily: "'Poppins', sans-serif",
                            }}
                          >
                            Edit
                          </button>
                          <span style={{ color: '#94A3B8' }}>·</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDuplicateModal(row);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#0B4EA2',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                              fontFamily: "'Poppins', sans-serif",
                            }}
                          >
                            Duplicate
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div
          style={{
            padding: '13px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '11.5px',
            color: '#64748B',
          }}
        >
          <span>
            Showing 1–{filteredRoles.length} of {roles.length} role definitions
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>10 per page</span>
            <button
              type="button"
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#64748B',
              }}
            >
              Previous
            </button>
            <span
              style={{
                padding: '5px 10px',
                borderRadius: '6px',
                backgroundColor: '#EFF6FF',
                color: '#0B4EA2',
                fontWeight: 700,
              }}
            >
              1
            </span>
            <span>of 1</span>
            <button
              type="button"
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#64748B',
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Access Overview & Guardrails */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        {/* Left: Access Overview */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>{selectedRole.name} · Access overview</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Selected {selectedRole.roleType.toLowerCase()} role · {selectedRole.status} · {selectedRole.savedTimestamp}
              </div>
            </div>
            <button
              type="button"
              onClick={() => openDuplicateModal(selectedRole)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 600,
                color: '#0F172A',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              <Copy size={13} color="#475569" />
              <span>Duplicate role</span>
            </button>
          </div>

          {/* 3 Summary Columns */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700 }}>{selectedRole.permissionsCount} permissions</div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                Across {selectedRole.modulesCount} modules
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700 }}>{selectedRole.usersCount} assigned staff</div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                {selectedRole.assignedStaffLabel}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700 }}>Scoped access</div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{selectedRole.defaultScope}</div>
            </div>
          </div>

          {/* Capability Bars */}
          <div style={{ marginBottom: '14px' }}>
            {selectedRole.capabilities.map((cap) => (
              <div key={cap.label} style={{ marginBottom: '11px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '5px' }}>
                  <span style={{ color: '#0F172A', fontWeight: 500 }}>{cap.label}</span>
                  <span style={{ color: '#0F172A', fontWeight: 700 }}>{cap.stat}</span>
                </div>
                <div style={{ height: '6px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${cap.pct}%`,
                      height: '100%',
                      backgroundColor: '#0B4EA2',
                      borderRadius: '999px',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin/users/permissions')}
            style={{
              background: 'none',
              border: 'none',
              color: '#0B4EA2',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            Open complete permission matrix →
          </button>
        </div>

        {/* Right: Role Guardrails */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Role guardrails</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              Sensitive access is explicit, never assumed
            </div>

            {selectedRole.guardrails.map((g) => (
              <div key={g.title} style={{ marginBottom: '13px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{g.title}</div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', lineHeight: 1.5 }}>
                  {g.body}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin/users/permissions')}
            style={{
              background: 'none',
              border: 'none',
              color: '#0B4EA2',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
              textAlign: 'left',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            Review sensitive permissions →
          </button>
        </div>
      </div>

      {/* Bottom Soft Blue Policy Strip */}
      <div
        style={{
          backgroundColor: '#F0F7FF',
          border: '1px solid #DBEAFE',
          borderRadius: '10px',
          padding: '13px 18px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ShieldCheck size={17} color="#0B4EA2" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
              System roles are protected baselines
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              Super Admin and Analyst cannot be deleted or edited here. Duplicate a baseline to create a custom role; existing assignments stay unchanged.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => showToast('Baseline policy: System roles require code-reviewed migration to alter.')}
          style={{
            background: 'none',
            border: 'none',
            color: '#0B4EA2',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          View role policy →
        </button>
      </div>

      {/* Footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '11px',
          color: '#94A3B8',
        }}
      >
        <span>Illustrative data · IPs masked · Static controls only · All times NPT</span>
        <span>Everest Pasal / Roles</span>
      </div>

      {/* Create / Edit / Duplicate Modal */}
      {modalMode && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9998,
            padding: '16px',
          }}
        >
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                {modalMode === 'create'
                  ? 'Create custom role'
                  : modalMode === 'duplicate'
                  ? `Duplicate ${selectedRole.name}`
                  : `Edit ${selectedRole.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveRole} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Role name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Logistics Coordinator"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Purpose</label>
                <input
                  type="text"
                  required
                  placeholder="Describe operational responsibility"
                  value={formPurpose}
                  onChange={(e) => setFormPurpose(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Default resource scope</label>
                <input
                  type="text"
                  required
                  value={formScope}
                  onChange={(e) => setFormScope(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#0B4EA2',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Save role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
