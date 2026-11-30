// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Support Management > Support Dashboard
// Visual Source of Truth: media_1795921090579_08b08a74.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  AlertTriangle,
  Eye,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface SlaRiskRow {
  id: string;
  issue: string;
  stakeholder: string;
  stakeholderType: 'Customer' | 'Vendor' | 'Field agent';
  linkedRecord: string;
  priority: 'High' | 'Normal';
  lifecycle: 'Investigating' | 'Internal review' | 'In progress' | 'Open';
  owner: string;
  team: string;
  dueTime: string;
  dueNote: string;
  actionType: 'escalation' | 'ticket';
  targetRoute: string;
}

interface WeeklyTrendItem {
  week: string;
  incoming: number;
  resolved: number;
}

interface RepWorkloadItem {
  name: string;
  role: string;
  team: string;
  assigned: number;
  capacity: number;
  overdue: number;
}

const INITIAL_TRENDS: WeeklyTrendItem[] = [
  { week: '05–11 Oct', incoming: 132, resolved: 118 },
  { week: '12–18 Oct', incoming: 158, resolved: 147 },
  { week: '19–25 Oct', incoming: 144, resolved: 161 },
  { week: '26 Oct–01 Nov', incoming: 186, resolved: 178 },
];

const INITIAL_SLA_QUEUE: SlaRiskRow[] = [
  {
    id: 'CT-2601101',
    issue: 'Delivery marked complete',
    stakeholder: 'Sita Thapa · Customer',
    stakeholderType: 'Customer',
    linkedRecord: 'ORD-261028-1842',
    priority: 'High',
    lifecycle: 'Investigating',
    owner: 'Anita Shrestha',
    team: 'Customer support',
    dueTime: '01 Nov · 09:30',
    dueNote: 'Overdue by 1 h',
    actionType: 'escalation',
    targetRoute: '/admin/support/escalations',
  },
  {
    id: 'VT-2601101',
    issue: 'Settlement not received',
    stakeholder: 'Himalayan Home · Vendor',
    stakeholderType: 'Vendor',
    linkedRecord: 'SET-261031-208',
    priority: 'High',
    lifecycle: 'Internal review',
    owner: 'Bikash Rai',
    team: 'Vendor support',
    dueTime: '01 Nov · 10:00',
    dueNote: 'Overdue by 30 m',
    actionType: 'ticket',
    targetRoute: '/admin/support/vendor-tickets',
  },
  {
    id: 'AT-2601101',
    issue: 'Cash reconciliation mismatch',
    stakeholder: 'Dipak Tamang · Field agent',
    stakeholderType: 'Field agent',
    linkedRecord: 'TASK-1101-042',
    priority: 'High',
    lifecycle: 'In progress',
    owner: 'Prakash Karki',
    team: 'Agent support',
    dueTime: '01 Nov · 11:00',
    dueNote: 'Due in 30 m',
    actionType: 'ticket',
    targetRoute: '/admin/support/agent-tickets',
  },
  {
    id: 'CT-2601098',
    issue: 'Refund status after return',
    stakeholder: 'Rohan Maharjan · Customer',
    stakeholderType: 'Customer',
    linkedRecord: 'ORD-261025-1730',
    priority: 'High',
    lifecycle: 'Internal review',
    owner: 'Nisha Gurung',
    team: 'Cross-queue support',
    dueTime: '01 Nov · 10:00',
    dueNote: 'Overdue by 30 m',
    actionType: 'ticket',
    targetRoute: '/admin/support/customer-tickets',
  },
  {
    id: 'AT-2601097',
    issue: 'Delivery proof upload failed',
    stakeholder: 'Ramesh Chaudhary · Field agent',
    stakeholderType: 'Field agent',
    linkedRecord: 'TASK-1031-115',
    priority: 'High',
    lifecycle: 'In progress',
    owner: 'Prakash Karki',
    team: 'Agent support',
    dueTime: '01 Nov · 10:00',
    dueNote: 'Overdue by 30 m',
    actionType: 'escalation',
    targetRoute: '/admin/support/escalations',
  },
  {
    id: 'VT-2601096',
    issue: 'Pickup missed twice',
    stakeholder: 'Kathmandu Crafts · Vendor',
    stakeholderType: 'Vendor',
    linkedRecord: 'ORD-261030-1866',
    priority: 'High',
    lifecycle: 'In progress',
    owner: 'Anita Shrestha',
    team: 'Customer support',
    dueTime: '01 Nov · 10:15',
    dueNote: 'Overdue by 15 m',
    actionType: 'ticket',
    targetRoute: '/admin/support/vendor-tickets',
  },
  {
    id: 'CT-2601104',
    issue: 'Payment deducted twice',
    stakeholder: 'Puja Adhikari · Customer',
    stakeholderType: 'Customer',
    linkedRecord: 'ORD-261101-1904',
    priority: 'High',
    lifecycle: 'Open',
    owner: 'Anita Shrestha',
    team: 'Customer support',
    dueTime: '01 Nov · 11:00',
    dueNote: 'Due in 30 m',
    actionType: 'escalation',
    targetRoute: '/admin/support/escalations',
  },
  {
    id: 'AT-2601103',
    issue: 'Pickup contact unavailable',
    stakeholder: 'Sushil Magar · Field agent',
    stakeholderType: 'Field agent',
    linkedRecord: 'TASK-1101-067',
    priority: 'High',
    lifecycle: 'Open',
    owner: 'Nisha Gurung',
    team: 'Cross-queue support',
    dueTime: '01 Nov · 11:15',
    dueNote: 'Due in 45 m',
    actionType: 'ticket',
    targetRoute: '/admin/support/agent-tickets',
  },
  {
    id: 'AT-2601104',
    issue: 'Assignment outside zone',
    stakeholder: 'Sarita Lama · Field agent',
    stakeholderType: 'Field agent',
    linkedRecord: 'TASK-1101-072',
    priority: 'High',
    lifecycle: 'Internal review',
    owner: 'Anita Shrestha',
    team: 'Customer support',
    dueTime: '01 Nov · 11:30',
    dueNote: 'Due in 1 h',
    actionType: 'ticket',
    targetRoute: '/admin/support/agent-tickets',
  },
  {
    id: 'CT-2601078',
    issue: 'Repeated safety follow-up',
    stakeholder: 'Ritu Shrestha · Customer',
    stakeholderType: 'Customer',
    linkedRecord: 'CMP-2601031',
    priority: 'High',
    lifecycle: 'Investigating',
    owner: 'Nisha Gurung',
    team: 'Cross-queue support',
    dueTime: '01 Nov · 10:00',
    dueNote: 'Overdue by 30 m',
    actionType: 'escalation',
    targetRoute: '/admin/support/escalations',
  },
  {
    id: 'DSP-2601024',
    issue: 'Item condition on return',
    stakeholder: 'Puja Adhikari · Customer',
    stakeholderType: 'Customer',
    linkedRecord: 'ORD-261027-1802',
    priority: 'High',
    lifecycle: 'Investigating',
    owner: 'Nisha Gurung',
    team: 'Cross-queue support',
    dueTime: '01 Nov · 10:00',
    dueNote: 'Overdue by 30 m',
    actionType: 'ticket',
    targetRoute: '/admin/support/disputes',
  },
  {
    id: 'VT-2601099',
    issue: 'Payout bank account mismatch',
    stakeholder: 'Patan Metalworks · Vendor',
    stakeholderType: 'Vendor',
    linkedRecord: 'SET-261030-191',
    priority: 'High',
    lifecycle: 'Internal review',
    owner: 'Bikash Rai',
    team: 'Vendor support',
    dueTime: '01 Nov · 10:15',
    dueNote: 'Overdue by 15 m',
    actionType: 'ticket',
    targetRoute: '/admin/support/vendor-tickets',
  },
];

