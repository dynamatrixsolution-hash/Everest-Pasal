// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Support Management > Support History
// Visual Source of Truth: media_1795921090582_03e09af1.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  History,
  Eye,
  Check,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface ClosedCaseRecord {
  id: string;
  linkedRecord: string;
  linkedDisplay: string;
  stakeholder: string;
  stakeholderType: string;
  recordGroup: 'Customer' | 'Field agent' | 'Vendor' | 'Dispute' | 'Complaint';
  category: string;
  outcomeBadge: string;
  outcomePurple?: boolean;
  handledBy: string;
  handlerRole: string;
  duration: string;
  closedTime: string;
  closedSub: string;
  summaryTitle: string;
  outcomeFull: string;
  narrative: string;
  timeline: { title: string; time: string; desc: string }[];
}

const INITIAL_HISTORY: ClosedCaseRecord[] = [
  {
    id: 'CT-2601082',
    linkedRecord: 'ORD-261029-1831',
    linkedDisplay: 'ORD-261029-1831 · Kathmandu Crafts',
    stakeholder: 'Alina Shakya',
    stakeholderType: 'Customer',
    recordGroup: 'Customer',
    category: 'Order',
    outcomeBadge: 'Address corrected',
    handledBy: 'Anita Shrestha',
    handlerRole: 'Customer support',
    duration: '1 h 15 m',
    closedTime: '01 Nov · 10:10',
    closedSub: 'Closed',
    summaryTitle: 'Order address correction · Alina Shakya',
    outcomeFull: '1 h 15 m · Delivery address corrected',
    narrative:
      'Customer confirmed the corrected address before dispatch. No refund, payment or stock adjustment was required.',
    timeline: [
      {
        title: 'Customer ticket created',
        time: '01 Nov · 08:55',
        desc: 'Alina Shakya requested an address change through the in-app support form.',
      },
      {
        title: 'Assigned to Anita Shrestha',
        time: '01 Nov · 09:05',
        desc: 'Support lead assigned the order enquiry. First response sent at 09:10.',
      },
      {
        title: 'Address confirmation recorded',
        time: '01 Nov · 09:40',
        desc: 'Customer confirmed the ward and delivery landmark; dispatch team notified.',
      },
      {
        title: 'Resolved and closed by Anita',
        time: '01 Nov · 10:10',
        desc: 'Outcome: address corrected. Public confirmation delivered; audit record retained.',
      },
    ],
  },
  {
    id: 'AT-2601085',
    linkedRecord: 'TASK-1031-094',
    linkedDisplay: 'TASK-1031-094 · Pokhara Hub',
    stakeholder: 'Nabin Rana · AG-0058',
    stakeholderType: 'Field agent · Pokhara',
    recordGroup: 'Field agent',
    category: 'Assignment',
    outcomeBadge: 'Task reassigned',
    handledBy: 'Prakash Karki',
    handlerRole: 'Field operations support',
    duration: '42 min',
    closedTime: '01 Nov · 09:50',
    closedSub: 'Resolved',
    summaryTitle: 'Scooter breakdown task handoff · Nabin Rana',
    outcomeFull: '42 min · Task reassigned to backup rider',
    narrative:
      'Active parcel pickup transferred to AG-0061 at Lakeside hub without breaching customer delivery window.',
    timeline: [
      {
        title: 'Field ticket opened',
        time: '01 Nov · 09:08',
        desc: 'Nabin reported puncture en route to pickup.',
      },
      {
        title: 'Reassigned and closed by Prakash',
        time: '01 Nov · 09:50',
        desc: 'Backup rider confirmed parcel scan; audit log sealed.',
      },
    ],
  },
  {
    id: 'VT-2601083',
    linkedRecord: 'PRD-08013',
    linkedDisplay: 'PRD-08013 · Terai Organics',
    stakeholder: 'Terai Organics',
    stakeholderType: 'Vendor · VND-0163',
    recordGroup: 'Vendor',
    category: 'Inventory',
    outcomeBadge: 'Stock sync restored',
    handledBy: 'Bikash Rai',
    handlerRole: 'Vendor support',
    duration: '3 h 20 m',
    closedTime: '01 Nov · 09:30',
    closedSub: 'Closed',
    summaryTitle: 'Expired cart reservation release · Terai Organics',
    outcomeFull: '3 h 20 m · Stock sync restored',
    narrative:
      'Stale checkout locks cleared and inventory count reconciled with Bharatpur warehouse feed.',
    timeline: [
      {
        title: 'Seller enquiry logged',
        time: '01 Nov · 06:10',
        desc: 'Reported 18 units stuck in reserved state.',
      },
      {
        title: 'Closed by Bikash Rai',
        time: '01 Nov · 09:30',
        desc: 'Seller confirmed live storefront availability.',
      },
    ],
  },
  {
    id: 'DSP-2601015',
    linkedRecord: 'ORD-261022-1640',
    linkedDisplay: 'ORD-261022-1640 · Dharan Textiles',
    stakeholder: 'Manisha Rai vs Dharan Textiles',
    stakeholderType: 'Customer / Vendor',
    recordGroup: 'Dispute',
    category: 'Return dispute',
    outcomeBadge: 'Decision recorded',
    outcomePurple: true,
    handledBy: 'Nisha Gurung',
    handlerRole: 'Trust & Quality',
    duration: '2 d 4 h',
    closedTime: '31 Oct · 17:45',
    closedSub: 'Closed · No payment action',
    summaryTitle: 'Out-of-window return claim · DSP-2601015',
    outcomeFull: '2 d 4 h · Decision recorded (claim declined)',
    narrative:
      'Return request was submitted 14 days post-delivery with altered garment tags. Neutral decision shared with both parties.',
    timeline: [
      {
        title: 'Evidence review completed',
        time: '31 Oct · 16:00',
        desc: 'Verified delivery timestamp and tag photos.',
      },
      {
        title: 'Decision recorded by Nisha',
        time: '31 Oct · 17:45',
        desc: 'Closed with zero financial adjustment.',
      },
    ],
  },
  {
    id: 'CMP-2601027',
    linkedRecord: 'ORD-261023-1680',
    linkedDisplay: 'ORD-261023-1680 · Valley Grocers',
    stakeholder: 'Raj Karki',
    stakeholderType: 'Customer',
    recordGroup: 'Complaint',
    category: 'Service',
    outcomeBadge: 'Corrective action',
    handledBy: 'Nisha Gurung',
    handlerRole: 'Trust & Quality',
    duration: '1 d 6 h',
    closedTime: '31 Oct · 16:20',
    closedSub: 'Closed',
    summaryTitle: 'Cold-chain packaging complaint · Raj Karki',
    outcomeFull: '1 d 6 h · Corrective action documented',
    narrative:
      'Hub insulated liner SOP updated and seller packaging audit completed; customer acknowledged formal closure.',
    timeline: [
      {
        title: 'Corrective SOP verified',
        time: '31 Oct · 16:20',
        desc: 'Formal complaint closed with audit sign-off.',
      },
    ],
  },
  {
    id: 'CT-2601076',
    linkedRecord: 'ORD-261027-1796',
    linkedDisplay: 'ORD-261027-1796 · Everest Electronics',
    stakeholder: 'Sabina Poudel',
    stakeholderType: 'Customer',
    recordGroup: 'Customer',
    category: 'Payment',
    outcomeBadge: 'Charge clarified',
    handledBy: 'Anita Shrestha',
    handlerRole: 'Customer support',
    duration: '2 h 10 m',
    closedTime: '31 Oct · 15:40',
    closedSub: 'Resolved',
    summaryTitle: 'Card pre-authorization enquiry · Sabina Poudel',
    outcomeFull: '2 h 10 m · Charge clarified',
    narrative:
      'Shared gateway reversal reference confirming failed first attempt was voided automatically.',
    timeline: [
      {
        title: 'Gateway trace shared',
        time: '31 Oct · 15:40',
        desc: 'Customer confirmed bank SMS reversal.',
      },
    ],
  },
  {
    id: 'VT-2601074',
    linkedRecord: 'VER-00294',
    linkedDisplay: 'VER-00294 · Patan Metalworks',
    stakeholder: 'Patan Metalworks',
    stakeholderType: 'Vendor · VND-0294',
    recordGroup: 'Vendor',
    category: 'Verification',
    outcomeBadge: 'Documents verified',
    handledBy: 'Bikash Rai',
    handlerRole: 'Vendor support',
    duration: '8 h 45 m',
    closedTime: '31 Oct · 14:15',
    closedSub: 'Closed',
    summaryTitle: 'VAT & cottage industry certificate check · Patan Metalworks',
    outcomeFull: '8 h 45 m · Documents verified',
    narrative:
      'All KYB registration certificates verified and storefront badge activated.',
    timeline: [
      {
        title: 'KYB approved & ticket closed',
        time: '31 Oct · 14:15',
        desc: 'Verification record VER-00294 marked complete.',
      },
    ],
  },
  {
    id: 'AT-2601072',
    linkedRecord: 'EARN-261030-066',
    linkedDisplay: 'EARN-261030-066 · Bhaktapur Hub',
    stakeholder: 'Bina Thapa · AG-0066',
    stakeholderType: 'Field agent · Bhaktapur',
    recordGroup: 'Field agent',
    category: 'Earnings',
    outcomeBadge: 'Breakdown explained',
    handledBy: 'Prakash Karki',
    handlerRole: 'Field operations support',
    duration: '1 h 50 m',
    closedTime: '31 Oct · 12:30',
    closedSub: 'Closed',
    summaryTitle: 'Distance slab payout query · Bina Thapa',
    outcomeFull: '1 h 50 m · Breakdown explained',
    narrative:
      'Provided per-kilometer Bhaktapur ring-road slab calculation; agent confirmed payout statement.',
    timeline: [
      {
        title: 'Closed by Prakash Karki',
        time: '31 Oct · 12:30',
        desc: 'Statement breakdown acknowledged in rider app.',
      },
    ],
  },
];

