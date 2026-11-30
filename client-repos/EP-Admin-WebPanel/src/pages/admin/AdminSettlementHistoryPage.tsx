// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Finance & Settlements > Settlement History
// Visual Source of Truth: media_1795836299969_3d5a768c.jpg & media_1795836299981_a218afac.jpg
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
  X,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface CompletedSettlementRow {
  settlementId: string;
  cycle: string;
  beneficiary: string;
  partnerType: string;
  paymentDate: string;
  paymentNote: string;
  netPaid: number;
  paymentReference: string;
  bankDetail: string;
  status: string;
  submittedLog: string;
  approvedLog: string;
  confirmedLog: string;
}

interface ConfirmedPaymentRow {
  settlementId: string;
  recipient: string;
  partnerType: string;
  period: string;
  grossBasis: number;
  grossNote: string;
  deductions: number;
  deductionNote: string;
  netPayout: number;
  paidDate: string;
  paidTime: string;
  method: string;
  reference: string;
  channelGroup: 'bank' | 'wallet' | string;
  status: string;
}

const formatSouthAsianNPR = (num: number): string => `NPR ${num.toLocaleString('en-IN')}`;

const INITIAL_COMPLETED_REGISTER: CompletedSettlementRow[] = [
  { settlementId: 'STL-0906', cycle: '01–15 Oct 2026', beneficiary: 'Himalayan Traders', partnerType: 'Vendor', paymentDate: '30 Oct 2026', paymentNote: 'Bank confirmed', netPaid: 320000, paymentReference: 'NABIL-261030-041', bankDetail: 'Nabil Bank · ••4821', status: 'Paid', submittedLog: '29 Oct · 11:20 — Request submitted · Sujan Adhikari', approvedLog: '29 Oct · 15:10 — Approved · Rajesh Sharma', confirmedLog: '30 Oct · 14:05 — Bank confirmed · NABIL-261030-041' },
  { settlementId: 'STL-0905', cycle: '01–15 Oct 2026', beneficiary: 'Kathmandu Electronics', partnerType: 'Vendor', paymentDate: '30 Oct 2026', paymentNote: 'Bank confirmed', netPaid: 270000, paymentReference: 'NICA-261030-028', bankDetail: 'NIC Asia · ••3098', status: 'Paid', submittedLog: '29 Oct · 10:50 — Request submitted · Sujan Adhikari', approvedLog: '29 Oct · 14:40 — Approved · Rajesh Sharma', confirmedLog: '30 Oct · 13:20 — Bank confirmed · NICA-261030-028' },
  { settlementId: 'STL-0904', cycle: '01–15 Oct 2026', beneficiary: 'Pokhara Handicrafts', partnerType: 'Vendor', paymentDate: '29 Oct 2026', paymentNote: 'Bank confirmed', netPaid: 180000, paymentReference: 'GBIME-261029-016', bankDetail: 'Global IME · ••1160', status: 'Paid', submittedLog: '28 Oct · 14:10 — Request submitted · Sujan Adhikari', approvedLog: '28 Oct · 17:05 — Approved · Rajesh Sharma', confirmedLog: '29 Oct · 11:45 — Bank confirmed · GBIME-261029-016' },
  { settlementId: 'STL-0903', cycle: '01–15 Oct 2026', beneficiary: 'Suman Karki', partnerType: 'Agent', paymentDate: '29 Oct 2026', paymentNote: 'Bank confirmed', netPaid: 36000, paymentReference: 'NABIL-261029-035', bankDetail: 'Nabil Bank · ••2077', status: 'Paid', submittedLog: '28 Oct · 13:30 — Request submitted · Sujan Adhikari', approvedLog: '28 Oct · 16:40 — Approved · Rajesh Sharma', confirmedLog: '29 Oct · 11:10 — Bank confirmed · NABIL-261029-035' },
  { settlementId: 'STL-0902', cycle: '01–15 Oct 2026', beneficiary: 'Anita Shah', partnerType: 'Agent', paymentDate: '28 Oct 2026', paymentNote: 'Bank confirmed', netPaid: 27000, paymentReference: 'NICA-261028-012', bankDetail: 'NIC Asia · ••5520', status: 'Paid', submittedLog: '27 Oct · 12:15 — Request submitted · Sujan Adhikari', approvedLog: '27 Oct · 15:50 — Approved · Rajesh Sharma', confirmedLog: '28 Oct · 10:30 — Bank confirmed · NICA-261028-012' },
  { settlementId: 'STL-0901', cycle: '01–15 Oct 2026', beneficiary: 'Mina Rai', partnerType: 'Influencer', paymentDate: '28 Oct 2026', paymentNote: 'Bank confirmed', netPaid: 36000, paymentReference: 'GBIME-261028-009', bankDetail: 'Global IME · ••7612', status: 'Paid', submittedLog: '27 Oct · 11:45 — Request submitted · Sujan Adhikari', approvedLog: '27 Oct · 15:30 — Approved · Rajesh Sharma', confirmedLog: '28 Oct · 10:05 — Bank confirmed · GBIME-261028-009' },
];

