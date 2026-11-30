// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Security & Audit > Security Events
// Visual Source of Truth: media_1795925786359_4dcb4dbb.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  AlertTriangle,
  Eye,
  FileCheck2,
  X,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface SecuritySignalRow {
  id: string;
  typeTitle: string;
  detectedTime: string;
  detectedFull: string;
  severity: 'High' | 'Medium' | 'Low';
  affectedMain: string;
  affectedSub: string;
  sourceMain: string;
  sourceSub: string;
  state: 'In review' | 'New' | 'Acknowledged' | 'Resolved';
  reviewerName: string;
  reviewerRole: string;
  actionLabel: string;
  assessmentLabel: string;
  relatedGroup: string;
  correlationRef: string;
  summaryText: string;
  nextReviewNote: string;
  timeline: { time: string; color: string; title: string; sub: string }[];
}

const INITIAL_SIGNALS: SecuritySignalRow[] = [
  {
    id: 'SEC-261101-006',
    typeTitle: 'Repeated auth failures',
    detectedTime: 'SEC-261101-006 · 10:16 NPT',
    detectedFull: 'Repeated authentication failures · Detected 01 Nov 2026, 10:16 NPT',
    severity: 'High',
    affectedMain: 'r****@everest.example',
    affectedSub: 'Admin sign-in · 203.0.113.**',
    sourceMain: 'Auth risk rule',
    sourceSub: '18 attempts / 5 min',
    state: 'In review',
    reviewerName: 'Rajesh Sharma',
    reviewerRole: 'Super Admin',
    actionLabel: 'Investigate →',
    assessmentLabel: 'Signal · Unconfirmed',
    relatedGroup: 'FL-261101-043',
    correlationRef: 'COR-NP-A913',
    summaryText:
      '18 failed attempts from 203.0.113.** in 5 minutes triggered the authentication risk rule. No successful authentication is observed in this correlation window. Identity ownership is not yet verified.',
    nextReviewNote:
      'Next review: compare the source pattern with known office traffic and check the authentication ledger. A temporary sign-in lockout is recorded by the auth service; it does not revoke sessions or suspend an account.',
    timeline: [
      {
        time: '10:16',
        color: '#DC2626',
        title: 'Risk rule created a signal',
        sub: 'Threshold exceeded · 18 attempts in 5 minutes',
      },
      {
        time: '10:18',
        color: '#0B4EA2',
        title: 'Acknowledged by Rajesh Sharma',
        sub: 'Investigation opened; no compromise confirmed',
      },
      {
        time: '10:22',
        color: '#0B4EA2',
        title: 'Authentication context attached',
        sub: 'FL-261101-043 · Temporary lockout until 10:31',
      },
      {
        time: '10:26',
        color: '#0B4EA2',
        title: 'Source review in progress',
        sub: 'Awaiting reviewer assessment and identity context',
      },
    ],
  },
  {
    id: 'SEC-261101-005',
    typeTitle: 'Unfamiliar device',
    detectedTime: 'SEC-261101-005 · 09:42 NPT',
    detectedFull: 'Unfamiliar device sign-in · Detected 01 Nov 2026, 09:42 NPT',
    severity: 'Medium',
    affectedMain: 'ADM-018 · Nisha Gurung',
    affectedSub: 'Admin sign-in · Bhaktapur',
    sourceMain: 'Device policy',
    sourceSub: 'New browser fingerprint',
    state: 'New',
    reviewerName: 'Unassigned',
    reviewerRole: 'Reviewer needed',
    actionLabel: 'Review',
    assessmentLabel: 'Signal · Unconfirmed',
    relatedGroup: 'SES-26035',
    correlationRef: 'COR-NP-A890',
    summaryText:
      'Staff sign-in succeeded with password and TOTP from a browser fingerprint not seen in the prior 30 days. Approximate network location resolved to Bhaktapur.',
    nextReviewNote:
      'Next review: confirm device handover or remote work context with Nisha Gurung before closing as benign.',
    timeline: [
      {
        time: '09:42',
        color: '#D97706',
        title: 'Device policy signal opened',
        sub: 'New Safari/Chrome fingerprint with valid TOTP',
      },
      {
        time: '09:43',
        color: '#64748B',
        title: 'Queued for security triage',
        sub: 'Awaiting reviewer assignment',
      },
    ],
  },
  {
    id: 'SEC-261101-004',
    typeTitle: 'Restricted role attempt',
    detectedTime: 'SEC-261101-004 · 10:05 NPT',
    detectedFull: 'Restricted role assignment blocked · Detected 01 Nov 2026, 10:05 NPT',
    severity: 'Medium',
    affectedMain: 'ADM-021 · Prakash Karki',
    affectedSub: 'Target ADM-022 · No change',
    sourceMain: 'RBAC policy',
    sourceSub: 'AUD-261101-0840',
    state: 'In review',
    reviewerName: 'Rajesh Sharma',
    reviewerRole: 'Super Admin',
    actionLabel: 'Review',
    assessmentLabel: 'Signal · Unconfirmed',
    relatedGroup: 'AUD-261101-0840',
    correlationRef: 'COR-NP-7F28',
    summaryText:
      'Operations Admin attempted to assign a restricted role outside delegated scope. RBAC policy denied the request and prevented any mutation.',
    nextReviewNote:
      'Next review: verify whether an operational ticket requested elevated role access for ADM-022.',
    timeline: [
      {
        time: '10:05',
        color: '#D97706',
        title: 'RBAC denial logged',
        sub: 'AUD-261101-0840 · Target ADM-022 unchanged',
      },
      {
        time: '10:10',
        color: '#0B4EA2',
        title: 'Assigned to Rajesh Sharma',
        sub: 'Reviewing operational request context',
      },
    ],
  },
  {
    id: 'SEC-261101-003',
    typeTitle: 'Elevated export volume',
    detectedTime: 'SEC-261101-003 · 09:58 NPT',
    detectedFull: 'Elevated report export volume · Detected 01 Nov 2026, 09:58 NPT',
    severity: 'High',
    affectedMain: 'ADM-001 · Rajesh Sharma',
    affectedSub: 'Sales reporting resource',
    sourceMain: 'Data access rule',
    sourceSub: 'Volume above baseline',
    state: 'Acknowledged',
    reviewerName: 'Meera Joshi',
    reviewerRole: 'Security Reviewer',
    actionLabel: 'Investigate →',
    assessmentLabel: 'Signal · Unconfirmed',
    relatedGroup: 'AUD-261101-0838',
    correlationRef: 'COR-NP-7F26',
    summaryText:
      'Monthly close export batch exceeded the rolling 7-day export row threshold for the Sales reporting module.',
    nextReviewNote:
      'Next review: cross-check monthly close calendar and archive approval reference RPT-SALES-1031.',
    timeline: [
      {
        time: '09:58',
        color: '#DC2626',
        title: 'Data access threshold exceeded',
        sub: 'October full-month sales export requested',
      },
      {
        time: '10:02',
        color: '#0B4EA2',
        title: 'Acknowledged by Meera Joshi',
        sub: 'Independent reviewer assigned (peer review rule)',
      },
    ],
  },
  {
    id: 'SEC-261031-020',
    typeTitle: 'Invalid webhook signature',
    detectedTime: 'SEC-261031-020 · 17:24 NPT',
    detectedFull: 'Invalid payment webhook signature · Detected 31 Oct 2026, 17:24 NPT',
    severity: 'Low',
    affectedMain: 'Payment callback endpoint',
    affectedSub: '198.51.100.** · Rejected',
    sourceMain: 'Gateway validation',
    sourceSub: 'Request signature mismatch',
    state: 'Resolved',
    reviewerName: 'Meera Joshi',
    reviewerRole: 'Security Reviewer',
    actionLabel: 'View review',
    assessmentLabel: 'Integration issue · Benign',
    relatedGroup: 'WHK-261031-09',
    correlationRef: 'COR-NP-6E11',
    summaryText:
      'Sandbox retry from a staging gateway key hit the callback endpoint and was rejected before payload parsing.',
    nextReviewNote:
      'Resolved as benign integration misconfiguration; no payment state was altered.',
    timeline: [
      {
        time: '17:24',
        color: '#64748B',
        title: 'Signature check rejected callback',
        sub: 'HTTP 401 returned by gateway verifier',
      },
      {
        time: '17:48',
        color: '#047857',
        title: 'Resolved by Meera Joshi',
        sub: 'Classified as Integration issue · Benign',
      },
    ],
  },
  {
    id: 'SEC-261031-018',
    typeTitle: 'Unauthorized API use',
    detectedTime: 'SEC-261031-018 · 13:09 NPT',
    detectedFull: 'Unauthorized legacy token API call · Detected 31 Oct 2026, 13:09 NPT',
    severity: 'High',
    affectedMain: 'svc-legacy-reporting',
    affectedSub: 'Restricted report endpoint',
    sourceMain: 'API policy + review',
    sourceSub: 'Evidence verified · INC-024',
    state: 'Resolved',
    reviewerName: 'Meera Joshi',
    reviewerRole: 'Security Reviewer',
    actionLabel: 'View review',
    assessmentLabel: 'Confirmed incident',
    relatedGroup: 'INC-024',
    correlationRef: 'COR-NP-6B04',
    summaryText:
      'Deprecated service credential attempted to query restricted settlement exports outside its decommissioned scope. Credential was rotated and incident INC-024 documented.',
    nextReviewNote:
      'Evidence verified and closed under INC-024; legacy service token permanently revoked.',
    timeline: [
      {
        time: '13:09',
        color: '#DC2626',
        title: 'API policy blocked deprecated service call',
        sub: 'svc-legacy-reporting denied at gateway',
      },
      {
        time: '13:35',
        color: '#047857',
        title: 'Confirmed incident INC-024 closed',
        sub: 'Evidence verified by Meera Joshi',
      },
    ],
  },
];