export const AdminSupportHistoryPage: React.FC = () => {
  const { navigate } = useRouter();

  const [cases, setCases] = useState<ClosedCaseRecord[]>(INITIAL_HISTORY);
  const [selectedId, setSelectedId] = useState('CT-2601082');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [handlerFilter, setHandlerFilter] = useState('All');

  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [fullRecordModal, setFullRecordModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/support/history')
      .then((res: any) => {
        const list = res?.cases || res?.data?.cases;
        if (Array.isArray(list) && list.length > 0) setCases(list);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return cases.filter((c) => {
      if (typeFilter !== 'All' && c.recordGroup !== typeFilter) return false;
      if (handlerFilter !== 'All' && c.handledBy !== handlerFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !c.id.toLowerCase().includes(q) &&
          !c.linkedRecord.toLowerCase().includes(q) &&
          !c.stakeholder.toLowerCase().includes(q) &&
          !c.handledBy.toLowerCase().includes(q) &&
          !c.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [cases, typeFilter, handlerFilter, searchQuery]);

  const selected = useMemo(
    () => cases.find((c) => c.id === selectedId) || cases[0],
    [cases, selectedId]
  );

  const handleExportAll = () => {
    openExportDialog({
      filename: 'everest-pasal-support-history-nov-2026',
      title: 'Everest Pasal — Closed Support Case History & Audit Trail',
      subtitle: '05 Oct–01 Nov 2026 · Read-only immutable history snapshot',
      docReference: 'SUP-HIS-20261101',
      headers: ['Case ID', 'Linked Record', 'Stakeholder', 'Category', 'Closure Outcome', 'Handled By', 'Duration', 'Closed Timestamp'],
      rows: filtered.map((c) => [
        c.id,
        c.linkedRecord,
        `${c.stakeholder} (${c.stakeholderType})`,
        c.category,
        c.outcomeBadge,
        c.handledBy,
        c.duration,
        `${c.closedTime} (${c.closedSub})`,
      ]),
      totals: {
        'Resolved / Closed (28d)': '604',
        'Median Resolution': '6 h 24 m',
        'Closed Within SLA': '96.5% (583 / 604)',
        'Reopened in Period': '18 (3.0%)',
      },
    });
  };

  const handleExportSingle = () => {
    openExportDialog({
      filename: `everest-pasal-case-${selected.id.toLowerCase()}`,
      title: `Closed Support Record — ${selected.id}`,
      subtitle: `${selected.summaryTitle} · Closed ${selected.closedTime} NPT`,
      docReference: selected.id,
      headers: ['Timestamp (NPT)', 'Activity', 'Audit Details'],
      rows: selected.timeline.map((t) => [t.time, t.title, t.desc]),
      totals: {
        'Case ID': selected.id,
        'Linked Record': selected.linkedDisplay,
        'Handled By': `${selected.handledBy} (${selected.handlerRole})`,
        'Resolution / Outcome': selected.outcomeFull,
      },
    });
  };

  const handleRequestReopen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenReason.trim()) return;
    ApiClient.post('/api/v1/admin/support/history/action', {
      caseId: selected.id,
      reason: reopenReason.trim(),
    }).catch(() => {});
    setReopenReason('');
    setReopenModalOpen(false);
    showToast(`Submitted reopen review request for ${selected.id} (historical record unchanged)`);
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Support History</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Review closed support cases, recorded outcomes and the audit trail of customer, vendor and agent actions.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={handleExportAll}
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
            <span>Export history</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/audits')}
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
            <History size={14} />
            <span>View audit log</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Resolved / closed</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>604</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>05 Oct–01 Nov · Last 28 days</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Median resolution</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>6 h 24 m</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>From creation to resolution</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Closed within SLA</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>96.5%</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>583 of 604 resolved cases</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Reopened in period</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>18</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>3.0% of resolved cases</div>
        </div>
      </div>

      {/* Read-Only Records Info Strip */}
      <div
        style={{
          backgroundColor: '#F0F7FF',
          border: '1px solid #DBEAFE',
          borderRadius: '10px',
          padding: '11px 16px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            padding: '3.5px 10px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 700,
            backgroundColor: '#DBEAFE',
            color: '#0B4EA2',
          }}
        >
          Read-only records
        </span>
        <span style={{ fontSize: '11.5px', color: '#475569' }}>
          History preserves who did what and when. &quot;Request reopen&quot; is a review affordance only and does not modify any live record.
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
            placeholder="Search case, order or handler"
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
          <option>05 Oct–01 Nov 2026</option>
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
          <option value="All">Type: All</option>
          <option value="Customer">Type: Customer</option>
          <option value="Vendor">Type: Vendor</option>
          <option value="Field agent">Type: Field agent</option>
          <option value="Dispute">Type: Dispute</option>
          <option value="Complaint">Type: Complaint</option>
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
          <option>Outcome: All</option>
          <option>Outcome: Resolved within SLA</option>
        </select>

        <select
          value={handlerFilter}
          onChange={(e) => setHandlerFilter(e.target.value)}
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
          <option value="All">Handled by: All</option>
          <option value="Anita Shrestha">Handled by: Anita Shrestha</option>
          <option value="Prakash Karki">Handled by: Prakash Karki</option>
          <option value="Bikash Rai">Handled by: Bikash Rai</option>
          <option value="Nisha Gurung">Handled by: Nisha Gurung</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setTypeFilter('All');
            setHandlerFilter('All');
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

      {/* Closed Case History Table */}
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
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Resolved &amp; closed case history</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>Newest closed first · All timestamps in NPT</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'CASE / LINKED RECORD',
                  'STAKEHOLDER / TYPE',
                  'CATEGORY',
                  'CLOSURE OUTCOME',
                  'HANDLED BY',
                  'RESOLUTION DURATION',
                  'CLOSED TIMESTAMP',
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
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.linkedRecord}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.stakeholder}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.stakeholderType}</div>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '12.5px', color: '#334155', fontWeight: 500 }}>
                      {row.category}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: row.outcomePurple ? '#F3E8FF' : '#DCFCE7',
                          color: row.outcomePurple ? '#7E22CE' : '#15803D',
                        }}
                      >
                        {row.outcomeBadge}
                      </span>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '12.5px', color: '#334155', fontWeight: 500 }}>
                      {row.handledBy}
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '12px', color: '#334155', fontWeight: 500 }}>
                      {row.duration}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.closedTime}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.closedSub}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(row.id);
                          const el = document.getElementById('history-record-panel');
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
                        <Eye size={13.5} />
                        <span>View history</span>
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
          <span>Showing 1–{filtered.length} of 604 records</span>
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
            <span>of 76</span>
            <button
              type="button"
              onClick={() => showToast('Viewing newest closed records (Page 1 of 76)')}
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

      {/* Bottom 2-Column Closed Snapshot & Timeline */}
      {selected && (
        <div
          id="history-record-panel"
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
            <div style={{ fontSize: '14px', fontWeight: 700 }}>{selected.id} · Closed record</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '12px' }}>
              {selected.summaryTitle}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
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
                Closed
              </span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                Immutable history snapshot · {selected.closedTime.replace(' · ', ', ')} NPT
              </span>
            </div>

            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '14px' }}>
              {[
                { label: 'Linked order', value: selected.linkedDisplay },
                { label: 'Handled by', value: `${selected.handledBy} · ${selected.handlerRole}` },
                { label: 'Resolution / outcome', value: selected.outcomeFull },
              ].map((m) => (
                <div
                  key={m.label}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '145px 1fr',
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
              {selected.narrative}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setFullRecordModal(true)}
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
                View complete record
              </button>
              <button
                type="button"
                onClick={handleExportSingle}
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
                Export record
              </button>
              <button
                type="button"
                onClick={() => setReopenModalOpen(true)}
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
                Request reopen
              </button>
            </div>
          </div>

          {/* Right Card: Recorded activity timeline */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 24px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Recorded activity timeline</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              Actor, action and timestamp are retained for audit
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
                    paddingBottom: idx < selected.timeline.length - 1 ? '14px' : 0,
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

      {/* View Complete Record Modal */}
      {fullRecordModal && (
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
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '500px', padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                Immutable Archive · {selected.id}
              </h3>
              <button
                type="button"
                onClick={() => setFullRecordModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 12px 0' }}>
              {selected.summaryTitle} · Linked: {selected.linkedDisplay}
            </p>
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '12px 14px',
                fontSize: '12px',
                lineHeight: 1.55,
                marginBottom: '14px',
              }}
            >
              {selected.narrative}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setFullRecordModal(false)}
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
                Close preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Reopen Modal */}
      {reopenModalOpen && (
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
                Request reopen review · {selected.id}
              </h3>
              <button
                type="button"
                onClick={() => setReopenModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '11.5px', color: '#64748B', margin: '0 0 12px 0' }}>
              Closed records remain read-only. Submitting a reopen request notifies a support lead to create a linked follow-up ticket if approved.
            </p>
            <form onSubmit={handleRequestReopen}>
              <textarea
                rows={3}
                required
                placeholder="State reason for reopen review..."
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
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
                  onClick={() => setReopenModalOpen(false)}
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
                  Submit review request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
