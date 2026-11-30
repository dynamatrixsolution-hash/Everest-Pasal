// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Finance & Settlements > Payout Requests
// Visual Source of Truth: media_1795836299979_1a172c48.jpg & media_1795836299970_336f4338.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  ArrowRight,
  Plus,
  Calendar,
  SlidersHorizontal,
  Info,
  Eye,
  Edit3,
  FileText,
  Settings,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface CyclePayoutRequestRow {
  requestId: string;
  submittedAt: string;
  partnerName: string;
  partnerCode: string;
  partnerType: 'Vendor' | 'Agent' | 'Influencer' | string;
  settlementCycle: string;
  amountRequested: number;
  paymentMethod: string;
  accountStatus: string;
  status: 'Awaiting approval' | 'Approved' | 'Returned' | 'Draft' | string;
}

interface OpenPayoutRequestRow {
  requestId: string;
  submittedAt: string;
  recipientName: string;
  recipientType: string;
  recipientCode: string;
  availableBalance: number;
  availableNote: string;
  requestedAmount: number;
  method: string;
  methodDetail: string;
  verification: string;
  lifecycleStatus: string;
}

const formatSouthAsianNPR = (num: number): string => `NPR ${num.toLocaleString('en-IN')}`;

const INITIAL_CYCLE_REQUESTS: CyclePayoutRequestRow[] = [
  { requestId: 'PAY-1048', submittedAt: '01 Nov 2026 · 09:45', partnerName: 'Himalayan Traders', partnerCode: 'V-101', partnerType: 'Vendor', settlementCycle: '16–31 Oct 2026', amountRequested: 216000, paymentMethod: 'Bank transfer', accountStatus: 'Verified account', status: 'Awaiting approval' },
  { requestId: 'PAY-1047', submittedAt: '01 Nov 2026 · 09:35', partnerName: 'Kathmandu Electronics', partnerCode: 'V-102', partnerType: 'Vendor', settlementCycle: '16–31 Oct 2026', amountRequested: 162000, paymentMethod: 'Bank transfer', accountStatus: 'Verified account', status: 'Awaiting approval' },
  { requestId: 'PAY-1046', submittedAt: '01 Nov 2026 · 09:25', partnerName: 'Suman Karki', partnerCode: 'AG-021', partnerType: 'Agent', settlementCycle: '16–31 Oct 2026', amountRequested: 36000, paymentMethod: 'Bank transfer', accountStatus: 'Verified account', status: 'Awaiting approval' },
  { requestId: 'PAY-1045', submittedAt: '01 Nov 2026 · 09:15', partnerName: 'Mina Rai', partnerCode: 'IN-011', partnerType: 'Influencer', settlementCycle: '16–31 Oct 2026', amountRequested: 16200, paymentMethod: 'Bank transfer', accountStatus: 'Verified account', status: 'Awaiting approval' },
  { requestId: 'PAY-1044', submittedAt: '31 Oct 2026 · 15:20', partnerName: 'Pokhara Handicrafts', partnerCode: 'V-103', partnerType: 'Vendor', settlementCycle: '16–31 Oct 2026', amountRequested: 135000, paymentMethod: 'Bank transfer', accountStatus: 'Verified account', status: 'Approved' },
  { requestId: 'PAY-1043', submittedAt: '31 Oct 2026 · 15:20', partnerName: 'Anita Shah', partnerCode: 'AG-022', partnerType: 'Agent', settlementCycle: '16–31 Oct 2026', amountRequested: 28800, paymentMethod: 'Bank transfer', accountStatus: 'Verified account', status: 'Approved' },
  { requestId: 'PAY-1042', submittedAt: '31 Oct 2026 · 15:20', partnerName: 'Rohan Shrestha', partnerCode: 'IN-012', partnerType: 'Influencer', settlementCycle: '16–31 Oct 2026', amountRequested: 12960, paymentMethod: 'Bank transfer', accountStatus: 'Account mismatch', status: 'Returned' },
  { requestId: 'PAY-1041', submittedAt: '31 Oct 2026 · 15:20', partnerName: 'Puja Adhikari', partnerCode: 'IN-013', partnerType: 'Influencer', settlementCycle: '16–31 Oct 2026', amountRequested: 10800, paymentMethod: 'Bank transfer', accountStatus: 'Verified account', status: 'Draft' },
];

