// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Support Management > Escalations
// Visual Source of Truth: media_1795921090588_b9c8cf68.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  AlertTriangle,
  Send,
  ExternalLink,
  Check,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface EscalationRecord {
  id: string;
  originId: string;
  originRoute: string;
  handoffTitle: string;
  originDetailLine: string;
  reason: string;
  originatingQueue: string;
  level: 'L1' | 'L2' | 'L3';
  ownerName: string;
  ownerTeamSub: string;
  teamGroup: string;
  escalatedAt: string;
  nextDueMain: string;
  nextDueSub: string;
  handoffStatus: 'In progress' | 'Awaiting handoff' | 'Leadership review' | 'Monitoring';
  overdueAlertTitle: string;
  overdueAlertSub: string;
  publicOwner: string;
  handoffContext: string;
  log: { title: string; time: string; desc: string }[];
}

const INITIAL_ESCALATIONS: EscalationRecord[] = [
  {
    id: 'ESC-2601101',
    originId: 'CT-2601101',
    originRoute: '/admin/support/customer-tickets',
    handoffTitle: 'Logistics handoff',
    originDetailLine: 'Original ticket CT-2601101 · Sita Thapa · ORD-261028-1842',
    reason: 'Missing delivery proof',
    originatingQueue: 'Customer · Response SLA breached',
    level: 'L2',
    ownerName: 'Milan Shrestha',
    ownerTeamSub: 'Logistics · Accepted 09:55',
    teamGroup: 'Logistics',
    escalatedAt: '01 Nov · 09:40',
    nextDueMain: '01 Nov · 10:15',
    nextDueSub: 'Overdue by 15 m',
    handoffStatus: 'In progress',
    overdueAlertTitle: 'Next action overdue by 15 minutes',
    overdueAlertSub: 'Milan must supply the delivery proof or a trace outcome.',
    publicOwner: 'Anita Shrestha · Customer support',
    handoffContext:
      'Handoff context: Customer denies receipt. Driver scan exists but no signed proof is attached. Logistics must check the route trace and contact the delivery agent; support must update the customer after confirmation.',
    log: [
      {
        title: 'Original response SLA breached',
        time: '01 Nov · 09:30',
        desc: 'CT-2601101 required a customer-facing update by 09:30 NPT.',
      },
      {
        title: 'Escalated by Anita Shrestha',
        time: '01 Nov · 09:40',
        desc: 'Reason: missing delivery proof. Logistics L2 requested; next action due 10:15.',
      },
      {
        title: 'Accepted by Milan Shrestha',
        time: '01 Nov · 09:55',
        desc: 'Logistics acknowledged ownership and began checking route telemetry.',
      },
      {
        title: 'Next action missed',
        time: '01 Nov · 10:15',
        desc: 'No proof or trace result logged. Owner reminder is ready; case remains active.',
      },
    ],
  },
  {
    id: 'ESC-2601102',
    originId: 'VT-2601101',
    originRoute: '/admin/support/vendor-tickets',
    handoffTitle: 'Finance settlement handoff',
    originDetailLine: 'Original ticket VT-2601101 · Himalayan Home · SET-261031-208',
    reason: 'Settlement confirmation missing',
    originatingQueue: 'Vendor · Finance dependency',
    level: 'L2',
    ownerName: 'Suman Adhikari',
    ownerTeamSub: 'Finance · Accepted 10:05',
    teamGroup: 'Finance',
    escalatedAt: '01 Nov · 10:00',
    nextDueMain: '01 Nov · 11:00',
    nextDueSub: 'Due in 30 m',
    handoffStatus: 'In progress',
    overdueAlertTitle: 'Bank reference trace due at 11:00 NPT',
    overdueAlertSub: 'Suman is reconciling NCHL batch reference for NPR 180,000.',
    publicOwner: 'Bikash Rai · Vendor support',
    handoffContext:
      'Handoff context: Verify NCHL settlement UTR before Bikash sends seller portal update. Do not trigger duplicate payout.',
    log: [
      {
        title: 'Escalated by Bikash Rai',
        time: '01 Nov · 10:00',
        desc: 'Finance L2 bank confirmation requested for SET-261031-208.',
      },
      {
        title: 'Accepted by Suman Adhikari',
        time: '01 Nov · 10:05',
        desc: 'Finance operations checking bank batch settlement log.',
      },
    ],
  },
  {
    id: 'ESC-2601103',
    originId: 'AT-2601097',
    originRoute: '/admin/support/agent-tickets',
    handoffTitle: 'Technical media upload handoff',
    originDetailLine: 'Original ticket AT-2601097 · Ramesh Chaudhary · TASK-1031-115',
    reason: 'Proof upload blocks closure',
    originatingQueue: 'Agent · Response SLA breached',
    level: 'L2',
    ownerName: 'Asha Gurung',
    ownerTeamSub: 'Technical · Not yet accepted',
    teamGroup: 'Technical',
    escalatedAt: '01 Nov · 10:10',
    nextDueMain: '01 Nov · 10:45',
    nextDueSub: 'Due in 15 m',
    handoffStatus: 'Awaiting handoff',
    overdueAlertTitle: 'Awaiting Technical L2 acceptance',
    overdueAlertSub: 'Asha Gurung must accept handoff before 10:45 NPT.',
    publicOwner: 'Prakash Karki · Agent support',
    handoffContext:
      'Handoff context: Rider app POD endpoint timing out for Biratnagar task TASK-1031-115.',
    log: [
      {
        title: 'Escalated by Prakash Karki',
        time: '01 Nov · 10:10',
        desc: 'Routed to Technical L2 for presigned upload bucket check.',
      },
    ],
  },
  {
    id: 'ESC-2601030',
    originId: 'CT-2601078',
    originRoute: '/admin/support/complaints',
    handoffTitle: 'Trust & Quality leadership review',
    originDetailLine: 'Original case CMP-2601031 · Ritu Shrestha · ORD-261025-1722',
    reason: 'Repeated safety follow-up',
    originatingQueue: 'Customer · CMP-2601031',
    level: 'L3',
    ownerName: 'Nisha Gurung',
    ownerTeamSub: 'Trust & Quality · Accepted',
    teamGroup: 'Trust & Quality',
    escalatedAt: '31 Oct · 16:20',
    nextDueMain: '01 Nov · 10:00',
    nextDueSub: 'Overdue by 30 m',
    handoffStatus: 'Leadership review',
    overdueAlertTitle: 'Leadership safety action overdue by 30 minutes',
    overdueAlertSub: 'Requires batch hold decision and customer update on CMP-2601031.',
    publicOwner: 'Nisha Gurung · Trust & Quality',
    handoffContext:
      'Handoff context: Electric kettle spark report (PRD-06381). Vendor batch inspection report overdue.',
    log: [
      {
        title: 'Escalated to L3 Leadership',
        time: '31 Oct · 16:20',
        desc: 'Product-safety allegation elevated for SKU hold authorization.',
      },
    ],
  },
  {
    id: 'ESC-2601104',
    originId: 'CT-2601104',
    originRoute: '/admin/support/customer-tickets',
    handoffTitle: 'Team lead payment verification',
    originDetailLine: 'Original ticket CT-2601104 · Puja Adhikari · ORD-261101-1904',
    reason: 'Duplicate payment impact',
    originatingQueue: 'Customer · Payment verification',
    level: 'L1',
    ownerName: 'Anita Shrestha',
    ownerTeamSub: 'Customer support · Accepted',
    teamGroup: 'Customer support',
    escalatedAt: '01 Nov · 10:15',
    nextDueMain: '01 Nov · 11:15',
    nextDueSub: 'Due in 45 m',
    handoffStatus: 'In progress',
    overdueAlertTitle: 'Next action due at 11:15 NPT',
    overdueAlertSub: 'Confirm gateway capture status before assigning refund.',
    publicOwner: 'Anita Shrestha · Customer support',
    handoffContext: 'Handoff context: Verify double eSewa debit reference on ORD-261101-1904.',
    log: [
      {
        title: 'L1 Team lead flagged',
        time: '01 Nov · 10:15',
        desc: 'Fast-tracked duplicate debit enquiry.',
      },
    ],
  },
  {
    id: 'ESC-2601029',
    originId: 'CT-2601081',
    originRoute: '/admin/support/customer-tickets',
    handoffTitle: 'Support lead ownership monitoring',
    originDetailLine: 'Original ticket CT-2601081 · Customer queue',
    reason: 'No response after reassignment',
    originatingQueue: 'Customer · Ownership gap',
    level: 'L1',
    ownerName: 'Prakash Karki',
    ownerTeamSub: 'Support lead · Accepted',
    teamGroup: 'Customer support',
    escalatedAt: '31 Oct · 17:30',
    nextDueMain: '01 Nov · 12:00',
    nextDueSub: 'Due in 1 h 30 m',
    handoffStatus: 'Monitoring',
    overdueAlertTitle: 'Monitoring active until public closure',
    overdueAlertSub: 'Shift-handover gap resolved; tracking follow-up SLA.',
    publicOwner: 'Prakash Karki · Support lead',
    handoffContext: 'Handoff context: Prevent ticket stall across evening/morning shift transition.',
    log: [
      {
        title: 'Accepted by Prakash Karki',
        time: '31 Oct · 17:40',
        desc: 'Interim customer update sent; monitoring closure.',
      },
    ],
  },
];

