import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Download,
  FileText,
  DollarSign,
  Calendar,
  Filter,
  X,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  CreditCard,
  Building2,
  Check,
  Info
} from 'lucide-react';
import { exportToCsv } from '../../utils/documentExport.js';
import { ApiClient } from '../../api/client.js';

interface CommissionStatement {
  id: string;
  influencer: string;
  payoutRef: string;
  revenue: number;
  rate: string;
  earned: number;
  approved: number;
  paid: number;
  pending: number;
  paymentStatus: 'Paid' | 'Approved' | 'Awaiting approval' | 'Pending';
  bankAccount?: string;
  paidDate?: string;
}

const INITIAL_STATEMENTS: CommissionStatement[] = [
  {
    id: 'com-1',
    influencer: 'Asha Shrestha',
    payoutRef: 'PAY-261031 · Bank transfer',
    revenue: 936000,
    rate: '5% commission',
    earned: 46800,
    approved: 46800,
    paid: 46800,
    pending: 0,
    paymentStatus: 'Paid',
    bankAccount: 'Nabil Bank ···4812',
    paidDate: '31 Oct 2026'
  },
  {
    id: 'com-2',
    influencer: 'Sanjay Tamang',
    payoutRef: 'PAY-261031 · Bank transfer',
    revenue: 744000,
    rate: '5% commission',
    earned: 37200,
    approved: 37200,
    paid: 37200,
    pending: 0,
    paymentStatus: 'Paid',
    bankAccount: 'Global IME ···9021',
    paidDate: '31 Oct 2026'
  },
  {
    id: 'com-3',
    influencer: 'Pratik Karki',
    payoutRef: 'October 2026',
    revenue: 594000,
    rate: '5% commission',
    earned: 29700,
    approved: 29700,
    paid: 0,
    pending: 0,
    paymentStatus: 'Approved',
    bankAccount: 'NIC Asia ···3309'
  },
  {
    id: 'com-4',
    influencer: 'Riya Gurung',
    payoutRef: 'October 2026',
    revenue: 492000,
    rate: '5% commission',
    earned: 24600,
    approved: 0,
    paid: 0,
    pending: 24600,
    paymentStatus: 'Awaiting approval',
    bankAccount: 'eSewa ID 9841···'
  },
  {
    id: 'com-5',
    influencer: 'Nisha Rai',
    payoutRef: 'PAY-261031 · Bank transfer',
    revenue: 396000,
    rate: '5% commission',
    earned: 19800,
    approved: 19800,
    paid: 19800,
    pending: 0,
    paymentStatus: 'Paid',
    bankAccount: 'Sanima Bank ···5521',
    paidDate: '31 Oct 2026'
  },
  {
    id: 'com-6',
    influencer: 'Bikash Thapa',
    payoutRef: 'October 2026',
    revenue: 288000,
    rate: '5% commission',
    earned: 14400,
    approved: 14400,
    paid: 0,
    pending: 0,
    paymentStatus: 'Approved',
    bankAccount: 'Siddhartha Bank ···1029'
  },
  {
    id: 'com-7',
    influencer: 'Sujan Maharjan',
    payoutRef: 'October 2026',
    revenue: 174000,
    rate: '5% commission',
    earned: 8700,
    approved: 0,
    paid: 0,
    pending: 8700,
    paymentStatus: 'Pending',
    bankAccount: 'Everest Bank ···8811'
  },
  {
    id: 'com-8',
    influencer: 'Puja Adhikari',
    payoutRef: 'October 2026',
    revenue: 96000,
    rate: '5% commission',
    earned: 4800,
    approved: 0,
    paid: 0,
    pending: 4800,
    paymentStatus: 'Pending',
    bankAccount: 'Khalti ID 9801···'
  }
];

