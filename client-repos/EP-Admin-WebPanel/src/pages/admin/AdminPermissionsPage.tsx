// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// User & Access Management > Permissions
// Visual Source of Truth: media_1795924398183_809e5a3b.jpg
// ==============================================================================

import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Download,
  Edit3,
  ShieldCheck,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

type ActionCol = 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'export';

interface MatrixModuleRow {
  moduleName: string;
  resourceScope: string;
  grants: Record<ActionCol, boolean>;
}

interface SpotlightPermissionRow {
  title: string;
  keyCode: string;
  sensitivity: 'Standard' | 'Sensitive';
  boundary: string;
  granted: boolean;
  reviewNote: string;
}

const ACTION_COLS: { key: ActionCol; label: string }[] = [
  { key: 'view', label: 'VIEW' },
  { key: 'create', label: 'CREATE' },
  { key: 'edit', label: 'EDIT' },
  { key: 'delete', label: 'DELETE' },
  { key: 'approve', label: 'APPROVE' },
  { key: 'export', label: 'EXPORT' },
];

const INITIAL_SUPPORT_MATRIX: MatrixModuleRow[] = [
  {
    moduleName: 'Support',
    resourceScope: 'All Nepal support queues',
    grants: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
  },
  {
    moduleName: 'Orders',
    resourceScope: 'Support-linked orders only',
    grants: { view: true, create: false, edit: true, delete: false, approve: true, export: true },
  },
  {
    moduleName: 'Customers',
    resourceScope: 'Support-linked profiles',
    grants: { view: true, create: false, edit: true, delete: false, approve: false, export: true },
  },
  {
    moduleName: 'Vendors',
    resourceScope: 'Support-linked profiles',
    grants: { view: true, create: false, edit: true, delete: false, approve: false, export: false },
  },
  {
    moduleName: 'Returns & Refunds',
    resourceScope: 'Refunds ≤ NPR 25,000',
    grants: { view: true, create: false, edit: true, delete: false, approve: true, export: true },
  },
  {
    moduleName: 'Reports & Analytics',
    resourceScope: 'Support reports only',
    grants: { view: true, create: false, edit: false, delete: false, approve: false, export: true },
  },
  {
    moduleName: 'Access Logs',
    resourceScope: 'Own access events only',
    grants: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
  },
  {
    moduleName: 'Finance & Settlements',
    resourceScope: 'Not in this role',
    grants: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
  },
  {
    moduleName: 'User & Access Management',
    resourceScope: 'Not in this role',
    grants: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
  },
];

const SPOTLIGHT_CATALOGUE: SpotlightPermissionRow[] = [
  {
    title: 'View support cases',
    keyCode: 'support.ticket.view',
    sensitivity: 'Standard',
    boundary: 'All support queues',
    granted: true,
    reviewNote: 'Read-only case visibility',
  },
  {
    title: 'Delete duplicate cases',
    keyCode: 'support.ticket.delete',
    sensitivity: 'Sensitive',
    boundary: 'Duplicate cases only',
    granted: true,
    reviewNote: 'Reason and case history retained',
  },
  {
    title: 'Approve customer refunds',
    keyCode: 'returns.refund.approve',
    sensitivity: 'Sensitive',
    boundary: 'Up to NPR 25,000',
    granted: true,
    reviewNote: 'Escalate higher amounts to Finance',
  },
  {
    title: 'Export customer case data',
    keyCode: 'customers.profile.export',
    sensitivity: 'Sensitive',
    boundary: 'Support-linked profiles',
    granted: true,
    reviewNote: 'Purpose-limited export only',
  },
  {
    title: 'Approve vendor settlements',
    keyCode: 'finance.settlement.approve',
    sensitivity: 'Sensitive',
    boundary: 'Nepal settlements',
    granted: false,
    reviewNote: 'Requires Finance Manager',
  },
  {
    title: 'Assign admin roles',
    keyCode: 'access.role.assign',
    sensitivity: 'Sensitive',
    boundary: 'Internal staff accounts',
    granted: false,
    reviewNote: 'Requires Super Admin',
  },
];