export const AdminEscalationsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [escalations, setEscalations] = useState<EscalationRecord[]>(INITIAL_ESCALATIONS);
  const [selectedId, setSelectedId] = useState('ESC-2601101');
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('All');
  const [teamFilter, setTeamFilter] = useState('All');

  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [nextActionInput, setNextActionInput] = useState('');
  const [escalateModalOpen, setEscalateModalOpen] = useState(false);
  const [newOrigin, setNewOrigin] = useState('');
  const [newReason, setNewReason] = useState('');
  const [newLevel, setNewLevel] = useState<'L1' | 'L2' | 'L3'>('L2');
  const [newTeam, setNewTeam] = useState('Logistics');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/support/escalations')
      .then((res: any) => {
        const list = res?.escalations || res?.data?.escalations;
        if (Array.isArray(list) && list.length > 0) setEscalations(list);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return escalations.filter((e) => {
      if (levelFilter !== 'All' && e.level !== levelFilter) return false;
      if (teamFilter !== 'All' && e.teamGroup !== teamFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !e.id.toLowerCase().includes(q) &&
          !e.originId.toLowerCase().includes(q) &&
          !e.reason.toLowerCase().includes(q) &&
          !e.ownerName.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [escalations, levelFilter, teamFilter, searchQuery]);

  const selected = useMemo(
    () => escalations.find((e) => e.id === selectedId) || escalations[0],
    [escalations, selectedId]
  );

  const persist = (next: EscalationRecord[]) => {
    setEscalations(next);
    ApiClient.post('/api/v1/admin/support/escalations', { escalations: next }).catch(() => {});
  };

  const handleRecordNextAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nextActionInput.trim()) return;
    const next = escalations.map((esc) =>
      esc.id === selected.id
        ? {
            ...esc,
            handoffStatus: 'In progress' as const,
            nextDueSub: 'Updated · 10:30 NPT',
            log: [
              ...esc.log,
              {
                title: 'Next action recorded',
                time: '01 Nov · 10:30',
                desc: nextActionInput.trim(),
              },
            ],
          }
        : esc
    );
    persist(next);
    setNextActionInput('');
    setActionModalOpen(false);
    showToast(`Recorded next action on ${selected.id}`);
  };

  const handleAcceptHandoff = (row: EscalationRecord) => {
    setSelectedId(row.id);
    if (row.handoffStatus === 'Awaiting handoff') {
      const next = escalations.map((esc) =>
        esc.id === row.id
          ? {
              ...esc,
              handoffStatus: 'In progress' as const,
              ownerTeamSub: `${esc.teamGroup} · Accepted 10:30`,
              log: [
                ...esc.log,
                {
                  title: `Accepted by ${esc.ownerName}`,
                  time: '01 Nov · 10:30',
                  desc: 'Specialist team acknowledged handoff ownership.',
                },
              ],
            }
          : esc
      );
      persist(next);
      showToast(`Handoff acknowledged for ${row.id}`);
    } else {
      setActionModalOpen(true);
    }
  };

  const handleEscalateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrigin.trim() || !newReason.trim()) return;
    const nextId = `ESC-26011${10 + escalations.length}`;
    const created: EscalationRecord = {
      id: nextId,
      originId: newOrigin.trim().toUpperCase(),
      originRoute: '/admin/support/customer-tickets',
      handoffTitle: `${newTeam} handoff`,
      originDetailLine: `Original ticket ${newOrigin.trim().toUpperCase()}`,
      reason: newReason.trim(),
      originatingQueue: `Support desk · ${newTeam} dependency`,
      level: newLevel,
      ownerName: newTeam === 'Logistics' ? 'Milan Shrestha' : newTeam === 'Finance' ? 'Suman Adhikari' : 'Nisha Gurung',
      ownerTeamSub: `${newTeam} · Not yet accepted`,
      teamGroup: newTeam,
      escalatedAt: '01 Nov · 10:30',
      nextDueMain: '01 Nov · 11:15',
      nextDueSub: 'Due in 45 m',
      handoffStatus: 'Awaiting handoff',
      overdueAlertTitle: 'Awaiting team handoff acceptance',
      overdueAlertSub: `${newTeam} specialist must accept ownership before 11:15 NPT.`,
      publicOwner: 'Anita Shrestha · Customer support',
      handoffContext: `Handoff context: ${newReason.trim()}.`,
      log: [
        {
          title: 'Escalation created',
          time: '01 Nov · 10:30',
          desc: `Escalated ${newOrigin.trim().toUpperCase()} to ${newLevel} (${newTeam}).`,
        },
      ],
    };
    persist([created, ...escalations]);
    setSelectedId(nextId);
    setEscalateModalOpen(false);
    setNewOrigin('');
    setNewReason('');
    showToast(`Escalated ${created.originId} as ${nextId}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-escalations-nov-2026',
      title: 'Everest Pasal — Active Escalation & Handoff Register',
      subtitle: 'Reference time · 01 Nov 2026, 10:30 NPT',
      docReference: 'SUP-ESC-20261101',
      headers: ['Escalation', 'Origin', 'Reason / Queue', 'Level', 'Current Owner / Team', 'Escalated', 'Next Action Due', 'Status'],
      rows: filtered.map((e) => [
        e.id,
        e.originId,
        `${e.reason} (${e.originatingQueue})`,
        e.level,
        `${e.ownerName} · ${e.ownerTeamSub}`,
        e.escalatedAt,
        `${e.nextDueMain} (${e.nextDueSub})`,
        e.handoffStatus,
      ]),
      totals: {
        'Active Escalations': '6',
        'Next Action Overdue': '2',
        'Level 3 Cases': '1',
        'Acknowledged Handoffs': '5 / 6',
      },
    });
  };

  const renderLevelPill = (lvl: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      L1: { bg: '#E0F2FE', color: '#0369A1' },
      L2: { bg: '#FEF3C7', color: '#B45309' },
      L3: { bg: '#FEE2E2', color: '#B91C1C' },
    };
    const s = map[lvl] || map.L1;
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 9px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 700,
          backgroundColor: s.bg,
          color: s.color,
        }}
      >
        {lvl}
      </span>
    );
  };

  const renderHandoffPill = (st: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'In progress': { bg: '#E0F2FE', color: '#0369A1' },
      'Awaiting handoff': { bg: '#FEF3C7', color: '#B45309' },
      'Leadership review': { bg: '#F3E8FF', color: '#7E22CE' },
      Monitoring: { bg: '#F1F5F9', color: '#475569' },
    };
    const s = map[st] || map.Monitoring;
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 10px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: s.bg,
          color: s.color,
        }}
      >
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Escalations</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Coordinate urgent cases, breached SLAs and cross-team handoffs with explicit ownership and next actions.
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
            onClick={() => setEscalateModalOpen(true)}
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
            <span>Escalate a case</span>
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
        <span>Reference time · 01 Nov 2026, 10:30 NPT (UTC+05:45)</span>
        <span>Support desk · Nepal marketplace</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Active escalations</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>6</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>4 customer · 1 vendor · 1 agent</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Next action overdue</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2, marginBottom: '5px' }}>2</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Immediate owner follow-up</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Level 3 cases</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>1</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Trust &amp; Quality leadership</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Acknowledged handoffs</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>5 / 6</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>1 awaiting team acceptance</div>
        </div>
      </div>

      {/* 3 Tier Cards Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        {[
          {
            lvl: 'L1',
            title: 'L1 · Team lead',
            count: '2 active',
            pill: 'Active monitoring',
            pillBg: '#E0F2FE',
            pillColor: '#0369A1',
            desc: 'Queue capacity or initial response breach',
          },
          {
            lvl: 'L2',
            title: 'L2 · Specialist team',
            count: '3 active',
            pill: 'Active monitoring',
            pillBg: '#FEF3C7',
            pillColor: '#B45309',
            desc: 'Logistics, finance or technical dependency',
          },
          {
            lvl: 'L3',
            title: 'L3 · Leadership',
            count: '1 active',
            pill: 'Critical risk',
            pillBg: '#FEE2E2',
            pillColor: '#B91C1C',
            desc: 'Critical customer impact or repeated breach',
          },
        ].map((card) => {
          const active = levelFilter === card.lvl;
          return (
            <div
              key={card.lvl}
              onClick={() => setLevelFilter(active ? 'All' : card.lvl)}
              style={{
                backgroundColor: '#FFFFFF',
                border: active ? '1.5px solid #0B4EA2' : '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '18px 22px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '10px' }}>{card.title}</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontSize: '22px', fontWeight: 700 }}>{card.count}</span>
                <span
                  style={{
                    padding: '3.5px 10px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 600,
                    backgroundColor: card.pillBg,
                    color: card.pillColor,
                  }}
                >
                  {card.pill}
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>{card.desc}</div>
            </div>
          );
        })}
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
            placeholder="Search escalation or original ticket"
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
          <option>Last 7 days</option>
          <option>Last 30 days</option>
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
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
          <option value="All">Level: All</option>
          <option value="L1">Level: L1</option>
          <option value="L2">Level: L2</option>
          <option value="L3">Level: L3</option>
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
          <option>Risk: All</option>
          <option>Risk: Critical</option>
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
          value={teamFilter}
          onChange={(e) => setTeamFilter(e.target.value)}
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
          <option value="All">Owner Team: All</option>
          <option value="Logistics">Owner Team: Logistics</option>
          <option value="Finance">Owner Team: Finance</option>
          <option value="Technical">Owner Team: Technical</option>
          <option value="Trust & Quality">Owner Team: Trust &amp; Quality</option>
          <option value="Customer support">Owner Team: Customer support</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setLevelFilter('All');
            setTeamFilter('All');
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

      {/* Active Escalation Register Table */}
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
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Active escalation register</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            Next-action deadline is separate from the original ticket SLA
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'ESCALATION / ORIGIN',
                  'REASON / ORIGINATING QUEUE',
                  'LEVEL',
                  'CURRENT OWNER / TEAM',
                  'ESCALATED',
                  'NEXT ACTION DUE',
                  'HANDOFF / STATUS',
                  'ACTION',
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
                const isSelected = row.id === selected.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      backgroundColor: isSelected ? '#F8FAFC' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700 }}>{row.id}</div>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(row.originRoute);
                        }}
                        style={{
                          fontSize: '11.5px',
                          color: '#64748B',
                          marginTop: '2px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <span>{row.originId}</span>
                        <ExternalLink size={11} />
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.reason}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.originatingQueue}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>{renderLevelPill(row.level)}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.ownerName}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.ownerTeamSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '12px', color: '#334155', fontWeight: 500 }}>
                      {row.escalatedAt}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.nextDueMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.nextDueSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>{renderHandoffPill(row.handoffStatus)}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAcceptHandoff(row);
                        }}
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
                        <span>Handoff</span>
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
          <span>Showing 1–{filtered.length} of {escalations.length} records</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>6 per page</span>
            <button
              type="button"
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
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
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Handoff Detail */}
      {selected && (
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
            <div style={{ fontSize: '14px', fontWeight: 700 }}>
              {selected.id} · {selected.handoffTitle}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '14px' }}>
              {selected.originDetailLine}
            </div>

            {/* Soft Rose Alert Box inside card */}
            <div
              style={{
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: '10px',
                padding: '12px 16px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertTriangle size={16} color="#DC2626" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>{selected.overdueAlertTitle}</div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{selected.overdueAlertSub}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast(`Urgent reminder dispatched to ${selected.ownerName}`)}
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
                Notify owner →
              </button>
            </div>

            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '14px' }}>
              {[
                { label: 'Accountable team', value: `${selected.teamGroup} ${selected.level} · ${selected.ownerName}` },
                { label: 'Public response owner', value: selected.publicOwner },
              ].map((m) => (
                <div
                  key={m.label}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '150px 1fr',
                    padding: '10px 0',
                    borderBottom: '1px solid #F1F5F9',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#64748B' }}>{m.label}</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{m.value}</span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.55, marginBottom: '16px' }}>
              {selected.handoffContext}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActionModalOpen(true)}
                style={{
                  padding: '8.5px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0B4EA2',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Record next action
              </button>
              <button
                type="button"
                onClick={() => showToast(`Reassignment notification queued for ${selected.id}`)}
                style={{
                  padding: '8.5px 15px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Reassign team
              </button>
              <button
                type="button"
                onClick={() => navigate(selected.originRoute)}
                style={{
                  padding: '8.5px 15px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                View original ticket
              </button>
            </div>
          </div>

          {/* Right Card: Ownership & handoff log */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 24px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Ownership &amp; handoff log</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              Acknowledgement does not resolve the original ticket
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {selected.log.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingBottom: idx < selected.log.length - 1 ? '14px' : 0,
                    borderBottom: idx < selected.log.length - 1 ? '1px solid #F1F5F9' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <span
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: '#E0F2FE',
                        color: '#0B4EA2',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: '1px',
                      }}
                    >
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{item.title}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{item.desc}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap' }}>{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer Note */}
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
        <span>Illustrative data · Contacts masked · Static controls only · 01 Nov 2026, 10:30 NPT</span>
        <span>Everest Pasal / Support Management</span>
      </div>

      {/* Record Next Action Modal */}
      {actionModalOpen && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Record next action · {selected.id}</h3>
              <button
                type="button"
                onClick={() => setActionModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRecordNextAction}>
              <textarea
                rows={4}
                required
                placeholder="Log trace outcome, delivery proof reference or specialist update..."
                value={nextActionInput}
                onChange={(e) => setNextActionInput(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '12.5px',
                  marginBottom: '14px',
                  fontFamily: "'Poppins', sans-serif",
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setActionModalOpen(false)}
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
                  Log action
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Escalate Case Modal */}
      {escalateModalOpen && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Escalate a case</h3>
              <button
                type="button"
                onClick={() => setEscalateModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEscalateCase} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Original ticket / complaint ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CT-2601105"
                  value={newOrigin}
                  onChange={(e) => setNewOrigin(e.target.value)}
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
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Tier level</label>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as any)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12.5px',
                    }}
                  >
                    <option value="L1">L1 · Team lead</option>
                    <option value="L2">L2 · Specialist team</option>
                    <option value="L3">L3 · Leadership</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Target team</label>
                  <select
                    value={newTeam}
                    onChange={(e) => setNewTeam(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12.5px',
                    }}
                  >
                    <option value="Logistics">Logistics</option>
                    <option value="Finance">Finance</option>
                    <option value="Technical">Technical</option>
                    <option value="Trust & Quality">Trust &amp; Quality</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Escalation reason</label>
                <input
                  type="text"
                  required
                  placeholder="Describe SLA breach or specialist dependency"
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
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
                  onClick={() => setEscalateModalOpen(false)}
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
                  Escalate case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
