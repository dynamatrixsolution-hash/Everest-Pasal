// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Finance & Settlements > Financial Reports
// Visual Source of Truth: media_1795834048330_298ec104.jpg & media_1795834048331_f9d1b1ca.jpg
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
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog, exportToCsvDirect } from '../../utils/documentExport.js';

interface ReportLibraryItem {
  id: string;
  name: string;
  category: string;
  period: string;
  basis: string;
  format: string;
  contents: string;
  generatedBy: string;
  role: string;
  generatedOn: string;
  status: string;
}

const INITIAL_REPORTS: ReportLibraryItem[] = [
  {
    id: 'RPT-2610-01',
    name: 'Monthly finance summary',
    category: 'Revenue & earnings',
    period: '01–31 Oct 2026',
    basis: 'Accrual',
    format: 'PDF + XLSX',
    contents: 'Sales, fees and allocated partner earnings',
    generatedBy: 'Rajesh Sharma',
    role: 'Super Admin',
    generatedOn: '01 Nov · 09:30',
    status: 'Completed',
  },
  {
    id: 'RPT-2610-02',
    name: 'Partner earnings & deductions',
    category: 'Payables & payments',
    period: '01–31 Oct 2026',
    basis: 'Accrual',
    format: 'XLSX',
    contents: 'Net obligations, paid amounts and open balances',
    generatedBy: 'Sujan Adhikari',
    role: 'Finance executive',
    generatedOn: '01 Nov · 09:15',
    status: 'Completed',
  },
  {
    id: 'RPT-2610-03',
    name: 'Payment reconciliation',
    category: 'Payables & payments',
    period: '01–31 Oct 2026',
    basis: 'Payment date',
    format: 'CSV + XLSX',
    contents: 'Bank references matched against settlement payouts',
    generatedBy: 'Sujan Adhikari',
    role: 'Finance executive',
    generatedOn: '01 Nov · 09:00',
    status: 'Completed',
  },
  {
    id: 'RPT-2610-04',
    name: 'Withholding tax register',
    category: 'Commission rules',
    period: '01–31 Oct 2026',
    basis: 'Accrual',
    format: 'XLSX',
    contents: 'PAN-verified partner TDS withholding deductions',
    generatedBy: 'Rajesh Sharma',
    role: 'Super Admin',
    generatedOn: '01 Nov · 08:45',
    status: 'Completed',
  },
];

const SIX_MONTH_TREND = [
  { month: 'May', grossPct: 54, paidPct: 41 },
  { month: 'Jun', grossPct: 59, paidPct: 45 },
  { month: 'Jul', grossPct: 56, paidPct: 44 },
  { month: 'Aug', grossPct: 67, paidPct: 52 },
  { month: 'Sep', grossPct: 75, paidPct: 60 },
  { month: 'Oct', grossPct: 86, paidPct: 68 },
];

const WEEKLY_SALES_PAYOUT = [
  { week: '01–07 Oct', grossPct: 55, paidPct: 40 },
  { week: '08–14 Oct', grossPct: 74, paidPct: 52 },
  { week: '15–21 Oct', grossPct: 64, paidPct: 60 },
  { week: '22–31 Oct', grossPct: 92, paidPct: 71 },
];

const WEEKLY_COMMISSION_PARTNER = [
  { week: '01–07 Oct', vendorPct: 56, partnerPct: 18 },
  { week: '08–14 Oct', vendorPct: 75, partnerPct: 23 },
  { week: '15–21 Oct', vendorPct: 64, partnerPct: 20 },
  { week: '22–31 Oct', vendorPct: 93, partnerPct: 28 },
];