const ROLE_META: Record<string, { type: string; staff: string; saved: string }> = {
  'Support Manager': {
    type: 'Custom role',
    staff: '7 modules · 2 assigned staff',
    saved: 'Saved 02 Nov · 16:45 NPT',
  },
  'Finance Manager': {
    type: 'Custom role',
    staff: '5 modules · 1 assigned staff',
    saved: 'Saved 30 Oct · 15:20 NPT',
  },
  'Catalog Manager': {
    type: 'Custom role',
    staff: '4 modules · 1 assigned staff',
    saved: 'Saved 28 Oct · 11:10 NPT',
  },
  'Super Admin': {
    type: 'System role',
    staff: '9 modules · 1 assigned staff',
    saved: 'System baseline · Immutable',
  },
  Analyst: {
    type: 'System role',
    staff: '5 modules · 2 assigned staff',
    saved: 'System baseline · Immutable',
  },
};

export const AdminPermissionsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [selectedRole, setSelectedRole] = useState('Support Manager');
  const [matrix, setMatrix] = useState<MatrixModuleRow[]>(INITIAL_SUPPORT_MATRIX);
  const [editMode, setEditMode] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All modules');
  const [grantFilter, setGrantFilter] = useState('All grant states');
  const [sensitivityFilter, setSensitivityFilter] = useState('All sensitivities');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  const totalGranted = useMemo(() => {
    if (selectedRole === 'Super Admin') return 96;
    if (selectedRole === 'Finance Manager') return 18;
    if (selectedRole === 'Catalog Manager') return 16;
    if (selectedRole === 'Analyst') return 10;
    return matrix.reduce(
      (sum, row) => sum + ACTION_COLS.filter((c) => row.grants[c.key]).length,
      0
    );
  }, [matrix, selectedRole]);

  const filteredMatrix = useMemo(() => {
    return matrix.filter((row) => {
      if (moduleFilter !== 'All modules' && row.moduleName !== moduleFilter) return false;
      const anyGranted = ACTION_COLS.some((c) => row.grants[c.key]);
      if (grantFilter === 'Granted' && !anyGranted) return false;
      if (grantFilter === 'Not granted' && anyGranted) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!row.moduleName.toLowerCase().includes(q) && !row.resourceScope.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [matrix, moduleFilter, grantFilter, searchQuery]);

  const filteredSpotlight = useMemo(() => {
    return SPOTLIGHT_CATALOGUE.filter((item) => {
      if (sensitivityFilter !== 'All sensitivities' && item.sensitivity !== sensitivityFilter) return false;
      if (grantFilter === 'Granted' && !item.granted) return false;
      if (grantFilter === 'Not granted' && item.granted) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!item.title.toLowerCase().includes(q) && !item.keyCode.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [sensitivityFilter, grantFilter, searchQuery]);

  const toggleCell = (moduleName: string, col: ActionCol) => {
    if (!editMode) return;
    if (selectedRole === 'Super Admin' || selectedRole === 'Analyst') {
      showToast(`${selectedRole} is a protected system baseline and cannot be modified.`);
      return;
    }
    setMatrix((prev) =>
      prev.map((r) =>
        r.moduleName === moduleName
          ? { ...r, grants: { ...r.grants, [col]: !r.grants[col] } }
          : r
      )
    );
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/users-access/permissions')
      .then((res: any) => {
        const saved = res?.data?.records || res?.records;
        if (Array.isArray(saved) && saved.length > 0 && saved[0]?.moduleName && saved[0]?.grants) {
          setMatrix(saved);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleEdit = () => {
    if (selectedRole === 'Super Admin' || selectedRole === 'Analyst') {
      showToast(`${selectedRole} is a system role. Duplicate it on the Roles page to edit permissions.`);
      return;
    }
    if (editMode) {
      setEditMode(false);
      ApiClient.post('/api/v1/admin/users-access/permissions', { records: matrix }).catch(() => {});
      showToast(`Saved ${selectedRole} permission matrix (${totalGranted} granted capabilities)`);
    } else {
      setEditMode(true);
      showToast(`Editing ${selectedRole} matrix — click any capability cell to toggle`);
    }
  };

  const handleExport = () => {
    openExportDialog({
      filename: `everest-pasal-permission-matrix-${selectedRole.toLowerCase().replace(/\s+/g, '-')}`,
      title: `Everest Pasal — Permission Matrix (${selectedRole})`,
      subtitle: 'Reference time · 03 Nov 2026, 10:30 NPT',
      docReference: 'IAM-PRM-20261103',
      headers: ['Module', 'Resource Scope', 'View', 'Create', 'Edit', 'Delete', 'Approve', 'Export'],
      rows: filteredMatrix.map((r) => [
        r.moduleName,
        r.resourceScope,
        r.grants.view ? 'Granted' : '—',
        r.grants.create ? 'Granted' : '—',
        r.grants.edit ? 'Granted' : '—',
        r.grants.delete ? 'Granted' : '—',
        r.grants.approve ? 'Granted' : '—',
        r.grants.export ? 'Granted' : '—',
      ]),
      totals: {
        'Selected Role': selectedRole,
        'Granted Capabilities': `${totalGranted} / 96 available`,
      },
    });
  };

  const meta = ROLE_META[selectedRole] || ROLE_META['Support Manager'];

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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Permissions</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Browse the permission catalogue and preview capabilities for a specific role and resource scope.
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
            <span>Export matrix</span>
          </button>

          <button
            type="button"
            onClick={handleToggleEdit}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 16px',
              backgroundColor: editMode ? '#15803D' : '#0B4EA2',
              border: editMode ? '1px solid #15803D' : '1px solid #0B4EA2',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#FFFFFF',
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            <Edit3 size={14} />
            <span>{editMode ? 'Save role permissions' : 'Edit role permissions'}</span>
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

      {/* Selected Role Selector Strip */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '18px 24px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', marginBottom: '4px' }}>
            SELECTED ROLE
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setEditMode(false);
              }}
              style={{
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: '18px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                padding: 0,
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              <option value="Support Manager">Support Manager</option>
              <option value="Finance Manager">Finance Manager</option>
              <option value="Catalog Manager">Catalog Manager</option>
              <option value="Super Admin">Super Admin</option>
              <option value="Analyst">Analyst</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
            <span
              style={{
                padding: '2.5px 9px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                backgroundColor: '#E0F2FE',
                color: '#0369A1',
              }}
            >
              {meta.type}
            </span>
            <span
              style={{
                padding: '2.5px 9px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                backgroundColor: '#DCFCE7',
                color: '#15803D',
              }}
            >
              {editMode ? 'Editing' : 'Saved'}
            </span>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '13px', fontWeight: 700 }}>{totalGranted} granted / 96 available</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{meta.staff}</div>
        </div>

        <div>
          <div style={{ fontSize: '13px', fontWeight: 700 }}>{meta.saved}</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
            By Rajesh Sharma · {editMode ? 'Unsaved edits active' : 'No unsaved changes'}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/users/roles')}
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
          View role definition →
        </button>
      </div>

      {/* Soft Blue Info Banner */}
      <div
        style={{
          backgroundColor: '#F0F7FF',
          border: '1px solid #DBEAFE',
          borderRadius: '10px',
          padding: '13px 18px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <ShieldCheck size={17} color="#0B4EA2" style={{ flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
            This is a role preview, not a global permission editor
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
            All grants below come directly from {selectedRole}. Assignment scopes can narrow these grants; other roles may add capabilities to a person&apos;s effective access.
          </div>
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
            placeholder="Search modules or permission keys"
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
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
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
          <option value="All modules">All modules</option>
          {matrix.map((m) => (
            <option key={m.moduleName} value={m.moduleName}>
              {m.moduleName}
            </option>
          ))}
        </select>

        <select
          value={grantFilter}
          onChange={(e) => setGrantFilter(e.target.value)}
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
          <option value="All grant states">All grant states</option>
          <option value="Granted">Granted</option>
          <option value="Not granted">Not granted</option>
        </select>

        <select
          value={sensitivityFilter}
          onChange={(e) => setSensitivityFilter(e.target.value)}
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
          <option value="All sensitivities">All sensitivities</option>
          <option value="Sensitive">Sensitive</option>
          <option value="Standard">Standard</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setModuleFilter('All modules');
            setGrantFilter('All grant states');
            setSensitivityFilter('All sensitivities');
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

      {/* Module / Action Matrix Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          marginBottom: '16px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid #F1F5F9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Module / action matrix</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              {selectedRole} · Saved configuration · {totalGranted} granted capabilities across 7 modules
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '11.5px' }}>
            <span style={{ color: '#15803D', fontWeight: 600 }}>✓ Granted</span>
            <span style={{ color: '#94A3B8', fontWeight: 500 }}>— Not granted</span>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                <th
                  style={{
                    padding: '11px 22px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: '#64748B',
                    letterSpacing: '0.4px',
                  }}
                >
                  MODULE / RESOURCE SCOPE
                </th>
                {ACTION_COLS.map((col) => (
                  <th
                    key={col.key}
                    style={{
                      padding: '11px 18px',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      color: '#64748B',
                      letterSpacing: '0.4px',
                      textAlign: 'center',
                    }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredMatrix.map((row) => (
                <tr key={row.moduleName} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '12.5px 22px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{row.moduleName}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.resourceScope}</div>
                  </td>
                  {ACTION_COLS.map((col) => {
                    const isGranted =
                      selectedRole === 'Super Admin'
                        ? true
                        : selectedRole === 'Analyst'
                        ? col.key === 'view' && row.resourceScope !== 'Not in this role'
                        : row.grants[col.key];
                    return (
                      <td
                        key={col.key}
                        onClick={() => toggleCell(row.moduleName, col.key)}
                        style={{
                          padding: '12.5px 18px',
                          textAlign: 'center',
                          cursor: editMode ? 'pointer' : 'default',
                        }}
                      >
                        {isGranted ? (
                          <span
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '6px',
                              backgroundColor: '#DCFCE7',
                              color: '#15803D',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Check size={13} strokeWidth={2.6} />
                          </span>
                        ) : (
                          <span style={{ color: '#94A3B8', fontSize: '13px', fontWeight: 500 }}>—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 22px', fontSize: '11px', color: '#64748B' }}>
          &apos;Approve&apos; is resource-specific: support escalations, order exceptions and refunds. Export never includes credentials, recovery codes or unmasked sign-in data.
        </div>
      </div>

      {/* Permission Catalogue · Sensitive Access Spotlight Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          marginBottom: '20px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid #F1F5F9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700 }}>
              Permission catalogue · Sensitive access spotlight
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              6 highlighted entries from the 96-permission catalogue · Role grant provenance remains visible
            </div>
          </div>
          <button
            type="button"
            onClick={() => showToast('Showing sensitive access spotlight (96 total permissions indexed)')}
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
            Browse all 96 permissions →
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {['PERMISSION / KEY', 'SENSITIVITY', 'RESOURCE BOUNDARY', 'ROLE GRANT / PROVENANCE', 'REVIEW NOTE'].map(
                  (h) => (
                    <th
                      key={h}
                      style={{
                        padding: '11px 22px',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        color: '#64748B',
                        letterSpacing: '0.4px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {filteredSpotlight.map((item) => (
                <tr key={item.keyCode} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '13px 22px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{item.title}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{item.keyCode}</div>
                  </td>
                  <td style={{ padding: '13px 22px' }}>
                    <span
                      style={{
                        padding: '3px 9px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: item.sensitivity === 'Sensitive' ? '#FEF3C7' : '#F1F5F9',
                        color: item.sensitivity === 'Sensitive' ? '#B45309' : '#475569',
                      }}
                    >
                      {item.sensitivity}
                    </span>
                  </td>
                  <td style={{ padding: '13px 22px', fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                    {item.boundary}
                  </td>
                  <td style={{ padding: '13px 22px' }}>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: item.granted ? '#DCFCE7' : '#F1F5F9',
                        color: item.granted ? '#15803D' : '#475569',
                      }}
                    >
                      {item.granted ? 'Granted · Direct role' : 'Not granted'}
                    </span>
                  </td>
                  <td style={{ padding: '13px 22px', fontSize: '12px', fontWeight: 500, color: '#334155' }}>
                    {item.reviewNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          style={{
            padding: '12px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '11px',
            color: '#64748B',
          }}
        >
          <span>Preview only · Edit within the selected role to change grants</span>
          <button
            type="button"
            onClick={() => navigate('/admin/users/role-assignments')}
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
            View effective access by admin →
          </button>
        </div>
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
        <span>Everest Pasal / Permissions</span>
      </div>
    </div>
  );
};
