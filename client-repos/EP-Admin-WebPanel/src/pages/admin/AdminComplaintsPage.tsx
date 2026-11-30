// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Support Management > Complaints
// Visual Source of Truth: media_1795921090580_a271a7e9.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  AlertTriangle,
  Check,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface ComplaintRecord {
  id: string;
  category: string;
  investigationTitle: string;
  complainant: string;
  complainantType: string;
  contactLine: string;
  relatedOrder: string;
  relatedVendor: string;
  productRef: string;
  severity: 'Critical' | 'High' | 'Medium';
  submitted: string;
  investigation: 'Investigating' | 'Action planned' | 'Awaiting evidence' | 'Triage';
  owner: string;
  ownerRole: string;
  dueMain: string;
  dueSub: string;
  commitmentLine: string;
  summaryBody: string;
  nextStepNote: string;
  chronology: { title: string; time: string; desc: string }[];
}

const INITIAL_COMPLAINTS: ComplaintRecord[] = [
  {
    id: 'CMP-2601031',
    category: 'Damaged appliance / safety',
    investigationTitle: 'Product-safety investigation',
    complainant: 'Ritu Shrestha',
    complainantType: 'Customer · Product',
    contactLine: 'Ritu Shrestha · Kathmandu · ri•••@gmail.com',
    relatedOrder: 'ORD-261025-1722',
    relatedVendor: 'Everest Electronics',
    productRef: 'ORD-261025-1722 · PRD-06381',
    severity: 'Critical',
    submitted: '29 Oct · 14:20',
    investigation: 'Investigating',
    owner: 'Nisha Gurung',
    ownerRole: 'Trust & Quality',
    dueMain: '01 Nov · 10:00',
    dueSub: 'Overdue by 30 m',
    commitmentLine: '01 Nov 2026, 10:00 NPT · Overdue',
    summaryBody:
      "Customer reports a cracked electric kettle and sparks on first use. Product use has been stopped. Photos show damage; the vendor's batch-quality response is still pending.",
    nextStepNote:
      'Prepared next step: obtain the batch report, record safety findings and communicate a resolution plan. Any compensation requires a separate approval.',
    chronology: [
      {
        title: 'Complaint registered',
        time: '29 Oct · 14:20',
        desc: 'Ritu submitted two photos and a safety concern. Linked to order ORD-261025-1722.',
      },
      {
        title: 'Safety triage completed',
        time: '29 Oct · 15:05',
        desc: 'Nisha advised the customer to stop using the appliance and notified the vendor.',
      },
      {
        title: 'Vendor evidence requested',
        time: '30 Oct · 11:30',
        desc: 'Everest Electronics asked to provide batch inspection and packaging records.',
      },
      {
        title: 'Follow-up sent to vendor',
        time: '31 Oct · 16:00',
        desc: 'Photos validated. Batch report remains outstanding; resolution commitment unchanged.',
      },
      {
        title: 'Resolution commitment breached',
        time: '01 Nov · 10:00',
        desc: 'Owner must update the complainant and document any revised commitment.',
      },
    ],
  },
  {
    id: 'CMP-2601033',
    category: 'Repeated missed pickups',
    investigationTitle: 'Fulfilment SLA investigation',
    complainant: 'Kathmandu Crafts',
    complainantType: 'Vendor · Service',
    contactLine: 'Kathmandu Crafts · Thamel · ops•••@ktmcrafts.com',
    relatedOrder: 'ORD-261030-1866',
    relatedVendor: 'Kathmandu Crafts',
    productRef: 'ORD-261030-1866 · VND-0042',
    severity: 'High',
    submitted: '30 Oct · 11:40',
    investigation: 'Action planned',
    owner: 'Anita Shrestha',
    ownerRole: 'Customer & Fulfilment Ops',
    dueMain: '01 Nov · 14:00',
    dueSub: 'Due in 3 h 30 m',
    commitmentLine: '01 Nov 2026, 14:00 NPT · On track',
    summaryBody:
      'Seller logged formal service complaint after two scheduled afternoon pickup windows were missed despite ready-to-ship scan.',
    nextStepNote:
      'Prepared next step: confirm dedicated hub pickup slot and waive late-dispatch seller penalty.',
    chronology: [
      {
        title: 'Complaint registered',
        time: '30 Oct · 11:40',
        desc: 'Formal seller service complaint opened with manifest timestamps.',
      },
      {
        title: 'Hub route audit completed',
        time: '31 Oct · 14:15',
        desc: 'Confirmed route capacity overflow in Ward 26; corrective dispatch plan drafted.',
      },
    ],
  },
  {
    id: 'CMP-2601036',
    category: 'Item differs from listing',
    investigationTitle: 'Catalog accuracy review',
    complainant: 'Sanjay Basnet',
    complainantType: 'Customer · Product',
    contactLine: 'Sanjay Basnet · Pokhara · sa•••@gmail.com',
    relatedOrder: 'ORD-261028-1810',
    relatedVendor: 'Dharan Textiles',
    productRef: 'ORD-261028-1810 · PRD-07924',
    severity: 'Medium',
    submitted: '31 Oct · 09:10',
    investigation: 'Awaiting evidence',
    owner: 'Bikash Rai',
    ownerRole: 'Catalog & Seller Quality',
    dueMain: '02 Nov · 16:00',
    dueSub: '1 day 5 h remaining',
    commitmentLine: '02 Nov 2026, 16:00 NPT',
    summaryBody:
      'Customer states fabric weave and GSM weight differ from listing description for festive kurta set.',
    nextStepNote: 'Prepared next step: compare fabric tag photo from seller batch sample.',
    chronology: [
      {
        title: 'Complaint registered',
        time: '31 Oct · 09:10',
        desc: 'Customer uploaded unboxing photos.',
      },
      {
        title: 'Seller batch photo requested',
        time: '31 Oct · 13:00',
        desc: 'Dharan Textiles asked to submit SKU lot tag.',
      },
    ],
  },
  {
    id: 'CMP-2601038',
    category: 'Rude delivery conduct',
    investigationTitle: 'Field conduct investigation',
    complainant: 'Neha Pandey',
    complainantType: 'Customer · Service',
    contactLine: 'Neha Pandey · Biratnagar · 98••••••519',
    relatedOrder: 'ORD-261030-1861',
    relatedVendor: 'Agent AG-0071',
    productRef: 'ORD-261030-1861 · AG-0071',
    severity: 'High',
    submitted: '31 Oct · 15:50',
    investigation: 'Investigating',
    owner: 'Prakash Karki',
    ownerRole: 'Field Operations Support',
    dueMain: '02 Nov · 12:00',
    dueSub: '1 day 1 h remaining',
    commitmentLine: '02 Nov 2026, 12:00 NPT',
    summaryBody:
      'Customer reported unprofessional phone call during doorstep handover in Biratnagar.',
    nextStepNote: 'Prepared next step: complete regional supervisor interview with AG-0071.',
    chronology: [
      {
        title: 'Complaint registered',
        time: '31 Oct · 15:50',
        desc: 'Logged via phone support desk and assigned to field operations.',
      },
    ],
  },
  {
    id: 'CMP-2601040',
    category: 'Incorrect expiry label',
    investigationTitle: 'Food & consumables compliance',
    complainant: 'Suman Bista',
    complainantType: 'Customer · Product',
    contactLine: 'Suman Bista · Bharatpur · su•••@gmail.com',
    relatedOrder: 'ORD-261031-1884',
    relatedVendor: 'Terai Organics',
    productRef: 'ORD-261031-1884 · PRD-05102',
    severity: 'High',
    submitted: '01 Nov · 08:10',
    investigation: 'Triage',
    owner: 'Nisha Gurung',
    ownerRole: 'Trust & Quality',
    dueMain: '03 Nov · 12:00',
    dueSub: '2 days 1 h remaining',
    commitmentLine: '03 Nov 2026, 12:00 NPT',
    summaryBody:
      'Outer carton sticker and inner jar stamp show conflicting best-before dates.',
    nextStepNote: 'Prepared next step: quarantine lot SKU if batch mismatch is confirmed.',
    chronology: [
      {
        title: 'Complaint registered',
        time: '01 Nov · 08:10',
        desc: 'Queued for Trust & Quality morning safety triage.',
      },
    ],
  },
  {
    id: 'CMP-2601041',
    category: 'Delayed verification appeal',
    investigationTitle: 'Onboarding SLA appeal',
    complainant: 'Bhaktapur Ceramics',
    complainantType: 'Vendor · Service',
    contactLine: 'Bhaktapur Ceramics · info•••@bktceramics.com',
    relatedOrder: 'VER-00311',
    relatedVendor: 'Bhaktapur Ceramics',
    productRef: 'VER-00311 · VND-0311',
    severity: 'Medium',
    submitted: '01 Nov · 09:30',
    investigation: 'Triage',
    owner: 'Bikash Rai',
    ownerRole: 'Vendor Support',
    dueMain: '04 Nov · 09:30',
    dueSub: '2 days 23 h remaining',
    commitmentLine: '04 Nov 2026, 09:30 NPT',
    summaryBody:
      'Seller escalated KYB document review turnaround ahead of festive pottery launch.',
    nextStepNote: 'Prepared next step: verify resubmitted PAN scan with compliance officer.',
    chronology: [
      {
        title: 'Complaint registered',
        time: '01 Nov · 09:30',
        desc: 'Linked to seller ticket VT-2601094.',
      },
    ],
  },
];