const INITIAL_CONFIRMED_PAYMENTS: ConfirmedPaymentRow[] = [
  { settlementId: 'VS-1026-062', recipient: 'Kathmandu Crafts', partnerType: 'Vendor', period: '16–31 Oct 2026', grossBasis: 300000, grossNote: '', deductions: 30000, deductionNote: '', netPayout: 270000, paidDate: '31 Oct', paidTime: '16:20 NPT', method: 'Bank · Nabil', reference: 'PAY-1026-218', channelGroup: 'bank', status: 'Paid' },
  { settlementId: 'VS-1026-063', recipient: 'Pokhara Outdoor', partnerType: 'Vendor', period: '16–31 Oct 2026', grossBasis: 240000, grossNote: '', deductions: 30000, deductionNote: '24,000 fee + 6,000 refund', netPayout: 210000, paidDate: '31 Oct', paidTime: '16:15 NPT', method: 'Bank · NMB', reference: 'PAY-1026-217', channelGroup: 'bank', status: 'Paid' },
  { settlementId: 'VS-1026-064', recipient: 'Lalitpur Living', partnerType: 'Vendor', period: '16–31 Oct 2026', grossBasis: 200000, grossNote: '', deductions: 20000, deductionNote: '', netPayout: 180000, paidDate: '31 Oct', paidTime: '15:55 NPT', method: 'Bank · NIC Asia', reference: 'PAY-1026-216', channelGroup: 'bank', status: 'Paid' },
  { settlementId: 'VS-1026-065', recipient: 'Terai Essentials', partnerType: 'Vendor', period: '16–31 Oct 2026', grossBasis: 120000, grossNote: '', deductions: 12000, deductionNote: '', netPayout: 108000, paidDate: '31 Oct', paidTime: '15:40 NPT', method: 'Bank · Global IME', reference: 'PAY-1026-215', channelGroup: 'bank', status: 'Paid' },
  { settlementId: 'AS-1026-018', recipient: 'Bikash Rai', partnerType: 'Agent', period: '01–31 Oct 2026', grossBasis: 15000, grossNote: 'Earned fee', deductions: 0, deductionNote: '', netPayout: 15000, paidDate: '31 Oct', paidTime: '14:25 NPT', method: 'eSewa', reference: 'ESW-1026-083', channelGroup: 'wallet', status: 'Paid' },
  { settlementId: 'IS-1026-019', recipient: 'Rohan Shrestha', partnerType: 'Influencer', period: '01–31 Oct 2026', grossBasis: 9000, grossNote: 'Earned commission', deductions: 0, deductionNote: '', netPayout: 9000, paidDate: '31 Oct', paidTime: '14:10 NPT', method: 'Bank · Nabil', reference: 'PAY-1026-214', channelGroup: 'bank', status: 'Paid' },
  { settlementId: 'IS-1026-031', recipient: 'Puja Adhikari', partnerType: 'Influencer', period: '01–31 Oct 2026', grossBasis: 6000, grossNote: 'Earned commission', deductions: 0, deductionNote: '', netPayout: 6000, paidDate: '31 Oct', paidTime: '14:00 NPT', method: 'Bank · NMB', reference: 'PAY-1026-213', channelGroup: 'bank', status: 'Paid' },
  { settlementId: 'VS-1026-028', recipient: 'Kathmandu Crafts', partnerType: 'Vendor', period: '01–15 Oct 2026', grossBasis: 100000, grossNote: '', deductions: 10000, deductionNote: '', netPayout: 90000, paidDate: '16 Oct', paidTime: '16:30 NPT', method: 'Bank · Nabil', reference: 'PAY-1026-160', channelGroup: 'bank', status: 'Paid' },
];

