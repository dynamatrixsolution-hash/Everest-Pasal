// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Finance & Settlements > Payout Approvals
// Visual Source of Truth: media_1795836299960_a77c12e5.jpg & media_1795836299919_b8d55796.png
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  ArrowRight,
  Calendar,
  SlidersHorizontal,
  Info,
  FileText,
  Check,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface AuthorizationItem {
  requestId: string;
  receivedAt: string;
  beneficiary: string;
  partnerCode: string;
  partnerType: string;
  eligibleGross: number;
  deductionLabel: string;
  deductionAmount: number;
  netAmount: number;
  bankLine: string;
  verification: string;
  riskLevel: string;
  requestedBy: string;
  requesterRole: string;
  status: 'Pending review' | 'Approved' | 'Returned' | string;
}

interface FinanceQueueItem {
  requestId: string;
  requester: string;
  recipient: string;
  recipientType: string;
  amount: number;
  method: string;
  methodDetail: string;
  checkBadge: string;
  checkSub: string;
  reviewStatus: string;
  reviewSub: string;
  reviewer: string;
  selectable: boolean;
}

const formatSouthAsianNPR = (num: number): string => `NPR ${num.toLocaleString('en-IN')}`;

const INITIAL_AUTH_QUEUE: AuthorizationItem[] = [
  { requestId: 'PAY-1048', receivedAt: '01 Nov · 09:45', beneficiary: 'Himalayan Traders', partnerCode: 'V-101', partnerType: 'Vendor', eligibleGross: 240000, deductionLabel: 'Commission · 10%', deductionAmount: 24000, netAmount: 216000, bankLine: 'Nabil Bank · Account ••4821 · Himalayan Traders Pvt. Ltd. / PAN 601234567', verification: 'Verified', riskLevel: 'Standard', requestedBy: 'Sujan Adhikari', requesterRole: 'Finance executive', status: 'Pending review' },
  { requestId: 'PAY-1047', receivedAt: '01 Nov · 09:35', beneficiary: 'Kathmandu Electronics', partnerCode: 'V-102', partnerType: 'Vendor', eligibleGross: 180000, deductionLabel: 'Commission · 10%', deductionAmount: 18000, netAmount: 162000, bankLine: 'NIC Asia · Account ••3098 · Kathmandu Electronics Pvt. Ltd. / PAN 602418903', verification: 'Verified', riskLevel: 'Standard', requestedBy: 'Sujan Adhikari', requesterRole: 'Finance executive', status: 'Pending review' },
  { requestId: 'PAY-1046', receivedAt: '01 Nov · 09:25', beneficiary: 'Suman Karki', partnerCode: 'AG-021', partnerType: 'Agent', eligibleGross: 40000, deductionLabel: 'Withholding · 10%', deductionAmount: 4000, netAmount: 36000, bankLine: 'Nabil Bank · Account ••2077 · Suman Karki / PAN 109482715', verification: 'Verified', riskLevel: 'Standard', requestedBy: 'Sujan Adhikari', requesterRole: 'Finance executive', status: 'Pending review' },
  { requestId: 'PAY-1045', receivedAt: '01 Nov · 09:15', beneficiary: 'Mina Rai', partnerCode: 'IN-011', partnerType: 'Influencer', eligibleGross: 18000, deductionLabel: 'Withholding · 10%', deductionAmount: 1800, netAmount: 16200, bankLine: 'Global IME · Account ••7612 · Mina Rai / PAN 118304920', verification: 'Verified', riskLevel: 'Standard', requestedBy: 'Sujan Adhikari', requesterRole: 'Finance executive', status: 'Pending review' },
  { requestId: 'PAY-1044', receivedAt: '31 Oct · 15:20', beneficiary: 'Pokhara Handicrafts', partnerCode: 'V-103', partnerType: 'Vendor', eligibleGross: 150000, deductionLabel: 'Commission · 10%', deductionAmount: 15000, netAmount: 135000, bankLine: 'Global IME · Account ••1160 · Pokhara Handicrafts / PAN 604819220', verification: 'Verified', riskLevel: 'Standard', requestedBy: 'Sujan Adhikari', requesterRole: 'Finance executive', status: 'Approved' },
  { requestId: 'PAY-1043', receivedAt: '31 Oct · 15:20', beneficiary: 'Anita Shah', partnerCode: 'AG-022', partnerType: 'Agent', eligibleGross: 32000, deductionLabel: 'Withholding · 10%', deductionAmount: 3200, netAmount: 28800, bankLine: 'NIC Asia · Account ••5520 · Anita Shah / PAN 104928174', verification: 'Verified', riskLevel: 'Standard', requestedBy: 'Sujan Adhikari', requesterRole: 'Finance executive', status: 'Approved' },
  { requestId: 'PAY-1042', receivedAt: '31 Oct · 15:20', beneficiary: 'Rohan Shrestha', partnerCode: 'IN-012', partnerType: 'Influencer', eligibleGross: 14400, deductionLabel: 'Withholding · 10%', deductionAmount: 1440, netAmount: 12960, bankLine: 'NMB Bank · Account ••8810 · Account holder mismatch', verification: 'Mismatch', riskLevel: 'High', requestedBy: 'Sujan Adhikari', requesterRole: 'Finance executive', status: 'Returned' },
];