const RECIPIENT_RECONCILIATION = [
  {
    recipientType: 'Vendors',
    grossBasis: '4,320,000',
    grossNote: 'Fulfilled sales',
    deductions: '512,000',
    deductionNote: '432,000 fees + 80,000 refunds',
    netPayable: '3,808,000',
    paid: '3,328,000',
    outstanding: '480,000',
    status: 'Matched',
    isTotal: false,
  },
  {
    recipientType: 'Agents',
    grossBasis: '90,000',
    grossNote: 'Earned order fees',
    deductions: '2,000',
    deductionNote: 'Approved correction',
    netPayable: '88,000',
    paid: '48,000',
    outstanding: '40,000',
    status: 'Matched',
    isTotal: false,
  },
  {
    recipientType: 'Influencers',
    grossBasis: '42,000',
    grossNote: 'Earned commissions',
    deductions: '2,000',
    deductionNote: 'Attribution correction',
    netPayable: '40,000',
    paid: '20,000',
    outstanding: '20,000',
    status: 'Matched',
    isTotal: false,
  },
  {
    recipientType: 'Total net obligations',
    grossBasis: '—',
    grossNote: 'Different basis by role',
    deductions: '—',
    deductionNote: '',
    netPayable: '3,936,000',
    paid: '3,396,000',
    outstanding: '540,000',
    status: 'Matched',
    isTotal: true,
  },
];