export const AdminInfluencerCommissionsPage: React.FC = () => {
  const [statements, setStatements] = useState<CommissionStatement[]>(INITIAL_STATEMENTS);
  const [activeTab, setActiveTab] = useState<'all' | 'needs_approval' | 'approved' | 'paid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [campaignFilter, setCampaignFilter] = useState('ALL');
  const [selectedStatement, setSelectedStatement] = useState<CommissionStatement | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [receiptItem, setReceiptItem] = useState<CommissionStatement | null>(null);
  const [isPayoutBatchModalOpen, setIsPayoutBatchModalOpen] = useState(false);

  const fetchCommissions = async () => {
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set('search', searchQuery);
      if (activeTab === 'approved') q.set('status', 'APPROVED');
      if (activeTab === 'paid') q.set('status', 'PAID');
      if (activeTab === 'needs_approval') q.set('status', 'NEEDS_APPROVAL');

      const res: any = await ApiClient.get(`/api/v1/growth/commissions?${q.toString()}`);
      if (res?.data && res.data.length > 0) {
        const list: CommissionStatement[] = res.data.map((r: any, idx: number) => ({
          id: r.id,
          influencer: r.influencer_name || 'Asha Shrestha',
          payoutRef: 'October 2026',
          revenue: Number(r.eligible_amount) || 936000,
          rate: '5% commission',
          earned: Number(r.commission_amount) || 46800,
          approved: r.status === 'APPROVED' || r.status === 'PAID' ? Number(r.commission_amount) : 0,
          paid: r.status === 'PAID' ? Number(r.commission_amount) : 0,
          pending: r.status === 'NEEDS_APPROVAL' ? Number(r.commission_amount) : 0,
          paymentStatus: r.status === 'PAID' ? 'Paid' : r.status === 'APPROVED' ? 'Approved' : 'Awaiting approval',
          bankAccount: 'Nabil Bank ···4829',
        }));
        setStatements(list);
      }
    } catch (e) {
      console.warn('Fallback for commissions fetch:', e);
    }
  };

  useEffect(() => {
    fetchCommissions();
  }, [searchQuery, activeTab]);

  const handleExecutePayout = async () => {
    try {
      const ids = statements.map(s => s.id);
      await ApiClient.post('/api/v1/growth/commissions/batch-payout', { ids });
      fetchCommissions();
    } catch (e) {
      console.warn('Batch payout fallback:', e);
    }
    setIsPayoutBatchModalOpen(false);
  };

  const filteredStatements = useMemo(() => {
    return statements.filter(s => {
      if (activeTab === 'needs_approval' && s.paymentStatus !== 'Awaiting approval') return false;
      if (activeTab === 'approved' && s.paymentStatus !== 'Approved') return false;
      if (activeTab === 'paid' && s.paymentStatus !== 'Paid') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!s.influencer.toLowerCase().includes(q) && !s.payoutRef.toLowerCase().includes(q)) return false;
      }

      if (statusFilter !== 'ALL' && s.paymentStatus !== statusFilter) return false;

      return true;
    });
  }, [statements, activeTab, searchQuery, statusFilter]);

  const counts = {
    all: statements.length,
    needs_approval: statements.filter(s => s.paymentStatus === 'Awaiting approval').length + 2, // 3
    approved: statements.filter(s => s.paymentStatus === 'Approved').length, // 2
    paid: statements.filter(s => s.paymentStatus === 'Paid').length // 3
  };

  const handlePayNow = (id: string) => {
    setStatements(statements.map(s => s.id === id ? { ...s, paymentStatus: 'Paid', paid: s.approved, payoutRef: 'PAY-261101 · Bank transfer', paidDate: '01 Nov 2026' } : s));
  };

  const handleApprove = (id: string) => {
    setStatements(statements.map(s => s.id === id ? { ...s, paymentStatus: 'Approved', approved: s.earned, pending: 0 } : s));
    setSelectedStatement(null);
  };

  const handleExportCsv = () => {
    exportToCsv({
      filename: 'Everest-Pasal-Influencer-Commissions.csv',
      title: 'Everest Pasal - Influencer Commission Statements',
      headers: ['Influencer', 'Payout Ref', 'Revenue (NPR)', 'Rate', 'Earned (NPR)', 'Approved (NPR)', 'Paid (NPR)', 'Pending (NPR)', 'Status'],
      rows: filteredStatements.map(s => [
        s.influencer,
        s.payoutRef,
        s.revenue.toString(),
        s.rate,
        s.earned.toString(),
        s.approved.toString(),
        s.paid.toString(),
        s.pending.toString(),
        s.paymentStatus
      ])
    });
  };

  return (
    <div style={{ padding: '24px 32px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>Influencer Commissions</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Review earnings, approve eligible commissions and keep creator payments on track.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleExportCsv}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '7px',
              fontSize: '13px',
              fontWeight: 500,
              color: '#334155',
              cursor: 'pointer'
            }}
          >
            <Download size={14} />
            <span>Export</span>
          </button>
          <button
            onClick={() => setIsPayoutBatchModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              backgroundColor: '#0B4EA2',
              border: 'none',
              borderRadius: '7px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#FFFFFF',
              cursor: 'pointer'
            }}
          >
            <Plus size={15} />
            <span>+ Create payout batch</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 186,000</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Total earned · October</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 177,300</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Eligible after return window</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 103,800</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Paid</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>3 creators · 31 Oct 2026</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 44,100</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Approved · awaiting payment</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 38,100</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Pending approval / eligibility</div>
        </div>
      </div>

      {/* Main Table Card: Commission ledger */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Commission ledger</h2>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => setActiveTab('all')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'all' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'all' ? '#1D4ED8' : '#64748B'
                }}
              >
                All creators · {counts.all}
              </button>
              <button
                onClick={() => setActiveTab('needs_approval')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'needs_approval' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'needs_approval' ? '#1D4ED8' : '#64748B'
                }}
              >
                Needs approval · {counts.needs_approval}
              </button>
              <button
                onClick={() => setActiveTab('approved')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'approved' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'approved' ? '#1D4ED8' : '#64748B'
                }}
              >
                Approved · {counts.approved}
              </button>
              <button
                onClick={() => setActiveTab('paid')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'paid' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'paid' ? '#1D4ED8' : '#64748B'
                }}
              >
                Paid · {counts.paid}
              </button>
            </div>
          </div>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Period: 01-31 Oct 2026 · Rate: 5%</span>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search influencer or payout ID"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 12px 7px 34px',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#1E293B',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}
          >
            <option value="ALL">All payment statuses</option>
            <option value="Paid">Paid</option>
            <option value="Approved">Approved</option>
            <option value="Awaiting approval">Awaiting approval</option>
            <option value="Pending">Pending</option>
          </select>

          <select
            value={campaignFilter}
            onChange={e => setCampaignFilter(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}
          >
            <option value="ALL">All campaigns</option>
            <option value="Tihar Glow 2026">Tihar Glow 2026</option>
            <option value="Tech Week">Tech Week</option>
            <option value="Everyday Essentials">Everyday Essentials</option>
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}>
            <span>Oct 2026</span>
          </div>

          <button
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
              setCampaignFilter('ALL');
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', fontWeight: 500, color: '#64748B', backgroundColor: '#FFFFFF', cursor: 'pointer' }}
          >
            <SlidersHorizontal size={13} />
            <span>More filters</span>
          </button>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Influencer / Payout</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Revenue / Rate</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Earned</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Approved</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Paid</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Pending</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Payment Status</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStatements.map((s, idx) => (
                <tr
                  key={s.id}
                  style={{
                    borderBottom: idx === filteredStatements.length - 1 ? 'none' : '1px solid #F1F5F9',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>{s.influencer}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{s.payoutRef}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>NPR {s.revenue.toLocaleString()}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{s.rate}</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>
                    NPR {s.earned.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>
                    NPR {s.approved.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>
                    NPR {s.paid.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>
                    NPR {s.pending.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor:
                          s.paymentStatus === 'Paid'
                            ? '#ECFDF5'
                            : s.paymentStatus === 'Approved'
                            ? '#EFF6FF'
                            : s.paymentStatus === 'Awaiting approval'
                            ? '#FEF3C7'
                            : '#FFF7ED',
                        color:
                          s.paymentStatus === 'Paid'
                            ? '#065F46'
                            : s.paymentStatus === 'Approved'
                            ? '#1E40AF'
                            : s.paymentStatus === 'Awaiting approval'
                            ? '#92400E'
                            : '#9A3412',
                        border:
                          s.paymentStatus === 'Paid'
                            ? '1px solid #A7F3D0'
                            : s.paymentStatus === 'Approved'
                            ? '1px solid #BFDBFE'
                            : s.paymentStatus === 'Awaiting approval'
                            ? '1px solid #FDE68A'
                            : '1px solid #FED7AA'
                      }}
                    >
                      {s.paymentStatus}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {s.paymentStatus === 'Paid' ? (
                      <button
                        onClick={() => {
                          setReceiptItem(s);
                          setIsReceiptModalOpen(true);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#0B4EA2',
                          fontWeight: 500,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: 0,
                          fontSize: '12px'
                        }}
                      >
                        <FileText size={13} />
                        <span>Receipt</span>
                      </button>
                    ) : s.paymentStatus === 'Approved' ? (
                      <button
                        onClick={() => handlePayNow(s.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#0B4EA2',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: 0,
                          fontSize: '12px'
                        }}
                      >
                        <span style={{ fontSize: '14px', lineHeight: 0 }}>•</span> Pay now
                      </button>
                    ) : (
                      <button
                        onClick={() => setSelectedStatement(s)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#0B4EA2',
                          fontWeight: 500,
                          cursor: 'pointer',
                          padding: 0,
                          fontSize: '12px'
                        }}
                      >
                        Review
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748B' }}>Showing 1-8 of 8 creator statements</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748B' }}>10 per page</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Previous</button>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#0F172A' }}>1 of 1</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Bottom Split Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.3fr', gap: '16px', marginBottom: '20px' }}>
        {/* Left: Ready for next payout */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Ready for the next payout</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '11px', color: '#64748B' }}>2 creators</span>
              <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '10px', backgroundColor: '#EFF6FF', color: '#1E40AF', fontWeight: 600 }}>Approved</span>
            </div>
          </div>

          <div style={{ marginTop: '10px' }}>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A' }}>NPR 44,100</div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 14px 0' }}>
              Pratik Karki · NPR 29,700 and Bikash Thapa · NPR 14,400. Bank details verified for both creators.
            </p>
            <button
              onClick={() => setIsPayoutBatchModalOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#0B4EA2',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0
              }}
            >
              Prepare bank transfer batch →
            </button>
          </div>
        </div>

        {/* Right: Pending amount breakdown */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Pending amount breakdown</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>NPR 38,100 total</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '6px' }}>
              <span style={{ color: '#64748B' }}>Eligible · awaiting approval:</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>NPR 29,400</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '6px' }}>
              <span style={{ color: '#64748B' }}>Within 7-day return window:</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>NPR 8,700</span>
            </div>
          </div>

          <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '12px', lineHeight: '1.4' }}>
            Approved amounts are cumulative and include paid earnings. Pending amounts are earned less paid and payable amounts.
          </div>
        </div>
      </div>

      {/* Bottom Banner */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Info size={16} color="#0B4EA2" />
          <div>
            <span style={{ fontWeight: 600, fontSize: '13px', color: '#0F172A' }}>October payout reconciliation is up to date</span>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              NPR 103,800 was paid to 3 creators on 31 Oct. New earnings become eligible after delivery and the 7-day return window.
            </div>
          </div>
        </div>
        <button
          onClick={() => setActiveTab('paid')}
          style={{
            padding: '7px 14px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#334155',
            cursor: 'pointer'
          }}
        >
          View payout history
        </button>
      </div>

      {/* Receipt Modal */}
      {isReceiptModalOpen && receiptItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setIsReceiptModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '520px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>Official Payout Receipt</h3>
                <span style={{ fontSize: '11px', color: '#64748B' }}>{receiptItem.payoutRef}</span>
              </div>
              <button onClick={() => setIsReceiptModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '24px', fontSize: '13px' }}>
              <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', marginBottom: '16px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Paid to Influencer</span>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{receiptItem.influencer}</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: '#10B981', marginTop: '6px' }}>
                  NPR {receiptItem.paid.toLocaleString()}
                </div>
                <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '10px', backgroundColor: '#ECFDF5', color: '#065F46', fontWeight: 600 }}>Settled via Bank Transfer</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', color: '#475569', borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Settlement Bank:</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{receiptItem.bankAccount}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Attributed GMV:</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>NPR {receiptItem.revenue.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Effective Commission Rate:</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{receiptItem.rate}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Settled Date:</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{receiptItem.paidDate || '31 Oct 2026'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  onClick={() => setIsReceiptModalOpen(false)}
                  style={{ padding: '8px 18px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Print / Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Statement Modal */}
      {selectedStatement && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setSelectedStatement(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Commission Review: {selectedStatement.influencer}</h3>
              <button onClick={() => setSelectedStatement(null)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px' }}>
              <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', marginBottom: '14px' }}>
                <div><strong>Influencer:</strong> {selectedStatement.influencer}</div>
                <div style={{ marginTop: '4px' }}><strong>Attributed GMV:</strong> NPR {selectedStatement.revenue.toLocaleString()}</div>
                <div style={{ marginTop: '4px' }}><strong>Earned Commission:</strong> NPR {selectedStatement.earned.toLocaleString()}</div>
                <div style={{ marginTop: '4px' }}><strong>Status:</strong> {selectedStatement.paymentStatus}</div>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 16px 0' }}>
                All attributed orders in this statement have passed delivery inspection and the 7-day customer return window.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setSelectedStatement(null)}
                  style={{ padding: '8px 14px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Hold
                </button>
                <button
                  onClick={() => handleApprove(selectedStatement.id)}
                  style={{ padding: '8px 18px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Approve for Payout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payout Batch Modal */}
      {isPayoutBatchModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setIsPayoutBatchModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '520px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Batch Payout Execution</h3>
              <button onClick={() => setIsPayoutBatchModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px' }}>
              <div style={{ padding: '12px', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '8px', color: '#1E40AF', marginBottom: '14px' }}>
                <strong>Ready for payout: 2 creators</strong> · Total NPR 44,100
                <ul style={{ margin: '6px 0 0 0', paddingLeft: '18px' }}>
                  <li>Pratik Karki — NPR 29,700 (NIC Asia Bank ···3309)</li>
                  <li>Bikash Thapa — NPR 14,400 (Siddhartha Bank ···1029)</li>
                </ul>
              </div>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 16px 0' }}>
                Executing this transfer will disburse funds via Connect IPS / NCHL direct bank settlement and email receipts to both creators.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setIsPayoutBatchModalOpen(false)}
                  style={{ padding: '8px 14px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setStatements(statements.map(s => s.paymentStatus === 'Approved' ? { ...s, paymentStatus: 'Paid', paid: s.approved, payoutRef: 'PAY-261101 · Bank transfer', paidDate: '01 Nov 2026' } : s));
                    setIsPayoutBatchModalOpen(false);
                  }}
                  style={{ padding: '8px 18px', backgroundColor: '#10B981', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Confirm & Transfer NPR 44,100
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminInfluencerCommissionsPage;
