// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Support Management > Vendor Tickets
// Visual Source of Truth: media_1795921090590_aac02af0.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  Eye,
  Send,
  Check,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface VendorTicketRow {
  id: string;
  topicTitle: string;
  topicGroup: 'Settlement' | 'Catalog & listing' | 'Inventory' | 'Verification' | 'Order fulfilment';
  vendorName: string;
  vendorMeta: string;
  contactEmail: string;
  linkedRecord: string;
  linkedSub: string;
  priority: 'High' | 'Normal' | 'Low';
  lifecycle: 'Internal review' | 'In progress' | 'Open' | 'Awaiting vendor';
  supportRep: string;
  deadlineMain: string;
  deadlineSub: string;
  summaryText: string;
  consultingTeam: string;
  timeline: { title: string; time: string; desc: string }[];
}

const INITIAL_VENDOR_TICKETS: VendorTicketRow[] = [
  {
    id: 'VT-2601101',
    topicTitle: 'Settlement not received',
    topicGroup: 'Settlement',
    vendorName: 'Himalayan Home',
    vendorMeta: 'VND-0128 · Lalitpur',
    contactEmail: 'ac•••@gmail.com',
    linkedRecord: 'SET-261031-208',
    linkedSub: 'Settlement · NPR 180,000',
    priority: 'High',
    lifecycle: 'Internal review',
    supportRep: 'Bikash Rai',
    deadlineMain: '01 Nov · 10:00',
    deadlineSub: 'Overdue by 30 m',
    summaryText:
      'Vendor reports that the October settlement has not reached their registered bank account. Finance is checking the bank confirmation, not authorising a second payment.',
    consultingTeam: 'Finance operations · ESC-2601102',
    timeline: [
      {
        title: 'Vendor enquiry received',
        time: '01 Nov · 08:40',
        desc: 'Seller portal message linked to the October settlement record.',
      },
      {
        title: 'Public acknowledgement sent',
        time: '01 Nov · 09:00',
        desc: 'Bikash confirmed receipt and requested the masked bank statement.',
      },
      {
        title: 'Finance handoff accepted',
        time: '01 Nov · 10:05',
        desc: 'Suman Adhikari is checking the payment reference. Next vendor-facing response is overdue.',
      },
    ],
  },
  {
    id: 'VT-2601096',
    topicTitle: 'Pickup missed twice',
    topicGroup: 'Order fulfilment',
    vendorName: 'Kathmandu Crafts',
    vendorMeta: 'VND-0042 · Kathmandu',
    contactEmail: 'ops•••@ktmcrafts.com',
    linkedRecord: 'ORD-261030-1866',
    linkedSub: 'Order fulfilment',
    priority: 'High',
    lifecycle: 'In progress',
    supportRep: 'Anita Shrestha',
    deadlineMain: '01 Nov · 10:15',
    deadlineSub: 'Overdue by 15 m',
    summaryText:
      'Seller packed 4 handloom parcels on schedule, but the hub pickup rider skipped the Thamel lane twice.',
    consultingTeam: 'Logistics dispatch · CMP-2601033',
    timeline: [
      {
        title: 'Pickup exception logged',
        time: '01 Nov · 09:00',
        desc: 'Seller uploaded manifest scan for 4 parcels awaiting hub collection.',
      },
      {
        title: 'Hub supervisor alerted',
        time: '01 Nov · 09:35',
        desc: 'Anita requested priority afternoon rider dispatch.',
      },
    ],
  },
  {
    id: 'VT-2601103',
    topicTitle: 'Listing images rejected',
    topicGroup: 'Catalog & listing',
    vendorName: 'Pokhara Outdoors',
    vendorMeta: 'VND-0205 · Pokhara',
    contactEmail: 'cat•••@pokharaoutdoors.np',
    linkedRecord: 'PRD-08412',
    linkedSub: 'Catalog · Trekking bag',
    priority: 'Normal',
    lifecycle: 'Open',
    supportRep: 'Unassigned',
    deadlineMain: '01 Nov · 12:30',
    deadlineSub: 'Due in 2 h',
    summaryText:
      'Seller requests clarification on why primary studio images for PRD-08412 were flagged during catalog moderation.',
    consultingTeam: 'Catalog moderation team',
    timeline: [
      {
        title: 'Seller ticket submitted',
        time: '01 Nov · 10:12',
        desc: 'Submitted 5 updated product angles for review.',
      },
    ],
  },
  {
    id: 'VT-2601094',
    topicTitle: 'PAN verification pending',
    topicGroup: 'Verification',
    vendorName: 'Bhaktapur Ceramics',
    vendorMeta: 'VND-0311 · Bhaktapur',
    contactEmail: 'info•••@bktceramics.com',
    linkedRecord: 'VER-00311',
    linkedSub: 'Vendor verification',
    priority: 'Normal',
    lifecycle: 'Awaiting vendor',
    supportRep: 'Nisha Gurung',
    deadlineMain: '02 Nov · 09:00',
    deadlineSub: 'Document follow-up',
    summaryText:
      'Uploaded PAN scan had cropped registration stamp; seller asked to upload clear full-frame copy.',
    consultingTeam: 'Vendor KYB compliance',
    timeline: [
      {
        title: 'Document re-upload requested',
        time: '31 Oct · 15:20',
        desc: 'Nisha shared clear scan checklist in seller portal.',
      },
    ],
  },
  {
    id: 'VT-2601105',
    topicTitle: 'Stock sync mismatch',
    topicGroup: 'Inventory',
    vendorName: 'Terai Organics',
    vendorMeta: 'VND-0163 · Bharatpur',
    contactEmail: 'inv•••@teraiorganics.np',
    linkedRecord: 'INV-1101-083',
    linkedSub: 'Inventory · 12 SKUs',
    priority: 'Normal',
    lifecycle: 'In progress',
    supportRep: 'Bikash Rai',
    deadlineMain: '01 Nov · 14:00',
    deadlineSub: 'Due in 3 h 30 m',
    summaryText:
      'Bulk CSV stock feed updated warehouse quantities, but 12 storefront variants still show reserved counts.',
    consultingTeam: 'Inventory operations',
    timeline: [
      {
        title: 'Reservation delta checked',
        time: '01 Nov · 10:05',
        desc: 'Bikash comparing active cart locks vs CSV import batch.',
      },
    ],
  },
  {
    id: 'VT-2601089',
    topicTitle: 'Commission breakdown query',
    topicGroup: 'Settlement',
    vendorName: 'Everest Electronics',
    vendorMeta: 'VND-0019 · Kathmandu',
    contactEmail: 'fin•••@everestelectronics.np',
    linkedRecord: 'SET-261030-199',
    linkedSub: 'Settlement · NPR 64,500',
    priority: 'Low',
    lifecycle: 'Awaiting vendor',
    supportRep: 'Bikash Rai',
    deadlineMain: '02 Nov · 11:00',
    deadlineSub: 'Confirmation follow-up',
    summaryText:
      'Shared category tier fee worksheet (6.5% electronics rate) for October festive orders; awaiting seller sign-off.',
    consultingTeam: 'Finance operations',
    timeline: [
      {
        title: 'Fee breakdown sent',
        time: '31 Oct · 17:10',
        desc: 'Line-item CSV attached to seller support thread.',
      },
    ],
  },
  {
    id: 'VT-2601107',
    topicTitle: 'Variant price not updating',
    topicGroup: 'Catalog & listing',
    vendorName: 'Dharan Textiles',
    vendorMeta: 'VND-0247 · Dharan',
    contactEmail: 'shop•••@dharantextiles.np',
    linkedRecord: 'PRD-07924',
    linkedSub: 'Catalog · Cotton kurta',
    priority: 'Normal',
    lifecycle: 'Open',
    supportRep: 'Unassigned',
    deadlineMain: '01 Nov · 15:00',
    deadlineSub: 'Due in 4 h 30 m',
    summaryText:
      'Seller updated XL variant price to NPR 1,650, locked behind active campaign price floor rule.',
    consultingTeam: 'Promotions & pricing',
    timeline: [
      {
        title: 'Seller enquiry logged',
        time: '01 Nov · 10:18',
        desc: 'Awaiting support owner assignment.',
      },
    ],
  },
];

