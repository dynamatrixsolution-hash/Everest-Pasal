// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// User & Access Management > Role Assignments
// Visual Source of Truth: media_1795924398188_f41f4404.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  UserPlus,
  ShieldCheck,
  FileText,
  Eye,
  Ban,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface RoleAssignmentRow {
  id: string;
  initials: string;
  adminName: string;
  adminSub: string;
  roleName: string;
  roleSub: string;
  resourceScope: string;
  scopeSub: string;
  assignedBy: string;
  assignedDate: string;
  expiryMain: string;
  expirySub: string;
  status: 'Active' | 'Expired' | 'Revoked';
  protectedGrant?: boolean;
}

const INITIAL_ASSIGNMENTS: RoleAssignmentRow[] = [
  {
    id: 'ASG-01',
    initials: 'RS',
    adminName: 'Rajesh Sharma',
    adminSub: 'Current administrator',
    roleName: 'Super Admin',
    roleSub: 'Direct assignment',
    resourceScope: 'All Nepal resources',
    scopeSub: 'Resource-limited role grant',
    assignedBy: 'System bootstrap',
    assignedDate: '01 Oct 2026',
    expiryMain: 'No expiry',
    expirySub: 'Until revoked',
    status: 'Active',
    protectedGrant: true,
  },
  {
    id: 'ASG-02',
    initials: 'AS',
    adminName: 'Anita Shrestha',
    adminSub: 'Internal staff',
    roleName: 'Support Manager',
    roleSub: 'Direct assignment',
    resourceScope: 'All Nepal support queues',
    scopeSub: 'Refund approval ≤ NPR 25,000',
    assignedBy: 'Rajesh Sharma',
    assignedDate: '03 Oct 2026',
    expiryMain: 'No expiry',
    expirySub: 'Until revoked',
    status: 'Active',
  },
  {
    id: 'ASG-03',
    initials: 'BR',
    adminName: 'Bikash Rai',
    adminSub: 'Internal staff',
    roleName: 'Finance Manager',
    roleSub: 'Direct assignment',
    resourceScope: 'Nepal settlements',
    scopeSub: 'Settlement resources only',
    assignedBy: 'Rajesh Sharma',
    assignedDate: '05 Oct 2026',
    expiryMain: 'No expiry',
    expirySub: 'Until revoked',
    status: 'Active',
  },
  {
    id: 'ASG-04',
    initials: 'PK',
    adminName: 'Prakash Karki',
    adminSub: 'Internal staff',
    roleName: 'Catalog Manager',
    roleSub: 'Direct assignment',
    resourceScope: 'Nepal catalog',
    scopeSub: 'Resource-limited role grant',
    assignedBy: 'Rajesh Sharma',
    assignedDate: '08 Oct 2026',
    expiryMain: 'No expiry',
    expirySub: 'Until revoked',
    status: 'Active',
  },
  {
    id: 'ASG-05',
    initials: 'NG',
    adminName: 'Nisha Gurung',
    adminSub: 'Internal staff',
    roleName: 'Support Manager',
    roleSub: 'Direct assignment',
    resourceScope: 'All Nepal support queues',
    scopeSub: 'Refund approval ≤ NPR 25,000',
    assignedBy: 'Rajesh Sharma',
    assignedDate: '15 Oct 2026',
    expiryMain: '30 Nov · 18:00',
    expirySub: '2026 · NPT',
    status: 'Active',
  },
  {
    id: 'ASG-06',
    initials: 'NG',
    adminName: 'Nisha Gurung',
    adminSub: 'Internal staff',
    roleName: 'Analyst',
    roleSub: 'Direct assignment',
    resourceScope: 'Support reports only',
    scopeSub: 'Resource-limited role grant',
    assignedBy: 'Rajesh Sharma',
    assignedDate: '15 Oct 2026',
    expiryMain: '30 Nov · 18:00',
    expirySub: '2026 · NPT',
    status: 'Active',
  },
  {
    id: 'ASG-07',
    initials: 'SA',
    adminName: 'Suman Adhikari',
    adminSub: 'Internal staff',
    roleName: 'Analyst',
    roleSub: 'Direct assignment',
    resourceScope: 'Nepal reporting',
    scopeSub: 'Resource-limited role grant',
    assignedBy: 'Rajesh Sharma',
    assignedDate: '20 Oct 2026',
    expiryMain: 'No expiry',
    expirySub: 'Until revoked',
    status: 'Active',
  },
  {
    id: 'ASG-08',
    initials: 'DT',
    adminName: 'Deepak Tamang',
    adminSub: 'Account suspended',
    roleName: 'Analyst',
    roleSub: 'Direct assignment',
    resourceScope: 'Nepal reporting',
    scopeSub: 'Resource-limited role grant',
    assignedBy: 'Rajesh Sharma',
    assignedDate: '01 Oct 2026',
    expiryMain: '30 Oct · 18:00',
    expirySub: '2026 · NPT',
    status: 'Expired',
  },
];

