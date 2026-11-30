// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Finance & Settlements > Influencer Settlements
// Visual Source of Truth: media_1795836299965_c7ebc3a1.jpg & media_1795836299980_6844ea07.jpg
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

interface InfluencerCycleRow {
  settlementId: string;
  influencerId: string;
  influencerName: string;
  handle: string;
  campaign: string;
  salesCount: number;
  cycle: string;
  grossEarnings: number;
  deductions: number;
  deductionNote: string;
  netPayable: number;
  payoutRef: string;
  status: 'Awaiting approval' | 'Returned' | 'Draft' | 'Ready' | 'Approved' | 'Paid' | string;
}

interface InfluencerPeriodRow {
  influencerId: string;
  influencerName: string;
  campaign: string;
  period: string;
  eligibleSales: number;
  earnedCommission: number;
  earnedNote: string;
  adjWithholding: string;
  adjNote: string;
  netPayable: number;
  paid: number;
  status: 'Ready' | 'Partially paid' | 'Paid' | string;
}

const formatSouthAsianNPR = (num: number): string => `NPR ${num.toLocaleString('en-IN')}`;

const INITIAL_CYCLE_LEDGER: InfluencerCycleRow[] = [
  {
    settlementId: 'IS-26101',
    influencerId: 'IN-011',
    influencerName: 'Mina Rai',
    handle: '@mina.explores',
    campaign: 'Tihar Glow 2026',
    salesCount: 150,
    cycle: '16–31 Oct',
    grossEarnings: 18000,
    deductions: 1800,
    deductionNote: 'Withholding · 10%',
    netPayable: 16200,
    payoutRef: 'PAY-1045',
    status: 'Awaiting approval',
  },
  {
    settlementId: 'IS-26102',
    influencerId: 'IN-012',
    influencerName: 'Rohan Shrestha',
    handle: '@rohan.tech',
    campaign: 'Tech Finds',
    salesCount: 120,
    cycle: '16–31 Oct',
    grossEarnings: 14400,
    deductions: 1440,
    deductionNote: 'Withholding · 10%',
    netPayable: 12960,
    payoutRef: 'PAY-1042',
    status: 'Returned',
  },
  {
    settlementId: 'IS-26103',
    influencerId: 'IN-013',
    influencerName: 'Puja Adhikari',
    handle: '@puja.lifestyle',
    campaign: 'Festive Home',
    salesCount: 100,
    cycle: '16–31 Oct',
    grossEarnings: 12000,
    deductions: 1200,
    deductionNote: 'Withholding · 10%',
    netPayable: 10800,
    payoutRef: 'PAY-1041',
    status: 'Draft',
  },
  {
    settlementId: 'IS-26104',
    influencerId: 'IN-014',
    influencerName: 'Bina Gurung',
    handle: '@bina.styles',
    campaign: 'Everyday Style',
    salesCount: 90,
    cycle: '16–31 Oct',
    grossEarnings: 10800,
    deductions: 1080,
    deductionNote: 'Withholding · 10%',
    netPayable: 9720,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
  {
    settlementId: 'IS-26105',
    influencerId: 'IN-015',
    influencerName: 'Aayush Tamang',
    handle: '@aayush.trails',
    campaign: 'Outdoor Nepal',
    salesCount: 80,
    cycle: '16–31 Oct',
    grossEarnings: 9600,
    deductions: 960,
    deductionNote: 'Withholding · 10%',
    netPayable: 8640,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
  {
    settlementId: 'IS-26106',
    influencerId: 'IN-016',
    influencerName: 'Sujata Basnet',
    handle: '@sujata.home',
    campaign: 'Festive Home',
    salesCount: 60,
    cycle: '16–31 Oct',
    grossEarnings: 7200,
    deductions: 720,
    deductionNote: 'Withholding · 10%',
    netPayable: 6480,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
];

const INITIAL_PERIOD_LEDGER: InfluencerPeriodRow[] = [
  {
    influencerId: 'INF-012',
    influencerName: 'Nisha Lama',
    campaign: 'Festive Home',
    period: '01–31 Oct 2026',
    eligibleSales: 240000,
    earnedCommission: 12000,
    earnedNote: '5% accrued',
    adjWithholding: '-2,000 / 0',
    adjNote: 'Attribution correction',
    netPayable: 10000,
    paid: 0,
    status: 'Ready',
  },
  {
    influencerId: 'INF-019',
    influencerName: 'Rohan Shrestha',
    campaign: 'Outdoor Nepal',
    period: '01–31 Oct 2026',
    eligibleSales: 180000,
    earnedCommission: 9000,
    earnedNote: '5% accrued',
    adjWithholding: '0 / 0',
    adjNote: '',
    netPayable: 9000,
    paid: 9000,
    status: 'Paid',
  },
  {
    influencerId: 'INF-023',
    influencerName: 'Anita Shah',
    campaign: 'Everyday Style',
    period: '01–31 Oct 2026',
    eligibleSales: 160000,
    earnedCommission: 8000,
    earnedNote: '5% accrued',
    adjWithholding: '0 / 0',
    adjNote: '',
    netPayable: 8000,
    paid: 0,
    status: 'Ready',
  },
  {
    influencerId: 'INF-031',
    influencerName: 'Puja Adhikari',
    campaign: 'Festive Home',
    period: '01–31 Oct 2026',
    eligibleSales: 120000,
    earnedCommission: 6000,
    earnedNote: '5% accrued',
    adjWithholding: '0 / 0',
    adjNote: '',
    netPayable: 6000,
    paid: 6000,
    status: 'Paid',
  },
  {
    influencerId: 'INF-008',
    influencerName: 'Deepak Joshi',
    campaign: 'Tech Finds',
    period: '01–31 Oct 2026',
    eligibleSales: 80000,
    earnedCommission: 4000,
    earnedNote: '5% accrued',
    adjWithholding: '0 / 0',
    adjNote: '',
    netPayable: 4000,
    paid: 4000,
    status: 'Paid',
  },
  {
    influencerId: 'INF-016',
    influencerName: 'Arjun Nepal',
    campaign: 'Everyday Style',
    period: '01–31 Oct 2026',
    eligibleSales: 60000,
    earnedCommission: 3000,
    earnedNote: '5% accrued',
    adjWithholding: '0 / 0',
    adjNote: '',
    netPayable: 3000,
    paid: 1000,
    status: 'Partially paid',
  },
];

export const AdminInfluencerSettlementsPage: React.FC = () => {
  const [viewVariant, setViewVariant] = useState<'cycle' | 'periods'>('cycle');
  const [cycleLedger, setCycleLedger] = useState<InfluencerCycleRow[]>(INITIAL_CYCLE_LEDGER);
  const [periodLedger, setPeriodLedger] = useState<InfluencerPeriodRow[]>(INITIAL_PERIOD_LEDGER);

  const [cycleTab, setCycleTab] = useState<'all' | 'ready' | 'awaiting' | 'approved'>('all');
  const [periodTab, setPeriodTab] = useState<'all' | 'ready' | 'partial' | 'paid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [campaignFilter, setCampaignFilter] = useState('All campaigns');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('IS-26104');
  const [modalRow, setModalRow] = useState<InfluencerCycleRow | null>(null);
  const [periodModalRow, setPeriodModalRow] = useState<InfluencerPeriodRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/finance/influencer-settlements');
      const payload = res?.data || res;
      if (Array.isArray(payload?.cycleLedger) && payload.cycleLedger.length > 0) setCycleLedger(payload.cycleLedger);
      if (Array.isArray(payload?.periodLedger) && payload.periodLedger.length > 0) setPeriodLedger(payload.periodLedger);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredCycleRows = useMemo(() => {
    return cycleLedger.filter((r) => {
      if (cycleTab === 'ready' && r.status !== 'Ready') return false;
      if (cycleTab === 'awaiting' && r.status !== 'Awaiting approval') return false;
      if (cycleTab === 'approved' && r.status !== 'Approved') return false;
      if (statusFilter !== 'All statuses' && r.status !== statusFilter) return false;
      if (campaignFilter !== 'All campaigns' && r.campaign !== campaignFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !r.influencerName.toLowerCase().includes(q) &&
          !r.handle.toLowerCase().includes(q) &&
          !r.settlementId.toLowerCase().includes(q) &&
          !r.influencerId.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [cycleLedger, cycleTab, statusFilter, campaignFilter, searchQuery]);

  const filteredPeriodRows = useMemo(() => {
    return periodLedger.filter((r) => {
      if (periodTab === 'ready' && r.status !== 'Ready') return false;
      if (periodTab === 'partial' && r.status !== 'Partially paid') return false;
      if (periodTab === 'paid' && r.status !== 'Paid') return false;
      if (campaignFilter !== 'All campaigns' && r.campaign !== campaignFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.influencerName.toLowerCase().includes(q) && !r.campaign.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [periodLedger, periodTab, campaignFilter, searchQuery]);

  const awaitingCount = useMemo(() => cycleLedger.filter((r) => r.status === 'Awaiting approval').length, [cycleLedger]);
  const returnedCount = useMemo(() => cycleLedger.filter((r) => r.status === 'Returned').length, [cycleLedger]);

  const handleAction = async (targetId: string, nextStatus: string) => {
    setSubmitting(true);
    const ref = `PAY-${Math.floor(1050 + Math.random() * 40)}`;
    try {
      await ApiClient.post('/api/v1/admin/finance/influencer-settlements/action', {
        settlementId: targetId,
        status: nextStatus,
        payoutRef: ref,
      });
      await fetchData();
    } catch {
      setCycleLedger((prev) =>
        prev.map((r) =>
          r.settlementId === targetId
            ? { ...r, status: nextStatus, payoutRef: r.payoutRef === 'No request yet' ? ref : r.payoutRef }
            : r
        )
      );
      setPeriodLedger((prev) =>
        prev.map((r) =>
          r.influencerId === targetId
            ? { ...r, status: nextStatus, paid: nextStatus === 'Paid' ? r.netPayable : r.paid }
            : r
        )
      );
    } finally {
      setSubmitting(false);
      setCreateOpen(false);
      setModalRow(null);
      setPeriodModalRow(null);
      showToast(`Influencer settlement ${targetId} updated (${nextStatus})`);
    }
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-influencer-settlements-oct-2026',
      title: 'Influencer Settlements — Validated Campaign Commissions',
      subtitle: 'Settlement cycle: 16–31 October 2026 · PAN-verified withholding & attribution',
      docReference: 'FIN-INF-202610',
      headers: ['Settlement ID', 'Influencer', 'Handle', 'Attributed Sales', 'Gross Earnings (NPR)', 'Withholding (NPR)', 'Net Payable (NPR)', 'Payout Ref', 'Status'],
      rows: filteredCycleRows.map((r) => [
        r.settlementId,
        r.influencerName,
        r.handle,
        r.salesCount,
        r.grossEarnings,
        r.deductions,
        r.netPayable,
        r.payoutRef,
        r.status,
      ]),
      totals: {
        'Gross Campaign Earnings': 'NPR 72,000',
        'Withholding Deductions (10%)': '- NPR 7,200',
        'Net Amount Payable': 'NPR 64,800',
      },
    });
  };

  const renderBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'Awaiting approval': { bg: '#FEF3C7', color: '#B45309' },
      'Partially paid': { bg: '#FEF3C7', color: '#B45309' },
      Returned: { bg: '#FEE2E2', color: '#B91C1C' },
      Draft: { bg: '#DBEAFE', color: '#1D4ED8' },
      Approved: { bg: '#DBEAFE', color: '#1D4ED8' },
      Ready: { bg: '#DCFCE7', color: '#15803D' },
      Paid: { bg: '#DCFCE7', color: '#15803D' },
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>Influencer Settlements</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            {viewVariant === 'cycle'
              ? 'Settle validated campaign commissions with clear deductions and attribution context.'
              : 'Move eligible campaign commissions from accrued earnings to confirmed payments.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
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
              }}
            >
              Withholding cycle
            </button>
            <button
              type="button"
              onClick={() => setViewVariant('periods')}
              style={{
                padding: '6px 11px',
                fontSize: '11.5px',
                fontWeight: viewVariant === 'periods' ? 600 : 500,
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewVariant === 'periods' ? '#FFFFFF' : 'transparent',
                color: viewVariant === 'periods' ? '#0F172A' : '#64748B',
              }}
            >
              Settlement periods
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 15px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
          >
            <Download size={14} color="#475569" />
            <span>{viewVariant === 'cycle' ? 'Export' : 'Export commissions'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const ready = cycleLedger.find((r) => r.status === 'Ready') || cycleLedger[0];
              if (ready) setSelectedId(ready.settlementId);
              setCreateOpen(true);
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 16px', backgroundColor: '#0B4EA2', border: '1px solid #0B4EA2', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
          >
            {viewVariant === 'cycle' ? <ArrowRight size={14} /> : <Plus size={14} />}
            <span>{viewVariant === 'cycle' ? 'Create payout request' : 'Prepare settlement'}</span>
          </button>
        </div>
      </div>

      {viewVariant === 'cycle' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Gross campaign earnings</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{formatSouthAsianNPR(72000)}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>600 attributed sales · 1% campaign rate</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Withholding deductions</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{formatSouthAsianNPR(7200)}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>10% sample withholding · PAN verified</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Net payable</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{formatSouthAsianNPR(64800)}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Gross earnings less all deductions</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Settlement partners</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{cycleLedger.length}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                {awaitingCount} awaiting approval · {returnedCount} returned
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E3A8A', marginBottom: '2px' }}>
                Settlement cycle · 16–31 October 2026
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Gross earnings are attributed campaign commissions, not product sales. Cancelled and returned conversions are excluded before accrual.
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: `All partners · ${cycleLedger.length}` },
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
                    }}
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
                  placeholder="Search influencer, ID or settlement"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px' }}
                />
                <Search size={14} color="#64748B" />
              </div>

              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
                <option value="All statuses">All statuses</option>
                <option value="Awaiting approval">Awaiting approval</option>
                <option value="Returned">Returned</option>
                <option value="Draft">Draft</option>
                <option value="Ready">Ready</option>
              </select>

              <select value={campaignFilter} onChange={(e) => setCampaignFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
                <option value="All campaigns">All campaigns</option>
                <option value="Tihar Glow 2026">Tihar Glow 2026</option>
                <option value="Tech Finds">Tech Finds</option>
                <option value="Festive Home">Festive Home</option>
                <option value="Everyday Style">Everyday Style</option>
                <option value="Outdoor Nepal">Outdoor Nepal</option>
              </select>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', color: '#334155' }}>
                <span>16–31 Oct 2026</span>
                <Calendar size={14} color="#64748B" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All statuses');
                  setCampaignFilter('All campaigns');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                <SlidersHorizontal size={13} />
                <span>More filters</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Influencer settlement ledger</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredCycleRows.length} results · Sorted by most recent</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['INFLUENCER / DETAILS', 'SETTLEMENT / CYCLE', 'GROSS EARNINGS', 'DEDUCTIONS', 'NET PAYABLE', 'STATUS', 'NEXT ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 12px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCycleRows.map((row) => (
                    <tr key={row.settlementId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0B4EA2', marginBottom: '2px' }}>{row.influencerName}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {row.handle} · {row.salesCount} sales
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.settlementId}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {row.influencerId} · {row.cycle}
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px', fontSize: '12.5px', fontWeight: 500 }}>
                        {formatSouthAsianNPR(row.grossEarnings)}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{formatSouthAsianNPR(row.deductions)}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.deductionNote}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>{formatSouthAsianNPR(row.netPayable)}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.payoutRef}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>{renderBadge(row.status)}</td>
                      <td style={{ padding: '14px 12px' }}>
                        <button
                          type="button"
                          onClick={() => setModalRow(row)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          {row.status === 'Returned' ? (
                            <span>Fix bank details →</span>
                          ) : row.status === 'Draft' ? (
                            <span>Complete draft →</span>
                          ) : row.status === 'Ready' ? (
                            <>
                              <Settings size={13} />
                              <span>Create request</span>
                            </>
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
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Earnings reconciliation</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>Current cycle · NPR</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
                <span style={{ color: '#475569' }}>Gross campaign earnings</span>
                <span style={{ fontWeight: 700 }}>NPR 72,000</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
                <span style={{ color: '#475569' }}>Withholding deductions</span>
                <span style={{ fontWeight: 700 }}>- NPR 7,200</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 2px 0', fontSize: '12.5px' }}>
                <span style={{ color: '#475569' }}>Net amount payable</span>
                <span style={{ fontWeight: 700 }}>NPR 64,800</span>
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Attribution & payout policy</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Review before creating a payout request</div>
              <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: '0 0 12px 0' }}>
                Campaign rate: 1% of eligible sales. NPR 72,000 in earned commission comes from NPR 72,00,000 in attributed sales.
              </p>
              <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: '0 0 14px 0' }}>
                Minimum payout NPR 5,000 · Bank account and PAN required · Next payment run 02 Nov 2026, 14:00 NPT.
              </p>
              <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: '#DCFCE7', color: '#15803D' }}>
                Verified
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
            <span>Everest Pasal / Finance</span>
          </div>
        </>
      ) : (
        /* Secondary View: Influencer Settlement Periods (Image 2) */
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Attributed eligible sales</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 840,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>6 influencers · Eligible sales only</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Commission accrued</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 42,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>5% of eligible attributed sales</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Net payable</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 40,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>42,000 accrued – 2,000 adjustment</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Paid / outstanding</div>
              <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>20,000 / 20,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR · Accrued does not mean paid</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>Accrual → eligibility review → settlement → payment</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Accrued commission is earned, not transferred. Only return-window-cleared sales enter this settlement view; pending attribution is excluded.
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: 'All settlements · 6' },
                { key: 'ready', label: 'Ready · 2' },
                { key: 'partial', label: 'Partially paid · 1' },
                { key: 'paid', label: 'Paid · 3' },
              ].map((t) => {
                const active = periodTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setPeriodTab(t.key as any)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '7px',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: active ? 600 : 500,
                      backgroundColor: active ? '#EFF6FF' : 'transparent',
                      color: active ? '#0B4EA2' : '#64748B',
                      cursor: 'pointer',
                    }}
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
                    {['INFLUENCER', 'CAMPAIGN / PERIOD', 'ELIGIBLE SALES', 'EARNED COMMISSION', 'ADJ. / WITHHOLDING', 'NET PAYABLE', 'PAID', 'PAYMENT STATUS', 'ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredPeriodRows.map((row) => (
                    <tr key={row.influencerId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{row.influencerName}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.influencerId}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.campaign}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.period}</div>
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>{row.eligibleSales.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.earnedCommission.toLocaleString()}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.earnedNote}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px' }}>{row.adjWithholding}</div>
                        {row.adjNote && <div style={{ fontSize: '11px', color: '#64748B' }}>{row.adjNote}</div>}
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 700 }}>{row.netPayable.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>{row.paid.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px' }}>{renderBadge(row.status)}</td>
                      <td style={{ padding: '14px 10px' }}>
                        <button
                          type="button"
                          onClick={() => setPeriodModalRow(row)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          <FileText size={13} />
                          <span>{row.status === 'Paid' ? 'View receipt' : row.status === 'Partially paid' ? 'Review balance' : 'Review payout'}</span>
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
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Commission to cash</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>October 2026 · NPR</div>
              {[
                { label: 'Commission accrued', val: '42,000' },
                { label: 'Approved attribution correction', val: '-2,000' },
                { label: 'Net payable / paid', val: '40,000 / 20,000' },
                { label: 'Outstanding payable', val: '20,000' },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700 }}>{item.val}</span>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Outstanding by campaign</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Balances not yet paid · NPR</div>
              {[
                { label: 'Festive Home · Nisha', val: '10,000' },
                { label: 'Everyday Style · Anita + Arjun', val: '10,000' },
                { label: 'Verified request · Nisha', val: '10,000' },
                { label: 'Balance not yet requested', val: '10,000' },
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
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Create Influencer Payout Request</h3>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginBottom: '18px' }}>
              {cycleLedger.map((r) => (
                <option key={r.settlementId} value={r.settlementId}>
                  {r.settlementId} — {r.influencerName} ({r.handle}) · {formatSouthAsianNPR(r.netPayable)} [{r.status}]
                </option>
              ))}
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="button" disabled={submitting} onClick={() => handleAction(selectedId, 'Awaiting approval')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                Submit request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Row Action Modal */}
      {modalRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
                {modalRow.settlementId} · {modalRow.influencerName}
              </h3>
              <button type="button" onClick={() => setModalRow(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', marginTop: 0 }}>
              {modalRow.handle} · {modalRow.campaign} · {modalRow.salesCount} attributed sales
            </p>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Gross campaign earnings</span>
                <strong>{formatSouthAsianNPR(modalRow.grossEarnings)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Withholding (10%)</span>
                <strong>- {formatSouthAsianNPR(modalRow.deductions)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px solid #E2E8F0' }}>
                <span>Net payable ({modalRow.payoutRef})</span>
                <strong style={{ color: '#0B4EA2' }}>{formatSouthAsianNPR(modalRow.netPayable)}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setModalRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
              {modalRow.status !== 'Approved' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    handleAction(
                      modalRow.settlementId,
                      modalRow.status === 'Awaiting approval' ? 'Approved' : 'Awaiting approval'
                    )
                  }
                  style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  {modalRow.status === 'Returned'
                    ? 'Verify bank & resubmit'
                    : modalRow.status === 'Draft'
                    ? 'Submit draft'
                    : modalRow.status === 'Ready'
                    ? 'Create request'
                    : 'Approve request'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Period Modal */}
      {periodModalRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '440px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
                {periodModalRow.influencerName} ({periodModalRow.influencerId})
              </h3>
              <button type="button" onClick={() => setPeriodModalRow(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Net payable</span>
                <strong>NPR {periodModalRow.netPayable.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Paid to date</span>
                <strong>NPR {periodModalRow.paid.toLocaleString()}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setPeriodModalRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
              {periodModalRow.status !== 'Paid' && (
                <button type="button" disabled={submitting} onClick={() => handleAction(periodModalRow.influencerId, 'Paid')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                  Mark paid
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