const INITIAL_WORKLOAD: RepWorkloadItem[] = [
  {
    name: 'Anita Shrestha',
    role: 'Customer support',
    team: 'Customer support',
    assigned: 28,
    capacity: 35,
    overdue: 3,
  },
  {
    name: 'Bikash Rai',
    role: 'Vendor support',
    team: 'Vendor support',
    assigned: 24,
    capacity: 30,
    overdue: 2,
  },
  {
    name: 'Prakash Karki',
    role: 'Agent support',
    team: 'Agent support',
    assigned: 17,
    capacity: 25,
    overdue: 1,
  },
  {
    name: 'Nisha Gurung',
    role: 'Cross-queue support',
    team: 'Cross-queue support',
    assigned: 37,
    capacity: 45,
    overdue: 3,
  },
];

export const AdminSupportDashboardPage: React.FC = () => {
  const { navigate } = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('05 Oct–01 Nov 2026');
  const [queueFilter, setQueueFilter] = useState('All queues');
  const [teamFilter, setTeamFilter] = useState('All teams');
  const [page, setPage] = useState(1);
  const pageSize = 3;

  const [slaRows, setSlaRows] = useState<SlaRiskRow[]>(INITIAL_SLA_QUEUE);
  const [workload, setWorkload] = useState<RepWorkloadItem[]>(INITIAL_WORKLOAD);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newQueue, setNewQueue] = useState<'Customer' | 'Vendor' | 'Field agent'>('Customer');
  const [newStakeholder, setNewStakeholder] = useState('');
  const [newRecord, setNewRecord] = useState('');
  const [newIssue, setNewIssue] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Normal'>('High');
  const [newOwner, setNewOwner] = useState('Anita Shrestha');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/support/dashboard').catch(() => {});
  }, []);

  const filteredSla = useMemo(() => {
    return slaRows.filter((row) => {
      if (queueFilter !== 'All queues' && row.stakeholderType !== queueFilter) return false;
      if (teamFilter !== 'All teams' && row.team !== teamFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !row.id.toLowerCase().includes(q) &&
          !row.issue.toLowerCase().includes(q) &&
          !row.stakeholder.toLowerCase().includes(q) &&
          !row.linkedRecord.toLowerCase().includes(q) &&
          !row.owner.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [slaRows, queueFilter, teamFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredSla.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = filteredSla.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleResetFilters = () => {
    setSearchQuery('');
    setDateRange('05 Oct–01 Nov 2026');
    setQueueFilter('All queues');
    setTeamFilter('All teams');
    setPage(1);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-support-dashboard-nov-2026',
      title: 'Everest Pasal — Support Dashboard & SLA Risk Snapshot',
      subtitle: `Reference time · 01 Nov 2026, 10:30 NPT (${dateRange})`,
      docReference: 'SUP-DASH-20261101',
      headers: ['Ticket ID', 'Issue', 'Stakeholder', 'Linked Record', 'Priority', 'Lifecycle', 'Owner', 'Response Due'],
      rows: filteredSla.map((r) => [
        r.id,
        r.issue,
        r.stakeholder,
        r.linkedRecord,
        r.priority,
        r.lifecycle,
        r.owner,
        `${r.dueTime} (${r.dueNote})`,
      ]),
      totals: {
        'Open Tickets (Live)': '124 (76 customer · 31 vendor · 17 agent)',
        'Unassigned (Live)': '18',
        'Overdue (Live)': '9 (6 active escalations)',
        'Resolved (Last 28 days)': '604 (+12.4%)',
        'Response SLA Met': '94.2%',
      },
    });
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStakeholder.trim() || !newIssue.trim()) return;
    const prefix = newQueue === 'Customer' ? 'CT' : newQueue === 'Vendor' ? 'VT' : 'AT';
    const nextId = `${prefix}-2601${110 + slaRows.length}`;
    const created: SlaRiskRow = {
      id: nextId,
      issue: newIssue.trim(),
      stakeholder: `${newStakeholder.trim()} · ${newQueue}`,
      stakeholderType: newQueue,
      linkedRecord: newRecord.trim() || 'ORD-261101-1935',
      priority: newPriority,
      lifecycle: 'Open',
      owner: newOwner,
      team:
        newOwner === 'Anita Shrestha'
          ? 'Customer support'
          : newOwner === 'Bikash Rai'
          ? 'Vendor support'
          : newOwner === 'Prakash Karki'
          ? 'Agent support'
          : 'Cross-queue support',
      dueTime: '01 Nov · 11:30',
      dueNote: 'Due in 60 m',
      actionType: 'ticket',
      targetRoute:
        newQueue === 'Customer'
          ? '/admin/support/customer-tickets'
          : newQueue === 'Vendor'
          ? '/admin/support/vendor-tickets'
          : '/admin/support/agent-tickets',
    };
    setSlaRows((prev) => [created, ...prev]);
    setWorkload((prev) =>
      prev.map((w) => (w.name === newOwner ? { ...w, assigned: w.assigned + 1 } : w))
    );
    setCreateModalOpen(false);
    setNewStakeholder('');
    setNewRecord('');
    setNewIssue('');
    showToast(`Created ${nextId} and routed to ${newOwner}`);
  };

  const renderPriorityPill = (priority: string) => {
    const isHigh = priority === 'High';
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 9px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: isHigh ? '#FEE2E2' : '#F1F5F9',
          color: isHigh ? '#B91C1C' : '#475569',
        }}
      >
        {priority}
      </span>
    );
  };

  const renderLifecyclePill = (lifecycle: string) => {
    const isBlue = ['Investigating', 'Internal review', 'In progress'].includes(lifecycle);
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 10px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: isBlue ? '#E0F2FE' : '#F1F5F9',
          color: isBlue ? '#0369A1' : '#475569',
        }}
      >
        {lifecycle}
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
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.18)',
          }}
        >
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Page Header */}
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>
            Support Dashboard
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Monitor support demand, response performance and SLA risk across customers, vendors and field agents.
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
            <span>Create ticket</span>
          </button>
        </div>
      </div>

      {/* Reference Time Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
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

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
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
            placeholder="Search ticket, order or stakeholder"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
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
          style={{
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
            cursor: 'pointer',
          }}
        >
          <option value="05 Oct–01 Nov 2026">05 Oct–01 Nov 2026</option>
          <option value="Last 7 days">Last 7 days</option>
          <option value="Today · 01 Nov">Today · 01 Nov</option>
        </select>

        <select
          value={queueFilter}
          onChange={(e) => {
            setQueueFilter(e.target.value);
            setPage(1);
          }}
          style={{
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
            cursor: 'pointer',
          }}
        >
          <option value="All queues">All queues</option>
          <option value="Customer">Customer</option>
          <option value="Vendor">Vendor</option>
          <option value="Field agent">Field agent</option>
        </select>

        <select
          value={teamFilter}
          onChange={(e) => {
            setTeamFilter(e.target.value);
            setPage(1);
          }}
          style={{
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
            cursor: 'pointer',
          }}
        >
          <option value="All teams">All teams</option>
          <option value="Customer support">Customer support</option>
          <option value="Vendor support">Vendor support</option>
          <option value="Agent support">Agent support</option>
          <option value="Cross-queue support">Cross-queue support</option>
        </select>

        <button
          type="button"
          onClick={handleResetFilters}
          style={{
            background: 'none',
            border: 'none',
            color: '#0B4EA2',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            padding: '4px 6px',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          Reset filters
        </button>
      </div>

      {/* Unified 4-Column KPI Strip */}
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Open tickets · Live</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2, marginBottom: '5px' }}>
            {124 + (slaRows.length - INITIAL_SLA_QUEUE.length)}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>76 customer · 31 vendor · 17 agent</div>
        </div>

        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Unassigned · Live</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2, marginBottom: '5px' }}>
            18
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>12 customer · 4 vendor · 2 agent</div>
        </div>

        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Overdue · Live</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2, marginBottom: '5px' }}>
            9
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>6 active escalations</div>
        </div>

        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Resolved · Last 28 days</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: 1.2, marginBottom: '5px' }}>
            604
          </div>
          <div style={{ fontSize: '11.5px', fontWeight: 500, color: '#15803D' }}>+12.4% vs prior 28 days</div>
        </div>
      </div>

      {/* Amber SLA Breach Alert Banner */}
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
              9 tickets have breached their response SLA
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              3 high-priority cases need a response within the next hour. Route the unassigned queue before assigning new work.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('sla-risk-queue');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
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
          Review SLA risk →
        </button>
      </div>

      {/* 3 SLA Metric Cards Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        {/* Card 1 */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '18px 22px',
          }}
        >
          <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '12px' }}>
            Median first response
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A' }}>18 min</span>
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
              Within target
            </span>
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Target ≤ 30 min · Last 28 days</div>
        </div>

        {/* Card 2 */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '18px 22px',
          }}
        >
          <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '12px' }}>
            Median resolution
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A' }}>6 h 24 m</span>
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
              Within target
            </span>
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Target ≤ 8 h · Last 28 days</div>
        </div>

        {/* Card 3 */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '18px 22px',
          }}
        >
          <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '12px' }}>
            Response SLA met
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A' }}>94.2%</span>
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
              -0.8 pp to goal
            </span>
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Target ≥ 95% · 620 incoming tickets</div>
        </div>
      </div>

      {/* 2-Column Charts Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        {/* Left: Ticket volume & resolution trend */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                Ticket volume &amp; resolution trend
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                Last 28 days · Weekly incoming and resolved cases
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/support/history')}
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
              View report →
            </button>
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '11.5px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#0B4EA2', fontWeight: 600 }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0B4EA2' }} />
              Incoming · 620
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#15803D', fontWeight: 600 }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#6EA899' }} />
              Resolved · 604
            </span>
            <span style={{ color: '#64748B' }}>Resolution rate 97.4%</span>
          </div>

          {/* Bar Chart */}
          <div style={{ position: 'relative', paddingLeft: '32px', paddingTop: '8px' }}>
            {/* Grid lines */}
            {[200, 100, 0].map((val, idx) => (
              <div
                key={val}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${idx * 72 + 8}px`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span style={{ width: '24px', fontSize: '10.5px', color: '#94A3B8', textAlign: 'right' }}>{val}</span>
                <div style={{ flex: 1, borderTop: '1px solid #F1F5F9' }} />
              </div>
            ))}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '16px',
                height: '154px',
                alignItems: 'flex-end',
                position: 'relative',
                zIndex: 2,
              }}
            >
              {INITIAL_TRENDS.map((item) => {
                const incH = Math.round((item.incoming / 200) * 144);
                const resH = Math.round((item.resolved / 200) * 144);
                return (
                  <div
                    key={item.week}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '144px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '10.5px', color: '#475569', fontWeight: 500 }}>{item.incoming}</span>
                        <div
                          style={{
                            width: '26px',
                            height: `${incH}px`,
                            backgroundColor: '#0B4EA2',
                            borderRadius: '4px 4px 0 0',
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '10.5px', color: '#475569', fontWeight: 500 }}>{item.resolved}</span>
                        <div
                          style={{
                            width: '26px',
                            height: `${resH}px`,
                            backgroundColor: '#6EA899',
                            borderRadius: '4px 4px 0 0',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '16px',
                marginTop: '10px',
                textAlign: 'center',
              }}
            >
              {INITIAL_TRENDS.map((item) => (
                <div key={item.week} style={{ fontSize: '11px', color: '#64748B' }}>
                  {item.week}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Source & issue mix */}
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
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Source &amp; issue mix</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '18px' }}>
              620 incoming tickets · Last 28 days
            </div>

            {[
              { label: 'Customers', stat: '403 · 65%', pct: 65, route: '/admin/support/customer-tickets' },
              { label: 'Vendors', stat: '143 · 23%', pct: 23, route: '/admin/support/vendor-tickets' },
              { label: 'Field agents', stat: '74 · 12%', pct: 12, route: '/admin/support/agent-tickets' },
            ].map((src) => (
              <div
                key={src.label}
                onClick={() => navigate(src.route)}
                style={{ marginBottom: '15px', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                  <span style={{ color: '#0F172A', fontWeight: 500 }}>{src.label}</span>
                  <span style={{ color: '#0F172A', fontWeight: 700 }}>{src.stat}</span>
                </div>
                <div style={{ height: '7px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${src.pct}%`,
                      height: '100%',
                      backgroundColor: '#0B4EA2',
                      borderRadius: '999px',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '14px', fontSize: '11.5px', color: '#475569' }}>
            <div style={{ marginBottom: '8px' }}>
              Top issue types: Delivery 31% · Refunds 24% · Orders 20% · Catalog 15% · Other 10%
            </div>
            <div style={{ color: '#64748B' }}>
              Channels: In-app 48% · Phone 29% · Email 18% · Web 5%
            </div>
          </div>
        </div>
      </div>

      {/* SLA Risk Queue Table Card */}
      <div
        id="sla-risk-queue"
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
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>SLA risk queue</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            Live snapshot · Overdue and due within 60 minutes
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'TICKET / ISSUE',
                  'STAKEHOLDER / LINKED ORDER',
                  'PRIORITY',
                  'LIFECYCLE',
                  'OWNER',
                  'RESPONSE DUE',
                  'ACTION',
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '11px 20px',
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
              {paginatedRows.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{row.id}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.issue}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{row.stakeholder}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.linkedRecord}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>{renderPriorityPill(row.priority)}</td>
                  <td style={{ padding: '14px 20px' }}>{renderLifecyclePill(row.lifecycle)}</td>
                  <td style={{ padding: '14px 20px', fontSize: '12.5px', color: '#334155', fontWeight: 500 }}>
                    {row.owner}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{row.dueTime}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.dueNote}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <button
                      type="button"
                      onClick={() => navigate(row.targetRoute)}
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
                      <span>{row.actionType === 'escalation' ? 'View escalation' : 'View ticket'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div
          style={{
            padding: '13px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '11.5px',
            color: '#64748B',
          }}
        >
          <span>
            Showing {filteredSla.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filteredSla.length)} of {filteredSla.length} records
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>3 per page</span>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                color: currentPage <= 1 ? '#94A3B8' : '#0F172A',
                cursor: currentPage <= 1 ? 'default' : 'pointer',
                fontFamily: "'Poppins', sans-serif",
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
              {currentPage}
            </span>
            <span>of {totalPages}</span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                color: currentPage >= totalPages ? '#94A3B8' : '#0F172A',
                cursor: currentPage >= totalPages ? 'default' : 'pointer',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Team Workload Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '20px 24px',
          marginBottom: '20px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '18px',
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>Team workload</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              Live open workload · Internal support representatives, not field agents
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/support/customer-tickets')}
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
            Manage assignments →
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '22px',
            marginBottom: '14px',
          }}
        >
          {workload.map((rep) => {
            const pct = Math.min(100, Math.round((rep.assigned / rep.capacity) * 100));
            return (
              <div key={rep.name}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{rep.name}</div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '10px' }}>
                  {rep.role}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '6px' }}>
                  <span style={{ color: '#334155', fontWeight: 500 }}>
                    {rep.assigned} / {rep.capacity} capacity
                  </span>
                  <span style={{ color: '#DC2626', fontWeight: 600 }}>{rep.overdue} overdue</span>
                </div>
                <div style={{ height: '6px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      backgroundColor: '#0B4EA2',
                      borderRadius: '999px',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: '11px', color: '#64748B' }}>
          106 assigned + 18 unassigned = 124 open tickets · Capacity is an indicative workload limit.
        </div>
      </div>

      {/* Footer Note */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '11px',
          color: '#94A3B8',
          paddingTop: '4px',
        }}
      >
        <span>Illustrative data · Contacts masked · Static controls only · 01 Nov 2026, 10:30 NPT</span>
        <span>Everest Pasal / Support Management</span>
      </div>

      {/* Create Ticket Modal */}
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
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '480px',
              padding: '22px 24px',
              boxShadow: '0 20px 40px rgba(15, 23, 42, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Create support ticket</h3>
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Queue</label>
                <select
                  value={newQueue}
                  onChange={(e) => setNewQueue(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                >
                  <option value="Customer">Customer Tickets</option>
                  <option value="Vendor">Vendor Tickets</option>
                  <option value="Field agent">Agent Tickets</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  Stakeholder name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sita Thapa or Himalayan Home"
                  value={newStakeholder}
                  onChange={(e) => setNewStakeholder(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                    Linked order / record
                  </label>
                  <input
                    type="text"
                    placeholder="ORD-261101-1935"
                    value={newRecord}
                    onChange={(e) => setNewRecord(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12.5px',
                      boxSizing: 'border-box',
                      fontFamily: "'Poppins', sans-serif",
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                    Priority
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontFamily: "'Poppins', sans-serif",
                    }}
                  >
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  Issue summary
                </label>
                <input
                  type="text"
                  required
                  placeholder="Describe the support enquiry"
                  value={newIssue}
                  onChange={(e) => setNewIssue(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  Assign owner
                </label>
                <select
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                >
                  <option value="Anita Shrestha">Anita Shrestha · Customer support</option>
                  <option value="Bikash Rai">Bikash Rai · Vendor support</option>
                  <option value="Prakash Karki">Prakash Karki · Agent support</option>
                  <option value="Nisha Gurung">Nisha Gurung · Cross-queue support</option>
                </select>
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
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: "'Poppins', sans-serif",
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
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: "'Poppins', sans-serif",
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
