// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// User & Access Management > Login Sessions
// Visual Source of Truth: media_1795924398175_764670a3.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  LogOut,
  Monitor,
  AlertTriangle,
  ShieldCheck,
  Eye,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface SessionRow {
  id: string;
  adminName: string;
  isCurrent?: boolean;
  browserDevice: string;
  ipLocation: string;
  authMethod: string;
  authSub: string;
  signedIn: string;
  lastActive: string;
  expiresMain: string;
  expiresSub: string;
  status: 'Active' | 'Revoked' | 'Expired';
  contextNote: string;
}

const INITIAL_ACTIVE_SESSIONS: SessionRow[] = [
  {
    id: 'SES-26031',
    adminName: 'Rajesh Sharma',
    isCurrent: true,
    browserDevice: 'Chrome 130 · Windows 11',
    ipLocation: '203.0.113.** · Kathmandu, NP',
    authMethod: 'Password + TOTP',
    authSub: 'MFA verified',
    signedIn: '03 Nov · 09:00',
    lastActive: 'Active 03 Nov · 10:30',
    expiresMain: '03 Nov · 17:00',
    expiresSub: '2026 · NPT',
    status: 'Active',
    contextNote: 'Current session',
  },
  {
    id: 'SES-26032',
    adminName: 'Anita Shrestha',
    browserDevice: 'Chrome 130 · macOS',
    ipLocation: '198.51.100.** · Lalitpur, NP',
    authMethod: 'Password + TOTP',
    authSub: 'MFA verified',
    signedIn: '03 Nov · 09:10',
    lastActive: 'Active 03 Nov · 10:28',
    expiresMain: '03 Nov · 17:10',
    expiresSub: '2026 · NPT',
    status: 'Active',
    contextNote: 'Office laptop',
  },
  {
    id: 'SES-26033',
    adminName: 'Anita Shrestha',
    browserDevice: 'Safari 18 · iPhone',
    ipLocation: '192.0.2.** · Lalitpur, NP',
    authMethod: 'Password + TOTP',
    authSub: 'MFA verified',
    signedIn: '03 Nov · 09:40',
    lastActive: 'Active 03 Nov · 10:26',
    expiresMain: '03 Nov · 17:40',
    expiresSub: '2026 · NPT',
    status: 'Active',
    contextNote: 'Mobile browser',
  },
  {
    id: 'SES-26034',
    adminName: 'Bikash Rai',
    browserDevice: 'Edge 130 · Windows 11',
    ipLocation: '203.0.113.** · Kathmandu, NP',
    authMethod: 'Password + TOTP',
    authSub: 'MFA verified',
    signedIn: '03 Nov · 08:50',
    lastActive: 'Active 03 Nov · 10:24',
    expiresMain: '03 Nov · 16:50',
    expiresSub: '2026 · NPT',
    status: 'Active',
    contextNote: 'Office desktop',
  },
  {
    id: 'SES-26035',
    adminName: 'Nisha Gurung',
    browserDevice: 'Chrome 130 · macOS',
    ipLocation: '198.51.100.** · Pokhara, NP',
    authMethod: 'Password + TOTP',
    authSub: 'MFA verified',
    signedIn: '03 Nov · 09:15',
    lastActive: 'Active 03 Nov · 10:18',
    expiresMain: '03 Nov · 17:15',
    expiresSub: '2026 · NPT',
    status: 'Active',
    contextNote: 'New approximate location',
  },
];

const INITIAL_ENDED_SESSIONS: SessionRow[] = [
  {
    id: 'SES-26030',
    adminName: 'Bikash Rai',
    browserDevice: 'Chrome 130 · Windows 11',
    ipLocation: '203.0.113.** · Kathmandu, NP',
    authMethod: 'Password + TOTP',
    authSub: 'MFA verified',
    signedIn: '03 Nov · 08:20',
    lastActive: 'Active 03 Nov · 08:45',
    expiresMain: '03 Nov · 16:20',
    expiresSub: 'Scheduled expiry · Revoked early',
    status: 'Revoked',
    contextNote: 'Rajesh · 03 Nov, 08:45',
  },
  {
    id: 'SES-26028',
    adminName: 'Prakash Karki',
    browserDevice: 'Chrome 130 · Windows 11',
    ipLocation: '192.0.2.** · Bhaktapur, NP',
    authMethod: 'Password + TOTP',
    authSub: 'MFA verified',
    signedIn: '02 Nov · 16:20',
    lastActive: 'Active 02 Nov · 17:10',
    expiresMain: '03 Nov · 00:20',
    expiresSub: '2026 · NPT',
    status: 'Expired',
    contextNote: 'Absolute lifetime reached',
  },
  {
    id: 'SES-26027',
    adminName: 'Suman Adhikari',
    browserDevice: 'Firefox 132 · Ubuntu',
    ipLocation: '198.51.100.** · Kathmandu, NP',
    authMethod: 'Password only',
    authSub: 'MFA not enrolled',
    signedIn: '02 Nov · 14:10',
    lastActive: 'Active 02 Nov · 15:00',
    expiresMain: '02 Nov · 22:10',
    expiresSub: '2026 · NPT',
    status: 'Expired',
    contextNote: 'Absolute lifetime reached',
  },
];

