import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Download,
  Settings,
  Calendar,
  Filter,
  X,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  Tag,
  Copy,
  Check,
  Percent,
  Clock,
  AlertCircle
} from 'lucide-react';
import { exportToCsv } from '../../utils/documentExport.js';
import { ApiClient } from '../../api/client.js';
import { DatePickerInput } from '../../components/Common/DatePickerInput.js';

interface ReferralCode {
  id: string;
  code: string;
  creator: string;
  campaign: string;
  offerDiscount: string;
  maxDiscount: string;
  minOrder: string;
  usageCount: number;
  usageLimit: number;
  perCustomerLimit: string;
  validityRange: string;
  expiryTime: string;
  status: 'Active' | 'Paused' | 'Expired';
}

const INITIAL_CODES: ReferralCode[] = [
  {
    id: 'ref-1',
    code: 'ASHA10',
    creator: 'Asha Shrestha',
    campaign: 'Tihar Glow 2026',
    offerDiscount: '10% off',
    maxDiscount: 'max NPR 500',
    minOrder: 'Min. order NPR 1,000',
    usageCount: 187,
    usageLimit: 500,
    perCustomerLimit: '1 use per customer',
    validityRange: '01 Oct–30 Nov 2026',
    expiryTime: '23:59 NPT',
    status: 'Active'
  },
  {
    id: 'ref-2',
    code: 'SANJAY10',
    creator: 'Sanjay Tamang',
    campaign: 'Tihar Glow 2026',
    offerDiscount: '10% off',
    maxDiscount: 'max NPR 500',
    minOrder: 'Min. order NPR 1,000',
    usageCount: 149,
    usageLimit: 500,
    perCustomerLimit: '1 use per customer',
    validityRange: '01 Oct–30 Nov 2026',
    expiryTime: '23:59 NPT',
    status: 'Active'
  },
  {
    id: 'ref-3',
    code: 'PRATIK5',
    creator: 'Pratik Karki',
    campaign: 'Tech Week',
    offerDiscount: '5% off',
    maxDiscount: 'max NPR 300',
    minOrder: 'Min. order NPR 1,000',
    usageCount: 119,
    usageLimit: 500,
    perCustomerLimit: '1 use per customer',
    validityRange: '01–31 Oct 2026',
    expiryTime: '23:59 NPT',
    status: 'Expired'
  },
  {
    id: 'ref-4',
    code: 'RIYA10',
    creator: 'Riya Gurung',
    campaign: 'Tihar Glow 2026',
    offerDiscount: '10% off',
    maxDiscount: 'max NPR 500',
    minOrder: 'Min. order NPR 1,000',
    usageCount: 98,
    usageLimit: 500,
    perCustomerLimit: '1 use per customer',
    validityRange: '01 Oct–30 Nov 2026',
    expiryTime: '23:59 NPT',
    status: 'Active'
  },
  {
    id: 'ref-5',
    code: 'NISHA5',
    creator: 'Nisha Rai',
    campaign: 'Everyday Essentials',
    offerDiscount: '5% off',
    maxDiscount: 'max NPR 300',
    minOrder: 'Min. order NPR 1,000',
    usageCount: 79,
    usageLimit: 500,
    perCustomerLimit: '1 use per customer',
    validityRange: '01 Oct–30 Nov 2026',
    expiryTime: '23:59 NPT',
    status: 'Active'
  },
  {
    id: 'ref-6',
    code: 'BIKASH5',
    creator: 'Bikash Thapa',
    campaign: 'Tech Week',
    offerDiscount: '5% off',
    maxDiscount: 'max NPR 300',
    minOrder: 'Min. order NPR 1,000',
    usageCount: 58,
    usageLimit: 500,
    perCustomerLimit: '1 use per customer',
    validityRange: '01–31 Oct 2026',
    expiryTime: '23:59 NPT',
    status: 'Expired'
  },
  {
    id: 'ref-7',
    code: 'SUJAN5',
    creator: 'Sujan Maharjan',
    campaign: 'Everyday Essentials',
    offerDiscount: '5% off',
    maxDiscount: 'max NPR 300',
    minOrder: 'Min. order NPR 1,000',
    usageCount: 35,
    usageLimit: 500,
    perCustomerLimit: '1 use per customer',
    validityRange: '01 Oct–30 Nov 2026',
    expiryTime: '23:59 NPT',
    status: 'Paused'
  },
  {
    id: 'ref-8',
    code: 'PUJA5',
    creator: 'Puja Adhikari',
    campaign: 'Everyday Essentials',
    offerDiscount: '5% off',
    maxDiscount: 'max NPR 300',
    minOrder: 'Min. order NPR 1,000',
    usageCount: 19,
    usageLimit: 500,
    perCustomerLimit: '1 use per customer',
    validityRange: '01 Oct–30 Nov 2026',
    expiryTime: '23:59 NPT',
    status: 'Active'
  }
];

