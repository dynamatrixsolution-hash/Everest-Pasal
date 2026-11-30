// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Security & Audit > Failed Login Attempts
// Visual Source of Truth: media_1795925786353_542d7878.jpg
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

interface FailureGroupRow {
  id: string;
  windowShort: string;
  windowFull: string;
  identifier: string;
  sourceSub: string;
  deviceMain: string;
  clientType: string;
  reasonMain: string;
  reasonSub: string;
  reasonCode: string;
  attemptsMain: string;
  attemptsSub: string;
  protectionStatus: 'Temp. lockout' | 'Rate limited' | 'Monitoring' | 'Window ended';
  protectionDetail: string;
  actionLabel: string;
  reviewContextSub: string;
  linkedSignal?: string;
  correlationRef: string;
  summaryText: string;
  reviewerLine: string;
}

const DAILY_FAILURES = [
  { day: '26 Oct', count: 78 },
  { day: '27 Oct', count: 86 },
  { day: '28 Oct', count: 92 },
  { day: '29 Oct', count: 101 },
  { day: '30 Oct', count: 108 },
  { day: '31 Oct', count: 123 },
  { day: '01 Nov*', count: 96 },
];

const REASON_BREAKDOWN = [
  { label: 'Invalid credentials', valueText: '462 · 67.5%', pct: 67.5 },
  { label: 'MFA challenge failed', valueText: '106 · 15.5%', pct: 15.5 },
  { label: 'One-time code expired', valueText: '74 · 10.8%', pct: 10.8 },
  { label: 'Sign-in policy unmet', valueText: '42 · 6.2%', pct: 6.2 },
];