export const AdminLoginSessionsPage: React.FC = () => {
  const [activeSessions, setActiveSessions] = useState<SessionRow[]>(INITIAL_ACTIVE_SESSIONS);
  const [endedSessions, setEndedSessions] = useState<SessionRow[]>(INITIAL_ENDED_SESSIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [staffFilter, setStaffFilter] = useState('All staff');
  const [deviceFilter, setDeviceFilter] = useState('All devices');

  const [revokeTarget, setRevokeTarget] = useState<SessionRow | null>(null);
  const [revokeOthersOpen, setRevokeOthersOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<SessionRow | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/users-access/login-sessions').catch(() => {});
  }, []);

  const matchesFilters = (s: SessionRow) => {
    if (staffFilter !== 'All staff' && s.adminName !== staffFilter) return false;
    if (deviceFilter === 'Desktop' && s.browserDevice.includes('iPhone')) return false;
    if (deviceFilter === 'Mobile' && !s.browserDevice.includes('iPhone')) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!s.adminName.toLowerCase().includes(q) && !s.id.toLowerCase().includes(q)) return false;
    }
    return true;
  };

  const filteredActive = useMemo(
    () => activeSessions.filter(matchesFilters),
    [activeSessions, staffFilter, deviceFilter, searchQuery]
  );

  const filteredEnded = useMemo(
    () => endedSessions.filter(matchesFilters),
    [endedSessions, staffFilter, deviceFilter, searchQuery]
  );

  const handleRevokeSingle = () => {
    if (!revokeTarget) return;
    const revokedRow: SessionRow = {
      ...revokeTarget,
      status: 'Revoked',
      expiresSub: 'Scheduled expiry · Revoked early',
      contextNote: 'Rajesh · 03 Nov, 10:30',
    };
    setActiveSessions((prev) => prev.filter((s) => s.id !== revokeTarget.id));
    setEndedSessions((prev) => [revokedRow, ...prev]);
    showToast(`Revoked session ${revokeTarget.id} (${revokeTarget.adminName})`);
    setRevokeTarget(null);
  };

  const handleRevokeOthers = () => {
    const others = activeSessions.filter((s) => !s.isCurrent);
    if (others.length === 0) {
      setRevokeOthersOpen(false);
      showToast('No other active sessions to revoke.');
      return;
    }
    const moved = others.map((s) => ({
      ...s,
      status: 'Revoked' as const,
      expiresSub: 'Scheduled expiry · Revoked early',
      contextNote: 'Rajesh · 03 Nov, 10:30',
    }));
    setActiveSessions((prev) => prev.filter((s) => s.isCurrent));
    setEndedSessions((prev) => [...moved, ...prev]);
    setRevokeOthersOpen(false);
    showToast(`Revoked ${others.length} active staff sessions (your browser stays signed in)`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-login-sessions-nov-2026',
      title: 'Everest Pasal — Authenticated Admin Sessions Snapshot',
      subtitle: 'Reference time · 03 Nov 2026, 10:30 NPT',
      docReference: 'IAM-SES-20261103',
      headers: ['Session ID', 'Admin', 'Browser / OS', 'Masked IP / Location', 'Auth', 'Signed In', 'Status'],
      rows: [...filteredActive, ...filteredEnded].map((s) => [
        s.id,
        s.adminName,
        s.browserDevice,
        s.ipLocation,
        `${s.authMethod} (${s.authSub})`,
        s.signedIn,
        s.status,
      ]),
      totals: {
        'Active Sessions': String(activeSessions.length),
        'Current Session': 'SES-26031 (Rajesh Sharma)',
        'Expired / Revoked': String(endedSessions.length),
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Login Sessions</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Review authenticated admin sessions and sign-in context. Revoking a session does not change the staff account.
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
            <span>Export sessions</span>
          </button>

          <button
            type="button"
            onClick={() => setRevokeOthersOpen(true)}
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
            <LogOut size={14} />
            <span>Revoke other sessions</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Active sessions</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>
            {activeSessions.length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Across 4 staff accounts</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Current session</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>1</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>SES-26031 · Rajesh Sharma</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Expired · Recent history</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>
            {endedSessions.filter((s) => s.status === 'Expired').length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>No longer authenticated</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Revoked · Recent history</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>
            {endedSessions.filter((s) => s.status === 'Revoked').length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Ended by administrator</div>
        </div>
      </div>

      {/* Current Session Highlight Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '16px 22px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: '#EFF6FF',
              color: '#0B4EA2',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Monitor size={18} />
          </span>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700 }}>Your current session · SES-26031</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              Rajesh Sharma · Chrome 130 on Windows 11 · Kathmandu, NP
            </div>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700 }}>MFA verified</div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
            Password + authenticator (TOTP)
          </div>
        </div>

        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700 }}>Expires today at 17:00 NPT</div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
            Signed in 09:00 · Last active 10:30
          </div>
        </div>

        <span
          style={{
            padding: '4px 11px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 600,
            backgroundColor: '#DCFCE7',
            color: '#15803D',
          }}
        >
          Active · This browser
        </span>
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
            placeholder="Search admin or session ID"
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
          value={staffFilter}
          onChange={(e) => setStaffFilter(e.target.value)}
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
          <option value="All staff">All staff</option>
          <option value="Rajesh Sharma">Rajesh Sharma</option>
          <option value="Anita Shrestha">Anita Shrestha</option>
          <option value="Bikash Rai">Bikash Rai</option>
          <option value="Nisha Gurung">Nisha Gurung</option>
          <option value="Prakash Karki">Prakash Karki</option>
          <option value="Suman Adhikari">Suman Adhikari</option>
        </select>

        <select
          value={deviceFilter}
          onChange={(e) => setDeviceFilter(e.target.value)}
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
          <option value="All devices">All devices</option>
          <option value="Desktop">Desktop</option>
          <option value="Mobile">Mobile</option>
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
          <option>03 Nov + recent history</option>
          <option>Last 7 days</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setStaffFilter('All staff');
            setDeviceFilter('All devices');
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

      {/* Active Authenticated Sessions Table */}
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
          <div style={{ fontSize: '14px', fontWeight: 700 }}>Active authenticated sessions</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
            {activeSessions.length} sessions · Status evaluated at 03 Nov 2026, 10:30 NPT · Locations are approximate
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'ADMIN / SESSION',
                  'BROWSER / IP / LOCATION',
                  'AUTHENTICATION',
                  'SIGNED IN / LAST ACTIVE',
                  'EXPIRES · NPT',
                  'SESSION STATUS',
                  'ACTION / CONTEXT',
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
              {filteredActive.map((row) => (
                <tr
                  key={row.id}
                  style={{
                    borderBottom: '1px solid #F1F5F9',
                    backgroundColor: row.isCurrent ? '#EFF6FF' : '#FFFFFF',
                  }}
                >
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700 }}>{row.adminName}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                      <span style={{ fontSize: '11px', color: '#64748B' }}>{row.id}</span>
                      {row.isCurrent && (
                        <span
                          style={{
                            padding: '1px 7px',
                            borderRadius: '4px',
                            fontSize: '10px',
                            fontWeight: 700,
                            backgroundColor: '#DBEAFE',
                            color: '#0B4EA2',
                          }}
                        >
                          Current
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{row.browserDevice}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.ipLocation}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{row.authMethod}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.authSub}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{row.signedIn}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.lastActive}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{row.expiresMain}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.expiresSub}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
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
                      Active
                    </span>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    {row.isCurrent ? (
                      <div>
                        <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500 }}>
                          This browser · Protected
                        </div>
                        <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>{row.contextNote}</div>
                      </div>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() => setRevokeTarget(row)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: 0,
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        >
                          Review &amp; revoke
                        </button>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.contextNote}</div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 22px', fontSize: '11px', color: '#64748B' }}>
          Showing all {filteredActive.length} active sessions · Review device and account context before revoking access.
        </div>
      </div>

      {/* Amber Location Signal Banner */}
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
              New location is a review signal, not a security verdict
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              Nisha&apos;s session resolves approximately to Pokhara. Travel, mobile networks and VPNs can change location. Verify with the staff member before taking action.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            const nisha = activeSessions.find((s) => s.id === 'SES-26035') || endedSessions[0];
            if (nisha) setDetailTarget(nisha);
          }}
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
          View session context →
        </button>
      </div>

      {/* Expired & Revoked Sessions Table */}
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
          <div style={{ fontSize: '14px', fontWeight: 700 }}>Expired &amp; revoked sessions</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
            Recent authentication history · These sessions cannot be used to access the admin portal
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'ADMIN / SESSION',
                  'BROWSER / IP / LOCATION',
                  'AUTHENTICATION',
                  'SIGNED IN / LAST ACTIVE',
                  'SCHEDULED EXPIRY',
                  'SESSION STATUS',
                  'DETAILS / ENDED REASON',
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
              {filteredEnded.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700 }}>{row.adminName}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.id}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{row.browserDevice}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.ipLocation}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{row.authMethod}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.authSub}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{row.signedIn}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.lastActive}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{row.expiresMain}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.expiresSub}</div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <span
                      style={{
                        padding: '3px 9px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: row.status === 'Revoked' ? '#FEE2E2' : '#F1F5F9',
                        color: row.status === 'Revoked' ? '#B91C1C' : '#475569',
                      }}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <button
                      type="button"
                      onClick={() => setDetailTarget(row)}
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
                      <span>View details</span>
                    </button>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.contextNote}</div>
                  </td>
                </tr>
              ))}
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
            Showing 1–{filteredEnded.length} of {endedSessions.length} recent ended sessions
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>10 per page</span>
            <button
              type="button"
              style={{ padding: '5px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', fontWeight: 600, color: '#64748B' }}
            >
              Previous
            </button>
            <span style={{ padding: '5px 10px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#0B4EA2', fontWeight: 700 }}>
              1
            </span>
            <span>of 1</span>
            <button
              type="button"
              style={{ padding: '5px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', fontWeight: 600, color: '#64748B' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Soft Blue Confirmation Strip */}
      <div
        style={{
          backgroundColor: '#F0F7FF',
          border: '1px solid #DBEAFE',
          borderRadius: '10px',
          padding: '13px 18px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <ShieldCheck size={17} color="#0B4EA2" style={{ flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
            Revocation requires confirmation
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
            &quot;Revoke other sessions&quot; targets the {Math.max(0, activeSessions.length - 1)} active sessions other than this browser. Review affected staff before confirming; their next request requires sign-in. Your current session stays active.
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '11px', color: '#94A3B8' }}>
        <span>Illustrative data · IPs masked · Static controls only · All times NPT</span>
        <span>Everest Pasal / Login Sessions</span>
      </div>

      {/* Single Session Revoke Modal */}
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
              Revoke session {revokeTarget.id}?
            </h3>
            <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55, margin: '0 0 16px 0' }}>
              {revokeTarget.adminName} ({revokeTarget.browserDevice} · {revokeTarget.ipLocation}) will be signed out immediately. Their staff account and roles remain unchanged.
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
                onClick={handleRevokeSingle}
                style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Revoke session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Other Sessions Modal */}
      {revokeOthersOpen && (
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
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 700 }}>Revoke all other sessions?</h3>
            <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55, margin: '0 0 16px 0' }}>
              This terminates {Math.max(0, activeSessions.length - 1)} active sessions across other browsers and staff devices while keeping your current session (SES-26031) active.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setRevokeOthersOpen(false)}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRevokeOthers}
                style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Confirm revoke others
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Session Context Modal */}
      {detailTarget && (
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
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '450px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                Session {detailTarget.id} · {detailTarget.adminName}
              </h3>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '16px' }}>
              {[
                ['Device & Browser', detailTarget.browserDevice],
                ['Masked IP & Region', detailTarget.ipLocation],
                ['Authentication', `${detailTarget.authMethod} (${detailTarget.authSub})`],
                ['Signed in', detailTarget.signedIn],
                ['Status / Context', `${detailTarget.status} · ${detailTarget.contextNote}`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>{k}</span>
                  <span style={{ fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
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