const INITIAL_OPEN_REQUESTS: OpenPayoutRequestRow[] = [
  { requestId: 'PR-1101', submittedAt: '01 Nov · 09:10', recipientName: 'Himalayan Home', recipientType: 'Vendor', recipientCode: 'VN-014', availableBalance: 440000, availableNote: '', requestedAmount: 180000, method: 'Bank transfer', methodDetail: 'Nabil · ••2031', verification: 'Verified', lifecycleStatus: 'Awaiting approval' },
  { requestId: 'PR-1102', submittedAt: '01 Nov · 09:00', recipientName: 'Himalayan Home', recipientType: 'Vendor', recipientCode: 'VN-014', availableBalance: 440000, availableNote: 'Shared with PR-1101', requestedAmount: 100000, method: 'Bank transfer', methodDetail: 'Nabil · ••2031', verification: 'Verified', lifecycleStatus: 'High-value review' },
  { requestId: 'PR-1103', submittedAt: '31 Oct · 18:10', recipientName: 'Bhaktapur Textiles', recipientType: 'Vendor', recipientCode: 'VN-032', availableBalance: 40000, availableNote: '', requestedAmount: 40000, method: 'Bank transfer', methodDetail: 'NIC Asia · ••4178', verification: 'Verified', lifecycleStatus: 'Awaiting approval' },
  { requestId: 'PR-1106', submittedAt: '31 Oct · 17:40', recipientName: 'Asha Gurung', recipientType: 'Agent', recipientCode: 'AG-021', availableBalance: 28000, availableNote: '', requestedAmount: 20000, method: 'Bank transfer', methodDetail: 'Global IME · ••9014', verification: 'Mismatch', lifecycleStatus: 'Verification hold' },
  { requestId: 'PR-1104', submittedAt: '31 Oct · 17:15', recipientName: 'Suman Karki', recipientType: 'Agent', recipientCode: 'AG-034', availableBalance: 12000, availableNote: '', requestedAmount: 10000, method: 'eSewa', methodDetail: '98••••••42', verification: 'Verified', lifecycleStatus: 'Awaiting approval' },
  { requestId: 'PR-1105', submittedAt: '31 Oct · 16:55', recipientName: 'Nisha Lama', recipientType: 'Influencer', recipientCode: 'INF-012', availableBalance: 10000, availableNote: '', requestedAmount: 10000, method: 'Bank transfer', methodDetail: 'NMB · ••6028', verification: 'Verified', lifecycleStatus: 'Awaiting approval' },
];