const INITIAL_FINANCE_QUEUE: FinanceQueueItem[] = [
  { requestId: 'PR-1101', requester: 'Bina Shrestha · Ops', recipient: 'Himalayan Home', recipientType: 'Vendor', amount: 180000, method: 'Bank transfer', methodDetail: 'Nabil · ••2031', checkBadge: 'Passed', checkSub: 'Balance ✓ Bank ✓ Source ✓', reviewStatus: 'Ready', reviewSub: '', reviewer: 'Rajesh Sharma', selectable: true },
  { requestId: 'PR-1103', requester: 'Bina Shrestha · Ops', recipient: 'Bhaktapur Textiles', recipientType: 'Vendor', amount: 40000, method: 'Bank transfer', methodDetail: 'NIC Asia · ••4178', checkBadge: 'Passed', checkSub: 'Balance ✓ Bank ✓ Source ✓', reviewStatus: 'Ready', reviewSub: '', reviewer: 'Rajesh Sharma', selectable: true },
  { requestId: 'PR-1104', requester: 'Milan Rai · Ops', recipient: 'Suman Karki', recipientType: 'Agent', amount: 10000, method: 'eSewa', methodDetail: '98••••••42', checkBadge: 'Passed', checkSub: 'Balance ✓ Wallet ✓ Source ✓', reviewStatus: 'Ready', reviewSub: '', reviewer: 'Sita Adhikari', selectable: true },
  { requestId: 'PR-1105', requester: 'Milan Rai · Ops', recipient: 'Nisha Lama', recipientType: 'Influencer', amount: 10000, method: 'Bank transfer', methodDetail: 'NMB · ••6028', checkBadge: 'Passed', checkSub: 'Balance ✓ Bank ✓ Source ✓', reviewStatus: 'Ready', reviewSub: '', reviewer: 'Sita Adhikari', selectable: true },
  { requestId: 'PR-1102', requester: 'Bina Shrestha · Ops', recipient: 'Himalayan Home', recipientType: 'Vendor', amount: 100000, method: 'Bank transfer', methodDetail: 'Nabil · ••2031', checkBadge: 'Verified', checkSub: 'Balance ✓ Bank ✓ Source ✓', reviewStatus: 'Hold', reviewSub: 'Manual high-value flag', reviewer: 'Rajesh Sharma', selectable: false },
  { requestId: 'PR-1106', requester: 'Milan Rai · Ops', recipient: 'Asha Gurung', recipientType: 'Agent', amount: 20000, method: 'Bank transfer', methodDetail: 'Global IME · ••9014', checkBadge: 'Mismatch', checkSub: 'Bank account name differs', reviewStatus: 'Exception', reviewSub: 'Recipient details required', reviewer: 'Sita Adhikari', selectable: false },
];

