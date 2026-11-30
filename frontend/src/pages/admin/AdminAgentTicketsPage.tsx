// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Support Management > Agent Tickets
// Visual Source of Truth: media_1795921090587_f759f02a.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  AlertTriangle,
  Eye,
  Send,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface AgentTicketRow {
  id: string;
  category: string;
  agentName: string;
  agentMeta: string;
  region: 'Kathmandu Valley' | 'Pokhara & Bharatpur' | 'Eastern & Madhesh';
  taskCode: string;
  orderSub: string;
  priority: 'High' | 'Normal';
  lifecycle: 'In progress' | 'Open' | 'Internal review' | 'Awaiting agent';
  supportRep: string;
  deadlineMain: string;
  deadlineSub: string;
  blocked: boolean;
  tagLeft: string;
  tagRight: string;
  contextBody: string;
  locationLabel: string;
}

const INITIAL_AGENT_TICKETS: AgentTicketRow[] = [
  {
    id: 'AT-2601097',
    category: 'Delivery proof upload failed',
    agentName: 'Ramesh Chaudhary',
    agentMeta: 'AG-0071 · Biratnagar',
    region: 'Eastern & Madhesh',
    taskCode: 'TASK-1031-115',
    orderSub: 'ORD-261030-1851',
    priority: 'High',
    lifecycle: 'In progress',
    supportRep: 'Prakash Karki',
    deadlineMain: '01 Nov · 10:00',
    deadlineSub: 'Overdue by 30 m',
    blocked: true,
    tagLeft: 'Delivery proof',
    tagRight: 'Closure blocked',
    contextBody:
      'Field app returns media upload timeout on 4G handover. Consignee received parcel; agent needs manual POD attachment verification.',
    locationLabel: 'Biratnagar / Main Road',
  },
  {
    id: 'AT-2601101',
    category: 'Cash reconciliation mismatch',
    agentName: 'Dipak Tamang',
    agentMeta: 'AG-0043 · Kathmandu',
    region: 'Kathmandu Valley',
    taskCode: 'TASK-1101-042',
    orderSub: 'ORD-261031-1888',
    priority: 'High',
    lifecycle: 'In progress',
    supportRep: 'Prakash Karki',
    deadlineMain: '01 Nov · 11:00',
    deadlineSub: 'Due in 30 m',
    blocked: false,
    tagLeft: 'Cash reconciliation',
    tagRight: 'Task completed',
    contextBody:
      'Agent recorded NPR 4,200 collected, while the task ledger shows NPR 3,700. Verify the receipt and cash handover before adjusting any ledger entry.',
    locationLabel: 'Kathmandu / Balaju',
  },
  {
    id: 'AT-2601103',
    category: 'Pickup contact unavailable',
    agentName: 'Sushil Magar',
    agentMeta: 'AG-0092 · Pokhara',
    region: 'Pokhara & Bharatpur',
    taskCode: 'TASK-1101-067',
    orderSub: 'ORD-261101-1902',
    priority: 'High',
    lifecycle: 'Open',
    supportRep: 'Unassigned',
    deadlineMain: '01 Nov · 11:15',
    deadlineSub: 'Due in 45 m',
    blocked: true,
    tagLeft: 'Pickup blocked',
    tagRight: 'Active route',
    contextBody:
      'Agent arrived at Lakeside seller pickup point; shutter closed and primary phone unreachable after 3 attempts.',
    locationLabel: 'Pokhara / Lakeside',
  },
  {
    id: 'AT-2601104',
    category: 'Assignment outside zone',
    agentName: 'Sarita Lama',
    agentMeta: 'AG-0054 · Lalitpur',
    region: 'Kathmandu Valley',
    taskCode: 'TASK-1101-072',
    orderSub: 'ORD-261101-1909',
    priority: 'High',
    lifecycle: 'Internal review',
    supportRep: 'Anita Shrestha',
    deadlineMain: '01 Nov · 11:30',
    deadlineSub: 'Due in 1 h',
    blocked: true,
    tagLeft: 'Zone routing',
    tagRight: 'Reassignment needed',
    contextBody:
      'Task drop-off pin falls in Godawari outer belt outside Sarita’s assigned Patan scooter zone.',
    locationLabel: 'Lalitpur / Patan',
  },
  {
    id: 'AT-2601093',
    category: 'Trip earnings not showing',
    agentName: 'Kiran Gurung',
    agentMeta: 'AG-0037 · Bharatpur',
    region: 'Pokhara & Bharatpur',
    taskCode: 'EARN-261031-037',
    orderSub: 'Earnings · NPR 1,850',
    priority: 'Normal',
    lifecycle: 'Awaiting agent',
    supportRep: 'Bikash Rai',
    deadlineMain: '02 Nov · 09:30',
    deadlineSub: 'Agent follow-up',
    blocked: false,
    tagLeft: 'Trip payout',
    tagRight: 'Batch pending',
    contextBody:
      'Multi-drop incentive for 31 Oct evening run awaits hub supervisor sign-off; requested trip sheet screenshot.',
    locationLabel: 'Bharatpur / Narayangarh',
  },
  {
    id: 'AT-2601106',
    category: 'Duplicate task assignment',
    agentName: 'Manoj Yadav',
    agentMeta: 'AG-0118 · Janakpur',
    region: 'Eastern & Madhesh',
    taskCode: 'TASK-1101-085',
    orderSub: 'ORD-261101-1920',
    priority: 'Normal',
    lifecycle: 'Open',
    supportRep: 'Unassigned',
    deadlineMain: '01 Nov · 12:30',
    deadlineSub: 'Due in 2 h',
    blocked: true,
    tagLeft: 'Assignment sync',
    tagRight: 'Live dispatch',
    contextBody:
      'Two riders see ORD-261101-1920 in pickup queue after hub retry; confirm single active assignee.',
    locationLabel: 'Janakpur / Station Road',
  },
  {
    id: 'AT-2601088',
    category: 'Pickup scan not recorded',
    agentName: 'Bina Thapa',
    agentMeta: 'AG-0066 · Bhaktapur',
    region: 'Kathmandu Valley',
    taskCode: 'TASK-1031-102',
    orderSub: 'ORD-261031-1879',
    priority: 'Normal',
    lifecycle: 'Awaiting agent',
    supportRep: 'Prakash Karki',
    deadlineMain: '02 Nov · 10:00',
    deadlineSub: 'Photo follow-up',
    blocked: false,
    tagLeft: 'Barcode scan',
    tagRight: 'In transit',
    contextBody:
      'Thermal label smudged during rain; requested parcel label photo to manually bind pickup timestamp.',
    locationLabel: 'Bhaktapur / Durbar Area',
  },
];