const FAILURE_GROUPS: FailureGroupRow[] = [
  {
    id: 'FL-261101-043',
    windowShort: '01 Nov · 10:11–10:16',
    windowFull: '18 failed attempts · 01 Nov 2026, 10:11–10:16 NPT · COR-NP-A913',
    identifier: 'r****@everest.example',
    sourceSub: '203.0.113.** · Kathmandu*',
    deviceMain: 'Chrome 132 · Windows 11',
    clientType: 'Desktop web',
    reasonMain: 'Invalid credentials',
    reasonSub: 'Account existence not disclosed',
    reasonCode: 'AUTH_INVALID_CREDENTIALS',
    attemptsMain: '18 / 5 min',
    attemptsSub: '18 failed auth attempts',
    protectionStatus: 'Temp. lockout',
    protectionDetail: 'Temporary lockout until 10:31 NPT',
    actionLabel: 'Investigate →',
    reviewContextSub: 'SEC-261101-006 · In review',
    linkedSignal: 'SEC-261101-006',
    correlationRef: 'COR-NP-A913',
    summaryText:
      'Auth service recorded a credential-failure burst. The security rule opened SEC-261101-006 for review; no successful authentication is observed in the linked window. This does not establish account ownership or compromise.',
    reviewerLine: 'Reviewer: Rajesh Sharma · Last reviewed 10:26 NPT',
  },
  {
    id: 'FL-261101-042',
    windowShort: '01 Nov · 10:04–10:09',
    windowFull: '12 failed attempts · 01 Nov 2026, 10:04–10:09 NPT · COR-NP-A908',
    identifier: 's****@mail.example',
    sourceSub: '198.51.100.** · Lalitpur*',
    deviceMain: 'Safari 18 · iOS 18',
    clientType: 'Mobile web',
    reasonMain: 'Invalid credentials',
    reasonSub: 'Account existence not disclosed',
    reasonCode: 'AUTH_INVALID_CREDENTIALS',
    attemptsMain: '12 / 5 min',
    attemptsSub: '12 failed auth attempts',
    protectionStatus: 'Rate limited',
    protectionDetail: 'Progressive retry backoff active (30 s)',
    actionLabel: 'View context',
    reviewContextSub: 'Not escalated to security',
    correlationRef: 'COR-NP-A908',
    summaryText:
      'Mobile Safari client submitted 12 credential retries within a 5-minute bucket and entered automatic rate limiting below the security escalation threshold.',
    reviewerLine: 'Automatic rate-limit rule · No manual reviewer assigned',
  },
  {
    id: 'FL-261101-041',
    windowShort: '01 Nov · 09:51–09:56',
    windowFull: '7 failed attempts · 01 Nov 2026, 09:51–09:56 NPT · COR-NP-A899',
    identifier: 'n****@everest.example',
    sourceSub: '203.0.113.** · Bhaktapur*',
    deviceMain: 'Firefox 132 · macOS 15',
    clientType: 'Desktop web',
    reasonMain: 'MFA challenge failed',
    reasonSub: 'Challenge not completed',
    reasonCode: 'AUTH_MFA_CHALLENGE_FAILED',
    attemptsMain: '7 / 5 min',
    attemptsSub: '7 failed auth attempts',
    protectionStatus: 'Monitoring',
    protectionDetail: 'Challenge counter monitored (threshold 10)',
    actionLabel: 'View context',
    reviewContextSub: 'No linked security signal',
    correlationRef: 'COR-NP-A899',
    summaryText:
      'Primary password step passed, followed by 7 unsuccessful TOTP challenge submissions within 5 minutes. Session token was never issued.',
    reviewerLine: 'Auth telemetry monitoring · Below lockout threshold',
  },
  {
    id: 'FL-261101-040',
    windowShort: '01 Nov · 09:32–09:37',
    windowFull: '5 failed attempts · 01 Nov 2026, 09:32–09:37 NPT · COR-NP-A884',
    identifier: '+977 98******412',
    sourceSub: '198.51.100.** · Pokhara*',
    deviceMain: 'Chrome 131 · Android 15',
    clientType: 'Mobile app webview',
    reasonMain: 'One-time code expired',
    reasonSub: 'Code value never recorded',
    reasonCode: 'AUTH_OTP_EXPIRED',
    attemptsMain: '5 / 5 min',
    attemptsSub: '5 failed auth attempts',
    protectionStatus: 'Window ended',
    protectionDetail: '5-minute observation window closed',
    actionLabel: 'View context',
    reviewContextSub: 'No linked security signal',
    correlationRef: 'COR-NP-A884',
    summaryText:
      'Delayed SMS/OTP entry submitted after code TTL expiry. Code values are never persisted in logs.',
    reviewerLine: 'Observation window closed · Normal user retry pattern',
  },
  {
    id: 'FL-261101-039',
    windowShort: '01 Nov · 09:18–09:23',
    windowFull: '3 failed attempts · 01 Nov 2026, 09:18–09:23 NPT · COR-NP-A871',
    identifier: 'a****@mail.example',
    sourceSub: '203.0.113.** · Biratnagar*',
    deviceMain: 'Edge 131 · Windows 11',
    clientType: 'Desktop web',
    reasonMain: 'Sign-in policy unmet',
    reasonSub: 'Required challenge incomplete',
    reasonCode: 'AUTH_POLICY_STEPUP_REQUIRED',
    attemptsMain: '3 / 5 min',
    attemptsSub: '3 failed auth attempts',
    protectionStatus: 'Monitoring',
    protectionDetail: 'Step-up policy active',
    actionLabel: 'View context',
    reviewContextSub: 'No linked security signal',
    correlationRef: 'COR-NP-A871',
    summaryText:
      'Sign-in policy required step-up verification that was abandoned by the user before completion.',
    reviewerLine: 'Policy enforcement log · Read-only record',
  },
  {
    id: 'FL-261101-038',
    windowShort: '01 Nov · 08:56–09:01',
    windowFull: '2 failed attempts · 01 Nov 2026, 08:56–09:01 NPT · COR-NP-A855',
    identifier: 'b****@everest.example',
    sourceSub: '198.51.100.** · Lalitpur*',
    deviceMain: 'Chrome 132 · macOS 15',
    clientType: 'Desktop web',
    reasonMain: 'Invalid credentials',
    reasonSub: 'Account existence not disclosed',
    reasonCode: 'AUTH_INVALID_CREDENTIALS',
    attemptsMain: '2 / 5 min',
    attemptsSub: '2 failed auth attempts',
    protectionStatus: 'Window ended',
    protectionDetail: '5-minute observation window closed',
    actionLabel: 'View context',
    reviewContextSub: 'No linked security signal',
    correlationRef: 'COR-NP-A855',
    summaryText:
      'Two mistyped credential attempts followed by window expiry with no further retries.',
    reviewerLine: 'Observation window closed · No protection triggered',
  },
];

