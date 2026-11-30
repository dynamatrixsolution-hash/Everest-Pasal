// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Support Management > Customer Tickets
// Visual Source of Truth: media_1795921090578_4ad72dea.jpg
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

interface CustomerTicketRow {
  id: string;
  subject: string;
  topic: string;
  customer: string;
  maskedContact: string;
  city: string;
  orderId: string;
  vendorName: string;
  channelSub: string;
  priority: 'High' | 'Normal' | 'Low';
  status: 'Investigating' | 'Internal review' | 'Open' | 'In progress' | 'Awaiting customer';
  supportRep: string;
  repRole: string;
  lastUpdate: string;
  lastUpdateSub: string;
  slaMain: string;
  slaSub: string;
  customerQuote: string;
  escalationRef: string;
  lastReplyNote: string;
}

const INITIAL_TICKETS: CustomerTicketRow[] = [
  {
    id: 'CT-2601101',
    subject: 'Delivery marked complete',
    topic: 'Delivery issue',
    customer: 'Sita Thapa',
    maskedContact: '98••••••214',
    city: 'Kathmandu',
    orderId: 'ORD-261028-1842',
    vendorName: 'Himalayan Home',
    channelSub: 'In-app · Delivery',
    priority: 'High',
    status: 'Investigating',
    supportRep: 'Anita Shrestha',
    repRole: 'Customer support',
    lastUpdate: '01 Nov · 09:10',
    lastUpdateSub: '1 h 20 m ago',
    slaMain: '01 Nov · 09:30',
    slaSub: 'Overdue by 1 h',
    customerQuote:
      '"My order shows delivered, but no one at home received the parcel. Please check the delivery proof."',
    escalationRef: 'ESC-2601101 · L2 Logistics · Active',
    lastReplyNote: 'Last public reply: 01 Nov, 09:10 · Delivery proof requested from logistics. Next update is overdue.',
  },
  {
    id: 'CT-2601098',
    subject: 'Refund status after return',
    topic: 'Refund enquiry',
    customer: 'Rohan Maharjan',
    maskedContact: 'ro•••@gmail.com',
    city: 'Lalitpur',
    orderId: 'ORD-261025-1730',
    vendorName: 'Pokhara Outdoors',
    channelSub: 'Email · Refund',
    priority: 'High',
    status: 'Internal review',
    supportRep: 'Nisha Gurung',
    repRole: 'Cross-queue support',
    lastUpdate: '01 Nov · 09:45',
    lastUpdateSub: '45 m ago',
    slaMain: '01 Nov · 10:00',
    slaSub: 'Overdue by 30 m',
    customerQuote:
      '"The pickup agent collected the trekking jacket two days ago, when will my refund be processed?"',
    escalationRef: 'DSP-2601021 · Dispute mediation · Active',
    lastReplyNote: 'Last public reply: 01 Nov, 09:45 · Return inspection photos requested from Pokhara Outdoors.',
  },
  {
    id: 'CT-2601104',
    subject: 'Payment deducted twice',
    topic: 'Payment verification',
    customer: 'Puja Adhikari',
    maskedContact: '98••••••803',
    city: 'Kathmandu',
    orderId: 'ORD-261101-1904',
    vendorName: 'Everest Electronics',
    channelSub: 'Phone · Payment',
    priority: 'High',
    status: 'Open',
    supportRep: 'Unassigned',
    repRole: 'Pending assignment',
    lastUpdate: '01 Nov · 10:05',
    lastUpdateSub: '25 m ago',
    slaMain: '01 Nov · 11:00',
    slaSub: 'Due in 30 m',
    customerQuote:
      '"eSewa deducted NPR 4,850 twice while placing my order. Please verify the duplicate transaction."',
    escalationRef: 'ESC-2601104 · L1 Customer support · Active',
    lastReplyNote: 'No public reply yet · Gateway ledger reconciliation required before response.',
  },
  {
    id: 'CT-2601105',
    subject: 'Change delivery address',
    topic: 'Order update',
    customer: 'Aayush Basnet',
    maskedContact: '98••••••625',
    city: 'Bhaktapur',
    orderId: 'ORD-261101-1911',
    vendorName: 'Kathmandu Crafts',
    channelSub: 'In-app · Order',
    priority: 'Normal',
    status: 'In progress',
    supportRep: 'Anita Shrestha',
    repRole: 'Customer support',
    lastUpdate: '01 Nov · 10:15',
    lastUpdateSub: '15 m ago',
    slaMain: '01 Nov · 12:00',
    slaSub: 'Due in 1 h 30 m',
    customerQuote:
      '"Please update my delivery ward to Suryabinayak-08 before the parcel leaves the hub."',
    escalationRef: 'None · Standard fulfilment routing',
    lastReplyNote: 'Last public reply: 01 Nov, 10:15 · Checking dispatch cut-off with hub coordinator.',
  },
  {
    id: 'CT-2601095',
    subject: 'Unable to sign in',
    topic: 'Account access',
    customer: 'Mina Khatri',
    maskedContact: 'mi•••@email.com',
    city: 'Pokhara',
    orderId: '—',
    vendorName: 'Account Portal',
    channelSub: 'Web · Account',
    priority: 'Normal',
    status: 'Awaiting customer',
    supportRep: 'Nisha Gurung',
    repRole: 'Cross-queue support',
    lastUpdate: '01 Nov · 08:50',
    lastUpdateSub: 'Reset steps sent',
    slaMain: '02 Nov · 08:50',
    slaSub: 'Customer follow-up',
    customerQuote: '"I am not receiving the verification code email when signing in on desktop."',
    escalationRef: 'None · Verification instructions sent',
    lastReplyNote: 'Last public reply: 01 Nov, 08:50 · Shared spam-folder and OTP fallback instructions.',
  },
  {
    id: 'CT-2601108',
    subject: 'Missing item in package',
    topic: 'Delivery discrepancy',
    customer: 'Samir Shrestha',
    maskedContact: '98••••••415',
    city: 'Chitwan',
    orderId: 'ORD-261030-1875',
    vendorName: 'Terai Organics',
    channelSub: 'Phone · Delivery',
    priority: 'Normal',
    status: 'Open',
    supportRep: 'Unassigned',
    repRole: 'Pending assignment',
    lastUpdate: '01 Nov · 10:20',
    lastUpdateSub: '10 m ago',
    slaMain: '01 Nov · 14:20',
    slaSub: 'Due in 3 h 50 m',
    customerQuote: '"Only two packs of organic honey arrived out of the three billed on my invoice."',
    escalationRef: 'None · Requires packing weight check',
    lastReplyNote: 'No public reply yet · Awaiting owner assignment.',
  },
  {
    id: 'CT-2601092',
    subject: 'Invoice details incorrect',
    topic: 'Billing & tax invoice',
    customer: 'Nirmala Rai',
    maskedContact: 'ni•••@gmail.com',
    city: 'Dharan',
    orderId: 'ORD-261029-1856',
    vendorName: 'Dharan Textiles',
    channelSub: 'Email · Order',
    priority: 'Low',
    status: 'In progress',
    supportRep: 'Bikash Rai',
    repRole: 'Vendor support',
    lastUpdate: '01 Nov · 09:55',
    lastUpdateSub: '35 m ago',
    slaMain: '01 Nov · 16:00',
    slaSub: 'Due in 5 h 30 m',
    customerQuote: '"Please include our company PAN number on the tax invoice for accounting."',
    escalationRef: 'None · Seller billing amendment',
    lastReplyNote: 'Last public reply: 01 Nov, 09:55 · Requested amended VAT/PAN invoice from seller.',
  },
  {
    id: 'CT-2601087',
    subject: 'Return pickup reschedule',
    topic: 'Return logistics',
    customer: 'Binod Paudel',
    maskedContact: '98••••••772',
    city: 'Butwal',
    orderId: 'ORD-261026-1774',
    vendorName: 'Himalayan Home',
    channelSub: 'In-app · Refund',
    priority: 'Low',
    status: 'Awaiting customer',
    supportRep: 'Anita Shrestha',
    repRole: 'Customer support',
    lastUpdate: '31 Oct · 16:40',
    lastUpdateSub: 'Availability requested',
    slaMain: '02 Nov · 16:40',
    slaSub: 'Customer follow-up',
    customerQuote: '"I was travelling today, can the pickup rider come on Sunday afternoon instead?"',
    escalationRef: 'None · Awaiting slot confirmation',
    lastReplyNote: 'Last public reply: 31 Oct, 16:40 · Offered 02 Nov 13:00–16:00 pickup window.',
  },
];