export const AdminAgentTicketsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [tickets, setTickets] = useState<AgentTicketRow[]>(INITIAL_AGENT_TICKETS);
  const [selectedId, setSelectedId] = useState('AT-2601101');
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');
  const [blockedOnly, setBlockedOnly] = useState(false);

  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newAgent, setNewAgent] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newTask, setNewTask] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/support/agent-tickets')
      .then((res: any) => {
        const list = res?.tickets || res?.data?.tickets;
        if (Array.isArray(list) && list.length > 0) setTickets(list);
      })
      .catch(() => {});
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (blockedOnly && !t.blocked) return false;
      if (regionFilter !== 'All' && t.region !== regionFilter) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== 'All' && t.supportRep !== assigneeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !t.id.toLowerCase().includes(q) &&
          !t.category.toLowerCase().includes(q) &&
          !t.agentName.toLowerCase().includes(q) &&
          !t.taskCode.toLowerCase().includes(q) &&
          !t.orderSub.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tickets, blockedOnly, regionFilter, priorityFilter, assigneeFilter, searchQuery]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) || tickets[1] || tickets[0],
    [tickets, selectedId]
  );

  const persist = (next: AgentTicketRow[]) => {
    setTickets(next);
    ApiClient.post('/api/v1/admin/support/agent-tickets', { tickets: next }).catch(() => {});
  };

  const handleAssign = (row: AgentTicketRow) => {
    const next = tickets.map((t) =>
      t.id === row.id
        ? { ...t, supportRep: 'Prakash Karki', lifecycle: 'In progress' as const }
        : t
    );
    persist(next);
    setSelectedId(row.id);
    showToast(`Assigned ${row.id} to Prakash Karki · Field operations support`);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const next = tickets.map((t) =>
      t.id === selectedTicket.id
        ? {
            ...t,
            lifecycle: 'Awaiting agent' as const,
            contextBody: `${t.contextBody} — Support note: ${replyText.trim()}`,
          }
        : t
    );
    persist(next);
    setReplyText('');
    setReplyModalOpen(false);
    showToast(`Sent instruction to ${selectedTicket.agentName}`);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgent.trim() || !newCategory.trim()) return;
    const nextId = `AT-2601${108 + tickets.length}`;
    const created: AgentTicketRow = {
      id: nextId,
      category: newCategory.trim(),
      agentName: newAgent.trim(),
      agentMeta: 'AG-0124 · Kathmandu',
      region: 'Kathmandu Valley',
      taskCode: newTask.trim() || 'TASK-1101-094',
      orderSub: 'ORD-261101-1944',
      priority: 'High',
      lifecycle: 'Open',
      supportRep: 'Unassigned',
      deadlineMain: '01 Nov · 11:30',
      deadlineSub: 'Due in 1 h',
      blocked: true,
      tagLeft: 'Field support',
      tagRight: 'Active task',
      contextBody: `Agent reported live task issue: ${newCategory.trim()}.`,
      locationLabel: 'Kathmandu / New Baneshwor',
    };
    persist([created, ...tickets]);
    setSelectedId(nextId);
    setCreateModalOpen(false);
    setNewAgent('');
    setNewCategory('');
    setNewTask('');
    showToast(`Created field-agent ticket ${nextId}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-agent-tickets-nov-2026',
      title: 'Everest Pasal — Field & Delivery Agent Support Queue',
      subtitle: 'Reference time · 01 Nov 2026, 10:30 NPT',
      docReference: 'SUP-AT-20261101',
      headers: ['Ticket', 'Category', 'Agent / Region', 'Linked Task / Order', 'Priority', 'Lifecycle', 'Support Rep', 'Deadline'],
      rows: filteredTickets.map((t) => [
        t.id,
        t.category,
        `${t.agentName} (${t.agentMeta})`,
        `${t.taskCode} / ${t.orderSub}`,
        t.priority,
        t.lifecycle,
        t.supportRep,
        `${t.deadlineMain} (${t.deadlineSub})`,
      ]),
      totals: {
        'Open Field-Agent Tickets': '17',
        'Delivery-Blocking': '4',
        'Response Overdue': '1',
        'Resolved Today': '8 (Median 42 min)',
      },
    });
  };

  const renderPriority = (p: string) => (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 9px',
        borderRadius: '6px',
        fontSize: '11px',
        fontWeight: 600,
        backgroundColor: p === 'High' ? '#FEE2E2' : '#F1F5F9',
        color: p === 'High' ? '#B91C1C' : '#475569',
      }}
    >
      {p}
    </span>
  );

  const renderLifecycle = (lc: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'In progress': { bg: '#E0F2FE', color: '#0369A1' },
      'Internal review': { bg: '#E0F2FE', color: '#0369A1' },
      'Awaiting agent': { bg: '#FEF3C7', color: '#B45309' },
      Open: { bg: '#F1F5F9', color: '#475569' },
    };
    const s = map[lc] || map.Open;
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
        {lc}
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Agent Tickets</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Resolve field and delivery agent issues with task assignments, pickups, delivery proof, cash and earnings.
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
            onClick={() => setCreateModalOpen(true)}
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
            <span>Create agent ticket</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Open field-agent tickets</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>17</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>12 delivery agents · 5 field agents</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Delivery-blocking</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>4</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>2 pickup · 2 assignment issues</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Response overdue</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2, marginBottom: '5px' }}>1</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Delivery proof enquiry</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Resolved today</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>8</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Median resolution today · 42 min</div>
        </div>
      </div>

      {/* Amber Alert Banner */}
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
              4 field agents are blocked on active deliveries
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              Prioritise live task issues. Field agents are requesters; internal support representatives own and reply to these tickets.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setBlockedOnly((prev) => !prev)}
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
          {blockedOnly ? 'Show all agent tickets →' : 'View blocked tasks →'}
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
            placeholder="Search agent, task, order or ticket"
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
          <option>Today</option>
        </select>

        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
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
          <option value="All">Region: All</option>
          <option value="Kathmandu Valley">Region: Kathmandu Valley</option>
          <option value="Pokhara & Bharatpur">Region: Pokhara &amp; Bharatpur</option>
          <option value="Eastern & Madhesh">Region: Eastern &amp; Madhesh</option>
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
          <option>Status: Open</option>
          <option>Status: All</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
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
          <option value="All">Priority: All</option>
          <option value="High">Priority: High</option>
          <option value="Normal">Priority: Normal</option>
        </select>

        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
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
          <option value="All">Assignee: All</option>
          <option value="Prakash Karki">Assignee: Prakash Karki</option>
          <option value="Anita Shrestha">Assignee: Anita Shrestha</option>
          <option value="Bikash Rai">Assignee: Bikash Rai</option>
          <option value="Unassigned">Assignee: Unassigned</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setRegionFilter('All');
            setPriorityFilter('All');
            setAssigneeFilter('All');
            setBlockedOnly(false);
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

      {/* Agent Support Queue Table */}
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
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Field &amp; delivery agent support queue</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            17 open · Priority and lifecycle shown separately
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'TICKET / CATEGORY',
                  'AGENT / REGION',
                  'LINKED TASK / ORDER',
                  'PRIORITY',
                  'LIFECYCLE',
                  'SUPPORT REP.',
                  'RESPONSE DEADLINE',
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
              {filteredTickets.map((row) => {
                const isSelected = row.id === selectedTicket?.id;
                const isUnassigned = row.supportRep === 'Unassigned';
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
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.category}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.agentName}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.agentMeta}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.taskCode}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.orderSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>{renderPriority(row.priority)}</td>
                    <td style={{ padding: '13px 18px' }}>{renderLifecycle(row.lifecycle)}</td>
                    <td style={{ padding: '13px 18px', fontSize: '12.5px', fontWeight: 500, color: '#334155' }}>
                      {row.supportRep}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.deadlineMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.deadlineSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isUnassigned) handleAssign(row);
                          else {
                            setSelectedId(row.id);
                            setReplyModalOpen(true);
                          }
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
                        {isUnassigned ? <Send size={13} /> : <Eye size={13.5} />}
                        <span>{isUnassigned ? 'Assign' : 'View / Reply'}</span>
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
          <span>Showing 1–{filteredTickets.length} of 17 records</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>7 per page</span>
            <button
              type="button"
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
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
            <span>of 3</span>
            <button
              type="button"
              onClick={() => showToast('Showing field-agent queue page 1 of 3')}
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Context */}
      {selectedTicket && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '16px',
            marginBottom: '20px',
          }}
        >
          {/* Left: Live task context */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 24px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Live task context · {selectedTicket.id}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '12px' }}>
              {selectedTicket.agentName} · {selectedTicket.agentMeta.split(' · ')[0]} · {selectedTicket.locationLabel}
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
              <span
                style={{
                  padding: '3.5px 10px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 600,
                  backgroundColor: '#FEF3C7',
                  color: '#B45309',
                }}
              >
                {selectedTicket.tagLeft}
              </span>
              <span
                style={{
                  padding: '3.5px 10px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 600,
                  backgroundColor: '#DCFCE7',
                  color: '#15803D',
                }}
              >
                {selectedTicket.tagRight}
              </span>
            </div>

            <div style={{ fontSize: '12.5px', color: '#1E293B', lineHeight: 1.55, marginBottom: '16px' }}>
              {selectedTicket.contextBody}
            </div>

            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '16px' }}>
              {[
                { label: 'Task / order', value: `${selectedTicket.taskCode} / ${selectedTicket.orderSub}` },
                { label: 'Support owner', value: `${selectedTicket.supportRep} · Field operations support` },
              ].map((m) => (
                <div
                  key={m.label}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '130px 1fr',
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

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setReplyModalOpen(true)}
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
                Reply to agent
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/agents/activities')}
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
                View task
              </button>
              <button
                type="button"
                onClick={() => showToast(`Receipt upload prompt sent to ${selectedTicket.agentName}`)}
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
                Request receipt
              </button>
            </div>
          </div>

          {/* Right: Regional workload & routing */}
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
              <div style={{ fontSize: '14px', fontWeight: 700 }}>Regional workload &amp; routing</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
                Live open tickets · Agent contact: 98••••••807
              </div>

              {[
                { region: 'Kathmandu Valley', owner: 'Prakash Karki', stats: '8 open · 2 blocked' },
                { region: 'Pokhara & Bharatpur', owner: 'Anita Shrestha', stats: '6 open · 1 blocked' },
                { region: 'Eastern & Madhesh regions', owner: 'Nisha Gurung', stats: '3 open · 1 blocked' },
              ].map((r, idx) => (
                <div
                  key={r.region}
                  style={{
                    paddingBottom: '13px',
                    marginBottom: '13px',
                    borderBottom: idx < 2 ? '1px solid #F1F5F9' : '1px solid #F1F5F9',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{r.region}</span>
                    <span style={{ fontSize: '11.5px', color: '#64748B' }}>{r.owner}</span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '3px' }}>{r.stats}</div>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
              Escalate delivery-blocking issues to Logistics L2 after 30 minutes without an actionable response.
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

      {/* Reply Modal */}
      {replyModalOpen && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Reply to {selectedTicket.agentName}</h3>
              <button
                type="button"
                onClick={() => setReplyModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleReplySubmit}>
              <textarea
                rows={4}
                required
                placeholder="Send field guidance or cash handover verification steps..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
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
                  onClick={() => setReplyModalOpen(false)}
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
                  Send reply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Agent Ticket Modal */}
      {createModalOpen && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Create agent ticket</h3>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateTicket} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Field / delivery agent</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dipak Tamang"
                  value={newAgent}
                  onChange={(e) => setNewAgent(e.target.value)}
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Issue category</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Customer unreachable at delivery pin"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Linked task ID</label>
                <input
                  type="text"
                  placeholder="TASK-1101-094"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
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
                  onClick={() => setCreateModalOpen(false)}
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
                  Create ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
