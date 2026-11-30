// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// User & Access Management > Access Logs
// Visual Source of Truth: media_1795924398172_0cb315fe.jpg
// ==============================================================================

import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Download,
  FileText,
  ShieldCheck,
  Eye,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface AccessLogEventRow {
  eventId: string;
  timestamp: string;
  fullTimestamp: string;
  adminName: string;
  adminEmail: string;
  eventType: 'Access denied' | 'Login success' | 'MFA challenge' | 'Login failure' | 'Session revoked' | 'Logout';
  moduleName: string;
  resourceId: string;
  maskedIp: string;
  device: string;
  outcome: 'Denied' | 'Success' | 'Passed' | 'Failed' | 'Completed';
  reasonSub: string;
  capabilityKey: string;
  resourceFull: string;
  explanation: string;
  sessionInfo: string;
  provenanceInfo: string;
}

const ACCESS_EVENTS: AccessLogEventRow[] = [
  {
    eventId: 'EVT-261108',
    timestamp: '03 Nov · 10:22:14',
    fullTimestamp: '03 Nov 2026, 10:22:14 NPT',
    adminName: 'Nisha Gurung',
    adminEmail: 'nisha.gurung@example.com',
    eventType: 'Access denied',
    moduleName: 'Finance & Settlements',
    resourceId: 'SET-261103-208',
    maskedIp: '198.51.100.**',
    device: 'Chrome 130 · macOS',
    outcome: 'Denied',
    reasonSub: 'finance.settlement.approve not granted',
    capabilityKey: 'finance.settlement.approve',
    resourceFull: 'SET-261103-208 · Nepal settlements',
    explanation:
      'Neither Support Manager nor Analyst grants settlement approval. The role check blocked this request; no settlement was changed.',
    sessionInfo: 'SES-26035 · MFA verified · Session remains active',
    provenanceInfo: '2 direct roles · No matching grant',
  },
  {
    eventId: 'EVT-261107',
    timestamp: '03 Nov · 09:40:18',
    fullTimestamp: '03 Nov 2026, 09:40:18 NPT',
    adminName: 'Anita Shrestha',
    adminEmail: 'anita.shrestha@example.com',
    eventType: 'Login success',
    moduleName: 'Admin portal',
    resourceId: 'SES-26033',
    maskedIp: '192.0.2.**',
    device: 'Safari 18 · iPhone',
    outcome: 'Success',
    reasonSub: 'Password + TOTP verified',
    capabilityKey: 'auth.portal.signin',
    resourceFull: 'SES-26033 · Mobile browser session',
    explanation:
      'Primary credentials and second-factor TOTP code verified on mobile Safari.',
    sessionInfo: 'SES-26033 · MFA verified · Active',
    provenanceInfo: 'Support Manager · Active staff',
  },
  {
    eventId: 'EVT-261106',
    timestamp: '03 Nov · 09:40:10',
    fullTimestamp: '03 Nov 2026, 09:40:10 NPT',
    adminName: 'Anita Shrestha',
    adminEmail: 'anita.shrestha@example.com',
    eventType: 'MFA challenge',
    moduleName: 'Authentication',
    resourceId: 'SES-26033',
    maskedIp: '192.0.2.**',
    device: 'Safari 18 · iPhone',
    outcome: 'Passed',
    reasonSub: 'Authenticator code accepted',
    capabilityKey: 'auth.mfa.totp',
    resourceFull: 'TOTP factor verification',
    explanation:
      'Time-based one-time password accepted within 30-second window prior to session issuance.',
    sessionInfo: 'Pre-session challenge for SES-26033',
    provenanceInfo: 'Enrolled authenticator device',
  },
  {
    eventId: 'EVT-261105',
    timestamp: '03 Nov · 09:15:02',
    fullTimestamp: '03 Nov 2026, 09:15:02 NPT',
    adminName: 'Nisha Gurung',
    adminEmail: 'nisha.gurung@example.com',
    eventType: 'Login success',
    moduleName: 'Admin portal',
    resourceId: 'SES-26035',
    maskedIp: '198.51.100.**',
    device: 'Chrome 130 · macOS',
    outcome: 'Success',
    reasonSub: 'MFA verified · Approx. Pokhara',
    capabilityKey: 'auth.portal.signin',
    resourceFull: 'SES-26035 · Desktop session',
    explanation:
      'Authenticated with password and TOTP from approximate Pokhara IP block.',
    sessionInfo: 'SES-26035 · MFA verified · Active',
    provenanceInfo: '2 direct roles · Time-limited rotation',
  },
  {
    eventId: 'EVT-261104',
    timestamp: '03 Nov · 09:00:08',
    fullTimestamp: '03 Nov 2026, 09:00:08 NPT',
    adminName: 'Rajesh Sharma',
    adminEmail: 'rajesh.sharma@example.com',
    eventType: 'Login success',
    moduleName: 'Admin portal',
    resourceId: 'SES-26031',
    maskedIp: '203.0.113.**',
    device: 'Chrome 130 · Windows 11',
    outcome: 'Success',
    reasonSub: 'Password + TOTP verified',
    capabilityKey: 'auth.portal.signin',
    resourceFull: 'SES-26031 · Current administrator session',
    explanation:
      'Super Admin interactive sign-in verified with enrolled hardware/TOTP authenticator.',
    sessionInfo: 'SES-26031 · Protected current browser',
    provenanceInfo: 'Super Admin · System bootstrap grant',
  },
  {
    eventId: 'EVT-261103',
    timestamp: '03 Nov · 08:48:31',
    fullTimestamp: '03 Nov 2026, 08:48:31 NPT',
    adminName: 'Bikash Rai',
    adminEmail: 'bikash.rai@example.com',
    eventType: 'Login failure',
    moduleName: 'Authentication',
    resourceId: 'No session created',
    maskedIp: '203.0.113.**',
    device: 'Edge 130 · Windows 11',
    outcome: 'Failed',
    reasonSub: 'Invalid password · Retry succeeded 08:50',
    capabilityKey: 'auth.portal.signin',
    resourceFull: 'Primary credential check',
    explanation:
      'Single mistyped password attempt from Kathmandu office desktop; succeeded 90 seconds later with MFA.',
    sessionInfo: 'No session issued',
    provenanceInfo: 'Finance Manager · Rate limit normal',
  },
  {
    eventId: 'EVT-261102',
    timestamp: '03 Nov · 08:45:00',
    fullTimestamp: '03 Nov 2026, 08:45:00 NPT',
    adminName: 'Bikash Rai',
    adminEmail: 'bikash.rai@example.com',
    eventType: 'Session revoked',
    moduleName: 'Login Sessions',
    resourceId: 'SES-26030',
    maskedIp: '203.0.113.**',
    device: 'Chrome 130 · Windows 11',
    outcome: 'Completed',
    reasonSub: 'Rajesh Sharma · Device handover',
    capabilityKey: 'access.session.revoke',
    resourceFull: 'SES-26030 · Shared workstation browser',
    explanation:
      'Session terminated early by Rajesh Sharma during workstation switch.',
    sessionInfo: 'SES-26030 · Terminated 08:45 NPT',
    provenanceInfo: 'Revoked by Super Admin',
  },
  {
    eventId: 'EVT-261101',
    timestamp: '03 Nov · 08:30:12',
    fullTimestamp: '03 Nov 2026, 08:30:12 NPT',
    adminName: 'Anita Shrestha',
    adminEmail: 'anita.shrestha@example.com',
    eventType: 'Logout',
    moduleName: 'Admin portal',
    resourceId: 'SES-26029',
    maskedIp: '198.51.100.**',
    device: 'Chrome 130 · macOS',
    outcome: 'Completed',
    reasonSub: 'Staff-initiated sign-out',
    capabilityKey: 'auth.portal.signout',
    resourceFull: 'SES-26029 · Morning handover sign-out',
    explanation:
      'Explicit sign-out initiated by staff member; session token invalidated cleanly.',
    sessionInfo: 'SES-26029 · Ended normally',
    provenanceInfo: 'Self-service logout',
  },
];