export const AdminCustomerTicketsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [tickets, setTickets] = useState<CustomerTicketRow[]>(INITIAL_TICKETS);
  const [selectedId, setSelectedId] = useState<string>('CT-2601101');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('Last 7 days');
  const [statusFilter, setStatusFilter] = useState('Status: Open');
  const [priorityFilter, setPriorityFilter] = useState('Priority: All');
  const [assigneeFilter, setAssigneeFilter] = useState('Assignee: All');

  const [replyMode, setReplyMode] = useState<'public' | 'internal'>('public');
  const [replyDraft, setReplyDraft] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [assignModalTicket, setAssignModalTicket] = useState<CustomerTicketRow | null>(null);
  const [assignOwner, setAssignOwner] = useState('Anita Shrestha');
  const [newCustomer, setNewCustomer] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newOrder, setNewOrder] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Normal' | 'Low'>('Normal');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/support/customer-tickets')
      .then((res: any) => {
        const list = res?.tickets || res?.data?.tickets;
        if (Array.isArray(list) && list.length > 0) setTickets(list);
      })
      .catch(() => {});
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (statusFilter !== 'Status: Open' && statusFilter !== 'Status: All') {
        const target = statusFilter.replace('Status: ', '');
        if (t.status !== target) return false;
      }
      if (priorityFilter !== 'Priority: All') {
        const target = priorityFilter.replace('Priority: ', '');
        if (t.priority !== target) return false;
      }
      if (assigneeFilter !== 'Assignee: All') {
        const target = assigneeFilter.replace('Assignee: ', '');
        if (t.supportRep !== target) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !t.id.toLowerCase().includes(q) &&
          !t.subject.toLowerCase().includes(q) &&
          !t.customer.toLowerCase().includes(q) &&
          !t.orderId.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tickets, statusFilter, priorityFilter, assigneeFilter, searchQuery]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) || tickets[0],
    [tickets, selectedId]
  );

  const persistTickets = (next: CustomerTicketRow[]) => {
    setTickets(next);
    ApiClient.post('/api/v1/admin/support/customer-tickets', { tickets: next }).catch(() => {});
  };

  const handleAssignSubmit = () => {
    if (!assignModalTicket) return;
    const roleMap: Record<string, string> = {
      'Anita Shrestha': 'Customer support',
      'Nisha Gurung': 'Cross-queue support',
      'Bikash Rai': 'Vendor support',
      'Prakash Karki': 'Agent support',
    };
    const next = tickets.map((t) =>
      t.id === assignModalTicket.id
        ? {
            ...t,
            supportRep: assignOwner,
            repRole: roleMap[assignOwner] || 'Customer support',
            status: (t.status === 'Open' ? 'In progress' : t.status) as CustomerTicketRow['status'],
            lastUpdate: '01 Nov · 10:30',
            lastUpdateSub: 'Just now',
          }
        : t
    );
    persistTickets(next);
    setSelectedId(assignModalTicket.id);
    setAssignModalTicket(null);
    showToast(`Assigned ${assignModalTicket.id} to ${assignOwner}`);
  };

  const handleAssignUnassignedBatch = () => {
    const unassigned = tickets.filter((t) => t.supportRep === 'Unassigned');
    if (unassigned.length === 0) {
      showToast('All visible customer tickets already have an owner.');
      return;
    }
    const next = tickets.map((t) =>
      t.supportRep === 'Unassigned'
        ? {
            ...t,
            supportRep: 'Anita Shrestha',
            repRole: 'Customer support',
            status: 'In progress' as const,
            lastUpdate: '01 Nov · 10:30',
            lastUpdateSub: 'Just assigned',
          }
        : t
    );
    persistTickets(next);
    showToast(`Assigned ${unassigned.length} unassigned customer tickets to available reps`);
  };

  const handleReplyPreview = () => {
    if (!replyDraft.trim()) {
      showToast('Enter a public update or internal note to preview.');
      return;
    }
    const next = tickets.map((t) =>
      t.id === selectedTicket.id
        ? {
            ...t,
            lastReplyNote:
              replyMode === 'public'
                ? `Draft preview (${selectedTicket.customer}): "${replyDraft.trim()}"`
                : `Internal note logged: "${replyDraft.trim()}"`,
            lastUpdate: '01 Nov · 10:30',
            lastUpdateSub: 'Preview saved',
          }
        : t
    );
    persistTickets(next);
    setReplyDraft('');
    showToast(
      replyMode === 'public'
        ? `Saved reply preview for ${selectedTicket.id} (no message sent)`
        : `Recorded internal note on ${selectedTicket.id}`
    );
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.trim() || !newSubject.trim()) return;
    const nextId = `CT-2601${109 + tickets.length}`;
    const created: CustomerTicketRow = {
      id: nextId,
      subject: newSubject.trim(),
      topic: 'Customer enquiry',
      customer: newCustomer.trim(),
      maskedContact: '98••••••910',
      city: 'Kathmandu',
      orderId: newOrder.trim() || 'ORD-261101-1940',
      vendorName: 'Everest Marketplace',
      channelSub: 'In-app · Order',
      priority: newPriority,
      status: 'Open',
      supportRep: 'Unassigned',
      repRole: 'Pending assignment',
      lastUpdate: '01 Nov · 10:30',
      lastUpdateSub: 'Just now',
      slaMain: '01 Nov · 12:30',
      slaSub: 'Due in 2 h',
      customerQuote: `"${newSubject.trim()}"`,
      escalationRef: 'None · Standard queue',
      lastReplyNote: 'Ticket registered by support desk · Awaiting assignment.',
    };
    persistTickets([created, ...tickets]);
    setSelectedId(nextId);
    setCreateModalOpen(false);
    setNewCustomer('');
    setNewSubject('');
    setNewOrder('');
    showToast(`Created customer ticket ${nextId}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-customer-tickets-nov-2026',
      title: 'Everest Pasal — Customer Support Queue',
      subtitle: 'Reference time · 01 Nov 2026, 10:30 NPT',
      docReference: 'SUP-CT-20261101',
      headers: ['Ticket', 'Subject', 'Customer', 'Order / Channel', 'Priority', 'Status', 'Support Rep', 'SLA'],
      rows: filteredTickets.map((t) => [
        t.id,
        t.subject,
        `${t.customer} (${t.maskedContact})`,
        `${t.orderId} · ${t.channelSub}`,
        t.priority,
        t.status,
        t.supportRep,
        `${t.slaMain} (${t.slaSub})`,
      ]),
      totals: {
        'Open Customer Tickets': '76',
        Unassigned: '12',
        'Response Overdue': '5',
        'Resolved Today': '24',
      },
    });
  };

  const renderPriorityPill = (p: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      High: { bg: '#FEE2E2', color: '#B91C1C' },
      Normal: { bg: '#F1F5F9', color: '#475569' },
      Low: { bg: '#F1F5F9', color: '#64748B' },
    };
    const s = map[p] || map.Normal;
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
        {p}
      </span>
    );
  };

  const renderStatusPill = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Investigating: { bg: '#E0F2FE', color: '#0369A1' },
      'Internal review': { bg: '#E0F2FE', color: '#0369A1' },
      'In progress': { bg: '#E0F2FE', color: '#0369A1' },
      'Awaiting customer': { bg: '#FEF3C7', color: '#B45309' },
      Open: { bg: '#F1F5F9', color: '#475569' },
    };
    const s = map[status] || map.Open;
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
        {status}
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Customer Tickets</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Manage customer enquiries about orders, deliveries, refunds, accounts and payments.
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
            <span>Create customer ticket</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Open customer tickets</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>
            {76 + (tickets.length - INITIAL_TICKETS.length)}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Across all customer channels</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Unassigned</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>12</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>8 received in the last 2 hours</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Response overdue</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2, marginBottom: '5px' }}>5</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>2 high-priority tickets</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Resolved today</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>24</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Since 00:00 NPT · 01 Nov</div>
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
              12 customer tickets need an owner
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              Assign new enquiries by topic and availability. The five overdue cases remain visible at the top of the queue.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleAssignUnassignedBatch}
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
          Assign unassigned →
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
            placeholder="Search ticket, customer or order"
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
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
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
          <option value="Last 7 days">Last 7 days</option>
          <option value="Today">Today</option>
          <option value="Last 28 days">Last 28 days</option>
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
          <option value="Status: Open">Status: Open</option>
          <option value="Status: Investigating">Status: Investigating</option>
          <option value="Status: Internal review">Status: Internal review</option>
          <option value="Status: In progress">Status: In progress</option>
          <option value="Status: Awaiting customer">Status: Awaiting customer</option>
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
          <option value="Priority: All">Priority: All</option>
          <option value="Priority: High">Priority: High</option>
          <option value="Priority: Normal">Priority: Normal</option>
          <option value="Priority: Low">Priority: Low</option>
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
          <option value="Assignee: All">Assignee: All</option>
          <option value="Assignee: Unassigned">Assignee: Unassigned</option>
          <option value="Assignee: Anita Shrestha">Assignee: Anita Shrestha</option>
          <option value="Assignee: Nisha Gurung">Assignee: Nisha Gurung</option>
          <option value="Assignee: Bikash Rai">Assignee: Bikash Rai</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setStatusFilter('Status: Open');
            setPriorityFilter('Priority: All');
            setAssigneeFilter('Assignee: All');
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

      {/* Customer Support Queue Table */}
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
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Customer support queue</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>76 open · Includes awaiting customer response</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'TICKET / SUBJECT',
                  'CUSTOMER',
                  'ORDER / CHANNEL',
                  'PRIORITY',
                  'STATUS',
                  'SUPPORT REP.',
                  'LAST UPDATE',
                  'RESPONSE / SLA',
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
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.subject}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.customer}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.maskedContact}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.orderId}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.channelSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>{renderPriorityPill(row.priority)}</td>
                    <td style={{ padding: '13px 18px' }}>{renderStatusPill(row.status)}</td>
                    <td
                      style={{
                        padding: '13px 18px',
                        fontSize: '12.5px',
                        color: isUnassigned ? '#64748B' : '#334155',
                        fontWeight: 500,
                      }}
                    >
                      {row.supportRep}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.lastUpdate}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.lastUpdateSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.slaMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.slaSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isUnassigned) {
                            setAssignModalTicket(row);
                          } else {
                            setSelectedId(row.id);
                            const el = document.getElementById('customer-reply-panel');
                            if (el) el.scrollIntoView({ behavior: 'smooth' });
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
                          whiteSpace: 'nowrap',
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

        {/* Pagination */}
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
          <span>Showing 1–{filteredTickets.length} of 76 records</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>8 per page</span>
            <button
              type="button"
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#0F172A',
                cursor: 'pointer',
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
              1
            </span>
            <span>of 10</span>
            <button
              type="button"
              onClick={() => showToast('Viewing top priority snapshot (Page 1 of 10)')}
              style={{
                padding: '5px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#0F172A',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Workspace */}
      {selectedTicket && (
        <div
          id="customer-reply-panel"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '16px',
            marginBottom: '20px',
          }}
        >
          {/* Left: Selected Ticket Context */}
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
                <div style={{ fontSize: '14px', fontWeight: 700 }}>Selected ticket · {selectedTicket.id}</div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  {selectedTicket.topic} · {selectedTicket.customer} · {selectedTicket.city}
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast(`Opened full case thread for ${selectedTicket.id}`)}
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
                Open full ticket →
              </button>
            </div>

            <div style={{ fontSize: '12.5px', color: '#1E293B', lineHeight: 1.55, marginBottom: '16px' }}>
              {selectedTicket.customerQuote}
            </div>

            <div style={{ borderTop: '1px solid #F1F5F9' }}>
              {[
                { label: 'Linked order', value: `${selectedTicket.orderId} · ${selectedTicket.vendorName}` },
                { label: 'Internal owner', value: `${selectedTicket.supportRep} · ${selectedTicket.repRole}` },
                { label: 'Escalation', value: selectedTicket.escalationRef },
              ].map((meta) => (
                <div
                  key={meta.label}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '130px 1fr',
                    padding: '10px 0',
                    borderBottom: '1px solid #F1F5F9',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#64748B' }}>{meta.label}</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{meta.value}</span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '12px' }}>
              {selectedTicket.lastReplyNote}
            </div>
          </div>

          {/* Right: Reply & assignment */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 24px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Reply &amp; assignment</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '14px' }}>
              Preview only · No message will be sent
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setReplyMode('public')}
                style={{
                  padding: '4px 11px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  backgroundColor: replyMode === 'public' ? '#E0F2FE' : '#F1F5F9',
                  color: replyMode === 'public' ? '#0369A1' : '#475569',
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Public reply
              </button>
              <button
                type="button"
                onClick={() => setReplyMode('internal')}
                style={{
                  padding: '4px 11px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  backgroundColor: replyMode === 'internal' ? '#E0F2FE' : '#F1F5F9',
                  color: replyMode === 'internal' ? '#0369A1' : '#475569',
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Internal note
              </button>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                To: {selectedTicket.customer} · {selectedTicket.maskedContact}
              </span>
            </div>

            <textarea
              rows={4}
              placeholder="Write an update for the customer. Attach delivery proof or share the next expected update time."
              value={replyDraft}
              onChange={(e) => setReplyDraft(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '12px',
                color: '#0F172A',
                fontFamily: "'Poppins', sans-serif",
                resize: 'vertical',
                marginBottom: '14px',
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleReplyPreview}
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
                Reply preview
              </button>
              <button
                type="button"
                onClick={() => setAssignModalTicket(selectedTicket)}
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
                Reassign
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/support/escalations')}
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
                View escalation
              </button>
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

      {/* Assign / Reassign Modal */}
      {assignModalTicket && (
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
              maxWidth: '420px',
              padding: '22px 24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>
                Assign owner · {assignModalTicket.id}
              </h3>
              <button
                type="button"
                onClick={() => setAssignModalTicket(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 12px 0' }}>
              {assignModalTicket.subject} · {assignModalTicket.customer}
            </p>
            <select
              value={assignOwner}
              onChange={(e) => setAssignOwner(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '12.5px',
                marginBottom: '16px',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              <option value="Anita Shrestha">Anita Shrestha · Customer support</option>
              <option value="Nisha Gurung">Nisha Gurung · Cross-queue support</option>
              <option value="Bikash Rai">Bikash Rai · Vendor support</option>
              <option value="Prakash Karki">Prakash Karki · Agent support</option>
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setAssignModalTicket(null)}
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
                type="button"
                onClick={handleAssignSubmit}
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
                Confirm assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Customer Ticket Modal */}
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
              maxWidth: '460px',
              padding: '22px 24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Create customer ticket</h3>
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  Customer name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alina Shakya"
                  value={newCustomer}
                  onChange={(e) => setNewCustomer(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Delivery address update request"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                    Linked order
                  </label>
                  <input
                    type="text"
                    placeholder="ORD-261101-1940"
                    value={newOrder}
                    onChange={(e) => setNewOrder(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12.5px',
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
                    <option value="Low">Low</option>
                  </select>
                </div>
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