export const AdminComplaintsPage: React.FC = () => {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>(INITIAL_COMPLAINTS);
  const [selectedId, setSelectedId] = useState('CMP-2601031');
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [ownerFilter, setOwnerFilter] = useState('All');

  const [findingsModal, setFindingsModal] = useState<'findings' | 'resolution' | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [newComplainant, setNewComplainant] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newOrder, setNewOrder] = useState('');
  const [newSeverity, setNewSeverity] = useState<'Critical' | 'High' | 'Medium'>('High');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    ApiClient.get('/api/v1/admin/support/complaints')
      .then((res: any) => {
        const list = res?.complaints || res?.data?.complaints;
        if (Array.isArray(list) && list.length > 0) setComplaints(list);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (severityFilter !== 'All' && c.severity !== severityFilter) return false;
      if (ownerFilter !== 'All' && c.owner !== ownerFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !c.id.toLowerCase().includes(q) &&
          !c.category.toLowerCase().includes(q) &&
          !c.complainant.toLowerCase().includes(q) &&
          !c.relatedOrder.toLowerCase().includes(q) &&
          !c.relatedVendor.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [complaints, severityFilter, ownerFilter, searchQuery]);

  const selected = useMemo(
    () => complaints.find((c) => c.id === selectedId) || complaints[0],
    [complaints, selectedId]
  );

  const persist = (next: ComplaintRecord[]) => {
    setComplaints(next);
    ApiClient.post('/api/v1/admin/support/complaints', { complaints: next }).catch(() => {});
  };

  const handleSaveFindings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const isResolution = findingsModal === 'resolution';
    const next = complaints.map((c) =>
      c.id === selected.id
        ? {
            ...c,
            investigation: (isResolution ? 'Action planned' : 'Investigating') as ComplaintRecord['investigation'],
            chronology: [
              ...c.chronology,
              {
                title: isResolution ? 'Resolution plan proposed' : 'Investigation findings documented',
                time: '01 Nov · 10:30',
                desc: noteInput.trim(),
              },
            ],
          }
        : c
    );
    persist(next);
    setNoteInput('');
    setFindingsModal(null);
    showToast(
      isResolution
        ? `Proposed resolution plan recorded on ${selected.id}`
        : `Documented investigation findings on ${selected.id}`
    );
  };

  const handleRegisterComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComplainant.trim() || !newCategory.trim()) return;
    const nextId = `CMP-26010${42 + complaints.length}`;
    const created: ComplaintRecord = {
      id: nextId,
      category: newCategory.trim(),
      investigationTitle: 'Formal complaint investigation',
      complainant: newComplainant.trim(),
      complainantType: 'Customer · Product',
      contactLine: `${newComplainant.trim()} · Kathmandu · Masked contact`,
      relatedOrder: newOrder.trim() || 'ORD-261101-1950',
      relatedVendor: 'Everest Marketplace Seller',
      productRef: newOrder.trim() || 'ORD-261101-1950',
      severity: newSeverity,
      submitted: '01 Nov · 10:30',
      investigation: 'Triage',
      owner: 'Nisha Gurung',
      ownerRole: 'Trust & Quality',
      dueMain: '03 Nov · 10:30',
      dueSub: '2 days remaining',
      commitmentLine: '03 Nov 2026, 10:30 NPT',
      summaryBody: `Formal complaint registered: ${newCategory.trim()}.`,
      nextStepNote: 'Prepared next step: complete initial severity triage and request supporting evidence.',
      chronology: [
        {
          title: 'Complaint registered',
          time: '01 Nov · 10:30',
          desc: `Registered for ${newComplainant.trim()} under Trust & Quality register.`,
        },
      ],
    };
    persist([created, ...complaints]);
    setSelectedId(nextId);
    setRegisterModalOpen(false);
    setNewComplainant('');
    setNewCategory('');
    setNewOrder('');
    showToast(`Registered formal complaint ${nextId}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-formal-complaints-nov-2026',
      title: 'Everest Pasal — Formal Complaint Register',
      subtitle: 'Reference time · 01 Nov 2026, 10:30 NPT',
      docReference: 'SUP-CMP-20261101',
      headers: ['Complaint ID', 'Category', 'Complainant', 'Related Order / Vendor', 'Severity', 'Submitted', 'Investigation', 'Owner', 'Resolution Due'],
      rows: filtered.map((c) => [
        c.id,
        c.category,
        `${c.complainant} (${c.complainantType})`,
        `${c.relatedOrder} · ${c.relatedVendor}`,
        c.severity,
        c.submitted,
        c.investigation,
        c.owner,
        `${c.dueMain} (${c.dueSub})`,
      ]),
      totals: {
        'Active Complaints': '23 (16 product · 7 service)',
        'Under Investigation': '12',
        'Resolution Overdue': '3',
        'Closed This Month': '2',
      },
    });
  };

  const renderSeverity = (sev: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Critical: { bg: '#FEE2E2', color: '#B91C1C' },
      High: { bg: '#FEE2E2', color: '#B91C1C' },
      Medium: { bg: '#FEF3C7', color: '#B45309' },
    };
    const s = map[sev] || map.Medium;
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
        {sev}
      </span>
    );
  };

  const renderInvestigation = (inv: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Investigating: { bg: '#E0F2FE', color: '#0369A1' },
      'Action planned': { bg: '#F3E8FF', color: '#7E22CE' },
      'Awaiting evidence': { bg: '#FEF3C7', color: '#B45309' },
      Triage: { bg: '#F1F5F9', color: '#475569' },
    };
    const s = map[inv] || map.Triage;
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
        {inv}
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Complaints</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Investigate formal service and product complaints, document findings and track resolution commitments.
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
            onClick={() => setRegisterModalOpen(true)}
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
            <span>Register complaint</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Active complaints</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>23</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>16 product · 7 service</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Under investigation</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>12</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Evidence collection in progress</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Resolution overdue</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2, marginBottom: '5px' }}>3</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Requires owner intervention</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Closed this month</div>
          <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.2, marginBottom: '5px' }}>2</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>01 Nov · 00:00–10:30 NPT</div>
        </div>
      </div>

      {/* Filter Bar (above pink alert banner matching visual spec) */}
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
            placeholder="Search complaint or complainant"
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
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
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
          <option value="All">Severity: All</option>
          <option value="Critical">Severity: Critical</option>
          <option value="High">Severity: High</option>
          <option value="Medium">Severity: Medium</option>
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
          <option>State: Active</option>
          <option>State: All</option>
        </select>

        <select
          value={ownerFilter}
          onChange={(e) => setOwnerFilter(e.target.value)}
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
          <option value="All">Owner: All</option>
          <option value="Nisha Gurung">Owner: Nisha Gurung</option>
          <option value="Anita Shrestha">Owner: Anita Shrestha</option>
          <option value="Bikash Rai">Owner: Bikash Rai</option>
          <option value="Prakash Karki">Owner: Prakash Karki</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setSeverityFilter('All');
            setOwnerFilter('All');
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

      {/* Critical Overdue Alert Banner */}
      <div
        style={{
          backgroundColor: '#FEF2F2',
          border: '1px solid #FECACA',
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
          <AlertTriangle size={17} color="#DC2626" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
              CMP-2601031 is past its promised resolution date
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
              A product-safety allegation requires a documented investigation and a customer update. Do not close it as a routine enquiry.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedId('CMP-2601031');
            const el = document.getElementById('complaint-detail-panel');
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
          Review complaint →
        </button>
      </div>

      {/* Formal Complaint Register Table */}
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
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Formal complaint register</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            Selected: {selected.id} · Resolution due, not first-response SLA
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
                {[
                  'COMPLAINT / CATEGORY',
                  'COMPLAINANT / TYPE',
                  'RELATED ORDER / VENDOR',
                  'SEVERITY',
                  'SUBMITTED',
                  'INVESTIGATION',
                  'OWNER',
                  'RESOLUTION DUE',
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
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.category}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.complainant}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.complainantType}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{row.relatedOrder}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{row.relatedVendor}</div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>{renderSeverity(row.severity)}</td>
                    <td style={{ padding: '13px 18px', fontSize: '12px', color: '#334155', fontWeight: 500 }}>
                      {row.submitted}
                    </td>
                    <td style={{ padding: '13px 18px' }}>{renderInvestigation(row.investigation)}</td>
                    <td style={{ padding: '13px 18px', fontSize: '12.5px', color: '#334155', fontWeight: 500 }}>
                      {row.owner}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.dueMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{row.dueSub}</div>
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
          <span>Showing 1–{filtered.length} of 23 records</span>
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
            <span>of 4</span>
            <button
              type="button"
              onClick={() => showToast('Showing formal complaint register page 1 of 4')}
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

      {/* Bottom 2-Column Investigation Cards */}
      {selected && (
        <div
          id="complaint-detail-panel"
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700 }}>
                  {selected.id} · {selected.investigationTitle}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{selected.contactLine}</div>
              </div>
              <button
                type="button"
                onClick={() => showToast(`Opened full investigation dossier for ${selected.id}`)}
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
                View full complaint →
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
              {renderSeverity(`${selected.severity} severity`.replace('Critical severity', 'Critical') === 'Critical' ? 'Critical' : selected.severity)}
              {renderInvestigation(selected.investigation)}
            </div>

            <div style={{ fontSize: '12.5px', color: '#1E293B', lineHeight: 1.55, marginBottom: '16px' }}>
              {selected.summaryBody}
            </div>

            <div style={{ borderTop: '1px solid #F1F5F9', marginBottom: '14px' }}>
              {[
                { label: 'Related record', value: selected.productRef },
                { label: 'Accountable owner', value: `${selected.owner} · ${selected.ownerRole}` },
                { label: 'Resolution commitment', value: selected.commitmentLine },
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

            <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.5, marginBottom: '16px' }}>
              {selected.nextStepNote}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setFindingsModal('findings')}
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
                Record findings
              </button>
              <button
                type="button"
                onClick={() => showToast(`Evidence request reminder sent for ${selected.id}`)}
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
                Request evidence
              </button>
              <button
                type="button"
                onClick={() => setFindingsModal('resolution')}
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
                Propose resolution
              </button>
            </div>
          </div>

          {/* Right Card: Investigation chronology */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 24px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Investigation chronology</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
              Formal complaint record · Not a routine ticket reply thread
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {selected.chronology.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingBottom: idx < selected.chronology.length - 1 ? '14px' : 0,
                    borderBottom: idx < selected.chronology.length - 1 ? '1px solid #F1F5F9' : 'none',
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
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{item.title}</div>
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

      {/* Findings / Resolution Modal */}
      {findingsModal && (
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
                {findingsModal === 'resolution' ? `Propose resolution · ${selected.id}` : `Record findings · ${selected.id}`}
              </h3>
              <button
                type="button"
                onClick={() => setFindingsModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveFindings}>
              <textarea
                rows={4}
                required
                placeholder={
                  findingsModal === 'resolution'
                    ? 'Document customer update and proposed corrective resolution...'
                    : 'Document batch inspection findings, safety notes or vendor evidence...'
                }
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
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
                  onClick={() => setFindingsModal(null)}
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
                  Save to chronology
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Complaint Modal */}
      {registerModalOpen && (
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Register formal complaint</h3>
              <button
                type="button"
                onClick={() => setRegisterModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRegisterComplaint} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Complainant</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ritu Shrestha"
                  value={newComplainant}
                  onChange={(e) => setNewComplainant(e.target.value)}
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Category / allegation</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Damaged appliance / safety"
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Related order</label>
                  <input
                    type="text"
                    placeholder="ORD-261101-1950"
                    value={newOrder}
                    onChange={(e) => setNewOrder(e.target.value)}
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
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Severity</label>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as any)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '12.5px',
                    }}
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setRegisterModalOpen(false)}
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
                  Register complaint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