export const AdminRoleAssignmentsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [assignments, setAssignments] = useState<RoleAssignmentRow[]>(INITIAL_ASSIGNMENTS);
  const [selectedAdminName, setSelectedAdminName] = useState('Nisha Gurung');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [statusFilter, setStatusFilter] = useState('All assignment statuses');

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState('Suman Adhikari');
  const [newRole, setNewRole] = useState('Support Manager');
  const [newScope, setNewScope] = useState('All Nepal support queues');
  const [newExpiry, setNewExpiry] = useState('No expiry');

  const [revokeTarget, setRevokeTarget] = useState<RoleAssignmentRow | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/users-access/role-assignments')
      .then((res: any) => {
        const list = res?.records || res?.data?.records;
        if (Array.isArray(list) && list.length > 0) setAssignments(list);
      })
      .catch(() => {});
  }, []);

  const persist = (next: RoleAssignmentRow[]) => {
    setAssignments(next);
    ApiClient.post('/api/v1/admin/users-access/role-assignments', { records: next }).catch(() => {});
  };

  const filtered = useMemo(() => {
    return assignments.filter((a) => {
      if (roleFilter !== 'All roles' && a.roleName !== roleFilter) return false;
      if (statusFilter !== 'All assignment statuses' && a.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !a.adminName.toLowerCase().includes(q) &&
          !a.roleName.toLowerCase().includes(q) &&
          !a.resourceScope.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [assignments, roleFilter, statusFilter, searchQuery]);

  const selectedAdminGrants = useMemo(
    () => assignments.filter((a) => a.adminName === selectedAdminName && a.status === 'Active'),
    [assignments, selectedAdminName]
  );

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = newAdmin.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
    const created: RoleAssignmentRow = {
      id: `ASG-0${assignments.length + 1}`,
      initials,
      adminName: newAdmin,
      adminSub: 'Internal staff',
      roleName: newRole,
      roleSub: 'Direct assignment',
      resourceScope: newScope,
      scopeSub: 'Resource-limited role grant',
      assignedBy: 'Rajesh Sharma',
      assignedDate: '03 Nov 2026',
      expiryMain: newExpiry === 'No expiry' ? 'No expiry' : '31 Dec · 18:00',
      expirySub: newExpiry === 'No expiry' ? 'Until revoked' : '2026 · NPT',
      status: 'Active',
    };
    persist([...assignments, created]);
    setSelectedAdminName(newAdmin);
    setAssignModalOpen(false);
    showToast(`Granted ${newRole} (${newScope}) to ${newAdmin}`);
  };

  const handleConfirmRevoke = () => {
    if (!revokeTarget) return;
    if (revokeTarget.protectedGrant) {
      showToast('Last Super Admin grant is protected and cannot be revoked.');
      setRevokeTarget(null);
      return;
    }
    const next = assignments.map((a) =>
      a.id === revokeTarget.id
        ? { ...a, status: 'Revoked' as const, expiryMain: 'Revoked · 03 Nov', expirySub: 'By Rajesh Sharma' }
        : a
    );
    persist(next);
    showToast(`Revoked ${revokeTarget.roleName} assignment for ${revokeTarget.adminName}`);
    setRevokeTarget(null);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-role-assignments-nov-2026',
      title: 'Everest Pasal — Direct Role Assignments Register',
      subtitle: 'Reference time · 03 Nov 2026, 10:30 NPT',
      docReference: 'IAM-ASG-20261103',
      headers: ['Admin', 'Role', 'Resource Scope', 'Assigned By / Date', 'Expiry', 'Status'],
      rows: filtered.map((a) => [
        a.adminName,
        a.roleName,
        a.resourceScope,
        `${a.assignedBy} (${a.assignedDate})`,
        `${a.expiryMain} · ${a.expirySub}`,
        a.status,
      ]),
      totals: {
        'Active Direct Assignments': String(assignments.filter((a) => a.status === 'Active').length),
        'Time-Limited Grants': '2',
        'Expired Assignments': '1',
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Role Assignments</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Review direct role grants to staff, their resource boundaries and time-limited access.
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
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => setAssignModalOpen(true)}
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
            <UserPlus size={14} />
            <span>Assign role</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Active direct assignments</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>
            {assignments.filter((a) => a.status === 'Active').length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Across 6 active staff accounts</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Time-limited grants</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>2</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Nisha Gurung · Expire 30 Nov</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Expired assignments</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>1</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Deepak Tamang · No current grant</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Critical access</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>1</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Last Super Admin · Protected</div>
        </div>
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
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ShieldCheck size={17} color="#0B4EA2" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
              Direct assignments are not effective permissions
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              A person can hold multiple roles. Revoking one assignment leaves their other grants intact. Expired assignments do not provide access.
            </div>
          </div>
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
            whiteSpace: 'nowrap',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          Review effective access →
        </button>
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
            placeholder="Search admin, role or scope"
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
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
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
          <option value="All roles">All roles</option>
          <option value="Super Admin">Super Admin</option>
          <option value="Support Manager">Support Manager</option>
          <option value="Finance Manager">Finance Manager</option>
          <option value="Catalog Manager">Catalog Manager</option>
          <option value="Analyst">Analyst</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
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
          <option value="All assignment statuses">All assignment statuses</option>
          <option value="Active">Active</option>
          <option value="Expired">Expired</option>
          <option value="Revoked">Revoked</option>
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
          <option>Assigned: Oct–Nov 2026</option>
          <option>All dates</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setRoleFilter('All roles');
            setStatusFilter('All assignment statuses');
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

      {/* Direct Role Assignments Table */}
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
          <div style={{ fontSize: '14px', fontWeight: 700 }}>Direct role assignments</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
            7 active + 1 expired · Pending invitation for Pooja Thapa is not an active assignment
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'ADMIN',
                  'ROLE',
                  'RESOURCE SCOPE',
                  'ASSIGNED BY / DATE',
                  'EXPIRY · NPT',
                  'ASSIGNMENT STATUS',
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
              {filtered.map((row) => {
                const isSelectedAdmin = row.adminName === selectedAdminName;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedAdminName(row.adminName)}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      backgroundColor: isSelectedAdmin ? '#EFF6FF' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span
                          style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            backgroundColor: isSelectedAdmin ? '#DBEAFE' : '#EFF6FF',
                            color: '#0B4EA2',
                            fontSize: '11px',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {row.initials}
                        </span>
                        <div>
                          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{row.adminName}</div>
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '1px' }}>{row.adminSub}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.roleName}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.roleSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.resourceScope}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.scopeSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.assignedBy}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.assignedDate}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.expiryMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.expirySub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <span
                        style={{
                          padding: '3px 9px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor:
                            row.status === 'Active'
                              ? '#DCFCE7'
                              : row.status === 'Revoked'
                              ? '#FEE2E2'
                              : '#F1F5F9',
                          color:
                            row.status === 'Active'
                              ? '#15803D'
                              : row.status === 'Revoked'
                              ? '#B91C1C'
                              : '#475569',
                        }}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      {row.protectedGrant ? (
                        <div>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#0B4EA2', fontSize: '12px', fontWeight: 600 }}>
                            <FileText size={13} />
                            <span>Review · Protected</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', color: '#94A3B8', marginTop: '2px' }}>
                            <Ban size={11} />
                            <span>Revoke unavailable</span>
                          </div>
                        </div>
                      ) : row.status === 'Active' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRevokeTarget(row);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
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
                          <FileText size={13} />
                          <span>Review · Revoke</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            showToast(`Viewing historical assignment log for ${row.adminName}`);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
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
                          <Eye size={13.5} />
                          <span>View history</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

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
            Showing 1–{filtered.length} of {assignments.length} direct assignments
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

      {/* Bottom 2-Column Context Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        {/* Left: Selected Admin Grants */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>Selected admin · {selectedAdminName}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                {selectedAdminGrants.length} active direct role{selectedAdminGrants.length === 1 ? '' : 's'} ·{' '}
                {selectedAdminName === 'Nisha Gurung' ? 'Temporary support rotation' : 'Direct role evaluation'}
              </div>
            </div>
            <span
              style={{
                padding: '3px 9px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                backgroundColor: '#E0F2FE',
                color: '#0369A1',
              }}
            >
              Review
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '12px',
              marginBottom: '14px',
            }}
          >
            {selectedAdminGrants.length > 0 ? (
              selectedAdminGrants.map((g) => (
                <div key={g.id}>
                  <div style={{ fontSize: '12px', fontWeight: 700 }}>{g.roleName}</div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{g.resourceScope}</div>
                </div>
              ))
            ) : (
              <div style={{ fontSize: '12px', color: '#64748B' }}>No active direct role grants.</div>
            )}
          </div>

          <div
            style={{
              backgroundColor: '#F0F7FF',
              border: '1px solid #DBEAFE',
              borderRadius: '8px',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              marginBottom: '14px',
            }}
          >
            <ShieldCheck size={16} color="#0B4EA2" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700 }}>
                {selectedAdminName === 'Nisha Gurung'
                  ? 'Both assignments expire 30 Nov, 18:00 NPT'
                  : 'Scoped role evaluation'}
              </div>
              <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px', lineHeight: 1.5 }}>
                {selectedAdminName === 'Nisha Gurung'
                  ? 'Review with the support lead before extending. Removing Analyst does not remove her Support Manager grant.'
                  : 'Effective access combines all active, non-expired direct role grants within their assigned resource boundaries.'}
              </div>
            </div>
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
            Review {selectedAdminName.split(' ')[0]}&apos;s effective access →
          </button>
        </div>

        {/* Right: Before revoking */}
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
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Before revoking an assignment</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              Review impact, then confirm the specific grant
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '3px' }}>Check other role grants</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.5 }}>
                Revoke affects this role and scope only. It does not suspend the staff account or delete a role definition.
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '3px' }}>Protect critical access</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.5 }}>
                Your own last Super Admin grant cannot be removed. Another verified super admin must be assigned first.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedAdminName('Rajesh Sharma')}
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
            Review protected assignments →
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
        <span>Everest Pasal / Role Assignments</span>
      </div>

      {/* Assign Role Modal */}
      {assignModalOpen && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Assign role to staff</h3>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateAssignment} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Administrator</label>
                <select
                  value={newAdmin}
                  onChange={(e) => setNewAdmin(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                >
                  <option value="Suman Adhikari">Suman Adhikari</option>
                  <option value="Anita Shrestha">Anita Shrestha</option>
                  <option value="Bikash Rai">Bikash Rai</option>
                  <option value="Prakash Karki">Prakash Karki</option>
                  <option value="Nisha Gurung">Nisha Gurung</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                >
                  <option value="Support Manager">Support Manager</option>
                  <option value="Finance Manager">Finance Manager</option>
                  <option value="Catalog Manager">Catalog Manager</option>
                  <option value="Analyst">Analyst</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Resource scope</label>
                <input
                  type="text"
                  required
                  value={newScope}
                  onChange={(e) => setNewScope(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Duration</label>
                <select
                  value={newExpiry}
                  onChange={(e) => setNewExpiry(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                >
                  <option value="No expiry">No expiry (Until revoked)</option>
                  <option value="Time-limited">Time-limited (31 Dec 2026, 18:00 NPT)</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Grant assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revoke Confirmation Modal */}
      {revokeTarget && (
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
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '440px', padding: '22px 24px' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 700 }}>
              Revoke {revokeTarget.roleName} from {revokeTarget.adminName}?
            </h3>
            <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55, margin: '0 0 16px 0' }}>
              Scope: <strong>{revokeTarget.resourceScope}</strong>. Revoking this direct grant does not suspend the staff account or alter any other assigned roles.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRevoke}
                style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Confirm revoke
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