export const AdminPayoutApprovalsPage: React.FC = () => {
  const [viewVariant, setViewVariant] = useState<'authorization' | 'bulk'>('authorization');
  const [authQueue, setAuthQueue] = useState<AuthorizationItem[]>(INITIAL_AUTH_QUEUE);
  const [financeQueue, setFinanceQueue] = useState<FinanceQueueItem[]>(INITIAL_FINANCE_QUEUE);

  const [authTab, setAuthTab] = useState<'pending' | 'approved' | 'returned'>('pending');
  const [bulkTab, setBulkTab] = useState<'all' | 'ready' | 'exception'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All risk levels');

  const [focusedRequestId, setFocusedRequestId] = useState('PAY-1048');
  const [selectedBulkIds, setSelectedBulkIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/finance/payout-approvals');
      const payload = res?.data || res;
      if (Array.isArray(payload?.authorizationQueue) && payload.authorizationQueue.length > 0) setAuthQueue(payload.authorizationQueue);
      if (Array.isArray(payload?.financeQueue) && payload.financeQueue.length > 0) setFinanceQueue(payload.financeQueue);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const pendingCount = useMemo(() => authQueue.filter((r) => r.status === 'Pending review').length, [authQueue]);
  const approvedCount = useMemo(() => authQueue.filter((r) => r.status === 'Approved').length, [authQueue]);
  const returnedCount = useMemo(() => authQueue.filter((r) => r.status === 'Returned').length, [authQueue]);

  const filteredAuthRows = useMemo(() => {
    return authQueue.filter((r) => {
      if (authTab === 'pending' && r.status !== 'Pending review') return false;
      if (authTab === 'approved' && r.status !== 'Approved') return false;
      if (authTab === 'returned' && r.status !== 'Returned') return false;
      if (riskFilter !== 'All risk levels' && r.riskLevel !== riskFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.requestId.toLowerCase().includes(q) && !r.beneficiary.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [authQueue, authTab, riskFilter, searchQuery]);

  const filteredBulkRows = useMemo(() => {
    return financeQueue.filter((r) => {
      if (bulkTab === 'ready' && r.reviewStatus !== 'Ready') return false;
      if (bulkTab === 'exception' && r.reviewStatus === 'Ready') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.requestId.toLowerCase().includes(q) && !r.recipient.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [financeQueue, bulkTab, searchQuery]);

  const focusedItem = useMemo(() => {
    return (
      authQueue.find((r) => r.requestId === focusedRequestId) ||
      authQueue.find((r) => r.status === 'Pending review') ||
      authQueue[0]
    );
  }, [authQueue, focusedRequestId]);

  const approvedInQueueAmount = useMemo(() => {
    return financeQueue
      .filter((r) => r.reviewStatus === 'Approved')
      .reduce((sum, r) => sum + r.amount, 0);
  }, [financeQueue]);

  const handleDecision = async (ids: string[], decision: 'Approved' | 'Returned') => {
    if (ids.length === 0) return;
    setSubmitting(true);
    try {
      await ApiClient.post('/api/v1/admin/finance/payout-approvals/action', { ids, decision });
      await fetchData();
    } catch {
      setAuthQueue((prev) => prev.map((r) => (ids.includes(r.requestId) ? { ...r, status: decision } : r)));
      setFinanceQueue((prev) =>
        prev.map((r) => (ids.includes(r.requestId) ? { ...r, reviewStatus: decision, selectable: false } : r))
      );
    } finally {
      setSubmitting(false);
      setSelectedBulkIds([]);
      showToast(`${decision} ${ids.join(', ')}`);
      const nextPending = authQueue.find((r) => !ids.includes(r.requestId) && r.status === 'Pending review');
      if (nextPending) setFocusedRequestId(nextPending.requestId);
    }
  };

  const toggleSelectReadyAll = () => {
    const readyIds = filteredBulkRows.filter((r) => r.selectable).map((r) => r.requestId);
    if (selectedBulkIds.length === readyIds.length) {
      setSelectedBulkIds([]);
    } else {
      setSelectedBulkIds(readyIds);
    }
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-payout-approvals-nov-2026',
      title: 'Payout Approvals — Authorization & Compliance Queue',
      subtitle: '01 November 2026 · Dual-control authorization queue',
      docReference: 'FIN-APR-202611',
      headers: ['Request ID', 'Received', 'Beneficiary', 'Role', 'Net Amount (NPR)', 'Verification', 'Requested By', 'Status'],
      rows: filteredAuthRows.map((r) => [
        r.requestId,
        r.receivedAt,
        `${r.beneficiary} (${r.partnerCode})`,
        r.partnerType,
        r.netAmount,
        r.verification,
        `${r.requestedBy} (${r.requesterRole})`,
        r.status,
      ]),
    });
  };

  const renderBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'Pending review': { bg: '#FEF3C7', color: '#B45309' },
      Verified: { bg: '#DCFCE7', color: '#15803D' },
      Passed: { bg: '#DCFCE7', color: '#15803D' },
      Ready: { bg: '#DCFCE7', color: '#15803D' },
      Approved: { bg: '#DBEAFE', color: '#1D4ED8' },
      Returned: { bg: '#FEE2E2', color: '#B91C1C' },
      Hold: { bg: '#FEE2E2', color: '#B91C1C' },
      Exception: { bg: '#FEE2E2', color: '#B91C1C' },
      Mismatch: { bg: '#FEE2E2', color: '#B91C1C' },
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Payout Approvals</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            {viewVariant === 'authorization'
              ? 'Verify settlement amounts and compliance before authorizing requests for payment.'
              : 'Authorize verified payout requests, with a separate review path for exceptions and high-value transfers.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
            <button
              type="button"
              onClick={() => setViewVariant('authorization')}
              style={{ padding: '6px 11px', fontSize: '11.5px', fontWeight: viewVariant === 'authorization' ? 600 : 500, borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: viewVariant === 'authorization' ? '#FFFFFF' : 'transparent', color: viewVariant === 'authorization' ? '#0F172A' : '#64748B' }}
            >
              Compliance review
            </button>
            <button
              type="button"
              onClick={() => setViewVariant('bulk')}
              style={{ padding: '6px 11px', fontSize: '11.5px', fontWeight: viewVariant === 'bulk' ? 600 : 500, borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: viewVariant === 'bulk' ? '#FFFFFF' : 'transparent', color: viewVariant === 'bulk' ? '#0F172A' : '#64748B' }}
            >
              Bulk queue
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 15px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
          >
            <Download size={14} color="#475569" />
            <span>{viewVariant === 'authorization' ? 'Export' : 'Export approval queue'}</span>
          </button>

          {viewVariant === 'authorization' && (
            <button
              type="button"
              onClick={() => {
                const next = authQueue.find((r) => r.status === 'Pending review');
                if (next) setFocusedRequestId(next.requestId);
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 16px', backgroundColor: '#0B4EA2', border: '1px solid #0B4EA2', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
            >
              <ArrowRight size={14} />
              <span>Review next request</span>
            </button>
          )}
        </div>
      </div>

      {viewVariant === 'authorization' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Pending review</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{pendingCount} requests</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR 4,30,200 awaiting authorization</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Approved · unpaid</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 1,63,800</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>{approvedCount} requests · no payment confirmation yet</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Returned to requester</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{returnedCount} request</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR 12,960 · account holder mismatch</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Oldest pending request</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>1h 15m</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Received 01 Nov, 09:15 NPT</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E3A8A', marginBottom: '2px' }}>Approval is not payment</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Approving authorizes the request for the next payment run. Only a confirmed bank transfer marks it Paid and creates a record in Settlement History. Reviewers cannot approve their own requests.
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'pending', label: `Pending review · ${pendingCount}` },
                { key: 'approved', label: `Approved · unpaid · ${approvedCount}` },
                { key: 'returned', label: `Returned · ${returnedCount}` },
              ].map((t) => {
                const active = authTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setAuthTab(t.key as any)}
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
                  placeholder="Search request or partner"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px' }}
                />
                <Search size={14} color="#64748B" />
              </div>

              <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
                <option value="All risk levels">All risk levels</option>
                <option value="Standard">Standard</option>
                <option value="High">High</option>
              </select>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', color: '#334155' }}>
                <span>01 Nov 2026</span>
                <Calendar size={14} color="#64748B" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRiskFilter('All risk levels');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                <SlidersHorizontal size={13} />
                <span>More filters</span>
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Awaiting your review</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredAuthRows.length} results · Sorted by most recent</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['REQUEST / RECEIVED', 'BENEFICIARY / TYPE', 'NET AMOUNT', 'VERIFICATION', 'REQUESTED BY', 'STATUS', 'ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 12px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredAuthRows.map((row) => (
                    <tr
                      key={row.requestId}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: focusedItem?.requestId === row.requestId ? '#F8FAFC' : '#FFFFFF',
                      }}
                    >
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>{row.requestId}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.receivedAt}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0B4EA2', marginBottom: '2px' }}>{row.beneficiary}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.partnerCode}</div>
                      </td>
                      <td style={{ padding: '14px 12px', fontSize: '12.5px', fontWeight: 600 }}>{formatSouthAsianNPR(row.netAmount)}</td>
                      <td style={{ padding: '14px 12px' }}>{renderBadge(row.verification)}</td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.requestedBy}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.requesterRole}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>{renderBadge(row.status)}</td>
                      <td style={{ padding: '14px 12px' }}>
                        <button
                          type="button"
                          onClick={() => setFocusedRequestId(row.requestId)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          <FileText size={13} />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Interactive Review Card + Review Checklist */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '18px' }}>
            {focusedItem && (
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
                <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '3px' }}>
                  Review {focusedItem.requestId} · {focusedItem.beneficiary}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>
                  {focusedItem.partnerType} {focusedItem.partnerCode} · Cycle 16–31 Oct 2026 · Submitted by {focusedItem.requestedBy}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Eligible gross</div>
                    <div style={{ fontSize: '17px', fontWeight: 700 }}>{formatSouthAsianNPR(focusedItem.eligibleGross)}</div>
                  </div>
                  <span style={{ color: '#94A3B8', fontWeight: 600 }}>−</span>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{focusedItem.deductionLabel}</div>
                    <div style={{ fontSize: '17px', fontWeight: 700 }}>{formatSouthAsianNPR(focusedItem.deductionAmount)}</div>
                  </div>
                  <span style={{ color: '#94A3B8', fontWeight: 600 }}>=</span>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Net requested</div>
                    <div style={{ fontSize: '17px', fontWeight: 700 }}>{formatSouthAsianNPR(focusedItem.netAmount)}</div>
                  </div>
                </div>

                <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>{focusedItem.bankLine}</div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision([focusedItem.requestId], 'Returned')}
                    style={{ padding: '8px 15px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
                  >
                    Return with reason
                  </button>
                  <button
                    type="button"
                    disabled={submitting || focusedItem.status === 'Approved'}
                    onClick={() => handleDecision([focusedItem.requestId], 'Approved')}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    <Check size={14} />
                    <span>{focusedItem.status === 'Approved' ? 'Approved' : 'Approve request'}</span>
                  </button>
                </div>

                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  Approval records your identity and timestamp. It does not debit funds.
                </div>
              </div>
            )}

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '3px' }}>Review checklist</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>All checks passed · Ready for authorization</div>

              {[
                'Settlement total matches the request · no duplicate reservation',
                'Bank holder and PAN verified against partner profile',
                '120 delivered orders cleared the return window',
                'Requester and reviewer are different users',
              ].map((line, i) => (
                <div
                  key={line}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 0',
                    borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none',
                    fontSize: '12.5px',
                    color: '#0F172A',
                  }}
                >
                  <CheckCircle2 size={15} color="#15803D" style={{ flexShrink: 0 }} />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
            <span>Everest Pasal / Finance</span>
          </div>
        </>
      ) : (
        /* Secondary View: Bulk Finance Approval Queue (Image 4) */
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Approval queue</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{financeQueue.length} requests</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR 360,000 requested</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Approval-ready</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 240,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>4 requests with all checks passed</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Held for review</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 120,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>2 requests · Do not release</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Approved in this queue</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR {approvedInQueueAmount.toLocaleString()}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Approval is not payment confirmation</div>
            </div>
          </div>

          {/* Bulk Selection Toolbar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#475569', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selectedBulkIds.length > 0}
                onChange={toggleSelectReadyAll}
              />
              <span>Select ready requests · {selectedBulkIds.length} selected</span>
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                disabled={selectedBulkIds.length === 0 || submitting}
                onClick={() => handleDecision(selectedBulkIds, 'Returned')}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: selectedBulkIds.length ? 'pointer' : 'default' }}
              >
                Reject selected
              </button>
              <button
                type="button"
                disabled={selectedBulkIds.length === 0 || submitting}
                onClick={() => handleDecision(selectedBulkIds, 'Approved')}
                style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: selectedBulkIds.length ? 'pointer' : 'default' }}
              >
                Approve selected
              </button>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: 'All pending · 6' },
                { key: 'ready', label: 'Ready to approve · 4' },
                { key: 'exception', label: 'Exception review · 2' },
              ].map((t) => {
                const active = bulkTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setBulkTab(t.key as any)}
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
                    {['REQUEST / REQUESTER', 'RECIPIENT', 'AMOUNT', 'METHOD', 'CHECKS', 'REVIEW STATUS', 'REVIEWER', 'ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredBulkRows.map((row) => {
                    const checked = selectedBulkIds.includes(row.requestId);
                    return (
                      <tr key={row.requestId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '14px 10px' }}>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontWeight: 600, fontSize: '12.5px', cursor: row.selectable ? 'pointer' : 'default' }}>
                            {row.selectable ? (
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setSelectedBulkIds((prev) =>
                                    prev.includes(row.requestId) ? prev.filter((x) => x !== row.requestId) : [...prev, row.requestId]
                                  )
                                }
                              />
                            ) : (
                              <span style={{ color: '#94A3B8' }}>—</span>
                            )}
                            <span>{row.requestId}</span>
                          </label>
                          <div style={{ fontSize: '11px', color: '#64748B', paddingLeft: '20px' }}>{row.requester}</div>
                        </td>
                        <td style={{ padding: '14px 10px' }}>
                          <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{row.recipient}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>{row.recipientType}</div>
                        </td>
                        <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 600 }}>{row.amount.toLocaleString()}</td>
                        <td style={{ padding: '14px 10px' }}>
                          <div style={{ fontSize: '12.5px' }}>{row.method}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>{row.methodDetail}</div>
                        </td>
                        <td style={{ padding: '14px 10px' }}>
                          <div>{renderBadge(row.checkBadge)}</div>
                          <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '3px' }}>{row.checkSub}</div>
                        </td>
                        <td style={{ padding: '14px 10px' }}>
                          <div>{renderBadge(row.reviewStatus)}</div>
                          {row.reviewSub && <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '3px' }}>{row.reviewSub}</div>}
                        </td>
                        <td style={{ padding: '14px 10px', fontSize: '12px', color: '#334155' }}>{row.reviewer}</td>
                        <td style={{ padding: '14px 10px' }}>
                          <button
                            type="button"
                            onClick={() => handleDecision([row.requestId], row.reviewStatus === 'Exception' ? 'Returned' : 'Approved')}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                          >
                            {row.reviewStatus === 'Exception' ? <RotateCcw size={13} /> : <Check size={13} />}
                            <span>
                              {row.reviewStatus === 'Ready'
                                ? 'Approve / Reject'
                                : row.reviewStatus === 'Hold'
                                ? 'Review / Reject'
                                : 'Return / Reject'}
                            </span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>High-value review · PR-1102</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>NPR 100,000 · Himalayan Home</div>
              {[
                { label: 'Reason for flag', val: 'Manual high-value review' },
                { label: 'Supporting settlement', val: 'VS-1026-061' },
                { label: 'Combined recipient requests', val: '280,000 / 440,000 balance' },
                { label: 'Required next step', val: 'Reviewer confirmation + note' },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700 }}>{item.val}</span>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Approval handoff</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Clear separation of responsibilities</div>
              {[
                { label: 'Request review', val: 'Operations validates records' },
                { label: 'Finance decision', val: 'Approve, reject or return' },
                { label: 'Approved requests', val: 'Queued for payment run' },
                { label: 'Payment confirmation', val: 'Reference + paid date recorded' },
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
    </div>
  );
};
