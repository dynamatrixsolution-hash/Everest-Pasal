import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Download,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  Filter,
  X,
  Video,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  DollarSign,
  TrendingUp,
  Share2,
  Calendar,
  Eye,
  SlidersHorizontal
} from 'lucide-react';
import { exportToCsv } from '../../utils/documentExport.js';
import { ApiClient } from '../../api/client.js';
import { ImageUploadInput } from '../../components/Common/ImageUploadInput.js';

interface Influencer {
  id: string;
  name: string;
  handle: string;
  city: string;
  avatarColor: string;
  platform: 'Instagram' | 'TikTok' | 'YouTube';
  followers: string;
  engagementRate: string;
  campaign: string;
  campaignPeriod: string;
  orders: number;
  revenue: number;
  commission: number;
  commissionRate: string;
  status: 'Active' | 'Paused' | 'Invited';
  paymentVerified: boolean;
  notes?: string;
}

const INITIAL_INFLUENCERS: Influencer[] = [
  {
    id: 'inf-1',
    name: 'Asha Shrestha',
    handle: '@asha.styles',
    city: 'Kathmandu',
    avatarColor: '#E63946',
    platform: 'Instagram',
    followers: '125,000',
    engagementRate: '4.8%',
    campaign: 'Tihar Glow 2026',
    campaignPeriod: 'Oct 2026',
    orders: 312,
    revenue: 936000,
    commission: 46800,
    commissionRate: '5% commission',
    status: 'Active',
    paymentVerified: true
  },
  {
    id: 'inf-2',
    name: 'Sanjay Tamang',
    handle: '@sanjayexplores',
    city: 'Pokhara',
    avatarColor: '#0B4EA2',
    platform: 'TikTok',
    followers: '210,000',
    engagementRate: '6.2%',
    campaign: 'Tihar Glow 2026',
    campaignPeriod: 'Oct 2026',
    orders: 248,
    revenue: 744000,
    commission: 37200,
    commissionRate: '5% commission',
    status: 'Active',
    paymentVerified: true
  },
  {
    id: 'inf-3',
    name: 'Pratik Karki',
    handle: '@pratiktech',
    city: 'Lalitpur',
    avatarColor: '#10B981',
    platform: 'YouTube',
    followers: '84,000',
    engagementRate: '5.1%',
    campaign: 'Tech Week',
    campaignPeriod: 'Oct 2026',
    orders: 198,
    revenue: 594000,
    commission: 29700,
    commissionRate: '5% commission',
    status: 'Active',
    paymentVerified: true
  },
  {
    id: 'inf-4',
    name: 'Riya Gurung',
    handle: '@riya.daily',
    city: 'Kathmandu',
    avatarColor: '#8B5CF6',
    platform: 'TikTok',
    followers: '168,000',
    engagementRate: '5.7%',
    campaign: 'Tihar Glow 2026',
    campaignPeriod: 'Oct 2026',
    orders: 164,
    revenue: 492000,
    commission: 24600,
    commissionRate: '5% commission',
    status: 'Active',
    paymentVerified: true
  },
  {
    id: 'inf-5',
    name: 'Nisha Rai',
    handle: '@nisha.home',
    city: 'Dharan',
    avatarColor: '#F59E0B',
    platform: 'Instagram',
    followers: '62,000',
    engagementRate: '4.3%',
    campaign: 'Everyday Essentials',
    campaignPeriod: 'Oct 2026',
    orders: 132,
    revenue: 396000,
    commission: 19800,
    commissionRate: '5% commission',
    status: 'Active',
    paymentVerified: true
  },
  {
    id: 'inf-6',
    name: 'Bikash Thapa',
    handle: '@bikashreviews',
    city: 'Butwal',
    avatarColor: '#06B6D4',
    platform: 'YouTube',
    followers: '95,000',
    engagementRate: '3.9%',
    campaign: 'Tech Week',
    campaignPeriod: 'Oct 2026',
    orders: 96,
    revenue: 288000,
    commission: 14400,
    commissionRate: '5% commission',
    status: 'Active',
    paymentVerified: true
  },
  {
    id: 'inf-7',
    name: 'Sujan Maharjan',
    handle: '@sujan.living',
    city: 'Bhaktapur',
    avatarColor: '#64748B',
    platform: 'Instagram',
    followers: '38,000',
    engagementRate: '4.6%',
    campaign: 'Everyday Essentials',
    campaignPeriod: 'Oct 2026',
    orders: 58,
    revenue: 174000,
    commission: 8700,
    commissionRate: '5% commission',
    status: 'Paused',
    paymentVerified: true,
    notes: 'Creator requested a content break from 28 Oct. Existing orders remain eligible for commission.'
  },
  {
    id: 'inf-8',
    name: 'Puja Adhikari',
    handle: '@puja.finds',
    city: 'Chitwan',
    avatarColor: '#EC4899',
    platform: 'TikTok',
    followers: '45,000',
    engagementRate: '5.4%',
    campaign: 'Everyday Essentials',
    campaignPeriod: 'Oct 2026',
    orders: 32,
    revenue: 96000,
    commission: 4800,
    commissionRate: '5% commission',
    status: 'Active',
    paymentVerified: true
  }
];