const TOPIC_CARDS = [
  { key: 'Settlement', count: '9 open', sub: '2 overdue' },
  { key: 'Catalog & listing', count: '7 open', sub: 'No overdue' },
  { key: 'Inventory', count: '5 open', sub: 'No overdue' },
  { key: 'Verification', count: '4 open', sub: 'Awaiting documents' },
  { key: 'Order fulfilment', count: '6 open', sub: '1 overdue' },
] as const;

export const AdminVendorTicketsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [tickets, setTickets] = useState<VendorTicketRow[]>(INITIAL_VENDOR_TICKETS);
  const [selectedId, setSelectedId] = useState('VT-2601101');
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');

  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newVendor, setNewVendor] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newGroup, setNewGroup] = useState<VendorTicketRow['topicGroup']>('Settlement');
  const [newRecord, setNewRecord] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/support/vendor-tickets')
      .then((res: any) => {
        const list = res?.tickets || res?.data?.tickets;
        if (Array.isArray(list) && list.length > 0) setTickets(list);
      })
      .catch(() => {});
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (topicFilter !== 'All' && t.topicGroup !== topicFilter) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== 'All' && t.supportRep !== assigneeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !t.id.toLowerCase().includes(q) &&
          !t.topicTitle.toLowerCase().includes(q) &&
          !t.vendorName.toLowerCase().includes(q) &&
          !t.linkedRecord.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tickets, topicFilter, priorityFilter, assigneeFilter, searchQuery]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) || tickets[0],
    [tickets, selectedId]
  );

  const persist = (next: VendorTicketRow[]) => {
    setTickets(next);
    ApiClient.post('/api/v1/admin/support/vendor-tickets', { tickets: next }).catch(() => {});
  };

  const handleAssignRow = (row: VendorTicketRow) => {
    const next = tickets.map((t) =>
      t.id === row.id
        ? { ...t, supportRep: 'Bikash Rai', lifecycle: 'In progress' as const }
        : t
    );
    persist(next);
    setSelectedId(row.id);
    showToast(`Assigned ${row.id} to Bikash Rai · Vendor support`);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const next = tickets.map((t) =>
      t.id === selectedTicket.id
        ? {
            ...t,
            lifecycle: 'Awaiting vendor' as const,
            timeline: [
              ...t.timeline,
              {
                title: 'Support update sent to vendor',
                time: '01 Nov · 10:30',
                desc: replyText.trim(),
              },
            ],
          }
        : t
    );
    persist(next);
    setReplyText('');
    setReplyModalOpen(false);
    showToast(`Sent seller update on ${selectedTicket.id}`);
  };

  const handleCreateVendorTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendor.trim() || !newTopic.trim()) return;
    const nextId = `VT-2601${108 + tickets.length}`;
    const created: VendorTicketRow = {
      id: nextId,
      topicTitle: newTopic.trim(),
      topicGroup: newGroup,
      vendorName: newVendor.trim(),
      vendorMeta: 'VND-0340 · Kathmandu',
      contactEmail: 'seller•••@example.com',
      linkedRecord: newRecord.trim() || 'SET-261101-212',
      linkedSub: `${newGroup} enquiry`,
      priority: 'Normal',
      lifecycle: 'Open',
      supportRep: 'Unassigned',
      deadlineMain: '01 Nov · 14:30',
      deadlineSub: 'Due in 4 h',
      summaryText: `Seller enquiry registered under ${newGroup}: ${newTopic.trim()}.`,
      consultingTeam: 'Vendor support desk',
      timeline: [
        {
          title: 'Vendor ticket created',
          time: '01 Nov · 10:30',
          desc: 'Logged by Super Admin in seller support queue.',
        },
      ],
    };
    persist([created, ...tickets]);
    setSelectedId(nextId);
    setCreateModalOpen(false);
    setNewVendor('');
    setNewTopic('');
    setNewRecord('');
    showToast(`Created vendor ticket ${nextId}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-vendor-tickets-nov-2026',
      title: 'Everest Pasal — Seller Support Queue',
      subtitle: 'Reference time · 01 Nov 2026, 10:30 NPT',
      docReference: 'SUP-VT-20261101',
      headers: ['Ticket', 'Topic', 'Vendor', 'Linked Record', 'Priority', 'Lifecycle', 'Support Rep', 'Deadline'],
      rows: filteredTickets.map((t) => [
        t.id,
        t.topicTitle,
        `${t.vendorName} (${t.vendorMeta})`,
        `${t.linkedRecord} · ${t.linkedSub}`,
        t.priority,
        t.lifecycle,
        t.supportRep,
        `${t.deadlineMain} (${t.deadlineSub})`,
      ]),
      totals: {
        'Open Vendor Tickets': '31',
        'Awaiting Vendor': '8',
        'Response Overdue': '3',
        'Resolved Today': '11',
      },
    });
  };

  const renderPriority = (p: string) => {
    const isHigh = p === 'High';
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
        {p}
      </span>
    );
  };

  const renderLifecycle = (lc: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'Internal review': { bg: '#E0F2FE', color: '#0369A1' },
      'In progress': { bg: '#E0F2FE', color: '#0369A1' },
      'Awaiting vendor': { bg: '#FEF3C7', color: '#B45309' },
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Vendor Tickets</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Support marketplace sellers with catalog, stock, settlements, verification and order fulfilment.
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
            <span>Create vendor ticket</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Open vendor tickets</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>31</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>22 vendors need support</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Awaiting vendor</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>8</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Documents or confirmation requested</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Response overdue</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2, marginBottom: '5px' }}>3</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>2 settlement · 1 fulfilment</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Resolved today</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>11</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Since 00:00 NPT · 01 Nov</div>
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
            placeholder="Search ticket, vendor or record"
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
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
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
          <option value="All">Topic: All</option>
          <option value="Settlement">Topic: Settlement</option>
          <option value="Catalog & listing">Topic: Catalog &amp; listing</option>
          <option value="Inventory">Topic: Inventory</option>
          <option value="Verification">Topic: Verification</option>
          <option value="Order fulfilment">Topic: Order fulfilment</option>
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
          <option value="Low">Priority: Low</option>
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
          <option value="Bikash Rai">Assignee: Bikash Rai</option>
          <option value="Anita Shrestha">Assignee: Anita Shrestha</option>
          <option value="Nisha Gurung">Assignee: Nisha Gurung</option>
          <option value="Unassigned">Assignee: Unassigned</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setTopicFilter('All');
            setPriorityFilter('All');
            setAssigneeFilter('All');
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

      {/* 5 Topic Summary Cards Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        {TOPIC_CARDS.map((card) => {
          const active = topicFilter === card.key;
          return (
            <div
              key={card.key}
              onClick={() => setTopicFilter(active ? 'All' : card.key)}
              style={{
                backgroundColor: '#FFFFFF',
                border: active ? '1.5px solid #0B4EA2' : '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '14px 16px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A', marginBottom: '8px' }}>
                {card.key}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '6px' }}>
                <span style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A' }}>{card.count}</span>
                <span style={{ fontSize: '11px', color: '#64748B' }}>{card.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Seller Support Queue Table */}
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
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Seller support queue</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            31 open · Vendor is the requester; support rep. is the internal owner
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'TICKET / TOPIC',
                  'VENDOR REQUESTER',
                  'LINKED RECORD',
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
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.topicTitle}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.vendorName}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.vendorMeta}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.linkedRecord}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.linkedSub}</div>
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
                          if (isUnassigned) {
                            handleAssignRow(row);
                          } else {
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
          <span>Showing 1–{filteredTickets.length} of 31 records</span>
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
            <span>of 5</span>
            <button
              type="button"
              onClick={() => showToast('Showing seller queue page 1 of 5')}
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
          {/* Left: Selected Seller Enquiry */}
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
                <div style={{ fontSize: '14px', fontWeight: 700 }}>
                  Selected seller enquiry · {selectedTicket.id}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  {selectedTicket.vendorName} · {selectedTicket.vendorMeta.split(' · ')[0]} · Contact: {selectedTicket.contactEmail}
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/vendors')}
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
                Vendor profile →
              </button>
            </div>

            <div style={{ fontSize: '12.5px', color: '#1E293B', lineHeight: 1.55, marginBottom: '16px' }}>
              {selectedTicket.summaryText}
            </div>

            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '16px' }}>
              {[
                { label: 'Linked settlement', value: `${selectedTicket.linkedRecord} · ${selectedTicket.linkedSub.replace('Settlement · ', '')}` },
                { label: 'Support owner', value: `${selectedTicket.supportRep} · Vendor support` },
                { label: 'Consulting team', value: selectedTicket.consultingTeam },
              ].map((m) => (
                <div
                  key={m.label}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '135px 1fr',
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
                Reply to vendor
              </button>
              <button
                type="button"
                onClick={() => handleAssignRow(selectedTicket)}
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
                onClick={() => navigate('/admin/finance/vendor-settlements')}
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
                View settlement
              </button>
            </div>
          </div>

          {/* Right: Handoff & response context */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 24px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Handoff &amp; response context</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              Public messages and internal work stay separate
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {selectedTicket.timeline.map((ev, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingBottom: idx < selectedTicket.timeline.length - 1 ? '14px' : 0,
                    borderBottom: idx < selectedTicket.timeline.length - 1 ? '1px solid #F1F5F9' : 'none',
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
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{ev.title}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{ev.desc}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap' }}>{ev.time}</span>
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
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Reply to {selectedTicket.vendorName}</h3>
              <button
                type="button"
                onClick={() => setReplyModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSendReply}>
              <textarea
                rows={4}
                required
                placeholder="Share settlement verification status or requested documents..."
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
                  Log seller update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Vendor Ticket Modal */}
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Create vendor ticket</h3>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateVendorTicket} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Vendor name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Himalayan Home"
                  value={newVendor}
                  onChange={(e) => setNewVendor(e.target.value)}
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Topic category</label>
                <select
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                >
                  <option value="Settlement">Settlement</option>
                  <option value="Catalog & listing">Catalog &amp; listing</option>
                  <option value="Inventory">Inventory</option>
                  <option value="Verification">Verification</option>
                  <option value="Order fulfilment">Order fulfilment</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Enquiry subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bank settlement reference check"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Linked record ID</label>
                <input
                  type="text"
                  placeholder="SET-261101-212"
                  value={newRecord}
                  onChange={(e) => setNewRecord(e.target.value)}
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