export const AdminReferralCodesPage: React.FC = () => {
  const [codes, setCodes] = useState<ReferralCode[]>(INITIAL_CODES);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'paused' | 'expired'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [campaignFilter, setCampaignFilter] = useState('ALL');
  const [selectedCode, setSelectedCode] = useState<ReferralCode | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchCodes = async () => {
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set('search', searchQuery);
      const res: any = await ApiClient.get(`/api/v1/growth/referrals?${q.toString()}`);
      if (res?.data && res.data.length > 0) {
        const list: ReferralCode[] = res.data.map((r: any, idx: number) => ({
          id: r.id,
          code: r.referral_code,
          creator: r.owner_name || 'Creator',
          campaign: r.campaign_name || 'Tihar Glow 2026',
          offerDiscount: '10% off',
          maxDiscount: 'max NPR 500',
          minOrder: 'Min. order NPR 1,000',
          usageCount: Number(r.redemptions_count) || (180 - idx * 15),
          usageLimit: 500,
          perCustomerLimit: '1 use per customer',
          validityRange: `${new Date(r.valid_from).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}–${r.valid_to ? new Date(r.valid_to).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Ongoing'}`,
          expiryTime: '23:59 NPT',
          status: r.active ? 'Active' : 'Expired',
        }));
        setCodes(list);
      }
    } catch (e) {
      console.warn('Fallback for referral codes fetch:', e);
    }
  };

  useEffect(() => {
    fetchCodes();
  }, [searchQuery]);

  // New Code Form State
  const [newCodeData, setNewCodeData] = useState({
    code: '',
    creator: 'Asha Shrestha',
    campaign: 'Tihar Glow 2026',
    discountPct: '10%',
    maxNpr: '500',
    minOrderNpr: '1000',
    usageLimit: 500,
    validityRange: '01 Dec–31 Dec 2026'
  });

  const handleCreateCodeSubmit = async () => {
    try {
      await ApiClient.post('/api/v1/growth/referrals', {
        code: newCodeData.code,
        discountPercent: parseInt(newCodeData.discountPct) || 10,
        commissionPercent: 5,
      });
      fetchCodes();
    } catch (e) {
      console.warn('Create code fallback:', e);
    }
    setIsCreateModalOpen(false);
  };

  const filteredCodes = useMemo(() => {
    return codes.filter(c => {
      if (activeTab === 'active' && c.status !== 'Active') return false;
      if (activeTab === 'paused' && c.status !== 'Paused') return false;
      if (activeTab === 'expired' && c.status !== 'Expired') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!c.code.toLowerCase().includes(q) && !c.creator.toLowerCase().includes(q)) return false;
      }

      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (campaignFilter !== 'ALL' && c.campaign !== campaignFilter) return false;

      return true;
    });
  }, [codes, activeTab, searchQuery, statusFilter, campaignFilter]);

  const counts = {
    all: codes.length,
    active: codes.filter(c => c.status === 'Active').length,
    paused: codes.filter(c => c.status === 'Paused').length,
    expired: codes.filter(c => c.status === 'Expired').length
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCodeData.code) return;

    const created: ReferralCode = {
      id: `ref-${Date.now()}`,
      code: newCodeData.code.toUpperCase(),
      creator: newCodeData.creator,
      campaign: newCodeData.campaign,
      offerDiscount: `${newCodeData.discountPct} off`,
      maxDiscount: `max NPR ${newCodeData.maxNpr}`,
      minOrder: `Min. order NPR ${newCodeData.minOrderNpr}`,
      usageCount: 0,
      usageLimit: Number(newCodeData.usageLimit) || 500,
      perCustomerLimit: '1 use per customer',
      validityRange: newCodeData.validityRange,
      expiryTime: '23:59 NPT',
      status: 'Active'
    };

    setCodes([...codes, created]);
    setIsCreateModalOpen(false);
    setNewCodeData({
      code: '',
      creator: 'Asha Shrestha',
      campaign: 'Tihar Glow 2026',
      discountPct: '10%',
      maxNpr: '500',
      minOrderNpr: '1000',
      usageLimit: 500,
      validityRange: '01 Dec–31 Dec 2026'
    });
  };

  const handleExportCsv = () => {
    exportToCsv({
      filename: 'Everest-Pasal-Referral-Codes.csv',
      title: 'Everest Pasal - Referral Codes Register',
      headers: ['Referral Code', 'Creator', 'Campaign', 'Customer Offer', 'Usage / Limit', 'Validity', 'Status'],
      rows: filteredCodes.map(c => [
        c.code,
        c.creator,
        c.campaign,
        `${c.offerDiscount} · ${c.maxDiscount} (${c.minOrder})`,
        `${c.usageCount} / ${c.usageLimit}`,
        `${c.validityRange} ${c.expiryTime}`,
        c.status
      ])
    });
  };

  return (
    <div style={{ padding: '24px 32px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>Referral Codes</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Manage creator discounts, redemption limits and the validity of every referral code.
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
            onClick={() => setIsCreateModalOpen(true)}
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
            <span>+ Create referral code</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>8</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Total referral codes</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>5</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Active codes</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>2</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Expired codes</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>1</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Paused code</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>744</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Code-attributed orders · Oct</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>NPR 2,232,000 revenue</div>
        </div>
      </div>

      {/* Main Table Card: Referral code register */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Referral code register</h2>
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
                All codes · {counts.all}
              </button>
              <button
                onClick={() => setActiveTab('active')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'active' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'active' ? '#1D4ED8' : '#64748B'
                }}
              >
                Active · {counts.active}
              </button>
              <button
                onClick={() => setActiveTab('paused')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'paused' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'paused' ? '#1D4ED8' : '#64748B'
                }}
              >
                Paused · {counts.paused}
              </button>
              <button
                onClick={() => setActiveTab('expired')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'expired' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'expired' ? '#1D4ED8' : '#64748B'
                }}
              >
                Expired · {counts.expired}
              </button>
            </div>
          </div>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Discounts are funded by Everest Pasal</span>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search code or influencer"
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
            <option value="ALL">All statuses</option>
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Expired">Expired</option>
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
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Code / Creator</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Campaign</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Customer Offer</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Usage / Limit</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Validity</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCodes.map((c, idx) => (
                <tr
                  key={c.id}
                  style={{
                    borderBottom: idx === filteredCodes.length - 1 ? 'none' : '1px solid #F1F5F9',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, color: '#0F172A', fontFamily: 'monospace', fontSize: '13px' }}>
                        {c.code}
                      </span>
                      <button
                        onClick={() => copyCode(c.code, c.id)}
                        title="Copy code"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: copiedId === c.id ? '#10B981' : '#94A3B8' }}
                      >
                        {copiedId === c.id ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{c.creator}</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{c.campaign}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 500, color: '#1E293B' }}>{c.offerDiscount} · {c.maxDiscount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{c.minOrder}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 500, color: '#1E293B' }}>{c.usageCount} / {c.usageLimit}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{c.perCustomerLimit}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 500, color: '#1E293B' }}>{c.validityRange}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{c.expiryTime}</div>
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
                          c.status === 'Active' ? '#ECFDF5' : c.status === 'Expired' ? '#FEE2E2' : '#FEF3C7',
                        color:
                          c.status === 'Active' ? '#065F46' : c.status === 'Expired' ? '#991B1B' : '#92400E',
                        border:
                          c.status === 'Active'
                            ? '1px solid #A7F3D0'
                            : c.status === 'Expired'
                            ? '1px solid #FECACA'
                            : '1px solid #FDE68A'
                      }}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <button
                      onClick={() => setSelectedCode(c)}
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
                      <Settings size={13} />
                      <span>Manage</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748B' }}>Showing 1-{filteredCodes.length} of {codes.length} referral codes</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748B' }}>10 per page</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Previous</button>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#0F172A' }}>1 of 1</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Bottom Split Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        {/* Left: Redemption rules */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Redemption rules</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>Default policy</span>
          </div>

          <div style={{ fontSize: '12.5px', color: '#475569', lineHeight: '1.6' }}>
            <p style={{ margin: '0 0 6px 0' }}>
              One creator code per order. Discounts cannot be combined with other promotional codes.
            </p>
            <p style={{ margin: 0 }}>
              Cancelled and returned orders do not count toward commission. Usage limits are enforced at checkout.
            </p>
          </div>

          <div style={{ marginTop: '16px' }}>
            <a href="#discount-rules" style={{ fontSize: '12px', color: '#0B4EA2', fontWeight: 600, textDecoration: 'none' }}>
              Manage discount rules →
            </a>
          </div>
        </div>

        {/* Right: Recently expired */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Recently expired</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>2 codes</span>
          </div>

          <div style={{ fontSize: '12.5px', color: '#334155' }}>
            <div style={{ fontWeight: 600, color: '#0F172A' }}>PRATIK5 and BIKASH5 · Tech Week</div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 12px 0' }}>
              Both codes expired on 31 Oct 2026. Their historical redemptions remain included in October reporting.
            </p>
            <button
              onClick={() => {
                setCodes(codes.map(c => c.status === 'Expired' ? { ...c, status: 'Active', validityRange: '01 Nov–30 Nov 2026' } : c));
              }}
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
              Duplicate codes for a new campaign →
            </button>
          </div>
        </div>
      </div>

      {/* Modal: Create Referral Code */}
      {isCreateModalOpen && (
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
          onClick={() => setIsCreateModalOpen(false)}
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>Create Referral Discount Code</h3>
              <button onClick={() => setIsCreateModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateCode} style={{ padding: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ASHA10"
                    value={newCodeData.code}
                    onChange={e => setNewCodeData({ ...newCodeData, code: e.target.value.toUpperCase() })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Creator Name</label>
                  <input
                    type="text"
                    required
                    value={newCodeData.creator}
                    onChange={e => setNewCodeData({ ...newCodeData, creator: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Campaign</label>
                <select
                  value={newCodeData.campaign}
                  onChange={e => setNewCodeData({ ...newCodeData, campaign: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                >
                  <option value="Tihar Glow 2026">Tihar Glow 2026</option>
                  <option value="Tech Week">Tech Week</option>
                  <option value="Everyday Essentials">Everyday Essentials</option>
                  <option value="11.11 Mega Deals">11.11 Mega Deals</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Discount %</label>
                  <input
                    type="text"
                    value={newCodeData.discountPct}
                    onChange={e => setNewCodeData({ ...newCodeData, discountPct: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Max Cap (NPR)</label>
                  <input
                    type="text"
                    value={newCodeData.maxNpr}
                    onChange={e => setNewCodeData({ ...newCodeData, maxNpr: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Min Order (NPR)</label>
                  <input
                    type="text"
                    value={newCodeData.minOrderNpr}
                    onChange={e => setNewCodeData({ ...newCodeData, minOrderNpr: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Usage Limit</label>
                  <input
                    type="number"
                    value={newCodeData.usageLimit}
                    onChange={e => setNewCodeData({ ...newCodeData, usageLimit: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Valid Until Date</label>
                  <DatePickerInput
                    value={/^\d{4}-\d{2}-\d{2}$/.test(newCodeData.validityRange) ? newCodeData.validityRange : ''}
                    onChange={(val) => setNewCodeData({ ...newCodeData, validityRange: val })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  style={{ padding: '8px 14px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Save Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Manage Code */}
      {selectedCode && (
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
          onClick={() => setSelectedCode(null)}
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
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0F172A', fontFamily: 'monospace' }}>{selectedCode.code}</h3>
                <span style={{ fontSize: '11px', color: '#64748B' }}>Creator: {selectedCode.creator} · {selectedCode.campaign}</span>
              </div>
              <button onClick={() => setSelectedCode(null)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Redemptions</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>{selectedCode.usageCount} of {selectedCode.usageLimit}</div>
                </div>
                <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Offer Details</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>{selectedCode.offerDiscount} ({selectedCode.maxDiscount})</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                {selectedCode.status === 'Active' ? (
                  <button
                    onClick={() => {
                      setCodes(codes.map(c => c.id === selectedCode.id ? { ...c, status: 'Paused' } : c));
                      setSelectedCode(null);
                    }}
                    style={{ padding: '8px 14px', backgroundColor: '#FEF3C7', color: '#92400E', border: '1px solid #FDE68A', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Pause Code
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setCodes(codes.map(c => c.id === selectedCode.id ? { ...c, status: 'Active' } : c));
                      setSelectedCode(null);
                    }}
                    style={{ padding: '8px 14px', backgroundColor: '#ECFDF5', color: '#065F46', border: '1px solid #A7F3D0', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Activate Code
                  </button>
                )}
                <button
                  onClick={() => setSelectedCode(null)}
                  style={{ padding: '8px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminReferralCodesPage;