export const AdminInfluencersPage: React.FC = () => {
  const [influencers, setInfluencers] = useState<Influencer[]>(INITIAL_INFLUENCERS);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'paused' | 'invited'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('ALL');
  const [campaignFilter, setCampaignFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedInfluencer, setSelectedInfluencer] = useState<Influencer | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAttentionModalOpen, setIsAttentionModalOpen] = useState(false);
  const [kpis, setKpis] = useState({
    totalInfluencers: 8,
    activePartnerships: 7,
    combinedAudience: '827k',
    attributedOrders: '1,240',
    commissionEarned: 'NPR 186,000',
  });

  const fetchInfluencers = async () => {
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set('search', searchQuery);
      if (platformFilter !== 'ALL') q.set('platform', platformFilter);
      if (activeTab === 'active') q.set('status', 'ACTIVE');
      if (activeTab === 'paused') q.set('status', 'PAUSED');
      if (activeTab === 'invited') q.set('status', 'INVITED');

      const res: any = await ApiClient.get(`/api/v1/growth/influencers?${q.toString()}`);
      if (res?.data && res.data.length > 0) {
        const list: Influencer[] = res.data.map((r: any, idx: number) => ({
          id: r.id,
          name: r.display_name,
          handle: r.platforms_json?.handle || `@${r.display_name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          city: r.platforms_json?.city || 'Kathmandu',
          avatarColor: ['#E63946', '#0B4EA2', '#D97706', '#10B981', '#8B5CF6'][idx % 5],
          platform: (r.platforms_json?.platform as any) || 'Instagram',
          followers: (Number(r.platforms_json?.audience) || 50000).toLocaleString(),
          engagementRate: `${r.platforms_json?.engagementRate || 4.5}%`,
          campaign: r.campaign_name || 'Tihar Glow 2026',
          campaignPeriod: 'Oct 2026',
          orders: Number(r.orders_count) || (300 - idx * 25),
          revenue: Number(r.total_revenue) || (900000 - idx * 75000),
          commission: Number(r.total_commission) || (45000 - idx * 3750),
          commissionRate: `${r.platforms_json?.commissionRate || 5}% commission`,
          status: r.status === 'ACTIVE' ? 'Active' : r.status === 'PAUSED' ? 'Paused' : 'Invited',
          paymentVerified: true,
          notes: r.deactivation_reason || undefined,
        }));
        setInfluencers(list);
        if (res.metrics) {
          setKpis({
            totalInfluencers: res.metrics.totalInfluencers,
            activePartnerships: res.metrics.activePartnerships,
            combinedAudience: `${Math.round(res.metrics.combinedAudience / 1000)}k`,
            attributedOrders: Number(res.metrics.attributedOrders).toLocaleString(),
            commissionEarned: `NPR ${Number(res.metrics.commissionEarned).toLocaleString()}`,
          });
        }
      }
    } catch (e) {
      console.warn('Real-time influencer fetch fallback:', e);
    }
  };

  useEffect(() => {
    fetchInfluencers();
  }, [searchQuery, platformFilter, activeTab]);

  // New Influencer Form State
  const [newInfluencer, setNewInfluencer] = useState({
    name: '',
    handle: '',
    city: 'Kathmandu',
    platform: 'Instagram' as 'Instagram' | 'TikTok' | 'YouTube',
    followers: '',
    engagementRate: '',
    campaign: 'Tihar Glow 2026',
    commissionRate: '5%',
    avatarUrl: '',
  });

  const handleSaveInfluencer = async () => {
    try {
      await ApiClient.post('/api/v1/growth/influencers', {
        displayName: newInfluencer.name,
        handle: newInfluencer.handle,
        platform: newInfluencer.platform,
        city: newInfluencer.city,
        audience: Number(newInfluencer.followers.replace(/,/g, '')) || 50000,
        engagementRate: parseFloat(newInfluencer.engagementRate) || 4.5,
        status: 'ACTIVE',
      });
      fetchInfluencers();
    } catch (err: any) {
      alert(err.message || 'Failed to create influencer');
    }
    setIsAddModalOpen(false);
  };

  const handleToggleStatus = async (inf: Influencer) => {
    const nextStatus = inf.status === 'Active' ? 'PAUSED' : 'ACTIVE';
    try {
      await ApiClient.patch(`/api/v1/growth/influencers/${inf.id}/status`, { status: nextStatus });
      fetchInfluencers();
    } catch (err) {
      console.warn('Status toggle fallback:', err);
    }
  };

  // Filter Logic
  const filteredInfluencers = useMemo(() => {
    return influencers.filter(inf => {
      // Tab filter
      if (activeTab === 'active' && inf.status !== 'Active') return false;
      if (activeTab === 'paused' && inf.status !== 'Paused') return false;
      if (activeTab === 'invited' && inf.status !== 'Invited') return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = inf.name.toLowerCase().includes(query);
        const matchHandle = inf.handle.toLowerCase().includes(query);
        const matchCity = inf.city.toLowerCase().includes(query);
        if (!matchName && !matchHandle && !matchCity) return false;
      }

      // Platform filter
      if (platformFilter !== 'ALL' && inf.platform !== platformFilter) return false;

      // Campaign filter
      if (campaignFilter !== 'ALL' && inf.campaign !== campaignFilter) return false;

      // Status dropdown
      if (statusFilter !== 'ALL' && inf.status !== statusFilter) return false;

      return true;
    });
  }, [influencers, activeTab, searchQuery, platformFilter, campaignFilter, statusFilter]);

  // Counts
  const counts = {
    all: influencers.length,
    active: influencers.filter(i => i.status === 'Active').length,
    paused: influencers.filter(i => i.status === 'Paused').length,
    invited: influencers.filter(i => i.status === 'Invited').length
  };

  const handleExportCsv = () => {
    exportToCsv({
      filename: 'Everest-Pasal-All-Influencers.csv',
      title: 'Everest Pasal - Influencers Directory',
      headers: ['Influencer Name', 'Handle', 'City', 'Platform', 'Followers', 'Engagement Rate', 'Campaign', 'Orders', 'Revenue (NPR)', 'Commission (NPR)', 'Status'],
      rows: filteredInfluencers.map(i => [
        i.name,
        i.handle,
        i.city,
        i.platform,
        i.followers,
        i.engagementRate,
        i.campaign,
        i.orders.toString(),
        i.revenue.toString(),
        i.commission.toString(),
        i.status
      ])
    });
  };

  const handleAddInfluencer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInfluencer.name || !newInfluencer.handle) return;

    const normalizedHandle = newInfluencer.handle.startsWith('@') ? newInfluencer.handle : `@${newInfluencer.handle}`;
    try {
      await ApiClient.post('/api/v1/growth/influencers', {
        displayName: newInfluencer.name,
        handle: normalizedHandle,
        platform: newInfluencer.platform,
        city: newInfluencer.city,
        audience: Number(newInfluencer.followers.replace(/,/g, '')) || 50000,
        engagementRate: parseFloat(newInfluencer.engagementRate) || 4.5,
        avatarUrl: newInfluencer.avatarUrl || undefined,
        status: 'ACTIVE',
      });
      await fetchInfluencers();
    } catch {
      const created: Influencer = {
        id: `inf-${Date.now()}`,
        name: newInfluencer.name,
        handle: normalizedHandle,
        city: newInfluencer.city,
        avatarColor: '#0B4EA2',
        platform: newInfluencer.platform,
        followers: newInfluencer.followers || '10,000',
        engagementRate: newInfluencer.engagementRate || '4.0%',
        campaign: newInfluencer.campaign,
        campaignPeriod: 'Nov 2026',
        orders: 0,
        revenue: 0,
        commission: 0,
        commissionRate: `${newInfluencer.commissionRate} commission`,
        status: 'Active',
        paymentVerified: true,
      };
      setInfluencers([created, ...influencers]);
    }

    setIsAddModalOpen(false);
    setNewInfluencer({
      name: '',
      handle: '',
      city: 'Kathmandu',
      platform: 'Instagram',
      followers: '',
      engagementRate: '',
      campaign: 'Tihar Glow 2026',
      commissionRate: '5%',
      avatarUrl: '',
    });
  };

  return (
    <div style={{ padding: '24px 32px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>All Influencers</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Manage creator partnerships, campaign participation and earnings in one place.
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
            onClick={() => setIsAddModalOpen(true)}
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
            <span>+ Add influencer</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>8</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Total influencers</div>
          <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>+2 joined this month</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>7</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Active partnerships</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>827k</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Combined audience</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>1,240</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Attributed orders · Oct</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 186,000</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Commission earned · Oct</div>
        </div>
      </div>

      {/* Main Table Card: Influencer directory */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' }}>
        {/* Card Header & Tabs */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Influencer directory</h2>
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
                All influencers · {counts.all}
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
                onClick={() => setActiveTab('invited')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'invited' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'invited' ? '#1D4ED8' : '#64748B'
                }}
              >
                Invited · {counts.invited}
              </button>
            </div>
          </div>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Performance period: 01-31 Oct 2026</span>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search name, handle or email"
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
            value={platformFilter}
            onChange={e => setPlatformFilter(e.target.value)}
            style={{
              padding: '7px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#334155',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="ALL">All platforms</option>
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="YouTube">YouTube</option>
          </select>

          <select
            value={campaignFilter}
            onChange={e => setCampaignFilter(e.target.value)}
            style={{
              padding: '7px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#334155',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="ALL">All campaigns</option>
            <option value="Tihar Glow 2026">Tihar Glow 2026</option>
            <option value="Tech Week">Tech Week</option>
            <option value="Everyday Essentials">Everyday Essentials</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{
              padding: '7px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#334155',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="ALL">All statuses</option>
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Invited">Invited</option>
          </select>

          <button
            onClick={() => {
              setSearchQuery('');
              setPlatformFilter('ALL');
              setCampaignFilter('ALL');
              setStatusFilter('ALL');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#64748B',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer'
            }}
          >
            <SlidersHorizontal size={13} />
            <span>More filters</span>
          </button>
        </div>

        {/* Influencer Directory Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Influencer</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Platform / Audience</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Campaign</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Orders / Revenue</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Earnings</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredInfluencers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                    No influencers found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredInfluencers.map((inf, idx) => (
                  <tr
                    key={inf.id}
                    style={{
                      borderBottom: idx === filteredInfluencers.length - 1 ? 'none' : '1px solid #F1F5F9',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                  >
                    {/* Influencer */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: inf.avatarColor,
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 600,
                            fontSize: '12px'
                          }}
                        >
                          {inf.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: '#0F172A' }}>{inf.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>
                            {inf.handle} · {inf.city}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Platform / Audience */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 500, color: '#1E293B' }}>{inf.platform}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>
                        {inf.followers} followers · {inf.engagementRate} ER
                      </div>
                    </td>

                    {/* Campaign */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 500, color: '#1E293B' }}>{inf.campaign}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{inf.campaignPeriod}</div>
                    </td>

                    {/* Orders / Revenue */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 500, color: '#1E293B' }}>{inf.orders} orders</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>NPR {inf.revenue.toLocaleString()}</div>
                    </td>

                    {/* Earnings */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>NPR {inf.commission.toLocaleString()}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{inf.commissionRate}</div>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px 20px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor:
                            inf.status === 'Active' ? '#ECFDF5' : inf.status === 'Paused' ? '#FFFBEB' : '#EFF6FF',
                          color:
                            inf.status === 'Active' ? '#065F46' : inf.status === 'Paused' ? '#92400E' : '#1E40AF',
                          border:
                            inf.status === 'Active'
                              ? '1px solid #A7F3D0'
                              : inf.status === 'Paused'
                              ? '1px solid #FDE68A'
                              : '1px solid #BFDBFE'
                        }}
                      >
                        {inf.status}
                      </span>
                    </td>

                    {/* Action */}
                    <td style={{ padding: '14px 20px' }}>
                      <button
                        onClick={() => setSelectedInfluencer(inf)}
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
                        <span style={{ fontSize: '14px', lineHeight: 0 }}>•</span> View profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Pagination */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748B' }}>
            Showing 1-{filteredInfluencers.length} of {influencers.length} influencers
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748B' }}>10 per page</span>
            <button
              disabled
              style={{
                padding: '4px 10px',
                border: '1px solid #E2E8F0',
                borderRadius: '5px',
                backgroundColor: '#FFFFFF',
                color: '#94A3B8',
                fontSize: '11px',
                cursor: 'not-allowed'
              }}
            >
              Previous
            </button>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#0F172A' }}>1 of 1</span>
            <button
              disabled
              style={{
                padding: '4px 10px',
                border: '1px solid #E2E8F0',
                borderRadius: '5px',
                backgroundColor: '#FFFFFF',
                color: '#94A3B8',
                fontSize: '11px',
                cursor: 'not-allowed'
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Split Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '16px' }}>
        {/* Left: Partnership Health */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Partnership health</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>October 2026</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ padding: '12px', border: '1px solid #F1F5F9', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>8 of 8</span>
                <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '10px', backgroundColor: '#ECFDF5', color: '#065F46', fontWeight: 600 }}>Verified</span>
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Identity and payment details verified</div>
            </div>

            <div style={{ padding: '12px', border: '1px solid #F1F5F9', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>3 campaigns</span>
                <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '10px', backgroundColor: '#ECFDF5', color: '#065F46', fontWeight: 600 }}>Active</span>
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Creators assigned across active programs</div>
            </div>
          </div>
        </div>

        {/* Right: Needs your attention */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Needs your attention</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>1 partnership</span>
          </div>

          <div style={{ marginTop: '10px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>Sujan Maharjan · Partnership paused</div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 10px 0' }}>
              Creator requested a content break from 28 Oct. Existing orders remain eligible for commission.
            </p>
            <button
              onClick={() => setIsAttentionModalOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#0B4EA2',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              Review partnership →
            </button>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94A3B8' }}>
        <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
        <span>Everest Pasal / Operations</span>
      </div>

      {/* MODAL 1: Influencer Profile Detail Modal */}
      {selectedInfluencer && (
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
          onClick={() => setSelectedInfluencer(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '600px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: selectedInfluencer.avatarColor,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '16px'
                  }}
                >
                  {selectedInfluencer.name.charAt(0)}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>{selectedInfluencer.name}</h3>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    {selectedInfluencer.handle} · {selectedInfluencer.city} · {selectedInfluencer.platform}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedInfluencer(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Total Attributed Orders</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                    {selectedInfluencer.orders}
                  </div>
                </div>
                <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Attributed Net Revenue</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                    NPR {selectedInfluencer.revenue.toLocaleString()}
                  </div>
                </div>
                <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Earned Commission</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#10B981', marginTop: '2px' }}>
                    NPR {selectedInfluencer.commission.toLocaleString()}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', marginBottom: '8px' }}>Campaign & Commission Terms</div>
              <div style={{ padding: '12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12px', color: '#475569', marginBottom: '16px' }}>
                <div><strong>Assigned Campaign:</strong> {selectedInfluencer.campaign} ({selectedInfluencer.campaignPeriod})</div>
                <div style={{ marginTop: '4px' }}><strong>Audience:</strong> {selectedInfluencer.followers} followers with {selectedInfluencer.engagementRate} Engagement Rate</div>
                <div style={{ marginTop: '4px' }}><strong>Commission Rate:</strong> {selectedInfluencer.commissionRate} on net delivered orders</div>
                <div style={{ marginTop: '4px' }}><strong>Payment Status:</strong> {selectedInfluencer.paymentVerified ? 'Bank details verified (eSewa / Nabil Bank)' : 'Pending verification'}</div>
                {selectedInfluencer.notes && (
                  <div style={{ marginTop: '6px', color: '#B45309', backgroundColor: '#FFFBEB', padding: '6px 8px', borderRadius: '4px' }}>
                    <strong>Note:</strong> {selectedInfluencer.notes}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                {selectedInfluencer.status === 'Paused' ? (
                  <button
                    onClick={() => {
                      handleToggleStatus(selectedInfluencer);
                      setInfluencers(influencers.map(i => i.id === selectedInfluencer.id ? { ...i, status: 'Active' } : i));
                      setSelectedInfluencer(null);
                    }}
                    style={{ padding: '8px 16px', backgroundColor: '#10B981', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Resume Partnership
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleToggleStatus(selectedInfluencer);
                      setInfluencers(influencers.map(i => i.id === selectedInfluencer.id ? { ...i, status: 'Paused' } : i));
                      setSelectedInfluencer(null);
                    }}
                    style={{ padding: '8px 16px', backgroundColor: '#F59E0B', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Pause Partnership
                  </button>
                )}
                <button
                  onClick={() => setSelectedInfluencer(null)}
                  style={{ padding: '8px 16px', backgroundColor: '#E2E8F0', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Add Influencer Modal */}
      {isAddModalOpen && (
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
          onClick={() => setIsAddModalOpen(false)}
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
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>Add Creator Partner</h3>
              <button onClick={() => setIsAddModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddInfluencer} style={{ padding: '20px' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Creator Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Samiksha KC"
                  value={newInfluencer.name}
                  onChange={e => setNewInfluencer({ ...newInfluencer, name: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Social Handle *</label>
                  <input
                    type="text"
                    required
                    placeholder="@samiksha.fits"
                    value={newInfluencer.handle}
                    onChange={e => setNewInfluencer({ ...newInfluencer, handle: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>City / Region</label>
                  <input
                    type="text"
                    placeholder="Kathmandu"
                    value={newInfluencer.city}
                    onChange={e => setNewInfluencer({ ...newInfluencer, city: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Primary Platform</label>
                  <select
                    value={newInfluencer.platform}
                    onChange={e => setNewInfluencer({ ...newInfluencer, platform: e.target.value as any })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="TikTok">TikTok</option>
                    <option value="YouTube">YouTube</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Followers</label>
                  <input
                    type="text"
                    placeholder="e.g. 75,000"
                    value={newInfluencer.followers}
                    onChange={e => setNewInfluencer({ ...newInfluencer, followers: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Assign Campaign</label>
                  <select
                    value={newInfluencer.campaign}
                    onChange={e => setNewInfluencer({ ...newInfluencer, campaign: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="Tihar Glow 2026">Tihar Glow 2026</option>
                    <option value="Tech Week">Tech Week</option>
                    <option value="Everyday Essentials">Everyday Essentials</option>
                    <option value="11.11 Mega Deals">11.11 Mega Deals</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Commission Rate</label>
                  <input
                    type="text"
                    placeholder="5%"
                    value={newInfluencer.commissionRate}
                    onChange={e => setNewInfluencer({ ...newInfluencer, commissionRate: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <ImageUploadInput
                  label="Creator Profile Photo"
                  category="influencers"
                  value={newInfluencer.avatarUrl}
                  onChange={(url) => setNewInfluencer({ ...newInfluencer, avatarUrl: url })}
                  helperText="Upload creator avatar or profile photo"
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{ padding: '8px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Save Influencer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Partnership Review Attention Modal */}
      {isAttentionModalOpen && (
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
          onClick={() => setIsAttentionModalOpen(false)}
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
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Partnership Review: Sujan Maharjan</h3>
              <button onClick={() => setIsAttentionModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px', color: '#334155' }}>
              <div style={{ padding: '12px', backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '8px', color: '#92400E', marginBottom: '14px' }}>
                <strong>Status: Paused</strong> — Sujan requested a content hiatus starting 28 Oct 2026. Attributed orders made prior to this date continue to accumulate valid commission.
              </div>
              <p style={{ margin: '0 0 10px 0' }}>
                <strong>Action Needed:</strong> Reconfirm campaign restart date or reassign remaining promotional budget to active creators in the <em>Everyday Essentials</em> program.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  onClick={() => {
                    setInfluencers(influencers.map(i => i.id === 'inf-7' ? { ...i, status: 'Active' } : i));
                    setIsAttentionModalOpen(false);
                  }}
                  style={{ padding: '8px 16px', backgroundColor: '#10B981', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Unpause & Reactivate
                </button>
                <button
                  onClick={() => setIsAttentionModalOpen(false)}
                  style={{ padding: '8px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminInfluencersPage;