export const AdminSettlementHistoryPage: React.FC = () => {
  const [viewVariant, setViewVariant] = useState<'register' | 'ledger'>('register');
  const [completedRegister, setCompletedRegister] = useState<CompletedSettlementRow[]>(INITIAL_COMPLETED_REGISTER);
  const [confirmedPayments, setConfirmedPayments] = useState<ConfirmedPaymentRow[]>(INITIAL_CONFIRMED_PAYMENTS);

  const [regTab, setRegTab] = useState<'paid' | 'reconciled' | 'receipts'>('paid');
  const [ledgerTab, setLedgerTab] = useState<'all' | 'bank' | 'wallet'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [partnerFilter, setPartnerFilter] = useState('All partner types');
  const [focusedTrailId, setFocusedTrailId] = useState('STL-0906');
  const [receiptModal, setReceiptModal] = useState<ConfirmedPaymentRow | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res: any = await ApiClient.get('/api/v1/admin/finance/settlement-history');
        const payload = res?.data || res;
        if (Array.isArray(payload?.completedRegister) && payload.completedRegister.length > 0) setCompletedRegister(payload.completedRegister);
        if (Array.isArray(payload?.confirmedPayments) && payload.confirmedPayments.length > 0) setConfirmedPayments(payload.confirmedPayments);
      } catch {}
    })();
  }, []);

  const filteredRegisterRows = useMemo(() => {
    return completedRegister.filter((r) => {
      if (partnerFilter !== 'All partner types' && r.partnerType !== partnerFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !r.settlementId.toLowerCase().includes(q) &&
          !r.beneficiary.toLowerCase().includes(q) &&
          !r.paymentReference.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [completedRegister, partnerFilter, searchQuery]);

  const filteredLedgerRows = useMemo(() => {
    return confirmedPayments.filter((r) => {
      if (ledgerTab === 'bank' && r.channelGroup !== 'bank') return false;
      if (ledgerTab === 'wallet' && r.channelGroup !== 'wallet') return false;
      if (partnerFilter !== 'All partner types' && r.partnerType !== partnerFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !r.settlementId.toLowerCase().includes(q) &&
          !r.recipient.toLowerCase().includes(q) &&
          !r.reference.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [confirmedPayments, ledgerTab, partnerFilter, searchQuery]);

  const focusedTrail = useMemo(
    () => completedRegister.find((r) => r.settlementId === focusedTrailId) || completedRegister[0],
    [completedRegister, focusedTrailId]
  );

  const handleDownloadReceipt = (row: CompletedSettlementRow) => {
    openExportDialog({
      filename: `everest-pasal-settlement-receipt-${row.settlementId.toLowerCase()}`,
      title: `Payment Confirmation Receipt — ${row.settlementId}`,
      subtitle: `${row.beneficiary} (${row.partnerType}) · Cycle ${row.cycle}`,
      docReference: row.paymentReference,
      headers: ['Settlement ID', 'Beneficiary', 'Role', 'Payment Date', 'Bank Reference', 'Bank Account', 'Net Paid (NPR)', 'Status'],
      rows: [
        [
          row.settlementId,
          row.beneficiary,
          row.partnerType,
          row.paymentDate,
          row.paymentReference,
          row.bankDetail,
          row.netPaid,
          row.status,
        ],
      ],
      footerNotes: [row.submittedLog, row.approvedLog, row.confirmedLog],
    });
  };

  const handleExportAll = () => {
    openExportDialog({
      filename: 'everest-pasal-settlement-history-oct-2026',
      title: 'Everest Pasal — Completed Settlement History Register',
      subtitle: 'Confirmed bank transfers & wallet payouts · Read-only audit ledger',
      docReference: 'FIN-HST-202610',
      headers: ['Settlement ID', 'Cycle', 'Beneficiary', 'Partner Type', 'Payment Date', 'Net Paid (NPR)', 'Bank Reference', 'Channel', 'Status'],
      rows: filteredRegisterRows.map((r) => [
        r.settlementId,
        r.cycle,
        r.beneficiary,
        r.partnerType,
        r.paymentDate,
        r.netPaid,
        r.paymentReference,
        r.bankDetail,
        r.status,
      ]),
      totals: {
        'Total Paid (28–30 Oct)': 'NPR 8,69,000',
        'Vendor Settlements': 'NPR 7,70,000',
        'Agent Settlements': 'NPR 63,000',
        'Influencer Settlements': 'NPR 36,000',
      },
    });
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Settlement History</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            {viewVariant === 'register'
              ? 'Audit completed payments with settlement dates, bank references and receipts.'
              : 'Trace confirmed settlement payments with their earning period, deductions and payment references.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
            <button
              type="button"
              onClick={() => setViewVariant('register')}
              style={{ padding: '6px 11px', fontSize: '11.5px', fontWeight: viewVariant === 'register' ? 600 : 500, borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: viewVariant === 'register' ? '#FFFFFF' : 'transparent', color: viewVariant === 'register' ? '#0F172A' : '#64748B' }}
            >
              Bank register
            </button>
            <button
              type="button"
              onClick={() => setViewVariant('ledger')}
              style={{ padding: '6px 11px', fontSize: '11.5px', fontWeight: viewVariant === 'ledger' ? 600 : 500, borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: viewVariant === 'ledger' ? '#FFFFFF' : 'transparent', color: viewVariant === 'ledger' ? '#0F172A' : '#64748B' }}
            >
              Confirmed ledger
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportAll}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 15px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
          >
            <Download size={14} color="#475569" />
            <span>{viewVariant === 'register' ? 'Export' : 'Export ledger'}</span>
          </button>

          {viewVariant === 'register' && (
            <button
              type="button"
              onClick={handleExportAll}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 16px', backgroundColor: '#0B4EA2', border: '1px solid #0B4EA2', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
            >
              <ArrowRight size={14} />
              <span>Download statements</span>
            </button>
          )}
        </div>
      </div>

      {viewVariant === 'register' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Total paid · selected dates</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 8,69,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>28–30 Oct 2026 · 6 confirmed transfers</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Vendor settlements</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 7,70,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>3 completed payments</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Agent settlements</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 63,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>2 completed payments</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Influencer settlements</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 36,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>1 completed payment</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E3A8A', marginBottom: '2px' }}>Confirmed payments only</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                This register records successful transfers, not approvals. All six displayed payments settle the 01–15 Oct cycle; the 16–31 Oct cycle remains in the settlement and payout queues.
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'paid', label: 'Paid settlements · 6' },
                { key: 'reconciled', label: 'Bank reconciled · 6' },
                { key: 'receipts', label: 'Receipts available · 6' },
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
                  placeholder="Search settlement or bank reference"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px' }}
                />
                <Search size={14} color="#64748B" />
              </div>

              <select value={partnerFilter} onChange={(e) => setPartnerFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
                <option value="All partner types">All partner types</option>
                <option value="Vendor">Vendor</option>
                <option value="Agent">Agent</option>
                <option value="Influencer">Influencer</option>
              </select>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', color: '#334155' }}>
                <span>28–30 Oct 2026</span>
                <Calendar size={14} color="#64748B" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPartnerFilter('All partner types');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                <SlidersHorizontal size={13} />
                <span>More filters</span>
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Completed settlement register</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredRegisterRows.length} results · Sorted by most recent</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['SETTLEMENT / CYCLE', 'BENEFICIARY / TYPE', 'PAYMENT DATE', 'NET PAID', 'PAYMENT REFERENCE', 'STATUS', 'RECEIPT'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 12px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRegisterRows.map((row) => (
                    <tr
                      key={row.settlementId}
                      onClick={() => setFocusedTrailId(row.settlementId)}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        cursor: 'pointer',
                        backgroundColor: focusedTrail?.settlementId === row.settlementId ? '#F8FAFC' : '#FFFFFF',
                      }}
                    >
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>{row.settlementId}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.cycle}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0B4EA2', marginBottom: '2px' }}>{row.beneficiary}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.partnerType}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.paymentDate}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.paymentNote}</div>
                      </td>
                      <td style={{ padding: '14px 12px', fontSize: '12.5px', fontWeight: 600 }}>{formatSouthAsianNPR(row.netPaid)}</td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.paymentReference}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.bankDetail}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: '#DCFCE7', color: '#15803D' }}>
                          {row.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadReceipt(row);
                          }}
                          style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          Download PDF ↓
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
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Paid by banking channel</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>28–30 October 2026 · No transfer fees charged</div>
              {[
                { label: 'Nabil Bank', val: 'NPR 3,56,000' },
                { label: 'NIC Asia', val: 'NPR 2,97,000' },
                { label: 'Global IME Bank', val: 'NPR 2,16,000' },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700 }}>{item.val}</span>
                </div>
              ))}
            </div>

            {focusedTrail && (
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
                  Audit trail · {focusedTrail.settlementId}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>
                  {focusedTrail.beneficiary} · {focusedTrail.bankDetail.split('·')[0]} · {formatSouthAsianNPR(focusedTrail.netPaid)}
                </div>
                {[focusedTrail.submittedLog, focusedTrail.approvedLog, focusedTrail.confirmedLog].map((log, idx) => (
                  <div key={log} style={{ padding: '9px 0', borderBottom: idx < 2 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px', color: '#334155' }}>
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
            <span>Everest Pasal / Finance</span>
          </div>
        </>
      ) : (
        /* Secondary View: Confirmed Payment Ledger (Image 8) */
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Paid in October</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 3,396,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>42 confirmed payment entries</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Vendor payouts</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 3,328,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Against NPR 3,808,000 net payable</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Agent payouts</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 48,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Against NPR 88,000 net payable</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Influencer payouts</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 20,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Against NPR 40,000 net payable</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>Confirmed payment ledger · Read-only records</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Paid entries are not editable here. Corrections are recorded as a new adjustment with a reference to the original settlement; approval alone never creates a paid entry.
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: 'Paid ledger · 42' },
                { key: 'bank', label: 'Bank transfer · 36' },
                { key: 'wallet', label: 'Wallet payouts · 6' },
              ].map((t) => {
                const active = ledgerTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setLedgerTab(t.key as any)}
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
                    {['SETTLEMENT / RECIPIENT', 'TYPE / PERIOD', 'GROSS BASIS', 'DEDUCTIONS', 'NET PAYOUT', 'PAID DATE', 'METHOD / REFERENCE', 'STATUS', 'ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredLedgerRows.map((row) => (
                    <tr key={row.settlementId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{row.settlementId}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.recipient}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.partnerType}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.period}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.grossBasis.toLocaleString()}</div>
                        {row.grossNote && <div style={{ fontSize: '11px', color: '#64748B' }}>{row.grossNote}</div>}
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.deductions.toLocaleString()}</div>
                        {row.deductionNote && <div style={{ fontSize: '11px', color: '#64748B' }}>{row.deductionNote}</div>}
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 700 }}>{row.netPayout.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.paidDate}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.paidTime}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.method}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.reference}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: '#DCFCE7', color: '#15803D' }}>
                          {row.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <button
                          type="button"
                          onClick={() => setReceiptModal(row)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          <FileText size={13} />
                          <span>Receipt / details</span>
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
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Reading the ledger</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Gross basis depends on the recipient type</div>
              {[
                { label: 'Vendor gross basis', val: 'Fulfilled sales' },
                { label: 'Agent gross basis', val: 'Earned order fees' },
                { label: 'Influencer gross basis', val: 'Earned commissions' },
                { label: 'Net payout', val: 'Gross basis less deductions' },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700 }}>{item.val}</span>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Visible-entry reconciliation</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>8 entries displayed · NPR</div>
              {[
                { label: 'Gross basis', val: '990,000' },
                { label: 'Deductions', val: '-102,000' },
                { label: 'Net payout / confirmed paid', val: '888,000' },
                { label: 'Other 34 entries this month', val: '2,508,000' },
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

      {/* Receipt Modal */}
      {receiptModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
                {receiptModal.settlementId} · {receiptModal.recipient}
              </h3>
              <button type="button" onClick={() => setReceiptModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Period</span>
                <strong>{receiptModal.period}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Method & reference</span>
                <strong>{receiptModal.method} · {receiptModal.reference}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px solid #E2E8F0' }}>
                <span>Confirmed net payout</span>
                <strong style={{ color: '#0B4EA2' }}>NPR {receiptModal.netPayout.toLocaleString()}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setReceiptModal(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