export const AdminFailedLoginsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [failureGroups, setFailureGroups] = useState<FailureGroupRow[]>(FAILURE_GROUPS);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('26 Oct–01 Nov 2026');
  const [clientFilter, setClientFilter] = useState('All auth clients');
  const [reasonFilter, setReasonFilter] = useState('All reasons');
  const [protectionFilter, setProtectionFilter] = useState('All protection states');
  const [selectedId, setSelectedId] = useState('FL-261101-043');
  const [modalGroup, setModalGroup] = useState<FailureGroupRow | null>(null);

  useEffect(() => {
    ApiClient.get('/api/v1/admin/security-audit/failed-logins')
      .then((res: any) => {
        const live = res?.data?.liveRecords || res?.liveRecords || res?.data?.records || [];
        if (Array.isArray(live) && live.length > 0) {
          const mapped: FailureGroupRow[] = live.map((ev: any, idx: number) => ({
            id: `FL-${String(ev.id || idx).slice(0, 8).toUpperCase()}`,
            windowShort: ev.activity_at ? new Date(ev.activity_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Live',
            windowFull: ev.activity_at ? new Date(ev.activity_at).toLocaleString('en-GB') : 'Live NPT',
            identifier: ev.actor_email || ev.actor_name || 'masked@everestpasal.com',
            sourceSub: ev.ip || '127.0.0.1',
            deviceMain: 'Auth Client',
            clientType: ev.module_code || 'Web',
            reasonMain: ev.activity_type || 'Invalid credentials',
            reasonSub: 'Captured via PostgreSQL audit ledger',
            reasonCode: ev.activity_type || 'AUTH_FAILED',
            attemptsMain: '1 failed',
            attemptsSub: '5m window',
            protectionStatus: 'Monitoring',
            protectionDetail: 'Brute-force rate limiting active',
            actionLabel: 'Inspect event',
            reviewContextSub: 'Live ep_audit capture',
            correlationRef: String(ev.id || '').slice(0, 12),
            summaryText: `Captured authentication failure for ${ev.actor_email || 'account'} via ${ev.module_code || 'AUTH'}.`,
            reviewerLine: `Event ${String(ev.id || '').slice(0, 10)}`,
          }));
          setFailureGroups(mapped);
          setSelectedId(mapped[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const filteredGroups = useMemo(() => {
    return failureGroups.filter((g) => {
      if (clientFilter !== 'All auth clients' && g.clientType !== clientFilter) return false;
      if (reasonFilter !== 'All reasons' && g.reasonMain !== reasonFilter) return false;
      if (protectionFilter !== 'All protection states' && g.protectionStatus !== protectionFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${g.id} ${g.identifier} ${g.sourceSub} ${g.deviceMain} ${g.reasonMain} ${g.reviewContextSub}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [failureGroups, clientFilter, reasonFilter, protectionFilter, searchQuery]);

  const selectedGroup = useMemo(() => {
    return filteredGroups.find((g) => g.id === selectedId) || failureGroups.find((g) => g.id === selectedId) || failureGroups[0];
  }, [filteredGroups, failureGroups, selectedId]);

  const resetFilters = () => {
    setSearchQuery('');
    setDateRange('26 Oct–01 Nov 2026');
    setClientFilter('All auth clients');
    setReasonFilter('All reasons');
    setProtectionFilter('All protection states');
  };

  const handleExport = () => {
    openExportDialog({
      title: 'Failed Login Attempts — Grouped 5-Minute Windows',
      subtitle: `${dateRange} · Identifiers masked · NPT`,
      filename: 'everest-pasal-failed-logins',
      headers: ['Group ID', 'Window (NPT)', 'Masked Identifier', 'Source', 'Device / Client', 'Failure Reason', 'Attempts', 'Protection Status'],
      rows: filteredGroups.map((g) => [
        g.id,
        g.windowShort,
        g.identifier,
        g.sourceSub,
        `${g.deviceMain} (${g.clientType})`,
        g.reasonMain,
        g.attemptsMain,
        g.protectionStatus,
      ]),
    });
  };

  const renderProtectionPill = (status: FailureGroupRow['protectionStatus']) => {
    const map = {
      'Temp. lockout': { bg: '#FFFBEB', color: '#B45309' },
      'Rate limited': { bg: '#FFFBEB', color: '#B45309' },
      Monitoring: { bg: '#EFF6FF', color: '#1D4ED8' },
      'Window ended': { bg: '#F1F5F9', color: '#475569' },
    }[status];
    return (
      <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: map.bg, color: map.color }}>
        {status}
      </span>
    );
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#0F172A' }}>
            Failed Login Attempts
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Review authentication failure patterns, temporary protections and masked attempt records without exposing account existence.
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
          Export failures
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
            placeholder="Search failure ID or masked identifier"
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

        <select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All auth clients">All auth clients</option>
          <option value="Desktop web">Desktop web</option>
          <option value="Mobile web">Mobile web</option>
          <option value="Mobile app webview">Mobile app webview</option>
        </select>

        <select value={reasonFilter} onChange={(e) => setReasonFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All reasons">All reasons</option>
          <option value="Invalid credentials">Invalid credentials</option>
          <option value="MFA challenge failed">MFA challenge failed</option>
          <option value="One-time code expired">One-time code expired</option>
          <option value="Sign-in policy unmet">Sign-in policy unmet</option>
        </select>

        <select value={protectionFilter} onChange={(e) => setProtectionFilter(e.target.value)} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}>
          <option value="All protection states">All protection states</option>
          <option value="Temp. lockout">Temp. lockout</option>
          <option value="Rate limited">Rate limited</option>
          <option value="Monitoring">Monitoring</option>
          <option value="Window ended">Window ended</option>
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
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Failed attempts · 7 days</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>684</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Individual failed authentication events</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Grouped attempt windows</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>86</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Same entered identifier + source, per 5 min</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Distinct entered identifiers</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>38</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Not a count of real or affected accounts</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Temporary protections · Now</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>17</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>12 temporary lockouts · 5 rate limits</div>
        </div>
      </div>

      {/* Two-Column Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(290px, 1fr)', gap: '16px', marginBottom: '16px' }}>
        {/* Left: Authentication Failure Trend */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Authentication failure trend</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '8px' }}>
            Individual failed attempts · Daily totals in NPT
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '11px', marginBottom: '16px' }}>
            <span style={{ color: '#0B4EA2', fontWeight: 600 }}>● Failed attempts · 684</span>
            <span style={{ color: '#94A3B8' }}>*01 Nov through 10:30 NPT</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'stretch', gap: '10px', height: '145px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '10px', color: '#94A3B8', paddingBottom: '22px', width: '24px' }}>
              <span>140</span>
              <span>70</span>
              <span>0</span>
            </div>

            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', alignItems: 'end', borderBottom: '1px solid #F1F5F9', paddingBottom: '6px' }}>
              {DAILY_FAILURES.map((d) => {
                const h = Math.round((d.count / 140) * 102);
                return (
                  <div key={d.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748B', marginBottom: '4px', fontWeight: 500 }}>{d.count}</div>
                    <div style={{ height: '105px', display: 'flex', alignItems: 'flex-end' }}>
                      <div style={{ width: '24px', height: `${h}px`, backgroundColor: '#0B4EA2', borderRadius: '3px 3px 0 0' }} />
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '6px' }}>{d.day}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Failure Reason Breakdown */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Failure reason breakdown</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
            684 attempts · Generic responses for credential failures
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {REASON_BREAKDOWN.map((r) => (
              <div key={r.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
                  <span style={{ color: '#1E293B', fontWeight: 500 }}>{r.label}</span>
                  <span style={{ color: '#0F172A', fontWeight: 700 }}>{r.valueText}</span>
                </div>
                <div style={{ height: '6px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: `${r.pct}%`, height: '100%', backgroundColor: '#0B4EA2', borderRadius: '999px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
        <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
            Temporary lockout is not account suspension or session revocation
          </div>
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            Protections apply to sign-in attempts for a limited window. Credential failures use the same response for known and unknown identifiers. Device and location are approximate context, not proof of compromise.
          </div>
        </div>
      </div>

      {/* Main Grouped Failure Records Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden', marginBottom: '18px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Grouped authentication failure records</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            86 five-minute windows · Not 86 incidents · *Approximate location
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                <th style={{ padding: '11px 20px' }}>Group / Window (NPT)</th>
                <th style={{ padding: '11px 14px' }}>Entered Identifier / Source</th>
                <th style={{ padding: '11px 14px' }}>Device / Client</th>
                <th style={{ padding: '11px 14px' }}>Failure Reason</th>
                <th style={{ padding: '11px 14px' }}>Attempts / Window</th>
                <th style={{ padding: '11px 14px' }}>Protection Status</th>
                <th style={{ padding: '11px 20px' }}>Review Context</th>
              </tr>
            </thead>
            <tbody>
              {filteredGroups.map((g) => {
                const isSelected = g.id === selectedGroup.id;
                return (
                  <tr
                    key={g.id}
                    onClick={() => setSelectedId(g.id)}
                    style={{ backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF', borderBottom: '1px solid #F1F5F9', cursor: 'pointer' }}
                  >
                    <td style={{ padding: '13px 20px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{g.id}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{g.windowShort}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{g.identifier}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{g.sourceSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{g.deviceMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{g.clientType}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{g.reasonMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{g.reasonSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{g.attemptsMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{g.attemptsSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>{renderProtectionPill(g.protectionStatus)}</td>
                    <td style={{ padding: '13px 20px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(g.id);
                          setModalGroup(g);
                        }}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', padding: 0, fontSize: '12px', fontWeight: 600, color: '#0B4EA2', cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
                      >
                        {g.actionLabel === 'View context' && <Eye size={13} />}
                        {g.actionLabel}
                      </button>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{g.reviewContextSub}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748B' }}>
          <span>Showing 1–{filteredGroups.length} of 86 · 6 per page</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button type="button" style={{ padding: '5px 11px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', color: '#475569', cursor: 'pointer' }}>Previous</button>
            <span style={{ padding: '4px 10px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#0B4EA2', fontWeight: 700, fontSize: '11.5px' }}>1</span>
            <span>of 15</span>
            <button type="button" style={{ padding: '5px 11px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', color: '#0F172A', fontWeight: 600, cursor: 'pointer' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Selected Failure Group Card */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 24px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
              Selected failure group · {selectedGroup.id}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{selectedGroup.windowFull}</div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/audits/security-events')}
            style={{ background: 'none', border: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
          >
            View related signal →
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.85fr) minmax(240px, 0.9fr)', gap: '20px', alignItems: 'stretch' }}>
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(140px, 1fr))', gap: '16px', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Entered identifier</div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{selectedGroup.identifier}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Source / device</div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                  {selectedGroup.sourceSub.split('·')[0].trim()} · {selectedGroup.deviceMain.split('·')[0].trim()} / {selectedGroup.deviceMain.split('·')[1]?.trim().split(' ')[0]}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Automatic protection</div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{selectedGroup.protectionDetail}</div>
              </div>
            </div>

            <p style={{ fontSize: '12px', color: '#1E293B', lineHeight: 1.6, margin: '0 0 10px 0' }}>{selectedGroup.summaryText}</p>
            <div style={{ fontSize: '11px', color: '#64748B' }}>
              Reason code {selectedGroup.reasonCode} · No passwords, challenge values or recovery material are stored in this view.
            </div>
          </div>

          <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
            <div>
              <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: '#EFF6FF', color: '#1D4ED8', marginBottom: '8px' }}>
                {selectedGroup.linkedSignal ? 'Review in progress' : selectedGroup.protectionStatus}
              </span>
              <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.55 }}>{selectedGroup.reviewerLine}</div>
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('/admin/audits/security-events')}
                style={{ padding: '7px 14px', backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '7px', fontSize: '12px', fontWeight: 600, color: '#0F172A', cursor: 'pointer', fontFamily: "'Poppins', sans-serif" }}
              >
                View investigation
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#94A3B8', paddingTop: '4px', flexWrap: 'wrap', gap: '8px' }}>
        <span>Illustrative data · Private details masked · Static controls only · All times NPT</span>
        <span>Everest Pasal / Security &amp; Audit</span>
      </div>

      {modalGroup && (
        <div
          onClick={() => setModalGroup(null)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', width: '100%', maxWidth: '500px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>Failure Window Context · {modalGroup.id}</div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>{modalGroup.windowFull}</div>
              </div>
              <button type="button" onClick={() => setModalGroup(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px', fontSize: '12px', lineHeight: 1.6, marginBottom: '16px' }}>
              <div><strong>Masked identifier:</strong> {modalGroup.identifier}</div>
              <div><strong>Source &amp; client:</strong> {modalGroup.sourceSub} · {modalGroup.deviceMain}</div>
              <div><strong>Reason code:</strong> {modalGroup.reasonCode}</div>
              <div><strong>Protection:</strong> {modalGroup.protectionDetail}</div>
              <div style={{ marginTop: '8px', color: '#334155' }}>{modalGroup.summaryText}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setModalGroup(null)} style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