export const AdminFinancialReportsPage: React.FC = () => {
  const [viewVariant, setViewVariant] = useState<'accrual' | 'reconciliation'>('accrual');
  const [reports, setReports] = useState<ReportLibraryItem[]>(INITIAL_REPORTS);

  // Filters & tabs
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All report statuses');
  const [frequencyFilter, setFrequencyFilter] = useState('Monthly reporting');
  const [categoryFilter, setCategoryFilter] = useState('All report categories');
  const [recipientFilter, setRecipientFilter] = useState('All recipient types');
  const [libraryTab, setLibraryTab] = useState<'october' | 'scheduled' | 'templates'>('october');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [basisFilter, setBasisFilter] = useState('All');

  // Modals
  const [generateOpen, setGenerateOpen] = useState(false);
  const [newReportName, setNewReportName] = useState('November executive revenue statement');
  const [newReportPeriod, setNewReportPeriod] = useState('01–31 Oct 2026');
  const [newReportBasis, setNewReportBasis] = useState('Accrual');
  const [newReportFormat, setNewReportFormat] = useState('PDF + XLSX');
  const [newReportCategory, setNewReportCategory] = useState('Revenue & earnings');
  const [generating, setGenerating] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchReports = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/finance/reports');
      const payload = res?.data || res;
      if (Array.isArray(payload?.reports) && payload.reports.length > 0) {
        setReports(payload.reports);
      }
    } catch {
      // Keep verified baseline library
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (statusFilter !== 'All report statuses' && r.status !== statusFilter) return false;
      if (basisFilter !== 'All' && r.basis !== basisFilter) return false;
      if (categoryFilter !== 'All report categories' && r.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          r.name.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.generatedBy.toLowerCase().includes(q) ||
          r.basis.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [reports, statusFilter, basisFilter, categoryFilter, searchQuery]);

  const filteredReconciliation = useMemo(() => {
    if (recipientFilter === 'All recipient types') return RECIPIENT_RECONCILIATION;
    return RECIPIENT_RECONCILIATION.filter(
      (r) => r.isTotal || r.recipientType.toLowerCase().includes(recipientFilter.toLowerCase())
    );
  }, [recipientFilter]);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      await ApiClient.post('/api/v1/admin/finance/reports/generate', {
        name: newReportName,
        period: newReportPeriod,
        basis: newReportBasis,
        format: newReportFormat,
        category: newReportCategory,
        generatedBy: 'Rajesh Sharma',
      });
      await fetchReports();
    } catch {
      const fallback: ReportLibraryItem = {
        id: `RPT-2611-0${reports.length + 1}`,
        name: newReportName,
        category: newReportCategory,
        period: newReportPeriod,
        basis: newReportBasis,
        format: newReportFormat,
        contents: 'Sales, fees, partner payouts and withholding ledger',
        generatedBy: 'Rajesh Sharma',
        role: 'Super Admin',
        generatedOn: 'Just now',
        status: 'Completed',
      };
      setReports((prev) => [fallback, ...prev]);
    } finally {
      setGenerating(false);
      setGenerateOpen(false);
      showToast(`Generated "${newReportName}" and saved to Report Library`);
    }
  };

  const handleDownloadReportItem = (report: ReportLibraryItem) => {
    openExportDialog({
      filename: `everest-pasal-${report.id.toLowerCase()}`,
      title: `${report.name} (${report.id})`,
      subtitle: `Period: ${report.period} · Basis: ${report.basis} · Generated by ${report.generatedBy}`,
      docReference: report.id,
      headers: ['Metric / Ledger Line', 'Reporting Period', 'Accounting Basis', 'Amount (NPR)', 'Verification'],
      rows: [
        ['Gross Marketplace Sales', report.period, report.basis, '1,20,00,000', 'Verified'],
        ['Less Customer Refunds', report.period, report.basis, '- 3,00,000', 'Verified'],
        ['Net Marketplace Sales', report.period, report.basis, '1,17,00,000', 'Verified'],
        ['Vendor Commission Revenue (10%)', report.period, report.basis, '11,70,000', 'Verified'],
        ['Agent Earning Costs', report.period, report.basis, '2,34,000', 'PAN Verified'],
        ['Influencer Earning Costs', report.period, report.basis, '1,17,000', 'PAN Verified'],
        ['Net Platform Revenue (7.0%)', report.period, report.basis, '8,19,000', 'Reconciled'],
      ],
      totals: {
        'Completed Settlements': '64 · NPR 96,00,000',
        'Current Eligible Balance': 'NPR 9,91,800 · 18 partners',
      },
    });
  };

  const handleExportSummary = () => {
    if (viewVariant === 'accrual') {
      openExportDialog({
        filename: 'everest-pasal-financial-reports-oct-2026',
        title: 'Everest Pasal — Financial Reports & Revenue Reconciliation',
        subtitle: '01–31 October 2026 · Accrual & Settlement Performance Summary',
        docReference: 'FIN-RPT-202610',
        headers: ['Report ID', 'Report Name', 'Period', 'Basis', 'Format', 'Generated By', 'Generated On', 'Status'],
        rows: filteredReports.map((r) => [
          r.id,
          r.name,
          r.period,
          r.basis,
          r.format,
          `${r.generatedBy} (${r.role})`,
          r.generatedOn,
          r.status,
        ]),
        totals: {
          'Net Marketplace Sales': 'NPR 1,17,00,000',
          'Vendor Commission Revenue': 'NPR 11,70,000',
          'Partner Earning Costs': 'NPR 3,51,000',
          'Net Platform Revenue': 'NPR 8,19,000',
        },
      });
    } else {
      openExportDialog({
        filename: 'everest-pasal-recipient-settlement-reconciliation-oct-2026',
        title: 'Recipient Settlement Reconciliation — October 2026',
        subtitle: 'Net payable = Paid + Outstanding across Vendors, Agents and Influencers',
        docReference: 'FIN-REC-202610',
        headers: ['Recipient Type', 'Gross Basis (NPR)', 'Deductions (NPR)', 'Net Payable (NPR)', 'Paid (NPR)', 'Outstanding (NPR)', 'Status'],
        rows: filteredReconciliation.map((r) => [
          r.recipientType,
          r.grossBasis,
          r.deductions,
          r.netPayable,
          r.paid,
          r.outstanding,
          r.status,
        ]),
      });
    }
  };

  const handleDirectRecipientCsv = (recipientType: string) => {
    const target = RECIPIENT_RECONCILIATION.find((r) => r.recipientType === recipientType) || RECIPIENT_RECONCILIATION[0];
    exportToCsvDirect({
      filename: `everest-pasal-${recipientType.toLowerCase().replace(/\s+/g, '-')}-reconciliation-oct-2026.csv`,
      title: `Everest Pasal — ${recipientType} Settlement Reconciliation`,
      subtitle: 'Period: 01–31 Oct 2026 · Currency: NPR',
      headers: ['Recipient Type', 'Gross Basis (NPR)', 'Basis Note', 'Deductions (NPR)', 'Net Payable (NPR)', 'Paid (NPR)', 'Outstanding (NPR)', 'Status'],
      rows: [
        [
          target.recipientType,
          target.grossBasis,
          target.grossNote,
          target.deductions,
          target.netPayable,
          target.paid,
          target.outstanding,
          target.status,
        ],
      ],
    });
    showToast(`Downloaded ${recipientType} CSV reconciliation`);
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
      {/* PAGE HEADER + VIEW MODE SWITCHER */}
      {/* ================================================================ */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '18px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0', lineHeight: 1.25 }}>
            Financial Reports
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            {viewVariant === 'accrual'
              ? 'Analyze revenue quality, partner costs and settlement performance across reporting periods.'
              : 'Analyze marketplace earnings, partner payouts and settlement reconciliation for the selected period.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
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
              onClick={() => setViewVariant('accrual')}
              style={{
                padding: '6px 11px',
                fontSize: '11.5px',
                fontWeight: viewVariant === 'accrual' ? 600 : 500,
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewVariant === 'accrual' ? '#FFFFFF' : 'transparent',
                color: viewVariant === 'accrual' ? '#0F172A' : '#64748B',
                boxShadow: viewVariant === 'accrual' ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Accrual & library
            </button>
            <button
              type="button"
              onClick={() => setViewVariant('reconciliation')}
              style={{
                padding: '6px 11px',
                fontSize: '11.5px',
                fontWeight: viewVariant === 'reconciliation' ? 600 : 500,
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewVariant === 'reconciliation' ? '#FFFFFF' : 'transparent',
                color: viewVariant === 'reconciliation' ? '#0F172A' : '#64748B',
                boxShadow: viewVariant === 'reconciliation' ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Reconciliation
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportSummary}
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
            <span>{viewVariant === 'accrual' ? 'Export' : 'Export summary'}</span>
          </button>

          <button
            type="button"
            onClick={() => setGenerateOpen(true)}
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
            {viewVariant === 'accrual' ? <ArrowRight size={14} /> : <Plus size={14} />}
            <span>Generate report</span>
          </button>
        </div>
      </div>

      {/* ================================================================ */}
      {/* VARIANT 1: ACCRUAL SIX-MONTH TREND & REPORT LIBRARY (Image 7) */}
      {/* ================================================================ */}
      {viewVariant === 'accrual' ? (
        <>
          {/* Top Filter Bar Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div
                style={{
                  flex: '1 1 240px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '8px 12px',
                }}
              >
                <input
                  type="text"
                  placeholder="Search report name or ID"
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
                }}
              >
                <option value="All report statuses">All report statuses</option>
                <option value="Completed">Completed</option>
                <option value="Scheduled">Scheduled</option>
              </select>

              <select
                value={frequencyFilter}
                onChange={(e) => setFrequencyFilter(e.target.value)}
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
                <option value="Monthly reporting">Monthly reporting</option>
                <option value="Weekly reporting">Weekly reporting</option>
                <option value="Quarterly reporting">Quarterly reporting</option>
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
                }}
              >
                <span>01–31 Oct 2026</span>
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
                  marginTop: '10px',
                  paddingTop: '10px',
                  borderTop: '1px solid #F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Accounting basis:</span>
                {['All', 'Accrual', 'Payment date'].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBasisFilter(b)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: basisFilter === b ? '#EFF6FF' : '#FFFFFF',
                      color: basisFilter === b ? '#0B4EA2' : '#475569',
                      fontWeight: basisFilter === b ? 600 : 500,
                      fontSize: '11.5px',
                      cursor: 'pointer',
                    }}
                  >
                    {b}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4 KPI Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              marginBottom: '16px',
            }}
          >
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Net marketplace sales</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 1,17,00,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR 1,20,00,000 gross – NPR 3,00,000 refunds</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Vendor commission revenue</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 11,70,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>10% of eligible net marketplace sales</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Partner earning costs</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 3,51,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Agents 2,34,000 + Influencers 1,17,000</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Net platform revenue</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 8,19,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>7.0% of net marketplace sales</div>
            </div>
          </div>

          {/* Middle Row: 6-Month Trend + October Revenue Composition */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
              marginBottom: '16px',
            }}
          >
            {/* Left Chart (spans wider via flex/grid proportion) */}
            <div
              style={{
                gridColumn: 'span 1',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '20px 22px',
              }}
            >
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                Sales & payments · six-month trend
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
                May–October 2026 · Payments by actual bank confirmation date
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '11.5px', color: '#475569', marginBottom: '18px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0B4EA2' }} />
                  Gross sales
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#93C5FD' }} />
                  Paid settlements
                </span>
                <span style={{ color: '#94A3B8' }}>NPR million</span>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'stretch', height: '180px' }}>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    fontSize: '10.5px',
                    color: '#94A3B8',
                    paddingBottom: '22px',
                  }}
                >
                  <span>12m</span>
                  <span>6m</span>
                  <span>0</span>
                </div>

                <div
                  style={{
                    flex: 1,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(6, 1fr)',
                    gap: '12px',
                    alignItems: 'end',
                  }}
                >
                  {SIX_MONTH_TREND.map((bar) => (
                    <div key={bar.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                      <div
                        style={{
                          flex: 1,
                          width: '100%',
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'center',
                          gap: '5px',
                          borderBottom: '1px solid #F1F5F9',
                        }}
                      >
                        <div
                          style={{
                            width: '14px',
                            height: `${bar.grossPct}%`,
                            backgroundColor: '#0B4EA2',
                            borderRadius: '4px 4px 0 0',
                          }}
                        />
                        <div
                          style={{
                            width: '14px',
                            height: `${bar.paidPct}%`,
                            backgroundColor: '#93C5FD',
                            borderRadius: '4px 4px 0 0',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: '11px', color: '#64748B', marginTop: '6px' }}>{bar.month}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Card: October revenue composition */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '20px 22px',
              }}
            >
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                October revenue composition
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
                Accrual basis · Partner costs before withholding
              </div>

              <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>NPR 8,19,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '18px' }}>
                Net platform revenue after partner earnings
              </div>

              {[
                { label: 'Vendor commission', amount: 'NPR 11,70,000', pct: 100, color: '#0B4EA2' },
                { label: 'Agent earnings', amount: 'NPR 2,34,000', pct: 20, color: '#16A34A' },
                { label: 'Influencer earnings', amount: 'NPR 1,17,000', pct: 10, color: '#93C5FD' },
              ].map((item) => (
                <div key={item.label} style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                    <span style={{ color: '#334155', fontWeight: 500 }}>{item.label}</span>
                    <span style={{ fontWeight: 700, color: '#0F172A' }}>{item.amount}</span>
                  </div>
                  <div style={{ width: '100%', height: '7px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${item.pct}%`,
                        height: '100%',
                        backgroundColor: item.color,
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Secondary 2-Column Row: Revenue reconciliation & Settlement performance */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
              marginBottom: '16px',
            }}
          >
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                Revenue reconciliation
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>October 2026 · NPR</div>
              {[
                { label: 'Gross sales', val: '1,20,00,000' },
                { label: 'Less customer refunds', val: '- 3,00,000' },
                { label: 'Eligible net sales', val: '1,17,00,000' },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: idx < 2 ? '1px solid #F1F5F9' : 'none',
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
                Settlement performance
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Payment basis · October 2026</div>
              {[
                { label: 'Completed payments', val: '64 · NPR 96,00,000' },
                { label: 'Median approval to payment', val: '1.4 business days' },
                { label: 'Current eligible balance', val: 'NPR 9,91,800 · 18 partners' },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: idx < 2 ? '1px solid #F1F5F9' : 'none',
                    fontSize: '12.5px',
                  }}
                >
                  <span style={{ color: '#475569' }}>{item.label}</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{item.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Report Library Card */}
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
                { key: 'october', label: `October reports · ${reports.length}` },
                { key: 'scheduled', label: 'Scheduled exports' },
                { key: 'templates', label: 'Saved templates' },
              ].map((t) => {
                const active = libraryTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setLibraryTab(t.key as any)}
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

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>Report library</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                {filteredReports.length} reports · Generated 01 Nov 2026
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['REPORT / ID', 'REPORTING PERIOD', 'BASIS / FORMAT', 'GENERATED BY', 'GENERATED ON', 'STATUS', 'ACTION'].map(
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
                  {filteredReports.map((r) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
                          {r.name}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{r.id}</div>
                      </td>
                      <td style={{ padding: '14px 12px', fontSize: '12.5px', color: '#334155' }}>{r.period}</td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', color: '#0F172A', marginBottom: '2px' }}>{r.basis}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{r.format}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontSize: '12.5px', color: '#0F172A', marginBottom: '2px' }}>{r.generatedBy}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{r.role}</div>
                      </td>
                      <td style={{ padding: '14px 12px', fontSize: '12.5px', color: '#334155' }}>{r.generatedOn}</td>
                      <td style={{ padding: '14px 12px' }}>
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
                          {r.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <button
                          type="button"
                          onClick={() => handleDownloadReportItem(r)}
                          style={{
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
                          Download ↓
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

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
                  Showing 1–{filteredReports.length} of {reports.length} records
                </span>
                <span>4 per page ▾</span>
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
                    fontSize: '12px',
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
                    fontSize: '12px',
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
            <span>Everest Pasal / Finance</span>
          </div>
        </>
      ) : (
        /* ================================================================ */
        /* VARIANT 2: RECIPIENT SETTLEMENT RECONCILIATION VIEW (Image 8) */
        /* ================================================================ */
        <>
          {/* Filter Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                fontSize: '12.5px',
                color: '#334155',
              }}
            >
              <span>01–31 Oct 2026</span>
              <Calendar size={14} color="#64748B" />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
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
              <option value="All report categories">All report categories</option>
              <option value="Revenue & earnings">Revenue & earnings</option>
              <option value="Payables & payments">Payables & payments</option>
              <option value="Commission rules">Commission rules</option>
            </select>

            <select
              value={recipientFilter}
              onChange={(e) => setRecipientFilter(e.target.value)}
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
              <option value="All recipient types">All recipient types</option>
              <option value="Vendors">Vendors</option>
              <option value="Agents">Agents</option>
              <option value="Influencers">Influencers</option>
            </select>

            <span style={{ fontSize: '12px', color: '#64748B' }}>Monthly reporting · Currency: NPR</span>
          </div>

          {/* 4 KPI Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              marginBottom: '16px',
            }}
          >
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Gross fulfilled sales</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 4,320,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Before fees and refund adjustments</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Commission earned</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 432,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Vendor fees · 10% of eligible sales</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Partner earnings allocated</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 132,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>90,000 agents + 42,000 influencers</div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Platform earnings</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>NPR 300,000</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Fees less partner earnings · Not net profit</div>
            </div>
          </div>

          {/* 2 Weekly Charts */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
              marginBottom: '16px',
            }}
          >
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>Sales and payout trend</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '10px' }}>October 2026 · Weekly totals in NPR</div>
              <div style={{ display: 'flex', gap: '14px', fontSize: '11px', color: '#475569', marginBottom: '16px' }}>
                <span style={{ color: '#0B4EA2', fontWeight: 600 }}>● Gross sales</span>
                <span>● Paid payouts</span>
                <span style={{ color: '#94A3B8' }}>Scale: NPR 000</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', height: '160px', alignItems: 'end' }}>
                {WEEKLY_SALES_PAYOUT.map((w) => (
                  <div key={w.week} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                    <div
                      style={{
                        flex: 1,
                        width: '100%',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        gap: '6px',
                        borderBottom: '1px solid #F1F5F9',
                      }}
                    >
                      <div style={{ width: '20px', height: `${w.grossPct}%`, backgroundColor: '#0B4EA2', borderRadius: '4px 4px 0 0' }} />
                      <div style={{ width: '20px', height: `${w.paidPct}%`, backgroundColor: '#8AB4F8', borderRadius: '4px 4px 0 0' }} />
                    </div>
                    <span style={{ fontSize: '10.5px', color: '#64748B', marginTop: '6px' }}>{w.week}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                Commission and partner earnings
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '10px' }}>October 2026 · Weekly earned amounts</div>
              <div style={{ display: 'flex', gap: '14px', fontSize: '11px', color: '#475569', marginBottom: '16px', flexWrap: 'wrap' }}>
                <span style={{ color: '#0B4EA2', fontWeight: 600 }}>● Vendor commission</span>
                <span>● Agent + influencer earnings</span>
                <span style={{ color: '#94A3B8' }}>Scale: NPR 000</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', height: '160px', alignItems: 'end' }}>
                {WEEKLY_COMMISSION_PARTNER.map((w) => (
                  <div key={w.week} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                    <div
                      style={{
                        flex: 1,
                        width: '100%',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        gap: '6px',
                        borderBottom: '1px solid #F1F5F9',
                      }}
                    >
                      <div style={{ width: '20px', height: `${w.vendorPct}%`, backgroundColor: '#0B4EA2', borderRadius: '4px 4px 0 0' }} />
                      <div style={{ width: '20px', height: `${w.partnerPct}%`, backgroundColor: '#8AB4F8', borderRadius: '4px 4px 0 0' }} />
                    </div>
                    <span style={{ fontSize: '10.5px', color: '#64748B', marginTop: '6px' }}>{w.week}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recipient Settlement Reconciliation Table */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '18px 20px',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>Recipient settlement reconciliation</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>01–31 Oct 2026 · Net payable = Paid + Outstanding</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '840px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['RECIPIENT TYPE', 'GROSS BASIS', 'DEDUCTIONS', 'NET PAYABLE', 'PAID', 'OUTSTANDING', 'STATUS', 'ACTION'].map(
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
                  {filteredReconciliation.map((row) => (
                    <tr key={row.recipientType} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>
                        {row.recipientType}
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', color: '#0F172A' }}>{row.grossBasis}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.grossNote}</div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ fontSize: '12.5px', color: '#0F172A' }}>{row.deductions}</div>
                        {row.deductionNote && <div style={{ fontSize: '11px', color: '#64748B' }}>{row.deductionNote}</div>}
                      </td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{row.netPayable}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', color: '#334155' }}>{row.paid}</td>
                      <td style={{ padding: '14px 10px', fontSize: '12.5px', color: '#334155' }}>{row.outstanding}</td>
                      <td style={{ padding: '14px 10px' }}>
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
                          {row.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        {row.isTotal ? (
                          <button
                            type="button"
                            onClick={() => setBreakdownOpen(true)}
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
                            <Eye size={13} />
                            <span>View breakdown</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDirectRecipientCsv(row.recipientType)}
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
                            <Download size={13} />
                            <span>Download CSV</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Available Financial Reports */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '18px 20px',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>Available financial reports</span>
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                {filteredReports.slice(0, 3).length} generated reports · Ready to download
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px' }}>
                <thead>
                  <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    {['REPORT / CATEGORY', 'PERIOD', 'CONTENTS', 'GENERATED', 'ACTION'].map((col) => (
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
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.slice(0, 3).map((r, i) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '13px 10px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{r.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{r.category}</div>
                      </td>
                      <td style={{ padding: '13px 10px', fontSize: '12px', color: '#334155' }}>Oct 2026</td>
                      <td style={{ padding: '13px 10px', fontSize: '12px', color: '#334155' }}>{r.contents}</td>
                      <td style={{ padding: '13px 10px', fontSize: '12px', color: '#334155' }}>{r.generatedOn}</td>
                      <td style={{ padding: '13px 10px' }}>
                        <button
                          type="button"
                          onClick={() => handleDownloadReportItem(r)}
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
                          <Download size={13} />
                          <span>{i === 0 ? 'Download PDF' : 'Download CSV'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Operational Finance Reporting Notice */}
          <div
            style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #DBEAFE',
              borderRadius: '10px',
              padding: '13px 16px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            <Info size={16} color="#1D4ED8" style={{ marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
                Operational finance reporting
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Reports use illustrative marketplace records and confirmed payment references. These are management views, not audited financial statements or statutory filings.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
            <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
            <span>Everest Pasal / Finance & Settlement</span>
          </div>
        </>
      )}

      {/* ================================================================ */}
      {/* GENERATE REPORT MODAL */}
      {/* ================================================================ */}
      {generateOpen && (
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
          <form
            onSubmit={handleGenerateReport}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                Generate Financial Report
              </h3>
              <button
                type="button"
                onClick={() => setGenerateOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                Report title
              </label>
              <input
                type="text"
                required
                value={newReportName}
                onChange={(e) => setNewReportName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12.5px',
                  boxSizing: 'border-box',
                  fontFamily: "'Poppins', sans-serif",
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                  Reporting period
                </label>
                <input
                  type="text"
                  value={newReportPeriod}
                  onChange={(e) => setNewReportPeriod(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                  Category
                </label>
                <select
                  value={newReportCategory}
                  onChange={(e) => setNewReportCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                >
                  <option value="Revenue & earnings">Revenue & earnings</option>
                  <option value="Payables & payments">Payables & payments</option>
                  <option value="Commission rules">Commission rules</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                  Accounting basis
                </label>
                <select
                  value={newReportBasis}
                  onChange={(e) => setNewReportBasis(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                >
                  <option value="Accrual">Accrual</option>
                  <option value="Payment date">Payment date</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                  Output bundle
                </label>
                <select
                  value={newReportFormat}
                  onChange={(e) => setNewReportFormat(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    fontFamily: "'Poppins', sans-serif",
                  }}
                >
                  <option value="PDF + XLSX">PDF + XLSX</option>
                  <option value="XLSX">XLSX</option>
                  <option value="CSV + XLSX">CSV + XLSX</option>
                  <option value="PDF + DOCX">PDF + DOCX</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setGenerateOpen(false)}
                style={{
                  padding: '8px 14px',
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
                type="submit"
                disabled={generating}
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
                {generating ? 'Generating...' : 'Generate & save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================================================================ */}
      {/* OBLIGATIONS BREAKDOWN MODAL */}
      {/* ================================================================ */}
      {breakdownOpen && (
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
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>Total Net Obligations Breakdown</h3>
              <button
                type="button"
                onClick={() => setBreakdownOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', marginTop: 0 }}>
              01–31 Oct 2026 · Reconciled across all marketplace partner roles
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
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Vendor net payable</span>
                <strong>NPR 3,808,000</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Agent net payable</span>
                <strong>NPR 88,000</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Influencer net payable</span>
                <strong>NPR 40,000</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                <strong>Total obligations (Paid: 3,396,000)</strong>
                <strong style={{ color: '#0B4EA2' }}>NPR 3,936,000</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setBreakdownOpen(false)}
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
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
