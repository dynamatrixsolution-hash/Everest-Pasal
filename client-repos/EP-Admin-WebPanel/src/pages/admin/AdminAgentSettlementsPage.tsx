// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Finance & Settlements > Agent Settlements
// Visual Source of Truth: media_1795834048316_fd496cbc.jpg & media_1795834048315_78d9e471.jpg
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
  Settings,
  FileText,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

interface ReferralLedgerRow {
  settlementId: string;
  agentId: string;
  agentName: string;
  region: string;
  ordersCount: number;
  cycle: string;
  grossEarnings: number;
  deductions: number;
  deductionNote: string;
  netPayable: number;
  payoutRef: string;
  status: 'Awaiting approval' | 'Approved' | 'Ready' | 'Paid' | string;
}

interface EarningPeriodRow {
  agentId: string;
  agentName: string;
  region: string;
  period: string;
  eligibleOrders: number;
  earnings: number;
  earningsNote: string;
  adjustments: number;
  adjustmentNote: string;
  netPayable: number;
  paid: number;
  status: 'Ready' | 'Partially paid' | 'Paid' | string;
}

const formatSouthAsianNPR = (num: number): string => {
  return `NPR ${num.toLocaleString('en-IN')}`;
};

const INITIAL_REFERRAL_LEDGER: ReferralLedgerRow[] = [
  {
    settlementId: 'AS-26101',
    agentId: 'AG-021',
    agentName: 'Suman Karki',
    region: 'Kathmandu',
    ordersCount: 200,
    cycle: '16–31 Oct',
    grossEarnings: 40000,
    deductions: 4000,
    deductionNote: 'Withholding · 10%',
    netPayable: 36000,
    payoutRef: 'PAY-1046',
    status: 'Awaiting approval',
  },
  {
    settlementId: 'AS-26102',
    agentId: 'AG-022',
    agentName: 'Anita Shah',
    region: 'Lalitpur',
    ordersCount: 160,
    cycle: '16–31 Oct',
    grossEarnings: 32000,
    deductions: 3200,
    deductionNote: 'Withholding · 10%',
    netPayable: 28800,
    payoutRef: 'PAY-1043',
    status: 'Approved',
  },
  {
    settlementId: 'AS-26103',
    agentId: 'AG-023',
    agentName: 'Prakash Thapa',
    region: 'Pokhara',
    ordersCount: 140,
    cycle: '16–31 Oct',
    grossEarnings: 28000,
    deductions: 2800,
    deductionNote: 'Withholding · 10%',
    netPayable: 25200,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
  {
    settlementId: 'AS-26104',
    agentId: 'AG-024',
    agentName: 'Nisha Lama',
    region: 'Bhaktapur',
    ordersCount: 120,
    cycle: '16–31 Oct',
    grossEarnings: 24000,
    deductions: 2400,
    deductionNote: 'Withholding · 10%',
    netPayable: 21600,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
  {
    settlementId: 'AS-26105',
    agentId: 'AG-025',
    agentName: 'Deepak Joshi',
    region: 'Biratnagar',
    ordersCount: 100,
    cycle: '16–31 Oct',
    grossEarnings: 20000,
    deductions: 2000,
    deductionNote: 'Withholding · 10%',
    netPayable: 18000,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
  {
    settlementId: 'AS-26106',
    agentId: 'AG-026',
    agentName: 'Arjun Nepal',
    region: 'Butwal',
    ordersCount: 80,
    cycle: '16–31 Oct',
    grossEarnings: 16000,
    deductions: 1600,
    deductionNote: 'Withholding · 10%',
    netPayable: 14400,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
];

const INITIAL_EARNING_PERIODS: EarningPeriodRow[] = [
  {
    agentId: 'AG-021',
    agentName: 'Asha Gurung',
    region: 'Kathmandu',
    period: '01–31 Oct 2026',
    eligibleOrders: 200,
    earnings: 30000,
    earningsNote: '',
    adjustments: -2000,
    adjustmentNote: 'Duplicate fee correction',
    netPayable: 28000,
    paid: 0,
    status: 'Ready',
  },
  {
    agentId: 'AG-034',
    agentName: 'Suman Karki',
    region: 'Pokhara',
    period: '01–31 Oct 2026',
    eligibleOrders: 134,
    earnings: 20000,
    earningsNote: 'Rate exception applied',
    adjustments: 0,
    adjustmentNote: '',
    netPayable: 20000,
    paid: 8000,
    status: 'Partially paid',
  },
  {
    agentId: 'AG-018',
    agentName: 'Bikash Rai',
    region: 'Lalitpur',
    period: '01–31 Oct 2026',
    eligibleOrders: 100,
    earnings: 15000,
    earningsNote: '',
    adjustments: 0,
    adjustmentNote: '',
    netPayable: 15000,
    paid: 15000,
    status: 'Paid',
  },
  {
    agentId: 'AG-042',
    agentName: 'Prakash Thapa',
    region: 'Biratnagar',
    period: '01–31 Oct 2026',
    eligibleOrders: 66,
    earnings: 10000,
    earningsNote: 'Rate exception applied',
    adjustments: 0,
    adjustmentNote: '',
    netPayable: 10000,
    paid: 10000,
    status: 'Paid',
  },
  {
    agentId: 'AG-015',
    agentName: 'Mina Shrestha',
    region: 'Bhaktapur',
    period: '01–31 Oct 2026',
    eligibleOrders: 60,
    earnings: 9000,
    earningsNote: '',
    adjustments: 0,
    adjustmentNote: '',
    netPayable: 9000,
    paid: 9000,
    status: 'Paid',
  },
  {
    agentId: 'AG-027',
    agentName: 'Rajan Nepal',
    region: 'Butwal',
    period: '01–31 Oct 2026',
    eligibleOrders: 40,
    earnings: 6000,
    earningsNote: '',
    adjustments: 0,
    adjustmentNote: '',
    netPayable: 6000,
    paid: 6000,
    status: 'Paid',
  },
];

export const AdminAgentSettlementsPage: React.FC = () => {
  const [viewVariant, setViewVariant] = useState<'cycle' | 'operational'>('cycle');
  const [referralLedger, setReferralLedger] = useState<ReferralLedgerRow[]>(INITIAL_REFERRAL_LEDGER);
  const [earningPeriods, setEarningPeriods] = useState<EarningPeriodRow[]>(INITIAL_EARNING_PERIODS);

  // Cycle view filters & tabs
  const [cycleTab, setCycleTab] = useState<'all' | 'ready' | 'awaiting' | 'approved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [regionFilter, setRegionFilter] = useState('All regions');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [minPayableOnly, setMinPayableOnly] = useState(false);

  // Operational view tabs
  const [opTab, setOpTab] = useState<'all' | 'ready' | 'partial' | 'paid'>('all');

  // Modals & toast
  const [requestModalTarget, setRequestModalTarget] = useState<ReferralLedgerRow | null>(null);
  const [createBatchOpen, setCreateBatchOpen] = useState(false);
  const [selectedSettlementId, setSelectedSettlementId] = useState('AS-26103');
  const [payoutChannel, setPayoutChannel] = useState('Nabil Bank ConnectIPS');
  const [operationalModalRow, setOperationalModalRow] = useState<EarningPeriodRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchAgentSettlements = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/finance/agent-settlements');
      const payload = res?.data || res;
      if (Array.isArray(payload?.referralLedger) && payload.referralLedger.length > 0) {
        setReferralLedger(payload.referralLedger);
      }
      if (Array.isArray(payload?.earningPeriods) && payload.earningPeriods.length > 0) {
        setEarningPeriods(payload.earningPeriods);
      }
    } catch {
      // Keep verified baseline rows
    }
  };

  useEffect(() => {
    fetchAgentSettlements();
  }, []);

  const filteredReferralRows = useMemo(() => {
    return referralLedger.filter((row) => {
      if (cycleTab === 'ready' && row.status !== 'Ready') return false;
      if (cycleTab === 'awaiting' && row.status !== 'Awaiting approval') return false;
      if (cycleTab === 'approved' && row.status !== 'Approved') return false;

      if (statusFilter !== 'All statuses' && row.status !== statusFilter) return false;
      if (regionFilter !== 'All regions' && row.region !== regionFilter) return false;
      if (minPayableOnly && row.netPayable < 20000) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          row.agentName.toLowerCase().includes(q) ||
          row.agentId.toLowerCase().includes(q) ||
          row.settlementId.toLowerCase().includes(q) ||
          row.region.toLowerCase().includes(q) ||
          row.payoutRef.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [referralLedger, cycleTab, statusFilter, regionFilter, minPayableOnly, searchQuery]);

  const filteredOperationalRows = useMemo(() => {
    return earningPeriods.filter((row) => {
      if (opTab === 'ready' && row.status !== 'Ready') return false;
      if (opTab === 'partial' && row.status !== 'Partially paid') return false;
      if (opTab === 'paid' && row.status !== 'Paid') return false;

      if (statusFilter !== 'All statuses' && row.status !== statusFilter) return false;
      if (regionFilter !== 'All regions' && row.region !== regionFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          row.agentName.toLowerCase().includes(q) ||
          row.agentId.toLowerCase().includes(q) ||
          row.region.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [earningPeriods, opTab, statusFilter, regionFilter, searchQuery]);

  const awaitingCount = useMemo(
    () => referralLedger.filter((r) => r.status === 'Awaiting approval').length,
    [referralLedger]
  );
  const approvedCount = useMemo(
    () => referralLedger.filter((r) => r.status === 'Approved').length,
    [referralLedger]
  );

  const handleSubmitPayoutRequest = async (targetId: string, nextStatus = 'Awaiting approval') => {
    setSubmitting(true);
    const generatedRef = `PAY-${Math.floor(1047 + Math.random() * 50)}`;
    try {
      await ApiClient.post('/api/v1/admin/finance/agent-settlements/payout-request', {
        settlementId: targetId,
        status: nextStatus,
        payoutRef: generatedRef,
        channel: payoutChannel,
      });
      await fetchAgentSettlements();
    } catch {
      setReferralLedger((prev) =>
        prev.map((item) =>
          item.settlementId === targetId || item.agentId === targetId
            ? {
                ...item,
                status: nextStatus,
                payoutRef: item.payoutRef === 'No request yet' ? generatedRef : item.payoutRef,
              }
            : item
        )
      );
      setEarningPeriods((prev) =>
        prev.map((item) =>
          item.agentId === targetId
            ? {
                ...item,
                status: nextStatus === 'Paid' ? 'Paid' : nextStatus,
                paid: nextStatus === 'Paid' ? item.netPayable : item.paid,
              }
            : item
        )
      );
    } finally {
      setSubmitting(false);
      setCreateBatchOpen(false);
      setRequestModalTarget(null);
      setOperationalModalRow(null);
      showToast(`Agent settlement ${targetId} updated (${nextStatus})`);
    }
  };

  const handleExport = () => {
    if (viewVariant === 'cycle') {
      openExportDialog({
        filename: 'everest-pasal-agent-settlements-16-31-oct-2026',
        title: 'Agent Settlements — Referral & Withholding Cycle',
        subtitle: 'Settlement cycle: 16–31 October 2026 · PAN-verified referral commissions',
        docReference: 'FIN-AGT-202610',
        headers: [
          'Settlement ID',
          'Agent ID',
          'Agent Name',
          'Region',
          'Validated Orders',
          'Gross Earnings (NPR)',
          'Deductions (NPR)',
          'Net Payable (NPR)',
          'Payout Reference',
          'Status',
        ],
        rows: filteredReferralRows.map((r) => [
          r.settlementId,
          r.agentId,
          r.agentName,
          r.region,
          r.ordersCount,
          r.grossEarnings,
          r.deductions,
          r.netPayable,
          r.payoutRef,
          r.status,
        ]),
        totals: {
          'Gross Referral Earnings': 'NPR 1,60,000',
          'Withholding Deductions (10% TDS)': '- NPR 16,000',
          'Net Amount Payable': 'NPR 1,44,000',
        },
      });
    } else {
      openExportDialog({
        filename: 'everest-pasal-agent-earning-periods-oct-2026',
        title: 'Agent Settlements — Regional Order-Fee Earning Periods',
        subtitle: 'Period: 01–31 Oct 2026 · Completed order delivery-support settlements',
        docReference: 'FIN-AGT-OP-202610',
        headers: [
          'Agent ID',
          'Agent Name',
          'Region',
          'Period',
          'Eligible Orders',
          'Earnings (NPR)',
          'Adjustments (NPR)',
          'Net Payable (NPR)',
          'Paid (NPR)',
          'Status',
        ],
        rows: filteredOperationalRows.map((r) => [
          r.agentId,
          r.agentName,
          r.region,
          r.period,
          r.eligibleOrders,
          r.earnings,
          r.adjustments,
          r.netPayable,
          r.paid,
          r.status,
        ]),
        totals: {
          'Eligible Completed Orders': 600,
          'Gross Agent Earnings': 'NPR 90,000',
          'Net Agent Payable': 'NPR 88,000',
          'Paid / Outstanding': 'NPR 48,000 / NPR 40,000',
        },
      });
    }
  };

  const renderStatusPill = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'Awaiting approval': { bg: '#FEF3C7', color: '#B45309' },
      'Partially paid': { bg: '#FEF3C7', color: '#B45309' },
      Approved: { bg: '#DBEAFE', color: '#1D4ED8' },
      Ready: { bg: '#DCFCE7', color: '#15803D' },
      Paid: { bg: '#DCFCE7', color: '#15803D' },
    };
    const theme = map[status] || { bg: '#F1F5F9', color: '#475569' };
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 10px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: theme.bg,
          color: theme.color,
          whiteSpace: 'nowrap',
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
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2)',
            zIndex: 9999,
          }}
        >
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ================================================================ */}
      {/* TOP PAGE HEADER + VIEW MODE SWITCHER */}
      {/* ================================================================ */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '20px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0', lineHeight: 1.25 }}>
            Agent Settlements
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            {viewVariant === 'cycle'
              ? 'Review referral earnings, withholding and agent payout eligibility by region.'
              : 'Reconcile agent earnings by completed order and service region, then settle eligible balances.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* 2-Screenshot View Mode Switcher */}
          <div
            style={{
              display: 'inline-flex',
              backgroundColor: '#F1F5F9',
              padding: '3px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
            }}
          >
            <button
              type="button"
              onClick={() => setViewVariant('cycle')}
              style={{
                padding: '6px 11px',
                fontSize: '11.5px',
                fontWeight: viewVariant === 'cycle' ? 600 : 500,
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewVariant === 'cycle' ? '#FFFFFF' : 'transparent',
                color: viewVariant === 'cycle' ? '#0F172A' : '#64748B',
                boxShadow: viewVariant === 'cycle' ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Referral cycle
            </button>
            <button
              type="button"
              onClick={() => setViewVariant('operational')}
              style={{
                padding: '6px 11px',
                fontSize: '11.5px',
                fontWeight: viewVariant === 'operational' ? 600 : 500,
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewVariant === 'operational' ? '#FFFFFF' : 'transparent',
                color: viewVariant === 'operational' ? '#0F172A' : '#64748B',
                boxShadow: viewVariant === 'operational' ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Earning periods
            </button>
          </div>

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
            <span>{viewVariant === 'cycle' ? 'Export' : 'Export settlements'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const firstReady = referralLedger.find((r) => r.status === 'Ready') || referralLedger[0];
              if (firstReady) setSelectedSettlementId(firstReady.settlementId);
              setCreateBatchOpen(true);
            }}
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
            {viewVariant === 'cycle' ? <ArrowRight size={14} /> : <Plus size={14} />}
            <span>{viewVariant === 'cycle' ? 'Create payout request' : 'Prepare agent batch'}</span>
          </button>
        </div>
      </div>

      {/* ================================================================ */}
      {/* VARIANT 1: REFERRAL & WITHHOLDING CYCLE VIEW (Image 1) */}
      {/* ================================================================ */}
      {viewVariant === 'cycle' ? (
        <>
          {/* 4 KPI Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              marginBottom: '16px',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '18px 20px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Gross referral earnings</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                {formatSouthAsianNPR(160000)}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>800 validated referred orders · 2% rate</div>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '18px 20px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Withholding deductions</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                {formatSouthAsianNPR(16000)}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>10% sample withholding · PAN verified</div>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '18px 20px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Net payable</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                {formatSouthAsianNPR(144000)}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Gross earnings less all deductions</div>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '18px 20px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Settlement partners</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                {referralLedger.length}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                {awaitingCount} awaiting approval · {approvedCount} approved
              </div>
            </div>
          </div>

          {/* Blue Info Banner */}
          <div
            style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #DBEAFE',
              borderRadius: '10px',
              padding: '13px 16px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              marginBottom: '18px',
            }}
          >
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E3A8A', marginBottom: '2px' }}>
                Settlement cycle · 16–31 October 2026
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Gross earnings are earned referral commissions, not referred order value. Only validated, non-returned orders qualify.
              </div>
            </div>
          </div>

          {/* Main Ledger Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '18px 20px',
              marginBottom: '18px',
            }}
          >
            {/* Status Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: `All partners · ${referralLedger.length}` },
                { key: 'ready', label: 'Ready to request' },
                { key: 'awaiting', label: 'Awaiting approval' },
                { key: 'approved', label: 'Approved · unpaid' },
              ].map((t) => {
                const active = cycleTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setCycleTab(t.key as any)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '7px',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: active ? 600 : 500,
                      backgroundColor: active ? '#EFF6FF' : 'transparent',
                      color: active ? '#0B4EA2' : '#64748B',
                      cursor: 'pointer',
                      fontFamily: "'Poppins', sans-serif",
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Filter Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
                marginBottom: showMoreFilters ? '12px' : '18px',
              }}
            >
              <div
                style={{
                  flex: '1 1 240px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '8px 12px',
                }}
              >
                <input
                  type="text"
                  placeholder="Search agent, ID or settlement"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    fontSize: '12.5px',
                    color: '#0F172A',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                />
                <Search size={14} color="#64748B" />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12.5px',
                  color: '#334155',
                  fontFamily: "'Poppins', sans-serif",
                  cursor: 'pointer',
                }}
              >
                <option value="All statuses">All statuses</option>
                <option value="Awaiting approval">Awaiting approval</option>
                <option value="Approved">Approved</option>
                <option value="Ready">Ready</option>
                <option value="Paid">Paid</option>
              </select>

              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12.5px',
                  color: '#334155',
                  fontFamily: "'Poppins', sans-serif",
                  cursor: 'pointer',
                }}
              >
                <option value="All regions">All regions</option>
                <option value="Kathmandu">Kathmandu</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Pokhara">Pokhara</option>
                <option value="Bhaktapur">Bhaktapur</option>
                <option value="Biratnagar">Biratnagar</option>
                <option value="Butwal">Butwal</option>
              </select>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  color: '#334155',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <span>16–31 Oct 2026</span>
                <Calendar size={14} color="#64748B" />
              </div>

              <button
                type="button"
                onClick={() => setShowMoreFilters((v) => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  backgroundColor: showMoreFilters ? '#F8FAFC' : '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#0F172A',
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                <SlidersHorizontal size={13} />
                <span>More filters</span>
              </button>
            </div>

            {showMoreFilters && (
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#334155', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={minPayableOnly}
                    onChange={(e) => setMinPayableOnly(e.target.checked)}
                  />
                  <span>Only show settlements above NPR 20,000 net payable</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('All statuses');
                    setRegionFilter('All regions');
                    setMinPayableOnly(false);
                    setCycleTab('all');
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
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
            )}

            {/* Ledger Section Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>Agent settlement ledger</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                {filteredReferralRows.length} results · Sorted by most recent
              </span>
            </div>

            {/* Responsive Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['AGENT / DETAILS', 'SETTLEMENT / CYCLE', 'GROSS EARNINGS', 'DEDUCTIONS', 'NET PAYABLE', 'STATUS', 'NEXT ACTION'].map(
                      (col) => (
                        <th
                          key={col}
                          style={{
                            textAlign: 'left',
                            padding: '11px 12px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            color: '#64748B',
                            letterSpacing: '0.4px',
                          }}
                        >
                          {col}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredReferralRows.map((row) => (
                    <tr key={row.settlementId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0B4EA2', marginBottom: '2px' }}>
                          {row.agentName}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {row.region} · {row.ordersCount} orders
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A', marginBottom: '2px' }}>
                          {row.settlementId}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {row.agentId} · {row.cycle}
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px', fontSize: '12.5px', fontWeight: 500, color: '#0F172A' }}>
                        {formatSouthAsianNPR(row.grossEarnings)}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A', marginBottom: '2px' }}>
                          {formatSouthAsianNPR(row.deductions)}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.deductionNote}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
                          {formatSouthAsianNPR(row.netPayable)}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.payoutRef}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>{renderStatusPill(row.status)}</td>
                      <td style={{ padding: '14px 12px' }}>
                        {row.status === 'Ready' ? (
                          <button
                            type="button"
                            onClick={() => setRequestModalTarget(row)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              border: 'none',
                              background: 'none',
                              color: '#0B4EA2',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                              fontFamily: "'Poppins', sans-serif",
                            }}
                          >
                            <Settings size={13} />
                            <span>Create request</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setRequestModalTarget(row)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              border: 'none',
                              background: 'none',
                              color: '#0B4EA2',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                              fontFamily: "'Poppins', sans-serif",
                            }}
                          >
                            <Eye size={13} />
                            <span>View request</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                paddingTop: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#64748B' }}>
                <span>
                  Showing 1–{filteredReferralRows.length} of {referralLedger.length} records
                </span>
                <span>6 per page ▾</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                <button
                  type="button"
                  disabled
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontWeight: 500,
                    fontSize: '12px',
                    cursor: 'default',
                  }}
                >
                  Previous
                </button>
                <span
                  style={{
                    padding: '6px 11px',
                    borderRadius: '6px',
                    backgroundColor: '#EFF6FF',
                    color: '#0B4EA2',
                    fontWeight: 600,
                  }}
                >
                  1
                </span>
                <span style={{ color: '#64748B', padding: '0 4px' }}>of 1</span>
                <button
                  type="button"
                  disabled
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontWeight: 500,
                    fontSize: '12px',
                    cursor: 'default',
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* Bottom 2 Cards: Earnings reconciliation & Cycle & payout policy */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
              marginBottom: '18px',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '20px 22px',
              }}
            >
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                Earnings reconciliation
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>Current cycle · NPR</div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12.5px',
                }}
              >
                <span style={{ color: '#475569' }}>Gross referral earnings</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>NPR 1,60,000</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12.5px',
                }}
              >
                <span style={{ color: '#475569' }}>Withholding deductions</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>- NPR 16,000</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0 2px 0',
                  fontSize: '12.5px',
                }}
              >
                <span style={{ color: '#475569' }}>Net amount payable</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>NPR 1,44,000</span>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '20px 22px',
              }}
            >
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                Cycle & payout policy
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
                Review before creating a payout request
              </div>

              <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: '0 0 12px 0' }}>
                Referral rate: 2% of eligible sales. The NPR 1,60,000 earned commission comes from NPR 80,00,000 in attributed sales.
              </p>
              <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: '0 0 14px 0' }}>
                Minimum payout NPR 5,000 · Bank account and PAN required · Next payment run 02 Nov 2026, 14:00 NPT.
              </p>
              <span
                style={{
                  display: 'inline-block',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: 600,
                  backgroundColor: '#DCFCE7',
                  color: '#15803D',
                }}
              >
                Verified
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
              fontSize: '11px',
              color: '#64748B',
            }}
          >
            <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
            <span>Everest Pasal / Finance</span>
          </div>
        </>
      ) : (
        /* ================================================================ */
        /* VARIANT 2: OPERATIONAL EARNING PERIODS VIEW (Image 2) */
        /* ================================================================ */
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              marginBottom: '16px',
            }}
          >
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Eligible completed orders</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>600</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>6 agents · 01–31 Oct 2026</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Gross agent earnings</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 90,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>600 eligible orders × NPR 150</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Net agent payable</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 88,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>90,000 earnings – 2,000 adjustment</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Paid / outstanding</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>48,000 / 40,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR · 2 agents with open balances</div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #DBEAFE',
              borderRadius: '10px',
              padding: '13px 16px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              marginBottom: '18px',
            }}
          >
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
                Agent earnings are separate from vendor sale proceeds
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Only eligible completed orders earn the fixed delivery-support fee. Adjustments shown below are approved corrections, not additional sales deductions.
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '18px 20px',
              marginBottom: '18px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: `All agents · ${earningPeriods.length}` },
                { key: 'ready', label: 'Ready · 1' },
                { key: 'partial', label: 'Partially paid · 1' },
                { key: 'paid', label: 'Paid · 4' },
              ].map((t) => {
                const active = opTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setOpTab(t.key as any)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '7px',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: active ? 600 : 500,
                      backgroundColor: active ? '#EFF6FF' : 'transparent',
                      color: active ? '#0B4EA2' : '#64748B',
                      cursor: 'pointer',
                      fontFamily: "'Poppins', sans-serif",
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '18px' }}>
              <div
                style={{
                  flex: '1 1 220px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '8px 12px',
                }}
              >
                <input
                  type="text"
                  placeholder="Search agent, region or ID"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    fontSize: '12.5px',
                    color: '#0F172A',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                />
                <Search size={14} color="#64748B" />
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  color: '#334155',
                }}
              >
                <span>01–31 Oct 2026</span>
                <Calendar size={14} color="#64748B" />
              </div>

              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12.5px',
                  color: '#334155',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                <option value="All regions">All regions</option>
                <option value="Kathmandu">Kathmandu</option>
                <option value="Pokhara">Pokhara</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Biratnagar">Biratnagar</option>
                <option value="Bhaktapur">Bhaktapur</option>
                <option value="Butwal">Butwal</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12.5px',
                  color: '#334155',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                <option value="All statuses">All statuses</option>
                <option value="Ready">Ready</option>
                <option value="Partially paid">Partially paid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>Agent earning periods</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                {filteredOperationalRows.length} results · All amounts in NPR
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '860px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['AGENT / REGION', 'PERIOD', 'ELIGIBLE ORDERS', 'EARNINGS', 'ADJUSTMENTS', 'NET PAYABLE', 'PAID', 'STATUS', 'ACTION'].map(
                      (col) => (
                        <th
                          key={col}
                          style={{
                            textAlign: 'left',
                            padding: '11px 10px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            color: '#64748B',
                            letterSpacing: '0.4px',
                          }}
                        >
                          {col}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredOperationalRows.map((row) => (
                    <tr key={row.agentId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
                          {row.agentName}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {row.agentId} · {row.region}
                        </div>
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12px', color: '#334155' }}>{row.period}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', color: '#0F172A' }}>{row.eligibleOrders}</td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', color: '#0F172A' }}>{row.earnings.toLocaleString()}</div>
                        {row.earningsNote && <div style={{ fontSize: '11px', color: '#64748B' }}>{row.earningsNote}</div>}
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', color: '#0F172A' }}>{row.adjustments.toLocaleString()}</div>
                        {row.adjustmentNote && <div style={{ fontSize: '11px', color: '#64748B' }}>{row.adjustmentNote}</div>}
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                        {row.netPayable.toLocaleString()}
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', color: '#334155' }}>{row.paid.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px' }}>{renderStatusPill(row.status)}</td>
                      <td style={{ padding: '14px 10px' }}>
                        <button
                          type="button"
                          onClick={() => setOperationalModalRow(row)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            border: 'none',
                            background: 'none',
                            color: '#0B4EA2',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: 0,
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        >
                          <FileText size={13} />
                          <span>
                            {row.status === 'Ready'
                              ? 'Review settlement'
                              : row.status === 'Partially paid'
                              ? 'Review balance'
                              : 'View receipt'}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom 2 Cards: Regional earning summary & Open balance checks */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
              marginBottom: '18px',
            }}
          >
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                Regional earning summary
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
                Gross earnings before corrections · NPR
              </div>
              {[
                { label: 'Kathmandu Valley · 360 orders', val: '54,000' },
                { label: 'Pokhara · 134 orders', val: '20,000' },
                { label: 'Biratnagar · 66 orders', val: '10,000' },
                { label: 'Butwal · 40 orders', val: '6,000' },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: idx < 3 ? '1px solid #F1F5F9' : 'none',
                    fontSize: '12.5px',
                  }}
                >
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{item.val}</span>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                Open balance checks
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
                Next action before the 02 Nov payout run
              </div>
              {[
                { label: 'Asha · net eligible balance', val: '28,000' },
                { label: 'Asha · request on bank-name hold', val: '20,000' },
                { label: 'Suman · remaining balance', val: '12,000' },
                { label: 'Suman · verified payout request', val: '10,000' },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: idx < 3 ? '1px solid #F1F5F9' : 'none',
                    fontSize: '12.5px',
                  }}
                >
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{item.val}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
            <span>Everest Pasal / Finance & Settlement</span>
          </div>
        </>
      )}

      {/* ================================================================ */}
      {/* MODAL 1: CREATE PAYOUT REQUEST / BATCH */}
      {/* ================================================================ */}
      {createBatchOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.48)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                Create Agent Payout Request
              </h3>
              <button
                type="button"
                onClick={() => setCreateBatchOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Select eligible agent settlement
              </label>
              <select
                value={selectedSettlementId}
                onChange={(e) => setSelectedSettlementId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12.5px',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                {referralLedger.map((r) => (
                  <option key={r.settlementId} value={r.settlementId}>
                    {r.settlementId} — {r.agentName} ({r.region}) · {formatSouthAsianNPR(r.netPayable)} [{r.status}]
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Disbursement bank channel
              </label>
              <select
                value={payoutChannel}
                onChange={(e) => setPayoutChannel(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12.5px',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                <option value="Nabil Bank ConnectIPS">Nabil Bank ConnectIPS</option>
                <option value="NIC Asia Corporate EFT">NIC Asia Corporate EFT</option>
                <option value="Global IME RTGS">Global IME RTGS</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setCreateBatchOpen(false)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmitPayoutRequest(selectedSettlementId, 'Awaiting approval')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0B4EA2',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {submitting ? 'Submitting...' : 'Submit for approval'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 2: ROW PAYOUT REQUEST INSPECTOR / APPROVAL */}
      {/* ================================================================ */}
      {requestModalTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.48)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                  {requestModalTarget.settlementId} · {requestModalTarget.agentName}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  {requestModalTarget.agentId} · {requestModalTarget.region} · {requestModalTarget.ordersCount} validated orders
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRequestModalTarget(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '14px',
                marginBottom: '18px',
                fontSize: '12.5px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748B' }}>Gross referral earnings</span>
                <span style={{ fontWeight: 600 }}>{formatSouthAsianNPR(requestModalTarget.grossEarnings)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748B' }}>Withholding (10% PAN verified)</span>
                <span style={{ fontWeight: 600 }}>- {formatSouthAsianNPR(requestModalTarget.deductions)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                <span style={{ fontWeight: 600 }}>Net payable ({requestModalTarget.payoutRef})</span>
                <span style={{ fontWeight: 700, color: '#0B4EA2' }}>
                  {formatSouthAsianNPR(requestModalTarget.netPayable)}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setRequestModalTarget(null)}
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
                Close
              </button>
              {requestModalTarget.status === 'Ready' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmitPayoutRequest(requestModalTarget.settlementId, 'Awaiting approval')}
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
                  Create payout request
                </button>
              )}
              {requestModalTarget.status === 'Awaiting approval' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmitPayoutRequest(requestModalTarget.settlementId, 'Approved')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#15803D',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Approve request
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL 3: OPERATIONAL EARNING PERIOD REVIEW */}
      {/* ================================================================ */}
      {operationalModalRow && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.48)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '460px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
                {operationalModalRow.agentName} ({operationalModalRow.agentId})
              </h3>
              <button
                type="button"
                onClick={() => setOperationalModalRow(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', marginTop: 0 }}>
              {operationalModalRow.region} · {operationalModalRow.period} · {operationalModalRow.eligibleOrders} completed orders
            </p>
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '14px',
                fontSize: '12.5px',
                marginBottom: '16px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Net payable</span>
                <strong>NPR {operationalModalRow.netPayable.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Paid to date</span>
                <strong>NPR {operationalModalRow.paid.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Remaining balance</span>
                <strong>NPR {(operationalModalRow.netPayable - operationalModalRow.paid).toLocaleString()}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setOperationalModalRow(null)}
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
                Close
              </button>
              {operationalModalRow.status !== 'Paid' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmitPayoutRequest(operationalModalRow.agentId, 'Paid')}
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
                  Mark balance settled
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
