// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Support Management > Disputes
// Visual Source of Truth: media_1795921090585_4b45e6ef.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  AlertTriangle,
  FileText,
  Check,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface DisputeRecord {
  id: string;
  issue: string;
  shortTitle: string;
  linkedTicket: string;
  partyCustomer: string;
  partyVendor: string;
  orderId: string;
  amountLabel: string;
  evidenceBadge: string;
  evidenceComplete: boolean;
  deadlineMain: string;
  deadlineSub: string;
  mediator: string;
  nextStep: string;
  responseWindow: string;
  reviewStatus: 'Awaiting vendor' | 'Evidence review' | 'Decision review' | 'Awaiting customer';
  customerStatement: string;
  vendorStatement: string;
  outcomeNote: string;
  checklist: { label: string; badge: string; pending?: boolean }[];
  timeline: { title: string; time: string; desc: string }[];
}

const INITIAL_DISPUTES: DisputeRecord[] = [
  {
    id: 'DSP-2601021',
    issue: 'Return eligibility contested',
    shortTitle: 'Return eligibility',
    linkedTicket: 'CT-2601098',
    partyCustomer: 'Rohan Maharjan',
    partyVendor: 'Pokhara Outdoors',
    orderId: 'ORD-261025-1730',
    amountLabel: 'NPR 8,500',
    evidenceBadge: '3 of 4 items',
    evidenceComplete: false,
    deadlineMain: '01 Nov · 12:00',
    deadlineSub: 'Vendor · Due in 1 h 30 m',
    mediator: 'Nisha Gurung',
    nextStep: 'Obtain inspection photos',
    responseWindow: 'Vendor · 01 Nov, 12:00 NPT',
    reviewStatus: 'Awaiting vendor',
    customerStatement:
      'Claims the trekking jacket was unworn and the return was requested within the 7-day window.',
    vendorStatement:
      'States that the returned jacket had signs of use. Inspection photos are still outstanding.',
    outcomeNote:
      'No outcome recorded. Review the return policy and evidence from both parties before drafting a recommendation.',
    checklist: [
      { label: 'Order invoice', badge: 'Verified · 26 Oct' },
      { label: 'Customer return photos', badge: 'Received · 30 Oct' },
      { label: 'Return request timestamp', badge: 'Verified · 30 Oct' },
      { label: 'Vendor inspection photos', badge: 'Pending · Due 12:00', pending: true },
    ],
    timeline: [
      {
        title: 'Dispute opened',
        time: '31 Oct · 09:20',
        desc: 'Customer and vendor statements captured. NPR 8,500 is the amount under review.',
      },
      {
        title: 'Mediator assigned',
        time: '31 Oct · 11:00',
        desc: 'Nisha requested inspection photos and shared the same evidence checklist with both parties.',
      },
      {
        title: 'Vendor reminder sent',
        time: '01 Nov · 09:00',
        desc: 'Response due at 12:00 NPT. No financial action has been initiated.',
      },
    ],
  },
  {
    id: 'DSP-2601022',
    issue: 'Delivery receipt contested',
    shortTitle: 'Delivery receipt',
    linkedTicket: 'CT-2601101',
    partyCustomer: 'Sita Thapa',
    partyVendor: 'Himalayan Home',
    orderId: 'ORD-261028-1842',
    amountLabel: 'NPR 4,200',
    evidenceBadge: '2 of 4 items',
    evidenceComplete: false,
    deadlineMain: '01 Nov · 11:30',
    deadlineSub: 'Vendor · Due in 1 h',
    mediator: 'Anita Shrestha',
    nextStep: 'Verify courier POD signature',
    responseWindow: 'Logistics / Vendor · 01 Nov, 11:30 NPT',
    reviewStatus: 'Evidence review',
    customerStatement: 'Reports nobody at home signed for the parcel despite delivered scan.',
    vendorStatement: 'Provided dispatch handover manifest; awaiting final-mile courier proof.',
    outcomeNote: 'Cross-checking GPS drop pin with ESC-2601101 before recording outcome.',
    checklist: [
      { label: 'Dispatch manifest', badge: 'Verified · 28 Oct' },
      { label: 'Customer non-receipt declaration', badge: 'Received · 01 Nov' },
      { label: 'Courier GPS & call log', badge: 'Pending · Due 11:30', pending: true },
      { label: 'Signed delivery proof', badge: 'Pending · Due 11:30', pending: true },
    ],
    timeline: [
      {
        title: 'Dispute opened',
        time: '01 Nov · 09:35',
        desc: 'Linked to CT-2601101 and Logistics L2 escalation.',
      },
    ],
  },
  {
    id: 'DSP-2601018',
    issue: 'Partial order received',
    shortTitle: 'Short shipment claim',
    linkedTicket: 'CT-2601064',
    partyCustomer: 'Bimal Khadka',
    partyVendor: 'Kathmandu Crafts',
    orderId: 'ORD-261024-1694',
    amountLabel: 'NPR 2,750',
    evidenceBadge: '4 of 4 items',
    evidenceComplete: true,
    deadlineMain: '31 Oct · 17:00',
    deadlineSub: 'Responses complete',
    mediator: 'Bikash Rai',
    nextStep: 'Finalise neutral decision',
    responseWindow: 'Closed window · Evidence complete',
    reviewStatus: 'Decision review',
    customerStatement: 'Received 1 brass lamp instead of the 2-piece set ordered.',
    vendorStatement: 'Submitted packing bench CCTV and parcel dispatch weight (1.1 kg vs 2.1 kg expected).',
    outcomeNote: 'Parcel weight confirms single unit shipped; ready to record partial-fulfilment decision.',
    checklist: [
      { label: 'Order invoice', badge: 'Verified · 24 Oct' },
      { label: 'Customer unboxing photos', badge: 'Received · 29 Oct' },
      { label: 'Hub weighbridge scan', badge: 'Verified · 30 Oct' },
      { label: 'Vendor packing log', badge: 'Received · 31 Oct' },
    ],
    timeline: [
      {
        title: 'Evidence complete',
        time: '31 Oct · 17:00',
        desc: 'All 4 checklist items verified; queued for mediator decision.',
      },
    ],
  },
  {
    id: 'DSP-2601024',
    issue: 'Item condition on return',
    shortTitle: 'Returned unit condition',
    linkedTicket: 'CT-2601089',
    partyCustomer: 'Puja Adhikari',
    partyVendor: 'Everest Electronics',
    orderId: 'ORD-261027-1802',
    amountLabel: 'NPR 12,900',
    evidenceBadge: '2 of 4 items',
    evidenceComplete: false,
    deadlineMain: '01 Nov · 10:00',
    deadlineSub: 'Customer · Overdue 30 m',
    mediator: 'Nisha Gurung',
    nextStep: 'Follow up with customer for serial photo',
    responseWindow: 'Customer · 01 Nov, 10:00 NPT (Overdue)',
    reviewStatus: 'Awaiting customer',
    customerStatement: 'States bluetooth speaker was repacked with all accessories intact.',
    vendorStatement: 'Uploaded return bench video showing missing charging cable and scratched casing.',
    outcomeNote: 'Customer response window overdue by 30 minutes; mediator reminder required.',
    checklist: [
      { label: 'Return pickup receipt', badge: 'Verified · 29 Oct' },
      { label: 'Vendor bench inspection video', badge: 'Received · 31 Oct' },
      { label: 'Customer pre-pickup photos', badge: 'Pending · Overdue', pending: true },
      { label: 'Serial number match', badge: 'Pending · Overdue', pending: true },
    ],
    timeline: [
      {
        title: 'Customer response overdue',
        time: '01 Nov · 10:00',
        desc: 'Mediator follow-up required before closing evidence window.',
      },
    ],
  },
  {
    id: 'DSP-2601025',
    issue: 'Wrong item claim',
    shortTitle: 'SKU mismatch claim',
    linkedTicket: 'CT-2601091',
    partyCustomer: 'Sanjay Basnet',
    partyVendor: 'Dharan Textiles',
    orderId: 'ORD-261028-1810',
    amountLabel: 'NPR 3,400',
    evidenceBadge: '4 of 4 items',
    evidenceComplete: true,
    deadlineMain: '01 Nov · 09:00',
    deadlineSub: 'Responses complete',
    mediator: 'Bikash Rai',
    nextStep: 'Compare barcode label photos',
    responseWindow: 'Responses complete · 01 Nov, 09:00 NPT',
    reviewStatus: 'Evidence review',
    customerStatement: 'Ordered Navy Blue M kurta set; received Maroon L.',
    vendorStatement: 'Shared warehouse pick-slip; acknowledges possible bin swap during Tihar rush.',
    outcomeNote: 'Both parties responded within SLA; mediator reviewing barcode photos.',
    checklist: [
      { label: 'Order invoice', badge: 'Verified · 28 Oct' },
      { label: 'Customer garment tag photo', badge: 'Received · 31 Oct' },
      { label: 'Vendor pick-slip', badge: 'Received · 01 Nov' },
      { label: 'Dispatch label photo', badge: 'Verified · 01 Nov' },
    ],
    timeline: [
      {
        title: 'Vendor statement received',
        time: '01 Nov · 08:45',
        desc: 'All 4 evidence items ready for review.',
      },
    ],
  },
];