export const AdminAccessLogsPage: React.FC = () => {
  const [eventsList, setEventsList] = useState<AccessLogEventRow[]>(ACCESS_EVENTS);
  const [selectedId, setSelectedId] = useState('EVT-261108');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All event types');
  const [resultFilter, setResultFilter] = useState('All results');
  const [staffFilter, setStaffFilter] = useState('All staff');
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    ApiClient.get('/api/v1/admin/users-access/access-logs')
      .then((res: any) => {
        const live = res?.data?.liveRecords || res?.liveRecords || res?.data?.records || [];
        if (Array.isArray(live) && live.length > 0) {
          const mapped: AccessLogEventRow[] = live.map((ev: any, idx: number) => ({
            eventId: ev.eventId || `EVT-${String(ev.id || idx).slice(0, 8).toUpperCase()}`,
            timestamp: ev.activity_at ? new Date(ev.activity_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : ev.timestamp || 'Live',
            fullTimestamp: ev.activity_at ? new Date(ev.activity_at).toLocaleString('en-GB') : ev.fullTimestamp || 'Live NPT',
            adminName: ev.actor_name || ev.adminName || 'System User',
            adminEmail: ev.actor_email || ev.adminEmail || 'system@everestpasal.com',
            eventType: String(ev.activity_type || '').includes('FAIL') ? 'Login failure' : String(ev.activity_type || '').includes('DENIED') ? 'Access denied' : 'Login success',
            moduleName: ev.module_code || ev.moduleName || 'AUTH',
            resourceId: String(ev.id || idx).slice(0, 12),
            maskedIp: ev.ip || ev.maskedIp || '127.0.0.1',
            device: ev.device || 'Web Client',
            outcome: String(ev.activity_type || '').includes('FAIL') ? 'Failed' : String(ev.activity_type || '').includes('DENIED') ? 'Denied' : 'Success',
            reasonSub: ev.activity_type || ev.reasonSub || 'Recorded in PostgreSQL ep_audit',
            capabilityKey: `${String(ev.module_code || 'auth').toLowerCase()}.${String(ev.activity_type || 'event').toLowerCase()}`,
            resourceFull: `${ev.module_code || 'SYSTEM'} · ${ev.activity_type || 'Event'}`,
            explanation: `Recorded in PostgreSQL audit log (${ev.activity_type || 'EVENT'}).`,
            sessionInfo: `Audit ID ${String(ev.id || '').slice(0, 8)}`,
            provenanceInfo: 'PostgreSQL ep_audit ledger',
          }));
          setEventsList(mapped);
          setSelectedId(mapped[0].eventId);
        }
      })
      .catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const filtered = useMemo(() => {
    return eventsList.filter((e) => {
      if (typeFilter !== 'All event types' && e.eventType !== typeFilter) return false;
      if (resultFilter !== 'All results' && e.outcome !== resultFilter) return false;
      if (staffFilter !== 'All staff' && e.adminName !== staffFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !e.eventId.toLowerCase().includes(q) &&
          !e.adminName.toLowerCase().includes(q) &&
          !e.resourceId.toLowerCase().includes(q) &&
          !e.moduleName.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [eventsList, typeFilter, resultFilter, staffFilter, searchQuery]);

  const selectedEvent = useMemo(
    () => eventsList.find((e) => e.eventId === selectedId) || eventsList[0],
    [eventsList, selectedId]
  );

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-access-logs-nov-2026',
      title: 'Everest Pasal — Access & Authentication History',
      subtitle: 'Reference time · 03 Nov 2026, 10:30 NPT · Read-only audit export',
      docReference: 'IAM-LOG-20261103',
      headers: ['Event ID', 'Timestamp (NPT)', 'Admin', 'Event Type', 'Module / Resource', 'IP / Device', 'Outcome / Reason'],
      rows: filtered.map((e) => [
        e.eventId,
        e.timestamp,
        `${e.adminName} (${e.adminEmail})`,
        e.eventType,
        `${e.moduleName} · ${e.resourceId}`,
        `${e.maskedIp} · ${e.device}`,
        `${e.outcome} (${e.reasonSub})`,
      ]),
      totals: {
        'Access Events (24h)': '188',
        'Successful Logins': '128 (+18 MFA challenges)',
        'Login Failures': '9',
        'Access Denied': '6',
      },
    });
  };

  const renderOutcomePill = (outcome: AccessLogEventRow['outcome']) => {
    const map: Record<AccessLogEventRow['outcome'], { bg: string; color: string }> = {
      Denied: { bg: '#FEE2E2', color: '#B91C1C' },
      Success: { bg: '#DCFCE7', color: '#15803D' },
      Passed: { bg: '#DCFCE7', color: '#15803D' },
      Failed: { bg: '#FEF3C7', color: '#B45309' },
      Completed: { bg: '#F1F5F9', color: '#475569' },
    };
    const s = map[outcome];
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '2.5px 9px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: s.bg,
          color: s.color,
        }}
      >
        {outcome}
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Access Logs</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Read-only authentication and access history. Review sign-in outcomes and resource-level authorization decisions.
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
            <span>Export logs</span>
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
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
            <FileText size={14} />
            <span>View event details</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Access events · Last 24 hours</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>188</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>02 Nov 10:30 – 03 Nov 10:30 NPT</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Successful logins</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>128</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>18 additional MFA challenge events</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Login failures</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#B45309', lineHeight: 1.2, marginBottom: '5px' }}>9</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Invalid credentials or incomplete MFA</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Access denied</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2, marginBottom: '5px' }}>6</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Role or scope did not permit the action</div>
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
            placeholder="Search admin, resource or event ID"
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
          <option>Last 24 hours</option>
          <option>Last 7 days</option>
        </select>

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
          <option value="All event types">All event types</option>
          <option value="Access denied">Access denied</option>
          <option value="Login success">Login success</option>
          <option value="MFA challenge">MFA challenge</option>
          <option value="Login failure">Login failure</option>
          <option value="Session revoked">Session revoked</option>
          <option value="Logout">Logout</option>
        </select>

        <select
          value={resultFilter}
          onChange={(e) => setResultFilter(e.target.value)}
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
          <option value="All results">All results</option>
          <option value="Denied">Denied</option>
          <option value="Success">Success</option>
          <option value="Passed">Passed</option>
          <option value="Failed">Failed</option>
          <option value="Completed">Completed</option>
        </select>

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
          <option value="Nisha Gurung">Nisha Gurung</option>
          <option value="Anita Shrestha">Anita Shrestha</option>
          <option value="Rajesh Sharma">Rajesh Sharma</option>
          <option value="Bikash Rai">Bikash Rai</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setTypeFilter('All event types');
            setResultFilter('All results');
            setStaffFilter('All staff');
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
            Historical records are read-only
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
            Access Logs records sign-in and authorization events, not active sessions or business-change Audit Reports. Failed and denied events require context; they do not by themselves indicate a breach.
          </div>
        </div>
      </div>

      {/* Access & Authentication History Table */}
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
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Access &amp; authentication history</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              Representative event sample · Newest first · Timestamps NPT (UTC+05:45) · IP addresses masked
            </div>
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              fontSize: '11px',
              fontWeight: 600,
              color: '#475569',
            }}
          >
            Read-only
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'TIMESTAMP / EVENT ID',
                  'ADMIN / ACCOUNT',
                  'EVENT TYPE',
                  'MODULE / RESOURCE',
                  'IP / DEVICE',
                  'OUTCOME / REASON',
                  'DETAILS',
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
                const isSelected = row.eventId === selectedEvent.eventId;
                return (
                  <tr
                    key={row.eventId}
                    onClick={() => setSelectedId(row.eventId)}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{row.timestamp}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.eventId}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{row.adminName}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.adminEmail}</div>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>
                      {row.eventType}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.moduleName}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.resourceId}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{row.maskedIp}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.device}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div>{renderOutcomePill(row.outcome)}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '3px' }}>{row.reasonSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(row.eventId);
                          const el = document.getElementById('access-event-detail');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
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
                        <span>View</span>
                      </button>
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
          <span>Showing {filtered.length} representative events of 188</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>8 per page</span>
            <button
              type="button"
              style={{ padding: '5px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', fontWeight: 600, color: '#64748B' }}
            >
              Previous
            </button>
            <span style={{ padding: '5px 10px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#0B4EA2', fontWeight: 700 }}>
              1
            </span>
            <span>of 24</span>
            <button
              type="button"
              onClick={() => showToast('Viewing newest representative sample (Page 1 of 24)')}
              style={{ padding: '5px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Selected Event & Interpretation Cards */}
      <div
        id="access-event-detail"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        {/* Left: Selected Event */}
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
              <div style={{ fontSize: '14px', fontWeight: 700 }}>
                Selected event · {selectedEvent.eventType}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                {selectedEvent.eventId} · {selectedEvent.fullTimestamp} · {selectedEvent.adminName}
              </div>
            </div>
            {renderOutcomePill(selectedEvent.outcome)}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px',
              marginBottom: '14px',
            }}
          >
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700 }}>Requested capability</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                {selectedEvent.capabilityKey}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700 }}>Resource</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                {selectedEvent.resourceFull}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '11.5px', fontWeight: 700 }}>
              {selectedEvent.outcome === 'Denied' ? 'Why access was denied' : 'Event evaluation summary'}
            </div>
            <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '3px', lineHeight: 1.5 }}>
              {selectedEvent.explanation}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px',
              marginBottom: '14px',
            }}
          >
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700 }}>Session context</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                {selectedEvent.sessionInfo}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700 }}>Grant provenance</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                {selectedEvent.provenanceInfo}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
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
            View complete event details →
          </button>
        </div>

        {/* Right: Interpret events in context */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700 }}>Interpret events in context</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
            Last 24 hours · 188 total events
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '3px' }}>
              128 logins + 18 MFA challenges
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.5 }}>
              A challenge and successful sign-in are separate events, not duplicate sessions.
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '3px' }}>
              9 failed + 6 denied events
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.5 }}>
              Review the recorded reason. Bikash&apos;s failed password attempt was followed by a successful sign-in.
            </div>
          </div>

          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '3px' }}>
              24 logouts + 3 revocations
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.5 }}>
              Historical session-ending events; see Login Sessions for current authentication state.
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '11px', color: '#94A3B8' }}>
        <span>Illustrative data · IPs masked · Static controls only · All times NPT</span>
        <span>Everest Pasal / Access Logs</span>
      </div>

      {/* Event Details Modal */}
      {modalOpen && (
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
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '480px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                Immutable Access Record · {selectedEvent.eventId}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '14px' }}>
              {[
                ['Timestamp (NPT)', selectedEvent.fullTimestamp],
                ['Administrator', `${selectedEvent.adminName} (${selectedEvent.adminEmail})`],
                ['Event type', selectedEvent.eventType],
                ['Capability', selectedEvent.capabilityKey],
                ['Resource', selectedEvent.resourceFull],
                ['Device & Masked IP', `${selectedEvent.device} · ${selectedEvent.maskedIp}`],
                ['Outcome', `${selectedEvent.outcome} (${selectedEvent.reasonSub})`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '8px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>{k}</span>
                  <span style={{ fontWeight: 600, textAlign: 'right' }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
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