export const AdminPayoutRequestsPage: React.FC = () => {
  const [viewVariant, setViewVariant] = useState<'register' | 'open'>('register');
  const [cycleRequests, setCycleRequests] = useState<CyclePayoutRequestRow[]>(INITIAL_CYCLE_REQUESTS);
  const [openRequests, setOpenRequests] = useState<OpenPayoutRequestRow[]>(INITIAL_OPEN_REQUESTS);

  const [regTab, setRegTab] = useState<'all' | 'awaiting' | 'approved' | 'returned' | 'draft'>('all');
  const [openTab, setOpenTab] = useState<'all' | 'awaiting' | 'high' | 'hold'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [typeFilter, setTypeFilter] = useState('All partner types');

  const [createOpen, setCreateOpen] = useState(false);
  const [partnerName, setPartnerName] = useState('Bhatta Home & Living');
  const [partnerType, setPartnerType] = useState('Vendor');
  const [amountRequested, setAmountRequested] = useState('108000');
  const [paymentMethod, setPaymentMethod] = useState('Bank transfer');

  const [inspectorRow, setInspectorRow] = useState<CyclePayoutRequestRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/finance/payout-requests');
      const payload = res?.data || res;
      if (Array.isArray(payload?.cycleRequests) && payload.cycleRequests.length > 0) setCycleRequests(payload.cycleRequests);
      if (Array.isArray(payload?.openRequests) && payload.openRequests.length > 0) setOpenRequests(payload.openRequests);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredCycleRows = useMemo(() => {
    return cycleRequests.filter((r) => {
      if (regTab === 'awaiting' && r.status !== 'Awaiting approval') return false;
      if (regTab === 'approved' && r.status !== 'Approved') return false;
      if (regTab === 'returned' && r.status !== 'Returned') return false;
      if (regTab === 'draft' && r.status !== 'Draft') return false;
      if (statusFilter !== 'All statuses' && r.status !== statusFilter) return false;
      if (typeFilter !== 'All partner types' && r.partnerType !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.requestId.toLowerCase().includes(q) && !r.partnerName.toLowerCase().includes(q) && !r.partnerCode.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [cycleRequests, regTab, statusFilter, typeFilter, searchQuery]);

  const filteredOpenRows = useMemo(() => {
    return openRequests.filter((r) => {
      if (openTab === 'awaiting' && r.lifecycleStatus !== 'Awaiting approval') return false;
      if (openTab === 'high' && r.lifecycleStatus !== 'High-value review') return false;
      if (openTab === 'hold' && r.lifecycleStatus !== 'Verification hold') return false;
      if (typeFilter !== 'All partner types' && r.recipientType !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.requestId.toLowerCase().includes(q) && !r.recipientName.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [openRequests, openTab, typeFilter, searchQuery]);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await ApiClient.post('/api/v1/admin/finance/payout-requests', {
        partnerName,
        partnerType,
        partnerCode: partnerType === 'Vendor' ? 'V-104' : partnerType === 'Agent' ? 'AG-023' : 'IN-014',
        amountRequested: Number(amountRequested) || 50000,
        paymentMethod,
        status: 'Awaiting approval',
      });
      await fetchData();
    } catch {
      const created: CyclePayoutRequestRow = {
        requestId: `PAY-${1049 + cycleRequests.length}`,
        submittedAt: 'Just now',
        partnerName,
        partnerCode: 'V-104',
        partnerType,
        settlementCycle: '16–31 Oct 2026',
        amountRequested: Number(amountRequested) || 50000,
        paymentMethod,
        accountStatus: 'Verified account',
        status: 'Awaiting approval',
      };
      setCycleRequests((prev) => [created, ...prev]);
    } finally {
      setSubmitting(false);
      setCreateOpen(false);
      showToast(`Created payout request for ${partnerName}`);
    }
  };

  const handleUpdateStatus = async (requestId: string, nextStatus: string) => {
    setSubmitting(true);
    try {
      await ApiClient.post('/api/v1/admin/finance/payout-requests', {
        requestId,
        status: nextStatus,
        accountStatus: 'Verified account',
      });
      await fetchData();
    } catch {
      setCycleRequests((prev) =>
        prev.map((r) => (r.requestId === requestId ? { ...r, status: nextStatus, accountStatus: 'Verified account' } : r))
      );
      setOpenRequests((prev) =>
        prev.map((r) => (r.requestId === requestId ? { ...r, lifecycleStatus: nextStatus, verification: 'Verified' } : r))
      );
    } finally {
      setSubmitting(false);
      setInspectorRow(null);
      showToast(`Payout request ${requestId} updated (${nextStatus})`);
    }
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-payout-requests-oct-2026',
      title: 'Payout Requests — Partner Balance Reservation Register',
      subtitle: '28 Oct–01 Nov 2026 · Submitted, approved, returned & draft payout requests',
      docReference: 'FIN-PRQ-202611',
      headers: ['Request ID', 'Submitted', 'Partner', 'Partner Type', 'Settlement Cycle', 'Amount Requested (NPR)', 'Payment Method', 'Status'],
      rows: filteredCycleRows.map((r) => [
        r.requestId,
        r.submittedAt,
        `${r.partnerName} (${r.partnerCode})`,
        r.partnerType,
        r.settlementCycle,
        r.amountRequested,
        `${r.paymentMethod} (${r.accountStatus})`,
        r.status,
      ]),
      totals: {
        'Requested Amount': 'NPR 6,17,760',
        'Awaiting Approval': 'NPR 4,30,200',
        'Approved · Unpaid': 'NPR 1,63,800',
        'Available to Request': 'NPR 3,74,040',
      },
    });
  };

  const renderBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'Awaiting approval': { bg: '#FEF3C7', color: '#B45309' },
      'High-value review': { bg: '#FEF3C7', color: '#B45309' },
      'Verification hold': { bg: '#FEF3C7', color: '#B45309' },
      Approved: { bg: '#DBEAFE', color: '#1D4ED8' },
      Draft: { bg: '#DBEAFE', color: '#1D4ED8' },
      Returned: { bg: '#FEE2E2', color: '#B91C1C' },
      Mismatch: { bg: '#FEE2E2', color: '#B91C1C' },
      Verified: { bg: '#DCFCE7', color: '#15803D' },
    };
    const t = map[status] || { bg: '#F1F5F9', color: '#475569' };
    return (
      <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: t.bg, color: t.color, whiteSpace: 'nowrap' }}>
        {status}
      </span>
    );
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {toastMsg && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', backgroundColor: '#0F172A', color: '#FFFFFF', padding: '12px 18px', borderRadius: '10px', fontSize: '12.5px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px', zIndex: 9999 }}>
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Payout Requests</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            {viewVariant === 'register'
              ? 'Create, submit and track payout requests against eligible settlement balances.'
              : 'Validate recipient balances and payment details before submitting requests for finance approval.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
            <button
              type="button"
              onClick={() => setViewVariant('register')}
              style={{ padding: '6px 11px', fontSize: '11.5px', fontWeight: viewVariant === 'register' ? 600 : 500, borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: viewVariant === 'register' ? '#FFFFFF' : 'transparent', color: viewVariant === 'register' ? '#0F172A' : '#64748B' }}
            >
              Request register
            </button>
            <button
              type="button"
              onClick={() => setViewVariant('open')}
              style={{ padding: '6px 11px', fontSize: '11.5px', fontWeight: viewVariant === 'open' ? 600 : 500, borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: viewVariant === 'open' ? '#FFFFFF' : 'transparent', color: viewVariant === 'open' ? '#0F172A' : '#64748B' }}
            >
              Balance coverage
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 15px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
          >
            <Download size={14} color="#475569" />
            <span>{viewVariant === 'register' ? 'Export' : 'Export requests'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 16px', backgroundColor: '#0B4EA2', border: '1px solid #0B4EA2', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
          >
            {viewVariant === 'register' ? <ArrowRight size={14} /> : <Plus size={14} />}
            <span>Create payout request</span>
          </button>
        </div>
      </div>

      {viewVariant === 'register' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Requested amount</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 6,17,760</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>{cycleRequests.length} requests · including 1 draft</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Awaiting approval</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 4,30,200</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>4 submitted requests</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Approved · unpaid</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 1,63,800</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>2 requests · queued for 02 Nov</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Needs attention</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 23,760</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>1 returned · NPR 12,960 / 1 draft · NPR 10,800</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E3A8A', marginBottom: '2px' }}>
                Request → Review → Payment → Settlement history
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Submitting a request reserves the eligible balance. Approval is a separate review step; approved requests remain unpaid until the bank confirms a successful transfer.
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: `All requests · ${cycleRequests.length}` },
                { key: 'awaiting', label: 'Awaiting approval · 4' },
                { key: 'approved', label: 'Approved · 2' },
                { key: 'returned', label: 'Returned · 1' },
                { key: 'draft', label: 'Draft · 1' },
              ].map((t) => {
                const active = regTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setRegTab(t.key as any)}
                    style={{ padding: '6px 12px', borderRadius: '7px', border: 'none', fontSize: '12px', fontWeight: active ? 600 : 500, backgroundColor: active ? '#EFF6FF' : 'transparent', color: active ? '#0B4EA2' : '#64748B', cursor: 'pointer' }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '18px' }}>
              <div style={{ flex: '1 1 240px', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '8px 12px' }}>
                <input
                  type="text"
                  placeholder="Search payout ID or partner"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px' }}
                />
                <Search size={14} color="#64748B" />
              </div>

              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
                <option value="All statuses">All statuses</option>
                <option value="Awaiting approval">Awaiting approval</option>
                <option value="Approved">Approved</option>
                <option value="Returned">Returned</option>
                <option value="Draft">Draft</option>
              </select>

              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
                <option value="All partner types">All partner types</option>
                <option value="Vendor">Vendor</option>
                <option value="Agent">Agent</option>
                <option value="Influencer">Influencer</option>
              </select>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', color: '#334155' }}>
                <span>28 Oct–01 Nov 2026</span>
                <Calendar size={14} color="#64748B" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All statuses');
                  setTypeFilter('All partner types');
                  setRegTab('all');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                <SlidersHorizontal size={13} />
                <span>More filters</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Payout request register</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredCycleRows.length} results · Sorted by most recent</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '840px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['REQUEST / SUBMITTED', 'PARTNER / TYPE', 'SETTLEMENT CYCLE', 'AMOUNT REQUESTED', 'PAYMENT METHOD', 'REQUEST STATUS', 'NEXT ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 12px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCycleRows.map((row) => (
                    <tr key={row.requestId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>{row.requestId}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.submittedAt}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0B4EA2', marginBottom: '2px' }}>{row.partnerName}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {row.partnerCode} · {row.partnerType}
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px', fontSize: '12.5px', color: '#334155' }}>{row.settlementCycle}</td>
                      <td style={{ padding: '14px 12px', fontSize: '12.5px', fontWeight: 600 }}>{formatSouthAsianNPR(row.amountRequested)}</td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.paymentMethod}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.accountStatus}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>{renderBadge(row.status)}</td>
                      <td style={{ padding: '14px 12px' }}>
                        <button
                          type="button"
                          onClick={() => setInspectorRow(row)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          {row.status === 'Returned' ? (
                            <>
                              <Edit3 size={13} />
                              <span>Edit & resubmit</span>
                            </>
                          ) : row.status === 'Draft' ? (
                            <span>Submit draft →</span>
                          ) : (
                            <>
                              <Eye size={13} />
                              <span>View request</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '18px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Available to request</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Eligible balances not yet linked to a request</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                <span style={{ fontSize: '23px', fontWeight: 700 }}>NPR 3,74,040</span>
                <span style={{ fontSize: '12px', color: '#64748B' }}>10 partners · current cycle</span>
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Returned request · PAY-1042</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>Rohan Shrestha · NPR 12,960</div>
              <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                Bank account holder does not match the verified legal name. Update supporting details and resubmit for review. No funds have been sent.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
            <span>Everest Pasal / Finance</span>
          </div>
        </>
      ) : (
        /* Secondary View: Open Payout Requests & Balance Coverage (Image 6) */
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Open requests</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>6</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>3 vendor · 2 agent · 1 influencer</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Requested amount</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 360,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Against NPR 540,000 outstanding</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Ready for finance</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 240,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>4 requests · All checks passed</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Exception review</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 120,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>1 high-value + 1 verification hold</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>Requests reserve a balance; they do not mark it paid</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Available balance is net payable less confirmed payments, before these requests. Multiple requests for one recipient share the same balance.
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: 'All open · 6' },
                { key: 'awaiting', label: 'Awaiting approval · 4' },
                { key: 'high', label: 'High-value review · 1' },
                { key: 'hold', label: 'Verification hold · 1' },
              ].map((t) => {
                const active = openTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setOpenTab(t.key as any)}
                    style={{ padding: '6px 12px', borderRadius: '7px', border: 'none', fontSize: '12px', fontWeight: active ? 600 : 500, backgroundColor: active ? '#EFF6FF' : 'transparent', color: active ? '#0B4EA2' : '#64748B', cursor: 'pointer' }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '860px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['REQUEST / SUBMITTED', 'RECIPIENT / TYPE', 'AVAILABLE BALANCE', 'REQUESTED AMOUNT', 'PAYOUT METHOD', 'VERIFICATION', 'LIFECYCLE STATUS', 'ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredOpenRows.map((row) => (
                    <tr key={row.requestId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{row.requestId}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.submittedAt}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{row.recipientName}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          {row.recipientType} · {row.recipientCode}
                        </div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.availableBalance.toLocaleString()}</div>
                        {row.availableNote && <div style={{ fontSize: '11px', color: '#64748B' }}>{row.availableNote}</div>}
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 600 }}>{row.requestedAmount.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.method}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.methodDetail}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>{renderBadge(row.verification)}</td>
                      <td style={{ padding: '14px 10px' }}>{renderBadge(row.lifecycleStatus)}</td>
                      <td style={{ padding: '14px 10px' }}>
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(row.requestId, 'Awaiting approval')}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          {row.lifecycleStatus === 'Verification hold' ? <Settings size={13} /> : <FileText size={13} />}
                          <span>
                            {row.lifecycleStatus === 'Verification hold'
                              ? 'Resolve details'
                              : row.lifecycleStatus === 'High-value review'
                              ? 'View exception'
                              : 'Review request'}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Submission checklist</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Required before sending to finance</div>
              {[
                { label: 'Eligible balance', val: 'Positive, no duplicate reservation' },
                { label: 'Recipient details', val: 'Name and payout destination match' },
                { label: 'Source settlement', val: 'Reviewed and linked' },
                { label: 'Submission', val: 'Send to finance approval queue' },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700 }}>{item.val}</span>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Balance coverage</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>October payable · NPR</div>
              {[
                { label: 'Outstanding across all recipients', val: '540,000' },
                { label: 'Reserved by open requests', val: '360,000' },
                { label: 'Unrequested available amount', val: '180,000' },
                { label: 'Himalayan Home · 2 requests combined', val: '280,000 of 440,000' },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700 }}>{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Create Payout Request Modal */}
      {createOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <form onSubmit={handleCreateRequest} style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Create Payout Request</h3>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Partner name</label>
              <input type="text" required value={partnerName} onChange={(e) => setPartnerName(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Partner role</label>
                <select value={partnerType} onChange={(e) => setPartnerType(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}>
                  <option value="Vendor">Vendor</option>
                  <option value="Agent">Agent</option>
                  <option value="Influencer">Influencer</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Amount (NPR)</label>
                <input type="number" required value={amountRequested} onChange={(e) => setAmountRequested(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Payment method</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}>
                <option value="Bank transfer">Bank transfer</option>
                <option value="eSewa">eSewa</option>
                <option value="Khalti">Khalti</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="submit" disabled={submitting} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                {submitting ? 'Submitting...' : 'Submit request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Row Inspector Modal */}
      {inspectorRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
                {inspectorRow.requestId} · {inspectorRow.partnerName}
              </h3>
              <button type="button" onClick={() => setInspectorRow(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Settlement cycle</span>
                <strong>{inspectorRow.settlementCycle}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Payment destination</span>
                <strong>{inspectorRow.paymentMethod} · {inspectorRow.accountStatus}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px solid #E2E8F0' }}>
                <span>Requested amount</span>
                <strong style={{ color: '#0B4EA2' }}>{formatSouthAsianNPR(inspectorRow.amountRequested)}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setInspectorRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
              {(inspectorRow.status === 'Returned' || inspectorRow.status === 'Draft') && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleUpdateStatus(inspectorRow.requestId, 'Awaiting approval')}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  {inspectorRow.status === 'Returned' ? 'Update account & resubmit' : 'Submit draft for approval'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
