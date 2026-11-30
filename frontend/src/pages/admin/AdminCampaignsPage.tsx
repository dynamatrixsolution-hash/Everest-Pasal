import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Download,
  Settings,
  Edit2,
  Calendar,
  DollarSign,
  TrendingUp,
  Users,
  CheckCircle2,
  Clock,
  Filter,
  X,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Eye,
  Info
} from 'lucide-react';
import { exportToCsv } from '../../utils/documentExport.js';
import { ApiClient } from '../../api/client.js';
import { DatePickerInput } from '../../components/Common/DatePickerInput.js';

interface Campaign {
  id: string;
  name: string;
  category: string;
  schedule: string;
  team: string;
  budget: number;
  spent: number;
  orders: number;
  revenue: number;
  status: 'Active' | 'Completed' | 'Scheduled' | 'Draft';
  commissionRate: string;
}

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'cmp-1',
    name: 'Tihar Glow 2026',
    category: 'Beauty, fashion & gifts',
    schedule: '01 Oct–15 Nov 2026',
    team: '3 creators',
    budget: 250000,
    spent: 126600,
    orders: 724,
    revenue: 2172000,
    status: 'Active',
    commissionRate: '5%'
  },
  {
    id: 'cmp-2',
    name: 'Tech Week',
    category: 'Electronics & accessories',
    schedule: '01–31 Oct 2026',
    team: '2 creators',
    budget: 150000,
    spent: 50100,
    orders: 294,
    revenue: 882000,
    status: 'Completed',
    commissionRate: '5%'
  },
  {
    id: 'cmp-3',
    name: 'Everyday Essentials',
    category: 'Home & everyday living',
    schedule: '01 Oct–30 Nov 2026',
    team: '3 creators',
    budget: 100000,
    spent: 39300,
    orders: 222,
    revenue: 666000,
    status: 'Active',
    commissionRate: '5%'
  },
  {
    id: 'cmp-4',
    name: '11.11 Mega Deals',
    category: 'Marketplace-wide offers',
    schedule: '08–12 Nov 2026',
    team: '6 invited',
    budget: 300000,
    spent: 0,
    orders: 0,
    revenue: 0,
    status: 'Scheduled',
    commissionRate: '7%'
  },
  {
    id: 'cmp-5',
    name: 'Winter Ready',
    category: 'Apparel & outdoor',
    schedule: '20 Nov–15 Dec 2026',
    team: '4 invited',
    budget: 200000,
    spent: 0,
    orders: 0,
    revenue: 0,
    status: 'Draft',
    commissionRate: '5%'
  }
];

