// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// User & Access Management > Admin Users
// Visual Source of Truth: media_1795924398149_8b6da1d1.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  UserPlus,
  AlertTriangle,
  Eye,
  Send,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface StaffAccountRow {
  id: string;
  initials: string;
  name: string;
  email: string;
  department: string;
  rolesPrimary: string;
  rolesSecondary?: string;
  rolesSub: string;
  status: 'Active' | 'Invited' | 'Suspended';
  mfa: 'Enrolled' | 'Pending' | 'Not started';
  lastLoginMain: string;
  lastLoginSub: string;
  protectedAdmin?: boolean;
}

const INITIAL_STAFF: StaffAccountRow[] = [
  {
    id: 'ADM-01',
    initials: 'RS',
    name: 'Rajesh Sharma',
    email: 'rajesh.sharma@example.com',
    department: 'Administration',
    rolesPrimary: 'Super Admin',
    rolesSub: 'Current user · Protected',
    status: 'Active',
    mfa: 'Enrolled',
    lastLoginMain: '03 Nov · 09:00',
    lastLoginSub: '2026 · NPT',
    protectedAdmin: true,
  },
  {
    id: 'ADM-02',
    initials: 'AS',
    name: 'Anita Shrestha',
    email: 'anita.shrestha@example.com',
    department: 'Customer support',
    rolesPrimary: 'Support Manager',
    rolesSub: 'All support queues',
    status: 'Active',
    mfa: 'Enrolled',
    lastLoginMain: '03 Nov · 09:40',
    lastLoginSub: '2026 · NPT',
  },
  {
    id: 'ADM-03',
    initials: 'BR',
    name: 'Bikash Rai',
    email: 'bikash.rai@example.com',
    department: 'Finance',
    rolesPrimary: 'Finance Manager',
    rolesSub: 'Nepal settlements',
    status: 'Active',
    mfa: 'Enrolled',
    lastLoginMain: '03 Nov · 08:50',
    lastLoginSub: '2026 · NPT',
  },
  {
    id: 'ADM-04',
    initials: 'PK',
    name: 'Prakash Karki',
    email: 'prakash.karki@example.com',
    department: 'Catalog operations',
    rolesPrimary: 'Catalog Manager',
    rolesSub: 'Nepal catalog',
    status: 'Active',
    mfa: 'Enrolled',
    lastLoginMain: '02 Nov · 18:20',
    lastLoginSub: '2026 · NPT',
  },
  {
    id: 'ADM-05',
    initials: 'NG',
    name: 'Nisha Gurung',
    email: 'nisha.gurung@example.com',
    department: 'Support operations',
    rolesPrimary: 'Support Manager',
    rolesSecondary: 'Analyst',
    rolesSub: '2 direct assignments',
    status: 'Active',
    mfa: 'Enrolled',
    lastLoginMain: '03 Nov · 09:15',
    lastLoginSub: '2026 · NPT',
  },
  {
    id: 'ADM-06',
    initials: 'SA',
    name: 'Suman Adhikari',
    email: 'suman.adhikari@example.com',
    department: 'Business intelligence',
    rolesPrimary: 'Analyst',
    rolesSub: 'Reporting only',
    status: 'Active',
    mfa: 'Pending',
    lastLoginMain: '02 Nov · 14:10',
    lastLoginSub: '2026 · NPT',
  },
  {
    id: 'ADM-07',
    initials: 'PT',
    name: 'Pooja Thapa',
    email: 'pooja.thapa@example.com',
    department: 'Catalog operations',
    rolesPrimary: 'No active role',
    rolesSub: 'Catalog role proposed',
    status: 'Invited',
    mfa: 'Not started',
    lastLoginMain: 'Never signed in',
    lastLoginSub: 'Invitation sent 02 Nov',
  },
  {
    id: 'ADM-08',
    initials: 'DT',
    name: 'Deepak Tamang',
    email: 'deepak.tamang@example.com',
    department: 'Business intelligence',
    rolesPrimary: 'No active role',
    rolesSub: 'Previous Analyst expired',
    status: 'Suspended',
    mfa: 'Enrolled',
    lastLoginMain: '25 Oct · 11:05',
    lastLoginSub: 'Access blocked 30 Oct',
  },
];