export const AdminSecurityEventsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [signals, setSignals] = useState<SecuritySignalRow[]>(INITIAL_SIGNALS);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('26 Oct–01 Nov 2026');
  const [sourceFilter, setSourceFilter] = useState('All sources');
  const [severityFilter, setSeverityFilter] = useState('All severities');
  const [stateFilter, setStateFilter] = useState('All states');
  const [reviewerFilter, setReviewerFilter] = useState('All reviewers');

  const [selectedId, setSelectedId] = useState('SEC-261101-006');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignReviewer, setAssignReviewer] = useState('Meera Joshi');
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/security-audit/security-events')
      .then((res: any) => {
        const list = res?.records || res?.data?.records;
        if (Array.isArray(list) && list.length > 0) setSignals(list);
      })
      .catch(() => {});
  }, []);

  const persist = (next: SecuritySignalRow[]) => {
    setSignals(next);
    ApiClient.post('/api/v1/admin/security-audit/security-events', { records: next }).catch(() => {});
  };

  const filteredSignals = useMemo(() => {
    return signals.filter((s) => {
      if (sourceFilter !== 'All sources' && s.sourceMain !== sourceFilter) return false;
      if (severityFilter !== 'All severities' && s.severity !== severityFilter) return false;
      if (stateFilter !== 'All states' && s.state !== stateFilter) return false;
      if (reviewerFilter !== 'All reviewers' && s.reviewerName !== reviewerFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${s.id} ${s.typeTitle} ${s.affectedMain} ${s.affectedSub} ${s.sourceMain} ${s.reviewerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [signals, sourceFilter, severityFilter, stateFilter, reviewerFilter, searchQuery]);

  const selectedSignal = useMemo(() => {
    return (
      filteredSignals.find((s) => s.id === selectedId) ||
      signals.find((s) => s.id === selectedId) ||
      INITIAL_SIGNALS[0]
    );
  }, [filteredSignals, signals, selectedId]);

  const resetFilters = () => {
    setSearchQuery('');
    setDateRange('26 Oct–01 Nov 2026');
    setSourceFilter('All sources');
    setSeverityFilter('All severities');
    setStateFilter('All states');
    setReviewerFilter('All reviewers');
  };

  const handleAcknowledge = () => {
    const next = signals.map((s) =>
      s.id === selectedSignal.id
        ? {
            ...s,
            state: 'Acknowledged' as const,
            reviewerName: s.reviewerName === 'Unassigned' ? 'Rajesh Sharma' : s.reviewerName,
            reviewerRole: s.reviewerName === 'Unassigned' ? 'Super Admin' : s.reviewerRole,
          }
        : s
    );
    persist(next);
    showToast(`Signal ${selectedSignal.id} acknowledged for investigation.`);
  };

  const handleResolve = () => {
    const next = signals.map((s) =>
      s.id === selectedSignal.id
        ? {
            ...s,
            state: 'Resolved' as const,
            assessmentLabel:
              s.assessmentLabel === 'Confirmed incident' ? 'Confirmed incident' : 'Reviewed · Benign context',
          }
        : s
    );
    persist(next);
    showToast(`Investigation ${selectedSignal.id} marked Resolved.`);
  };

  const handleConfirmAssign = () => {
    const roleMap: Record<string, string> = {
      'Rajesh Sharma': 'Super Admin',
      'Meera Joshi': 'Security Reviewer',
      'Anita Shrestha': 'Catalog Admin',
    };
    const next = signals.map((s) =>
      s.id === selectedSignal.id
        ? {
            ...s,
            reviewerName: assignReviewer,
            reviewerRole: roleMap[assignReviewer] || 'Security Reviewer',
            state: s.state === 'New' ? ('In review' as const) : s.state,
          }
        : s
    );
    persist(next);
    setAssignModalOpen(false);
    showToast(`Assigned ${selectedSignal.id} to ${assignReviewer}.`);
  };

  const handleExport = () => {
    openExportDialog({
      title: 'Security Events — Signal Triage Queue',
      subtitle: `${dateRange} · Nepal marketplace · NPT`,
      filename: 'everest-pasal-security-events',
      headers: ['Signal ID', 'Type', 'Severity', 'Affected Identity / Resource', 'Detection Source', 'State', 'Reviewer', 'Assessment'],
      rows: filteredSignals.map((s) => [
        s.id,
        s.typeTitle,
        s.severity,
        `${s.affectedMain} (${s.affectedSub})`,
        `${s.sourceMain} (${s.sourceSub})`,
        s.state,
        s.reviewerName,
        s.assessmentLabel,
      ]),
    });
  };

  const renderSeverityPill = (sev: SecuritySignalRow['severity']) => {
    const map = {
      High: { bg: '#FEF2F2', color: '#B91C1C' },
      Medium: { bg: '#FFFBEB', color: '#B45309' },
      Low: { bg: '#F1F5F9', color: '#475569' },
    }[sev];
    return (
      <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: map.bg, color: map.color }}>
        {sev}
      </span>
    );
  };

  const renderStatePill = (st: SecuritySignalRow['state']) => {
    const map = {
      'In review': { bg: '#EFF6FF', color: '#1D4ED8' },
      Acknowledged: { bg: '#EFF6FF', color: '#1D4ED8' },
      New: { bg: '#F1F5F9', color: '#334155' },
      Resolved: { bg: '#ECFDF5', color: '#047857' },
    }[st];
    return (
      <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: map.bg, color: map.color }}>
        {st}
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
            padding: '10px 16px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 500,
            zIndex: 120,
            boxShadow: '0 10px 25px rgba(15,23,42,0.25)',
          }}
        >
          {toastMsg}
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#0F172A' }}>
            Security Events
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Triage suspicious activity and policy signals. Review evidence, assign ownership and track investigation separately from severity.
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
          Export events
        </button>
      </div>

      {/* Reference Time */}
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
            minWidth: '235px',
            flex: '0 1 260px',
          }}
        >
          <Search size={14} color="#94A3B8" />
          <input
            type="text"
            placeholder="Search event, identity or resource"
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
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}
        >
          <option value="26 Oct–01 Nov 2026">26 Oct–01 Nov 2026</option>
          <option value="Last 24 hours">Last 24 hours</option>
          <option value="Last 30 days">Last 30 days</option>
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}
        >
          <option value="All sources">All sources</option>
          <option value="Auth risk rule">Auth risk rule</option>
          <option value="Device policy">Device policy</option>
          <option value="RBAC policy">RBAC policy</option>
          <option value="Data access rule">Data access rule</option>
          <option value="Gateway validation">Gateway validation</option>
          <option value="API policy + review">API policy + review</option>
        </select>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}
        >
          <option value="All severities">All severities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}
        >
          <option value="All states">All states</option>
          <option value="New">New</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="In review">In review</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={reviewerFilter}
          onChange={(e) => setReviewerFilter(e.target.value)}
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '7px 12px', fontSize: '12px', color: '#334155', fontFamily: "'Poppins', sans-serif" }}
        >
          <option value="All reviewers">All reviewers</option>
          <option value="Rajesh Sharma">Rajesh Sharma</option>
          <option value="Meera Joshi">Meera Joshi</option>
          <option value="Unassigned">Unassigned</option>
        </select>

        <button
          type="button"
          onClick={resetFilters}
          style={{ background: 'none', border: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: '4px 6px', fontFamily: "'Poppins', sans-serif" }}
        >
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
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Observed signals · 7 days</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>42</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Detection events, not confirmed incidents</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>High-severity signals</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.15 }}>9</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Priority based on policy and context</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Open investigations</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>26</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>12 new · 14 acknowledged or in review</div>
        </div>

        <div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>Confirmed incidents</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.15 }}>2</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>Evidence-verified subset of 42 signals</div>
        </div>
      </div>

      {/* Amber Warning Banner */}
      <div
        style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
          borderRadius: '10px',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
          marginBottom: '18px',
        }}
      >
        <AlertTriangle size={16} color="#B45309" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
            A signal is not proof of compromise
          </div>
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            Unfamiliar devices and repeated failures require context. Severity measures potential impact; investigation state describes reviewer progress. No account actions are performed here.
          </div>
        </div>
      </div>

      {/* Security Triage Queue Table */}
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
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Security triage queue</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            42 signals · Includes open and resolved · Times on 01 Nov unless dated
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
                <th style={{ padding: '11px 20px' }}>Type / Detected Time</th>
                <th style={{ padding: '11px 14px' }}>Severity</th>
                <th style={{ padding: '11px 14px' }}>Affected Identity / Resource</th>
                <th style={{ padding: '11px 14px' }}>Detection Source</th>
                <th style={{ padding: '11px 14px' }}>Investigation State</th>
                <th style={{ padding: '11px 14px' }}>Assigned Reviewer</th>
                <th style={{ padding: '11px 20px' }}>Review / Assessment</th>
              </tr>
            </thead>
            <tbody>
              {filteredSignals.map((s) => {
                const isSelected = s.id === selectedSignal.id;
                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    style={{
                      backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                      borderBottom: '1px solid #F1F5F9',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '13px 20px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{s.typeTitle}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{s.detectedTime}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>{renderSeverityPill(s.severity)}</td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{s.affectedMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{s.affectedSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{s.sourceMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{s.sourceSub}</div>
                    </td>
                    <td style={{ padding: '13px 14px' }}>{renderStatePill(s.state)}</td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>{s.reviewerName}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{s.reviewerRole}</div>
                    </td>
                    <td style={{ padding: '13px 20px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(s.id);
                          setEvidenceModalOpen(true);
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
                        {s.actionLabel === 'View review' ? <Eye size={13} /> : s.actionLabel === 'Review' ? <FileCheck2 size={13} /> : null}
                        {s.actionLabel}
                      </button>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{s.assessmentLabel}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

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
          <span>Showing 1–{filteredSignals.length} of 42 · 6 per page</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button type="button" style={{ padding: '5px 11px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', color: '#475569', cursor: 'pointer' }}>
              Previous
            </button>
            <span style={{ padding: '4px 10px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#0B4EA2', fontWeight: 700, fontSize: '11.5px' }}>
              1
            </span>
            <span>of 7</span>
            <button type="button" style={{ padding: '5px 11px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', color: '#0F172A', fontWeight: 600, cursor: 'pointer' }}>
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Two-Column Investigation Workspace */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.55fr) minmax(290px, 1fr)',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        {/* Left: Investigation Detail */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
          }}
        >
          <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
            Investigation · {selectedSignal.id}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '12px' }}>
            {selectedSignal.detectedFull}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: '#FEF2F2', color: '#B91C1C' }}>
              {selectedSignal.severity} severity
            </span>
            {renderStatePill(selectedSignal.state)}
            <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: '#FFFBEB', color: '#B45309' }}>
              {selectedSignal.assessmentLabel === 'Confirmed incident' ? 'Confirmed incident' : 'Unconfirmed signal'}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))',
              gap: '14px',
              marginBottom: '14px',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Assigned reviewer</div>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{selectedSignal.reviewerName}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Related failure group</div>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{selectedSignal.relatedGroup}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>Correlation reference</div>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{selectedSignal.correlationRef}</div>
            </div>
          </div>

          <p style={{ fontSize: '12.5px', color: '#1E293B', lineHeight: 1.6, margin: '0 0 10px 0' }}>
            {selectedSignal.summaryText}
          </p>
          <p style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.55, margin: '0 0 18px 0' }}>
            {selectedSignal.nextReviewNote}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleAcknowledge}
              style={{
                padding: '7px 14px',
                borderRadius: '7px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 600,
                color: '#0F172A',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Acknowledge
            </button>
            <button
              type="button"
              onClick={() => setAssignModalOpen(true)}
              style={{
                padding: '7px 14px',
                borderRadius: '7px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 600,
                color: '#0F172A',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Assign reviewer
            </button>
            <button
              type="button"
              onClick={() => setEvidenceModalOpen(true)}
              style={{
                padding: '7px 15px',
                borderRadius: '7px',
                border: 'none',
                backgroundColor: '#0B4EA2',
                fontSize: '12px',
                fontWeight: 600,
                color: '#FFFFFF',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Review evidence
            </button>
            <button
              type="button"
              onClick={handleResolve}
              style={{
                padding: '7px 14px',
                borderRadius: '7px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 600,
                color: '#0F172A',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Resolve review
            </button>
          </div>
        </div>

        {/* Right: Investigation Timeline */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Investigation timeline</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
            Selected signal · All times NPT
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {selectedSignal.timeline.map((step) => (
              <div
                key={step.time + step.title}
                style={{ display: 'grid', gridTemplateColumns: '42px 14px 1fr', alignItems: 'start', gap: '6px' }}
              >
                <span style={{ fontSize: '11px', color: '#64748B', paddingTop: '2px' }}>{step.time}</span>
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    backgroundColor: step.color,
                    marginTop: '6px',
                  }}
                />
                <div>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{step.title}</div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{step.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Triage Scope and Definitions Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '18px 24px',
          marginBottom: '18px',
        }}
      >
        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A', marginBottom: '12px' }}>
          Triage scope and definitions
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>Severity distribution</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>9 high · 21 medium · 12 low = 42 signals</div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>Investigation state</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>26 open · 16 resolved = 42 signals</div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>Affected scope</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>7 distinct identities · 4 resources</div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '3px' }}>Review standard</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>2 confirmed incidents · Evidence required</div>
          </div>
        </div>
      </div>

      {/* Footer */}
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

      {/* Assign Reviewer Modal */}
      {assignModalOpen && (
        <div
          onClick={() => setAssignModalOpen(false)}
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
              maxWidth: '420px',
              padding: '22px 24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                Assign Reviewer · {selectedSignal.id}
              </div>
              <button type="button" onClick={() => setAssignModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
              Select security reviewer
            </label>
            <select
              value={assignReviewer}
              onChange={(e) => setAssignReviewer(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginBottom: '18px', fontFamily: "'Poppins', sans-serif" }}
            >
              <option value="Meera Joshi">Meera Joshi · Security Reviewer</option>
              <option value="Rajesh Sharma">Rajesh Sharma · Super Admin</option>
              <option value="Anita Shrestha">Anita Shrestha · Catalog Admin</option>
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                style={{ padding: '8px 14px', borderRadius: '7px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAssign}
                style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Confirm assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evidence Modal */}
      {evidenceModalOpen && (
        <div
          onClick={() => setEvidenceModalOpen(false)}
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
              maxWidth: '540px',
              padding: '22px 24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                  Signal Evidence · {selectedSignal.id}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>{selectedSignal.detectedFull}</div>
              </div>
              <button type="button" onClick={() => setEvidenceModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px', fontSize: '12px', lineHeight: 1.6, marginBottom: '16px' }}>
              <div><strong>Affected identity / resource:</strong> {selectedSignal.affectedMain} ({selectedSignal.affectedSub})</div>
              <div><strong>Detection rule:</strong> {selectedSignal.sourceMain} · {selectedSignal.sourceSub}</div>
              <div><strong>Related record:</strong> {selectedSignal.relatedGroup} · {selectedSignal.correlationRef}</div>
              <div style={{ marginTop: '8px', color: '#334155' }}>{selectedSignal.summaryText}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              {selectedSignal.relatedGroup.startsWith('FL-') && (
                <button
                  type="button"
                  onClick={() => {
                    setEvidenceModalOpen(false);
                    navigate('/admin/audits/failed-logins');
                  }}
                  style={{ padding: '8px 14px', borderRadius: '7px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Open {selectedSignal.relatedGroup}
                </button>
              )}
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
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