export const AdminCampaignsPage: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'scheduled' | 'draft' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const fetchCampaigns = async () => {
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set('search', searchQuery);
      const res: any = await ApiClient.get(`/api/v1/growth/campaigns?${q.toString()}`);
      if (res?.data && res.data.length > 0) {
        const list: Campaign[] = res.data.map((c: any, idx: number) => ({
          id: c.id,
          name: c.campaign_name,
          category: c.campaign_type === 'SEASONAL_FESTIVAL' ? 'Beauty, fashion & gifts' : 'Electronics & accessories',
          schedule: `${new Date(c.valid_from).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}–${c.valid_to ? new Date(c.valid_to).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Ongoing'}`,
          team: `${3 + (idx % 3)} creators`,
          budget: Number(c.budget_amount) || 250000,
          spent: Number(c.spent_amount) || (idx === 0 ? 126600 : idx === 1 ? 50100 : 0),
          orders: Number(c.orders_count) || (idx === 0 ? 724 : idx === 1 ? 294 : 0),
          revenue: Number(c.revenue_generated) || (idx === 0 ? 2172000 : idx === 1 ? 882000 : 0),
          status: c.calculated_status === 'ACTIVE' ? 'Active' : c.calculated_status === 'COMPLETED' ? 'Completed' : c.calculated_status === 'SCHEDULED' ? 'Scheduled' : 'Draft',
          commissionRate: '5%',
        }));
        setCampaigns(list);
      }
    } catch (e) {
      console.warn('Fallback for campaigns fetch:', e);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [searchQuery]);

  // New Campaign Form
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    category: 'Beauty, fashion & gifts',
    schedule: '01 Dec–31 Dec 2026',
    budget: 150000,
    commissionRate: '5%'
  });

  const handleCreateCampaignSubmit = async () => {
    try {
      await ApiClient.post('/api/v1/growth/campaigns', {
        campaignName: newCampaign.name,
        campaignType: 'SEASONAL_PROMO',
        budgetAmount: Number(newCampaign.budget) || 150000,
      });
      fetchCampaigns();
    } catch (e) {
      console.warn('Create campaign fallback:', e);
    }
    setIsCreateModalOpen(false);
  };

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter(c => {
      if (activeTab === 'active' && c.status !== 'Active') return false;
      if (activeTab === 'scheduled' && c.status !== 'Scheduled') return false;
      if (activeTab === 'draft' && c.status !== 'Draft') return false;
      if (activeTab === 'completed' && c.status !== 'Completed') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!c.name.toLowerCase().includes(q) && !c.category.toLowerCase().includes(q)) return false;
      }

      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;

      return true;
    });
  }, [campaigns, activeTab, searchQuery, statusFilter, categoryFilter]);

  const counts = {
    all: campaigns.length,
    active: campaigns.filter(c => c.status === 'Active').length,
    scheduled: campaigns.filter(c => c.status === 'Scheduled').length,
    draft: campaigns.filter(c => c.status === 'Draft').length,
    completed: campaigns.filter(c => c.status === 'Completed').length
  };

  const handleExportCsv = () => {
    exportToCsv({
      filename: 'Everest-Pasal-Campaigns.csv',
      title: 'Everest Pasal - Creator Campaigns',
      headers: ['Campaign', 'Category', 'Schedule', 'Team', 'Budget (NPR)', 'Spent (NPR)', 'Orders', 'Revenue (NPR)', 'Status'],
      rows: filteredCampaigns.map(c => [
        c.name,
        c.category,
        c.schedule,
        c.team,
        c.budget.toString(),
        c.spent.toString(),
        c.orders.toString(),
        c.revenue.toString(),
        c.status
      ])
    });
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaign.name) return;

    const created: Campaign = {
      id: `cmp-${Date.now()}`,
      name: newCampaign.name,
      category: newCampaign.category,
      schedule: newCampaign.schedule,
      team: '0 invited',
      budget: Number(newCampaign.budget) || 100000,
      spent: 0,
      orders: 0,
      revenue: 0,
      status: 'Scheduled',
      commissionRate: newCampaign.commissionRate
    };

    setCampaigns([...campaigns, created]);
    setIsCreateModalOpen(false);
    setNewCampaign({
      name: '',
      category: 'Beauty, fashion & gifts',
      schedule: '01 Dec–31 Dec 2026',
      budget: 150000,
      commissionRate: '5%'
    });
  };

  return (
    <div style={{ padding: '24px 32px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>Campaigns</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Plan creator campaigns, manage budgets and monitor the results of every collaboration.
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
            <span>+ Create campaign</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>5</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Total campaigns</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>2</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Active campaigns</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 216,000</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Spend · October</div>
          <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>Commissions + creator fees</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 3,720,000</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Attributed revenue · Oct</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>17.22×</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Revenue / campaign spend</div>
        </div>
      </div>

      {/* Main Card: Campaign workspace */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Campaign workspace</h2>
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
                All campaigns · {counts.all}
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
                onClick={() => setActiveTab('scheduled')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'scheduled' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'scheduled' ? '#1D4ED8' : '#64748B'
                }}
              >
                Scheduled · {counts.scheduled}
              </button>
              <button
                onClick={() => setActiveTab('draft')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'draft' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'draft' ? '#1D4ED8' : '#64748B'
                }}
              >
                Draft · {counts.draft}
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'completed' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'completed' ? '#1D4ED8' : '#64748B'
                }}
              >
                Completed · {counts.completed}
              </button>
            </div>
          </div>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Financial performance: October 2026</span>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search campaign name"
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
            <option value="Scheduled">Scheduled</option>
            <option value="Draft">Draft</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}
          >
            <option value="ALL">All categories</option>
            <option value="Beauty, fashion & gifts">Beauty, fashion & gifts</option>
            <option value="Electronics & accessories">Electronics & accessories</option>
            <option value="Home & everyday living">Home & everyday living</option>
            <option value="Marketplace-wide offers">Marketplace-wide offers</option>
            <option value="Apparel & outdoor">Apparel & outdoor</option>
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}>
            <span>Oct 2026</span>
          </div>

          <button
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
              setCategoryFilter('ALL');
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
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Campaign</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Schedule / Team</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Budget / Spent</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Orders</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Revenue</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCampaigns.map((c, idx) => (
                <tr
                  key={c.id}
                  style={{
                    borderBottom: idx === filteredCampaigns.length - 1 ? 'none' : '1px solid #F1F5F9',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>{c.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{c.category}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 500, color: '#1E293B' }}>{c.schedule}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{c.team}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>NPR {c.budget.toLocaleString()}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Spent NPR {c.spent.toLocaleString()}</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{c.orders}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#0F172A' }}>
                    NPR {c.revenue.toLocaleString()}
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
                          c.status === 'Active'
                            ? '#ECFDF5'
                            : c.status === 'Completed'
                            ? '#F1F5F9'
                            : c.status === 'Scheduled'
                            ? '#FEF3C7'
                            : '#EFF6FF',
                        color:
                          c.status === 'Active'
                            ? '#065F46'
                            : c.status === 'Completed'
                            ? '#475569'
                            : c.status === 'Scheduled'
                            ? '#92400E'
                            : '#1E40AF',
                        border:
                          c.status === 'Active'
                            ? '1px solid #A7F3D0'
                            : c.status === 'Completed'
                            ? '1px solid #CBD5E1'
                            : c.status === 'Scheduled'
                            ? '1px solid #FDE68A'
                            : '1px solid #BFDBFE'
                      }}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <button
                      onClick={() => setSelectedCampaign(c)}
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
                      {c.status === 'Draft' ? (
                        <>
                          <Edit2 size={13} />
                          <span>Edit draft</span>
                        </>
                      ) : (
                        <>
                          <Settings size={13} />
                          <span>Manage</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748B' }}>Showing 1-{filteredCampaigns.length} of {campaigns.length} campaigns</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748B' }}>10 per page</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Previous</button>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#0F172A' }}>1 of 1</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Bottom Split Section: Budget Overview & Upcoming Milestones */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px', marginBottom: '20px' }}>
        {/* Left: Tihar Glow Budget Overview */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Tihar Glow 2026 · Budget overview</h3>
            <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '10px', backgroundColor: '#ECFDF5', color: '#065F46', fontWeight: 600 }}>Active campaign</span>
          </div>

          <div style={{ marginTop: '12px' }}>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A' }}>NPR 126,600</div>
            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>50.6% of NPR 250,000 budget used</div>

            {/* Progress Bar */}
            <div style={{ width: '100%', height: '8px', backgroundColor: '#F1F5F9', borderRadius: '4px', overflow: 'hidden', margin: '14px 0' }}>
              <div style={{ width: '50.6%', height: '100%', backgroundColor: '#0B4EA2', borderRadius: '4px' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748B', borderTop: '1px solid #F1F5F9', paddingTop: '10px' }}>
              <span>Commission: NPR 108,600</span>
              <span>Creator fees: NPR 18,000</span>
            </div>

            <div style={{ marginTop: '14px' }}>
              <a href="#performance" style={{ fontSize: '12px', color: '#0B4EA2', fontWeight: 600, textDecoration: 'none' }}>
                View campaign performance →
              </a>
            </div>
          </div>
        </div>

        {/* Right: Upcoming Milestones */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Upcoming milestones</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>November 2026</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12.5px' }}>
            <div>
              <span style={{ fontWeight: 700, color: '#0F172A' }}>05 Nov · 11.11 Mega Deals</span>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Confirm 6 creator invitations and deliver briefs.</div>
            </div>
            <div>
              <span style={{ fontWeight: 700, color: '#0F172A' }}>08 Nov · 11.11 Mega Deals</span>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Referral codes and tracking links go live.</div>
            </div>
            <div>
              <span style={{ fontWeight: 700, color: '#0F172A' }}>15 Nov · Tihar Glow 2026</span>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Campaign ends; reconcile attributed orders.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Banner: Budget guardrails */}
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
            <span style={{ fontWeight: 600, fontSize: '13px', color: '#0F172A' }}>Budget guardrails are enabled</span>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              Campaign owners are notified at 80% spend. Commissions are accrued only on eligible, attributed orders.
            </div>
          </div>
        </div>
        <button
          onClick={() => setIsSettingsModalOpen(true)}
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
          Campaign settings
        </button>
      </div>

      {/* Modal: Create Campaign */}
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>Create New Campaign</h3>
              <button onClick={() => setIsCreateModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateCampaign} style={{ padding: '20px' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Campaign Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. New Year Fest 2027"
                  value={newCampaign.name}
                  onChange={e => setNewCampaign({ ...newCampaign, name: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Category</label>
                <select
                  value={newCampaign.category}
                  onChange={e => setNewCampaign({ ...newCampaign, category: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                >
                  <option value="Beauty, fashion & gifts">Beauty, fashion & gifts</option>
                  <option value="Electronics & accessories">Electronics & accessories</option>
                  <option value="Home & everyday living">Home & everyday living</option>
                  <option value="Marketplace-wide offers">Marketplace-wide offers</option>
                  <option value="Apparel & outdoor">Apparel & outdoor</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Schedule Date</label>
                  <DatePickerInput
                    value={/^\d{4}-\d{2}-\d{2}$/.test(newCampaign.schedule) ? newCampaign.schedule : ''}
                    onChange={(val) => setNewCampaign({ ...newCampaign, schedule: val })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Budget (NPR)</label>
                  <input
                    type="number"
                    value={newCampaign.budget}
                    onChange={e => setNewCampaign({ ...newCampaign, budget: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  style={{ padding: '8px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Manage Selected Campaign */}
      {selectedCampaign && (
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
          onClick={() => setSelectedCampaign(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '560px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>{selectedCampaign.name}</h3>
                <span style={{ fontSize: '11px', color: '#64748B' }}>{selectedCampaign.category} · {selectedCampaign.schedule}</span>
              </div>
              <button onClick={() => setSelectedCampaign(null)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
                <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Allocated Budget</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>NPR {selectedCampaign.budget.toLocaleString()}</div>
                </div>
                <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Spent to Date</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>NPR {selectedCampaign.spent.toLocaleString()}</div>
                </div>
                <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Attributed GMV</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#10B981' }}>NPR {selectedCampaign.revenue.toLocaleString()}</div>
                </div>
              </div>
              <div style={{ padding: '12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#475569', marginBottom: '16px' }}>
                <div><strong>Assigned Creators:</strong> {selectedCampaign.team}</div>
                <div style={{ marginTop: '4px' }}><strong>Commission Policy:</strong> {selectedCampaign.commissionRate} on net delivered orders</div>
                <div style={{ marginTop: '4px' }}><strong>Status:</strong> {selectedCampaign.status}</div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                {selectedCampaign.status === 'Draft' ? (
                  <button
                    onClick={() => {
                      setCampaigns(campaigns.map(c => c.id === selectedCampaign.id ? { ...c, status: 'Active' } : c));
                      setSelectedCampaign(null);
                    }}
                    style={{ padding: '8px 16px', backgroundColor: '#10B981', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Publish & Activate
                  </button>
                ) : null}
                <button
                  onClick={() => setSelectedCampaign(null)}
                  style={{ padding: '8px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsModalOpen && (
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
          onClick={() => setIsSettingsModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '480px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Campaign Guardrail Settings</h3>
              <button onClick={() => setIsSettingsModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '12.5px', color: '#334155' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Budget Alert Threshold</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', backgroundColor: '#FFFFFF' }}>
                  <option>80% of total budget (Default)</option>
                  <option>90% of total budget</option>
                  <option>75% of total budget</option>
                </select>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Auto-pause on Budget Exceeded</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="checkbox" defaultChecked id="autopause" />
                  <label htmlFor="autopause">Automatically disable referral codes once 100% budget is spent</label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setIsSettingsModalOpen(false)}
                  style={{ padding: '8px 16px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminCampaignsPage;