export const AdminUsersPage: React.FC = () => {
  const { navigate } = useRouter();

  const [staff, setStaff] = useState<StaffAccountRow[]>(INITIAL_STAFF);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All account statuses');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [deptFilter, setDeptFilter] = useState('All departments');

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteDept, setInviteDept] = useState('Catalog operations');
  const [inviteProposedRole, setInviteProposedRole] = useState('Catalog Manager');

  const [selectedStaff, setSelectedStaff] = useState<StaffAccountRow | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/users-access/admin-users')
      .then((res: any) => {
        const list = res?.records || res?.data?.records;
        if (Array.isArray(list) && list.length > 0) setStaff(list);
      })
      .catch(() => {});
  }, []);

  const persist = (next: StaffAccountRow[]) => {
    setStaff(next);
    ApiClient.post('/api/v1/admin/users-access/admin-users', { records: next }).catch(() => {});
  };

  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      if (statusFilter !== 'All account statuses' && s.status !== statusFilter) return false;
      if (
        roleFilter !== 'All roles' &&
        s.rolesPrimary !== roleFilter &&
        s.rolesSecondary !== roleFilter
      ) {
        return false;
      }
      if (deptFilter !== 'All departments' && s.department !== deptFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!s.name.toLowerCase().includes(q) && !s.email.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [staff, statusFilter, roleFilter, deptFilter, searchQuery]);

  const handleInviteAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    const parts = inviteName.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
    const created: StaffAccountRow = {
      id: `ADM-0${staff.length + 1}`,
      initials: initials || 'AD',
      name: inviteName.trim(),
      email: inviteEmail.trim().toLowerCase(),
      department: inviteDept,
      rolesPrimary: 'No active role',
      rolesSub: `${inviteProposedRole} proposed`,
      status: 'Invited',
      mfa: 'Not started',
      lastLoginMain: 'Never signed in',
      lastLoginSub: 'Invitation sent 03 Nov',
    };
    persist([...staff, created]);
    setInviteName('');
    setInviteEmail('');
    setInviteModalOpen(false);
    showToast(`Invitation sent to ${created.email} (expires in 72 hours)`);
  };

  const handleToggleSuspend = (target: StaffAccountRow) => {
    if (target.protectedAdmin) {
      showToast('Protected Super Admin account cannot be suspended.');
      return;
    }
    const nextStatus = target.status === 'Suspended' ? 'Active' : 'Suspended';
    const next = staff.map((s) =>
      s.id === target.id
        ? {
            ...s,
            status: nextStatus as StaffAccountRow['status'],
            lastLoginSub: nextStatus === 'Suspended' ? 'Access blocked 03 Nov' : '2026 · NPT',
          }
        : s
    );
    persist(next);
    setSelectedStaff(null);
    showToast(`${target.name} marked ${nextStatus}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-admin-users-nov-2026',
      title: 'Everest Pasal — Internal Staff Directory',
      subtitle: 'Reference time · 03 Nov 2026, 10:30 NPT (UTC+05:45)',
      docReference: 'IAM-USR-20261103',
      headers: ['Admin', 'Email', 'Department', 'Assigned Roles', 'Account Status', 'MFA', 'Last Login'],
      rows: filteredStaff.map((s) => [
        s.name,
        s.email,
        s.department,
        s.rolesSecondary ? `${s.rolesPrimary}, ${s.rolesSecondary}` : s.rolesPrimary,
        s.status,
        s.mfa,
        `${s.lastLoginMain} (${s.lastLoginSub})`,
      ]),
      totals: {
        'Internal Staff': String(staff.length),
        'Pending Invitations': String(staff.filter((s) => s.status === 'Invited').length),
        'MFA Enrolled (Active)': '5 / 6',
        'Protected Super Admins': '1',
      },
    });
  };

  const renderStatusPill = (status: StaffAccountRow['status']) => {
    const map: Record<StaffAccountRow['status'], { bg: string; color: string }> = {
      Active: { bg: '#DCFCE7', color: '#15803D' },
      Invited: { bg: '#FEF3C7', color: '#B45309' },
      Suspended: { bg: '#FEE2E2', color: '#B91C1C' },
    };
    const s = map[status];
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 9px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: s.bg,
          color: s.color,
        }}
      >
        {status}
      </span>
    );
  };

  const renderMfaPill = (mfa: StaffAccountRow['mfa']) => {
    const map: Record<StaffAccountRow['mfa'], { bg: string; color: string }> = {
      Enrolled: { bg: '#DCFCE7', color: '#15803D' },
      Pending: { bg: '#FEF3C7', color: '#B45309' },
      'Not started': { bg: '#F1F5F9', color: '#475569' },
    };
    const s = map[mfa];
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 9px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: s.bg,
          color: s.color,
        }}
      >
        {mfa}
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Admin Users</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Manage internal staff accounts, role access and sign-in readiness. Marketplace accounts are managed separately.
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
            onClick={() => setInviteModalOpen(true)}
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
            <span>Invite admin</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Internal staff</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>{staff.length}</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>6 active · 1 invited · 1 suspended</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Pending invitations</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#B45309', lineHeight: 1.2, marginBottom: '5px' }}>
            {staff.filter((s) => s.status === 'Invited').length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Expires 06 Nov 2026 · Pooja Thapa</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>MFA enrolled · Active staff</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>5 / 6</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>1 active staff member needs enrolment</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Protected super admins</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>1</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Rajesh Sharma · Current administrator</div>
        </div>
      </div>

      {/* Amber MFA Enrolment Banner */}
      <div
        style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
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
          <AlertTriangle size={17} color="#B45309" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
              Complete MFA enrolment for Suman Adhikari
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              His account is active, but MFA setup is pending. Send an enrolment reminder before expanding his access.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => showToast('MFA enrolment reminder dispatched to suman.adhikari@example.com')}
          style={{
            background: 'none',
            border: 'none',
            color: '#0B4EA2',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: "'Poppins', sans-serif",
            whiteSpace: 'nowrap',
          }}
        >
          Review MFA →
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
            placeholder="Search staff name or email"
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
          <option value="All account statuses">All account statuses</option>
          <option value="Active">Active</option>
          <option value="Invited">Invited</option>
          <option value="Suspended">Suspended</option>
        </select>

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
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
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
          <option value="All departments">All departments</option>
          <option value="Administration">Administration</option>
          <option value="Customer support">Customer support</option>
          <option value="Support operations">Support operations</option>
          <option value="Finance">Finance</option>
          <option value="Catalog operations">Catalog operations</option>
          <option value="Business intelligence">Business intelligence</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setStatusFilter('All account statuses');
            setRoleFilter('All roles');
            setDeptFilter('All departments');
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

      {/* Internal Staff Directory Card */}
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
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Internal staff directory</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              {staff.length} staff accounts · Customers, vendors and field agents are not included
            </div>
          </div>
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
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            Manage role assignments →
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'ADMIN / EMAIL',
                  'DEPARTMENT',
                  'ASSIGNED ROLES',
                  'ACCOUNT STATUS',
                  'MFA',
                  'LAST LOGIN · NPT',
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
              {filteredStaff.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                      <span
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: '#EFF6FF',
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
                        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{row.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '1px' }}>{row.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 500, color: '#334155' }}>
                    {row.department}
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.rolesPrimary}</div>
                    {row.rolesSecondary && (
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.rolesSecondary}</div>
                    )}
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.rolesSub}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>{renderStatusPill(row.status)}</td>
                  <td style={{ padding: '13px 18px' }}>{renderMfaPill(row.mfa)}</td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.lastLoginMain}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.lastLoginSub}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    {row.protectedAdmin ? (
                      <div>
                        <button
                          type="button"
                          onClick={() => setSelectedStaff(row)}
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
                          <span>View profile</span>
                        </button>
                        <div style={{ fontSize: '10.5px', color: '#94A3B8', marginTop: '2px' }}>
                          Suspension unavailable
                        </div>
                      </div>
                    ) : row.status === 'Invited' ? (
                      <button
                        type="button"
                        onClick={() => showToast(`Resent invitation email to ${row.email}`)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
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
                        <Send size={13} />
                        <span>Resend invite</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedStaff(row)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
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
                        <span>
                          {row.status === 'Suspended'
                            ? 'View account'
                            : row.mfa === 'Pending'
                            ? 'View · Suspend'
                            : 'View · Edit'}
                        </span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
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
            Showing 1–{filteredStaff.length} of {staff.length} staff accounts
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

      {/* Bottom 2-Column Governance Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        {/* Left Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>Invitation awaiting acceptance</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Pooja Thapa · Catalog operations
              </div>
            </div>
            {renderStatusPill('Invited')}
          </div>

          <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.55, marginBottom: '14px' }}>
            Sent by Rajesh Sharma on 02 Nov 2026. Expires 06 Nov, 18:00 NPT. No role becomes active until the invitation is accepted and approved.
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              type="button"
              onClick={() => showToast('Invitation token refreshed and sent to pooja.thapa@example.com')}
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
              Resend invitation
            </button>
            <button
              type="button"
              onClick={() => showToast('Invitation preview: Catalog Manager proposed scope')}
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
              View invitation →
            </button>
          </div>
        </div>

        {/* Right Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>Protected administration</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Prevent accidental loss of critical access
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
              Protected
            </span>
          </div>

          <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.55, marginBottom: '14px' }}>
            You cannot suspend your own account or remove the last Super Admin. Assign another verified super admin before changing Rajesh&apos;s critical access.
          </div>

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
            Review privileged access →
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
        <span>Everest Pasal / Admin Users</span>
      </div>

      {/* Invite Admin Modal */}
      {inviteModalOpen && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Invite internal administrator</h3>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleInviteAdmin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Full name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kiran Shrestha"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Work email</label>
                <input
                  type="email"
                  required
                  placeholder="kiran.shrestha@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Department</label>
                  <select
                    value={inviteDept}
                    onChange={(e) => setInviteDept(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12.5px',
                    }}
                  >
                    <option value="Catalog operations">Catalog operations</option>
                    <option value="Customer support">Customer support</option>
                    <option value="Finance">Finance</option>
                    <option value="Business intelligence">Business intelligence</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Proposed role</label>
                  <select
                    value={inviteProposedRole}
                    onChange={(e) => setInviteProposedRole(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12.5px',
                    }}
                  >
                    <option value="Catalog Manager">Catalog Manager</option>
                    <option value="Support Manager">Support Manager</option>
                    <option value="Finance Manager">Finance Manager</option>
                    <option value="Analyst">Analyst</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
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
                  Send invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Detail Modal */}
      {selectedStaff && (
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>{selectedStaff.name}</h3>
              <button
                type="button"
                onClick={() => setSelectedStaff(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 14px 0' }}>
              {selectedStaff.email} · {selectedStaff.department}
            </p>
            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '16px' }}>
              {[
                ['Assigned roles', selectedStaff.rolesSecondary ? `${selectedStaff.rolesPrimary}, ${selectedStaff.rolesSecondary}` : selectedStaff.rolesPrimary],
                ['Account status', selectedStaff.status],
                ['MFA state', selectedStaff.mfa],
                ['Last login', `${selectedStaff.lastLoginMain} (${selectedStaff.lastLoginSub})`],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '9px 0',
                    borderBottom: '1px solid #F1F5F9',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#64748B' }}>{k}</span>
                  <span style={{ fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              {!selectedStaff.protectedAdmin && (
                <button
                  type="button"
                  onClick={() => handleToggleSuspend(selectedStaff)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #FECACA',
                    backgroundColor: '#FEF2F2',
                    color: '#B91C1C',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {selectedStaff.status === 'Suspended' ? 'Reactivate account' : 'Suspend account'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedStaff(null);
                  navigate('/admin/users/role-assignments');
                }}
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
                Manage role grants
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
