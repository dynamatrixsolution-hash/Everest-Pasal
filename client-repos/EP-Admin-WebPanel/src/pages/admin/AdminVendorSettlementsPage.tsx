// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Finance & Settlements > Vendor Settlements
// Visual Source of Truth: media_1795836299984_f55595d9.jpg & media_1795836299984_ed746026.jpg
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

interface VendorCycleRow {
  settlementId: string;
  vendorId: string;
  vendorName: string;
  city: string;
  category: string;
  ordersCount: number;
  cycle: string;
  grossEarnings: number;
  deductions: number;
  deductionNote: string;
  netPayable: number;
  payoutRef: string;
  status: 'Awaiting approval' | 'Approved' | 'Ready' | 'Paid' | string;
}

interface VendorPeriodRow {
  settlementId: string;
  vendorName: string;
  category: string;
  period: string;
  ordersCount: number;
  gross: number;
  commission: number;
  refundsAdj: number;
  netPayable: number;
  paid: number;
  status: 'Ready' | 'Partially paid' | 'Paid' | string;
}

const formatSouthAsianNPR = (num: number): string => `NPR ${num.toLocaleString('en-IN')}`;

const INITIAL_VENDOR_CYCLE: VendorCycleRow[] = [
  {
    settlementId: 'VS-26101',
    vendorId: 'V-101',
    vendorName: 'Himalayan Traders',
    city: 'Kathmandu',
    category: 'Electronics & Home',
    ordersCount: 120,
    cycle: '16–31 Oct',
    grossEarnings: 240000,
    deductions: 24000,
    deductionNote: 'Commission · 10%',
    netPayable: 216000,
    payoutRef: 'PAY-1048',
    status: 'Awaiting approval',
  },
  {
    settlementId: 'VS-26102',
    vendorId: 'V-102',
    vendorName: 'Kathmandu Electronics',
    city: 'Lalitpur',
    category: 'Electronics & Gadgets',
    ordersCount: 90,
    cycle: '16–31 Oct',
    grossEarnings: 180000,
    deductions: 18000,
    deductionNote: 'Commission · 10%',
    netPayable: 162000,
    payoutRef: 'PAY-1047',
    status: 'Awaiting approval',
  },
  {
    settlementId: 'VS-26103',
    vendorId: 'V-103',
    vendorName: 'Pokhara Handicrafts',
    city: 'Pokhara',
    category: 'Handicrafts & Decor',
    ordersCount: 75,
    cycle: '16–31 Oct',
    grossEarnings: 150000,
    deductions: 15000,
    deductionNote: 'Commission · 10%',
    netPayable: 135000,
    payoutRef: 'PAY-1044',
    status: 'Approved',
  },
  {
    settlementId: 'VS-26104',
    vendorId: 'V-104',
    vendorName: 'Bhatta Home & Living',
    city: 'Bhaktapur',
    category: 'Home & Living',
    ordersCount: 60,
    cycle: '16–31 Oct',
    grossEarnings: 120000,
    deductions: 12000,
    deductionNote: 'Commission · 10%',
    netPayable: 108000,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
  {
    settlementId: 'VS-26105',
    vendorId: 'V-105',
    vendorName: 'Terai Organics',
    city: 'Biratnagar',
    category: 'Groceries & Organics',
    ordersCount: 50,
    cycle: '16–31 Oct',
    grossEarnings: 100000,
    deductions: 10000,
    deductionNote: 'Commission · 10%',
    netPayable: 90000,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
  {
    settlementId: 'VS-26106',
    vendorId: 'V-106',
    vendorName: 'Namaste Fashion',
    city: 'Butwal',
    category: 'Apparel & Fashion',
    ordersCount: 40,
    cycle: '16–31 Oct',
    grossEarnings: 80000,
    deductions: 8000,
    deductionNote: 'Commission · 10%',
    netPayable: 72000,
    payoutRef: 'No request yet',
    status: 'Ready',
  },
];

const INITIAL_VENDOR_PERIODS: VendorPeriodRow[] = [
  {
    settlementId: 'VS-1026-061',
    vendorName: 'Himalayan Home',
    category: 'Home & Living',
    period: '16–31 Oct 2026',
    ordersCount: 140,
    gross: 500000,
    commission: 50000,
    refundsAdj: 10000,
    netPayable: 440000,
    paid: 0,
    status: 'Ready',
  },
  {
    settlementId: 'VS-1026-062',
    vendorName: 'Kathmandu Crafts',
    category: 'Handicrafts & Decor',
    period: '16–31 Oct 2026',
    ordersCount: 86,
    gross: 300000,
    commission: 30000,
    refundsAdj: 0,
    netPayable: 270000,
    paid: 270000,
    status: 'Paid',
  },
  {
    settlementId: 'VS-1026-063',
    vendorName: 'Pokhara Outdoor',
    category: 'Apparel & Fashion',
    period: '16–31 Oct 2026',
    ordersCount: 72,
    gross: 240000,
    commission: 24000,
    refundsAdj: 6000,
    netPayable: 210000,
    paid: 210000,
    status: 'Paid',
  },
  {
    settlementId: 'VS-1026-064',
    vendorName: 'Lalitpur Living',
    category: 'Home & Living',
    period: '16–31 Oct 2026',
    ordersCount: 54,
    gross: 200000,
    commission: 20000,
    refundsAdj: 0,
    netPayable: 180000,
    paid: 180000,
    status: 'Paid',
  },
  {
    settlementId: 'VS-1026-065',
    vendorName: 'Terai Essentials',
    category: 'Groceries & Organics',
    period: '16–31 Oct 2026',
    ordersCount: 40,
    gross: 120000,
    commission: 12000,
    refundsAdj: 0,
    netPayable: 108000,
    paid: 108000,
    status: 'Paid',
  },
  {
    settlementId: 'VS-1026-066',
    vendorName: 'Bhaktapur Textiles',
    category: 'Apparel & Fashion',
    period: '16–31 Oct 2026',
    ordersCount: 24,
    gross: 80000,
    commission: 8000,
    refundsAdj: 0,
    netPayable: 72000,
    paid: 32000,
    status: 'Partially paid',
  },
];

export const AdminVendorSettlementsPage: React.FC = () => {
  const [viewVariant, setViewVariant] = useState<'cycle' | 'periods'>('cycle');
  const [cycleLedger, setCycleLedger] = useState<VendorCycleRow[]>(INITIAL_VENDOR_CYCLE);
  const [periodLedger, setPeriodLedger] = useState<VendorPeriodRow[]>(INITIAL_VENDOR_PERIODS);

  const [cycleTab, setCycleTab] = useState<'all' | 'ready' | 'awaiting' | 'approved'>('all');
  const [periodTab, setPeriodTab] = useState<'all' | 'ready' | 'partial' | 'paid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [categoryFilter, setCategoryFilter] = useState('All categories');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('VS-26104');
  const [selectedCycleRow, setSelectedCycleRow] = useState<VendorCycleRow | null>(null);
  const [selectedPeriodRow, setSelectedPeriodRow] = useState<VendorPeriodRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/finance/vendor-settlements');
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
      if (categoryFilter !== 'All categories' && r.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !r.vendorName.toLowerCase().includes(q) &&
          !r.vendorId.toLowerCase().includes(q) &&
          !r.settlementId.toLowerCase().includes(q) &&
          !r.city.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [cycleLedger, cycleTab, statusFilter, categoryFilter, searchQuery]);

  const filteredPeriodRows = useMemo(() => {
    return periodLedger.filter((r) => {
      if (periodTab === 'ready' && r.status !== 'Ready') return false;
      if (periodTab === 'partial' && r.status !== 'Partially paid') return false;
      if (periodTab === 'paid' && r.status !== 'Paid') return false;
      if (statusFilter !== 'All statuses' && r.status !== statusFilter) return false;
      if (categoryFilter !== 'All categories' && r.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.vendorName.toLowerCase().includes(q) && !r.settlementId.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [periodLedger, periodTab, statusFilter, categoryFilter, searchQuery]);

  const awaitingCount = useMemo(() => cycleLedger.filter((r) => r.status === 'Awaiting approval').length, [cycleLedger]);
  const approvedCount = useMemo(() => cycleLedger.filter((r) => r.status === 'Approved').length, [cycleLedger]);

  const handleAction = async (settlementId: string, nextStatus: string) => {
    setSubmitting(true);
    const ref = `PAY-${Math.floor(1049 + Math.random() * 50)}`;
    try {
      await ApiClient.post('/api/v1/admin/finance/vendor-settlements/action', {
        settlementId,
        status: nextStatus,
        payoutRef: ref,
      });
      await fetchData();
    } catch {
      setCycleLedger((prev) =>
        prev.map((r) =>
          r.settlementId === settlementId
            ? { ...r, status: nextStatus, payoutRef: r.payoutRef === 'No request yet' ? ref : r.payoutRef }
            : r
        )
      );
      setPeriodLedger((prev) =>
        prev.map((r) =>
          r.settlementId === settlementId
            ? { ...r, status: nextStatus, paid: nextStatus === 'Paid' ? r.netPayable : r.paid }
            : r
        )
      );
    } finally {
      setSubmitting(false);
      setCreateOpen(false);
      setSelectedCycleRow(null);
      setSelectedPeriodRow(null);
      showToast(`Vendor settlement ${settlementId} updated to ${nextStatus}`);
    }
  };

  const handleExport = () => {
    if (viewVariant === 'cycle') {
      openExportDialog({
        filename: 'everest-pasal-vendor-settlements-16-31-oct-2026',
        title: 'Vendor Settlements — Marketplace Commission & Payable Ledger',
        subtitle: 'Settlement cycle: 16–31 October 2026 · Delivered orders past return window',
        docReference: 'FIN-VND-202610',
        headers: ['Settlement ID', 'Vendor ID', 'Vendor Name', 'City', 'Orders', 'Gross Earnings (NPR)', 'Commission (NPR)', 'Net Payable (NPR)', 'Payout Ref', 'Status'],
        rows: filteredCycleRows.map((r) => [
          r.settlementId,
          r.vendorId,
          r.vendorName,
          r.city,
          r.ordersCount,
          r.grossEarnings,
          r.deductions,
          r.netPayable,
          r.payoutRef,
          r.status,
        ]),
        totals: {
          'Eligible Gross Earnings': 'NPR 8,70,000',
          'Commission Deductions (10%)': '- NPR 87,000',
          'Net Amount Payable': 'NPR 7,83,000',
        },
      });
    } else {
      openExportDialog({
        filename: 'everest-pasal-vendor-settlement-periods-oct-2026',
        title: 'Vendor Settlement Periods — Fulfilled Orders & Refunds',
        subtitle: '16–31 Oct 2026 · Confirmed vendor transfers and open balances',
        docReference: 'FIN-VND-PER-202610',
        headers: ['Settlement ID', 'Vendor', 'Period', 'Orders', 'Gross (NPR)', 'Commission (NPR)', 'Refunds/Adj (NPR)', 'Net Payable (NPR)', 'Paid (NPR)', 'Status'],
        rows: filteredPeriodRows.map((r) => [
          r.settlementId,
          r.vendorName,
          r.period,
          r.ordersCount,
          r.gross,
          r.commission,
          r.refundsAdj,
          r.netPayable,
          r.paid,
          r.status,
        ]),
      });
    }
  };

  const renderBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      'Awaiting approval': { bg: '#FEF3C7', color: '#B45309' },
      'Partially paid': { bg: '#FEF3C7', color: '#B45309' },
      Approved: { bg: '#DBEAFE', color: '#1D4ED8' },
      Ready: { bg: '#DCFCE7', color: '#15803D' },
      Paid: { bg: '#DCFCE7', color: '#15803D' },
    };
    const t = map[status] || { bg: '#F1F5F9', color: '#475569' };
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 10px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: t.bg,
          color: t.color,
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
            boxShadow: '0 10px 25px rgba(15,23,42,0.2)',
            zIndex: 9999,
          }}
        >
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0', lineHeight: 1.25 }}>
            Vendor Settlements
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            {viewVariant === 'cycle'
              ? 'Reconcile eligible vendor sales, marketplace commission and net payable balances.'
              : 'Review fulfilled sales, deductions and vendor balances before creating a settlement.'}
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
              Commission cycle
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
            }}
          >
            <Download size={14} color="#475569" />
            <span>{viewVariant === 'cycle' ? 'Export' : 'Export settlements'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const ready = cycleLedger.find((r) => r.status === 'Ready') || cycleLedger[0];
              if (ready) setSelectedId(ready.settlementId);
              setCreateOpen(true);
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
            }}
          >
            {viewVariant === 'cycle' ? <ArrowRight size={14} /> : <Plus size={14} />}
            <span>{viewVariant === 'cycle' ? 'Create payout request' : 'Create settlement'}</span>
          </button>
        </div>
      </div>

      {viewVariant === 'cycle' ? (
        <>
          {/* 4 KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Eligible gross earnings</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>{formatSouthAsianNPR(870000)}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>435 delivered orders · after returns</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Commission deductions</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>{formatSouthAsianNPR(87000)}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>10% commission · no open adjustments</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Net payable</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>{formatSouthAsianNPR(783000)}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Gross earnings less all deductions</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Settlement partners</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>{cycleLedger.length}</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                {awaitingCount} awaiting approval · {approvedCount} approved
              </div>
            </div>
          </div>

          {/* Banner */}
          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E3A8A', marginBottom: '2px' }}>
                Settlement cycle · 16–31 October 2026
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Only delivered orders past the return window are eligible. Gross below is after customer returns; commission is deducted once.
              </div>
            </div>
          </div>

          {/* Ledger Card */}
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
                  placeholder="Search vendor, ID or settlement"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px', color: '#0F172A' }}
                />
                <Search size={14} color="#64748B" />
              </div>

              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
                <option value="All statuses">All statuses</option>
                <option value="Awaiting approval">Awaiting approval</option>
                <option value="Approved">Approved</option>
                <option value="Ready">Ready</option>
              </select>

              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
                <option value="All categories">All categories</option>
                <option value="Electronics & Home">Electronics & Home</option>
                <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                <option value="Handicrafts & Decor">Handicrafts & Decor</option>
                <option value="Home & Living">Home & Living</option>
                <option value="Groceries & Organics">Groceries & Organics</option>
                <option value="Apparel & Fashion">Apparel & Fashion</option>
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
                  setCategoryFilter('All categories');
                  setCycleTab('all');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
              >
                <SlidersHorizontal size={13} />
                <span>More filters</span>
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>Vendor settlement ledger</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredCycleRows.length} results · Sorted by most recent</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['VENDOR / DETAILS', 'SETTLEMENT / CYCLE', 'GROSS EARNINGS', 'DEDUCTIONS', 'NET PAYABLE', 'STATUS', 'NEXT ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 12px', fontSize: '10.5px', fontWeight: 700, color: '#64748B', letterSpacing: '0.4px' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCycleRows.map((row) => (
                    <tr key={row.settlementId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0B4EA2', marginBottom: '2px' }}>{row.vendorName}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {row.city} · {row.ordersCount} orders
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#0F172A', marginBottom: '2px' }}>{row.settlementId}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {row.vendorId} · {row.cycle}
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
                      <td style={{ padding: '14px 12px' }}>{renderBadge(row.status)}</td>
                      <td style={{ padding: '14px 12px' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedCycleRow(row)}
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
                          }}
                        >
                          {row.status === 'Ready' ? <Settings size={13} /> : <Eye size={13} />}
                          <span>{row.status === 'Ready' ? 'Create request' : 'View request'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '14px', fontSize: '12px', color: '#64748B' }}>
              <span>
                Showing 1–{filteredCycleRows.length} of {cycleLedger.length} records
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>6 per page ▾</span>
                <button type="button" disabled style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#0F172A', fontSize: '12px' }}>
                  Previous
                </button>
                <span style={{ padding: '6px 11px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#0B4EA2', fontWeight: 600 }}>1</span>
                <span>of 1</span>
                <button type="button" disabled style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#0F172A', fontSize: '12px' }}>
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* Bottom 2 Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '18px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>Earnings reconciliation</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>Current cycle · NPR</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
                <span style={{ color: '#475569' }}>Eligible gross earnings</span>
                <span style={{ fontWeight: 700 }}>NPR 8,70,000</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
                <span style={{ color: '#475569' }}>Commission deductions</span>
                <span style={{ fontWeight: 700 }}>- NPR 87,000</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 2px 0', fontSize: '12.5px' }}>
                <span style={{ color: '#475569' }}>Net amount payable</span>
                <span style={{ fontWeight: 700 }}>NPR 7,83,000</span>
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>Cycle & payout policy</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Review before creating a payout request</div>
              <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: '0 0 12px 0' }}>
                10% marketplace commission applies to eligible sales. Returns are excluded before this ledger is calculated.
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
        /* Secondary View: Vendor Settlement Periods (Image 10) */
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Gross sales · selected period</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 1,440,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>6 vendors · 416 fulfilled orders</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Commission + refunds</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 160,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>144,000 commission + 16,000 refunds</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Net payable</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 1,280,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Gross less commission and refunds</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Paid / outstanding</div>
              <div style={{ fontSize: '23px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>800,000 / 480,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR · Confirmed payments only</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
                Settlement basis: fulfilled orders after the return window
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Amounts below use 16–31 Oct 2026. Refunds are deducted once; paid amounts include confirmed transfers only.
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {[
                { key: 'all', label: 'All settlements · 6' },
                { key: 'ready', label: 'Ready to settle · 1' },
                { key: 'partial', label: 'Partially paid · 1' },
                { key: 'paid', label: 'Paid · 4' },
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

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Vendor settlement periods</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredPeriodRows.length} results · All amounts in NPR</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '880px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['SETTLEMENT / VENDOR', 'PERIOD', 'ORDERS', 'GROSS', 'COMMISSION', 'REFUNDS / ADJ.', 'NET PAYABLE', 'PAID', 'STATUS', 'ACTION'].map((col) => (
                      <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredPeriodRows.map((row) => (
                    <tr key={row.settlementId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{row.settlementId}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{row.vendorName}</div>
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12px', color: '#334155' }}>{row.period}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>{row.ordersCount}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>{row.gross.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>{row.commission.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>{row.refundsAdj.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 700 }}>{row.netPayable.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>{row.paid.toLocaleString()}</td>
                      <td style={{ padding: '14px 10px' }}>{renderBadge(row.status)}</td>
                      <td style={{ padding: '14px 10px' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedPeriodRow(row)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          <FileText size={13} />
                          <span>
                            {row.status === 'Ready' ? 'Review / settle' : row.status === 'Partially paid' ? 'Review balance' : 'View receipt'}
                          </span>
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
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Selected-period reconciliation</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>6 settlement records · NPR</div>
              {[
                { label: 'Gross amount', val: '1,440,000' },
                { label: 'Commission + refunds', val: '-160,000' },
                { label: 'Net payable', val: '1,280,000' },
                { label: 'Paid + outstanding', val: '800,000 + 480,000' },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 3 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700 }}>{item.val}</span>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Next settlement run</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>02 Nov 2026 · Bank transfer batch</div>
              {[
                { label: 'Himalayan Home · ready balance', val: '440,000' },
                { label: 'Bhaktapur Textiles · remaining', val: '40,000' },
                { label: 'Requested from vendor balances', val: '320,000' },
                { label: 'Not yet requested', val: '160,000' },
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

      {/* Create Request Modal */}
      {createOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Create Vendor Payout Request</h3>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              Select eligible vendor settlement
            </label>
            <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginBottom: '18px' }}>
              {cycleLedger.map((r) => (
                <option key={r.settlementId} value={r.settlementId}>
                  {r.settlementId} — {r.vendorName} · {formatSouthAsianNPR(r.netPayable)} [{r.status}]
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

      {/* Cycle Row Inspector */}
      {selectedCycleRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
                {selectedCycleRow.settlementId} · {selectedCycleRow.vendorName}
              </h3>
              <button type="button" onClick={() => setSelectedCycleRow(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Gross delivered sales</span>
                <strong>{formatSouthAsianNPR(selectedCycleRow.grossEarnings)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Commission (10%)</span>
                <strong>- {formatSouthAsianNPR(selectedCycleRow.deductions)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px solid #E2E8F0' }}>
                <span>Net payable ({selectedCycleRow.payoutRef})</span>
                <strong style={{ color: '#0B4EA2' }}>{formatSouthAsianNPR(selectedCycleRow.netPayable)}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setSelectedCycleRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
              {selectedCycleRow.status === 'Ready' && (
                <button type="button" disabled={submitting} onClick={() => handleAction(selectedCycleRow.settlementId, 'Awaiting approval')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                  Create payout request
                </button>
              )}
              {selectedCycleRow.status === 'Awaiting approval' && (
                <button type="button" disabled={submitting} onClick={() => handleAction(selectedCycleRow.settlementId, 'Approved')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#15803D', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                  Approve request
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Period Row Inspector */}
      {selectedPeriodRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
                {selectedPeriodRow.settlementId} · {selectedPeriodRow.vendorName}
              </h3>
              <button type="button" onClick={() => setSelectedPeriodRow(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Net payable</span>
                <strong>NPR {selectedPeriodRow.netPayable.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Paid to date</span>
                <strong>NPR {selectedPeriodRow.paid.toLocaleString()}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setSelectedPeriodRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
              {selectedPeriodRow.status !== 'Paid' && (
                <button type="button" disabled={submitting} onClick={() => handleAction(selectedPeriodRow.settlementId, 'Paid')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                  Mark settled & paid
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