export const AdminDisputesPage: React.FC = () => {
  const [disputes, setDisputes] = useState<DisputeRecord[]>(INITIAL_DISPUTES);
  const [selectedId, setSelectedId] = useState('DSP-2601021');
  const [searchQuery, setSearchQuery] = useState('');
  const [reviewFilter, setReviewFilter] = useState('All');
  const [evidenceFilter, setEvidenceFilter] = useState('All');
  const [mediatorFilter, setMediatorFilter] = useState('All');

  const [recommendationModal, setRecommendationModal] = useState<'draft' | 'decision' | null>(null);
  const [recommendationText, setRecommendationText] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [newIssue, setNewIssue] = useState('');
  const [newCustomer, setNewCustomer] = useState('');
  const [newVendor, setNewVendor] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/support/disputes')
      .then((res: any) => {
        const list = res?.disputes || res?.data?.disputes;
        if (Array.isArray(list) && list.length > 0) setDisputes(list);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return disputes.filter((d) => {
      if (reviewFilter !== 'All' && d.reviewStatus !== reviewFilter) return false;
      if (evidenceFilter === 'Complete' && !d.evidenceComplete) return false;
      if (evidenceFilter === 'Incomplete' && d.evidenceComplete) return false;
      if (mediatorFilter !== 'All' && d.mediator !== mediatorFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !d.id.toLowerCase().includes(q) &&
          !d.issue.toLowerCase().includes(q) &&
          !d.partyCustomer.toLowerCase().includes(q) &&
          !d.partyVendor.toLowerCase().includes(q) &&
          !d.orderId.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [disputes, reviewFilter, evidenceFilter, mediatorFilter, searchQuery]);

  const selected = useMemo(
    () => disputes.find((d) => d.id === selectedId) || disputes[0],
    [disputes, selectedId]
  );

  const persist = (next: DisputeRecord[]) => {
    setDisputes(next);
    ApiClient.post('/api/v1/admin/support/disputes', { disputes: next }).catch(() => {});
  };

  const handleSaveRecommendation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recommendationText.trim()) return;
    const isDecision = recommendationModal === 'decision';
    const next = disputes.map((d) =>
      d.id === selected.id
        ? {
            ...d,
            reviewStatus: 'Decision review' as const,
            outcomeNote: `${isDecision ? 'Recorded decision' : 'Draft recommendation'}: ${recommendationText.trim()}`,
            timeline: [
              ...d.timeline,
              {
                title: isDecision ? 'Review decision recorded' : 'Mediator recommendation drafted',
                time: '01 Nov · 10:30',
                desc: `${recommendationText.trim()} (Separate from financial execution)`,
              },
            ],
          }
        : d
    );
    persist(next);
    setRecommendationText('');
    setRecommendationModal(null);
    showToast(
      isDecision
        ? `Recorded neutral review decision on ${selected.id}`
        : `Saved draft recommendation on ${selected.id}`
    );
  };

  const handleCreateDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIssue.trim() || !newCustomer.trim() || !newVendor.trim()) return;
    const nextId = `DSP-26010${26 + disputes.length}`;
    const created: DisputeRecord = {
      id: nextId,
      issue: newIssue.trim(),
      shortTitle: newIssue.trim(),
      linkedTicket: 'CT-2601109',
      partyCustomer: newCustomer.trim(),
      partyVendor: newVendor.trim(),
      orderId: 'ORD-261101-1948',
      amountLabel: newAmount.trim() || 'NPR 5,200',
      evidenceBadge: '1 of 4 items',
      evidenceComplete: false,
      deadlineMain: '02 Nov · 12:00',
      deadlineSub: 'Both parties · 24 h window',
      mediator: 'Nisha Gurung',
      nextStep: 'Collect party statements & photos',
      responseWindow: 'Both parties · 02 Nov, 12:00 NPT',
      reviewStatus: 'Awaiting vendor',
      customerStatement: 'Initial claim statement logged upon opening dispute.',
      vendorStatement: 'Response window open; awaiting seller submission.',
      outcomeNote: 'No outcome recorded. Evidence window open for both parties.',
      checklist: [
        { label: 'Order invoice', badge: 'Verified · 01 Nov' },
        { label: 'Customer claim evidence', badge: 'Pending · Due 02 Nov', pending: true },
        { label: 'Vendor counter-evidence', badge: 'Pending · Due 02 Nov', pending: true },
        { label: 'Logistics scan record', badge: 'Pending · Due 02 Nov', pending: true },
      ],
      timeline: [
        {
          title: 'Dispute opened',
          time: '01 Nov · 10:30',
          desc: `Opened between ${newCustomer.trim()} and ${newVendor.trim()}.`,
        },
      ],
    };
    persist([created, ...disputes]);
    setSelectedId(nextId);
    setOpenModal(false);
    setNewIssue('');
    setNewCustomer('');
    setNewVendor('');
    setNewAmount('');
    showToast(`Opened dispute case ${nextId}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-disputes-nov-2026',
      title: 'Everest Pasal — Neutral Dispute Case Register',
      subtitle: 'Reference time · 01 Nov 2026, 10:30 NPT',
      docReference: 'SUP-DSP-20261101',
      headers: ['Dispute ID', 'Issue', 'Opposing Parties', 'Order / Amount', 'Evidence', 'Response Deadline', 'Mediator', 'Status'],
      rows: filtered.map((d) => [
        d.id,
        d.issue,
        `${d.partyCustomer} vs ${d.partyVendor}`,
        `${d.orderId} · ${d.amountLabel}`,
        d.evidenceBadge,
        `${d.deadlineMain} (${d.deadlineSub})`,
        d.mediator,
        d.reviewStatus,
      ]),
      totals: {
        'Active Disputes': '14',
        'Disputed Value (Claimed)': 'NPR 86,450',
        'Evidence Incomplete': '6',
        'Response Overdue': '2',
      },
    });
  };

  const renderEvidencePill = (badge: string, complete: boolean) => (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 9px',
        borderRadius: '6px',
        fontSize: '11px',
        fontWeight: 600,
        backgroundColor: complete ? '#DCFCE7' : '#FEF3C7',
        color: complete ? '#15803D' : '#B45309',
      }}
    >
      {badge}
    </span>
  );

  const renderStatusPill = (st: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'Awaiting vendor': { bg: '#FEF3C7', color: '#B45309' },
      'Awaiting customer': { bg: '#FEF3C7', color: '#B45309' },
      'Evidence review': { bg: '#E0F2FE', color: '#0369A1' },
      'Decision review': { bg: '#F3E8FF', color: '#7E22CE' },
    };
    const s = map[st] || map['Evidence review'];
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Disputes</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Review opposing-party claims with balanced evidence, clear response deadlines and documented decisions.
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
            onClick={() => setOpenModal(true)}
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
            <span>Open dispute case</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Active disputes</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>14</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>9 customer–vendor · 5 delivery</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Disputed value</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>NPR 86,450</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Claimed amount · Not refund payable</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Evidence incomplete</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>6</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>4 vendor · 2 customer responses</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Response overdue</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2, marginBottom: '5px' }}>2</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Mediator follow-up needed</div>
        </div>
      </div>

      {/* Amber Policy Banner */}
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
              Decisions and financial execution are separate
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              A dispute outcome records the review decision. Any approved refund follows the Returns &amp; Refunds approval workflow.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            showToast('Policy: Mediators record neutral findings; Finance/Returns executes approved refunds.')
          }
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
          View decision policy →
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
            placeholder="Search dispute, party or order"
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
          <option>Last 30 days</option>
          <option>Last 7 days</option>
        </select>

        <select
          value={reviewFilter}
          onChange={(e) => setReviewFilter(e.target.value)}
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
          <option value="All">Review state: All</option>
          <option value="Awaiting vendor">Review state: Awaiting vendor</option>
          <option value="Awaiting customer">Review state: Awaiting customer</option>
          <option value="Evidence review">Review state: Evidence review</option>
          <option value="Decision review">Review state: Decision review</option>
        </select>

        <select
          value={evidenceFilter}
          onChange={(e) => setEvidenceFilter(e.target.value)}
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
          <option value="All">Evidence: All</option>
          <option value="Complete">Evidence: Complete</option>
          <option value="Incomplete">Evidence: Incomplete</option>
        </select>

        <select
          value={mediatorFilter}
          onChange={(e) => setMediatorFilter(e.target.value)}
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
          <option value="All">Mediator: All</option>
          <option value="Nisha Gurung">Mediator: Nisha Gurung</option>
          <option value="Anita Shrestha">Mediator: Anita Shrestha</option>
          <option value="Bikash Rai">Mediator: Bikash Rai</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setReviewFilter('All');
            setEvidenceFilter('All');
            setMediatorFilter('All');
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

      {/* Dispute Case Register Table */}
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
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Dispute case register</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            Neutral review · Both parties retain a response window
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'DISPUTE / ISSUE',
                  'OPPOSING PARTIES',
                  'LINKED ORDER / AMOUNT',
                  'EVIDENCE',
                  'RESPONSE DEADLINE',
                  'MEDIATOR',
                  'REVIEW STATUS',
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
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.issue}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.partyCustomer}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>vs {row.partyVendor}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.orderId}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.amountLabel}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>{renderEvidencePill(row.evidenceBadge, row.evidenceComplete)}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.deadlineMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.deadlineSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '12.5px', fontWeight: 500, color: '#334155' }}>
                      {row.mediator}
                    </td>
                    <td style={{ padding: '13px 18px' }}>{renderStatusPill(row.reviewStatus)}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(row.id);
                          const el = document.getElementById('dispute-case-panel');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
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
                        <FileText size={13.5} />
                        <span>Review case</span>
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
          <span>Showing 1–{filtered.length} of 14 records</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>5 per page</span>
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
              onClick={() => showToast('Showing dispute register page 1 of 3')}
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

      {/* Bottom 2-Column Dispute Detail */}
      {selected && (
        <div
          id="dispute-case-panel"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '16px',
            marginBottom: '20px',
          }}
        >
          {/* Left Card: Party claims & mediator controls */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 24px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700 }}>
              {selected.id} · {selected.shortTitle}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '14px' }}>
              Linked customer ticket: {selected.linkedTicket}
            </div>

            {/* 2 Opposing Party Boxes */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #F1F5F9',
                  borderRadius: '8px',
                  padding: '12px 14px',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  Customer · {selected.partyCustomer}
                </div>
                <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.5 }}>
                  {selected.customerStatement}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #F1F5F9',
                  borderRadius: '8px',
                  padding: '12px 14px',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  Vendor · {selected.partyVendor}
                </div>
                <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.5 }}>
                  {selected.vendorStatement}
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '14px' }}>
              {[
                { label: 'Disputed amount', value: `${selected.amountLabel} · ${selected.orderId}` },
                { label: 'Mediator / next step', value: `${selected.mediator} · ${selected.nextStep}` },
                { label: 'Response window', value: selected.responseWindow },
              ].map((m) => (
                <div
                  key={m.label}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '140px 1fr',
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

            <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.5, marginBottom: '16px' }}>
              {selected.outcomeNote}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => showToast(`Sent neutral evidence checklist reminder on ${selected.id}`)}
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
                Request evidence
              </button>
              <button
                type="button"
                onClick={() => setRecommendationModal('draft')}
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
                Draft recommendation
              </button>
              <button
                type="button"
                onClick={() => setRecommendationModal('decision')}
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
                Review decision
              </button>
            </div>
          </div>

          {/* Right Card: Evidence & case timeline */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 24px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Evidence &amp; case timeline</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '14px' }}>
              {selected.evidenceBadge} required evidence items received
            </div>

            <div style={{ marginBottom: '18px' }}>
              {selected.checklist.map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 0',
                    borderBottom: '1px solid #F1F5F9',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#0F172A', fontWeight: 500 }}>{item.label}</span>
                  <span
                    style={{
                      padding: '3px 9px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 600,
                      backgroundColor: item.pending ? '#FEF3C7' : '#DCFCE7',
                      color: item.pending ? '#B45309' : '#15803D',
                    }}
                  >
                    {item.badge}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {selected.timeline.map((ev, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingBottom: idx < selected.timeline.length - 1 ? '12px' : 0,
                    borderBottom: idx < selected.timeline.length - 1 ? '1px solid #F1F5F9' : 'none',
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
                      <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{ev.title}</div>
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

      {/* Recommendation / Decision Modal */}
      {recommendationModal && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                {recommendationModal === 'decision'
                  ? `Record review decision · ${selected.id}`
                  : `Draft recommendation · ${selected.id}`}
              </h3>
              <button
                type="button"
                onClick={() => setRecommendationModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveRecommendation}>
              <textarea
                rows={4}
                required
                placeholder="Document balanced findings referencing return policy and party evidence..."
                value={recommendationText}
                onChange={(e) => setRecommendationText(e.target.value)}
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
                  onClick={() => setRecommendationModal(null)}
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
                  Save record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Open Dispute Modal */}
      {openModal && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Open dispute case</h3>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateDispute} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Dispute issue</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Return eligibility contested"
                  value={newIssue}
                  onChange={(e) => setNewIssue(e.target.value)}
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
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Customer party</label>
                  <input
                    type="text"
                    required
                    placeholder="Customer name"
                    value={newCustomer}
                    onChange={(e) => setNewCustomer(e.target.value)}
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
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Opposing vendor</label>
                  <input
                    type="text"
                    required
                    placeholder="Vendor name"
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
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Claimed amount</label>
                <input
                  type="text"
                  placeholder="NPR 5,200"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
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
                  onClick={() => setOpenModal(false)}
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
                  Open case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
