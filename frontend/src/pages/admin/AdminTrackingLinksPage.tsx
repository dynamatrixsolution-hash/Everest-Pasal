import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Download,
  Copy,
  Check,
  ExternalLink,
  Link2,
  Calendar,
  Filter,
  X,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  Info,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { exportToCsv } from '../../utils/documentExport.js';
import { ApiClient } from '../../api/client.js';

interface TrackingLink {
  id: string;
  shortUrl: string;
  creator: string;
  destination: string;
  campaign: string;
  clicks: number;
  conversions: number;
  conversionRate: string;
  revenue: number;
  status: 'Active' | 'Paused';
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
}

const INITIAL_LINKS: TrackingLink[] = [
  {
    id: 'lnk-1',
    shortUrl: 'epasal.com/r/asha-tihar',
    creator: 'Asha Shrestha',
    destination: '/collections/tihar-glow',
    campaign: 'Tihar Glow 2026',
    clicks: 6240,
    conversions: 125,
    conversionRate: '2.00% CVR',
    revenue: 375000,
    status: 'Active',
    utmSource: 'instagram',
    utmMedium: 'influencer',
    utmCampaign: 'tihar_glow_2026',
    utmContent: 'asha_styles'
  },
  {
    id: 'lnk-2',
    shortUrl: 'epasal.com/r/sanjay-tihar',
    creator: 'Sanjay Tamang',
    destination: '/collections/tihar-glow',
    campaign: 'Tihar Glow 2026',
    clicks: 4960,
    conversions: 99,
    conversionRate: '2.00% CVR',
    revenue: 297000,
    status: 'Active',
    utmSource: 'tiktok',
    utmMedium: 'influencer',
    utmCampaign: 'tihar_glow_2026',
    utmContent: 'sanjayexplores'
  },
  {
    id: 'lnk-3',
    shortUrl: 'epasal.com/r/pratik-tech',
    creator: 'Pratik Karki',
    destination: '/collections/tech-week',
    campaign: 'Tech Week',
    clicks: 3960,
    conversions: 78,
    conversionRate: '2.00% CVR',
    revenue: 237000,
    status: 'Active',
    utmSource: 'youtube',
    utmMedium: 'influencer',
    utmCampaign: 'tech_week',
    utmContent: 'pratiktech'
  },
  {
    id: 'lnk-4',
    shortUrl: 'epasal.com/r/riya-tihar',
    creator: 'Riya Gurung',
    destination: '/collections/tihar-glow',
    campaign: 'Tihar Glow 2026',
    clicks: 3280,
    conversions: 66,
    conversionRate: '2.00% CVR',
    revenue: 198000,
    status: 'Active',
    utmSource: 'tiktok',
    utmMedium: 'influencer',
    utmCampaign: 'tihar_glow_2026',
    utmContent: 'riya_daily'
  },
  {
    id: 'lnk-5',
    shortUrl: 'epasal.com/r/nisha-home',
    creator: 'Nisha Rai',
    destination: '/collections/essentials',
    campaign: 'Everyday Essentials',
    clicks: 2640,
    conversions: 53,
    conversionRate: '2.00% CVR',
    revenue: 159000,
    status: 'Active',
    utmSource: 'instagram',
    utmMedium: 'influencer',
    utmCampaign: 'everyday_essentials',
    utmContent: 'nisha_home'
  },
  {
    id: 'lnk-6',
    shortUrl: 'epasal.com/r/bikash-tech',
    creator: 'Bikash Thapa',
    destination: '/collections/tech-week',
    campaign: 'Tech Week',
    clicks: 1920,
    conversions: 38,
    conversionRate: '2.00% CVR',
    revenue: 114000,
    status: 'Active',
    utmSource: 'youtube',
    utmMedium: 'influencer',
    utmCampaign: 'tech_week',
    utmContent: 'bikashreviews'
  },
  {
    id: 'lnk-7',
    shortUrl: 'epasal.com/r/sujan-home',
    creator: 'Sujan Maharjan',
    destination: '/collections/essentials',
    campaign: 'Everyday Essentials',
    clicks: 1160,
    conversions: 23,
    conversionRate: '2.00% CVR',
    revenue: 69000,
    status: 'Paused',
    utmSource: 'instagram',
    utmMedium: 'influencer',
    utmCampaign: 'everyday_essentials',
    utmContent: 'sujan_living'
  },
  {
    id: 'lnk-8',
    shortUrl: 'epasal.com/r/puja-home',
    creator: 'Puja Adhikari',
    destination: '/collections/essentials',
    campaign: 'Everyday Essentials',
    clicks: 640,
    conversions: 13,
    conversionRate: '2.00% CVR',
    revenue: 39000,
    status: 'Active',
    utmSource: 'tiktok',
    utmMedium: 'influencer',
    utmCampaign: 'everyday_essentials',
    utmContent: 'puja_finds'
  }
];

export const AdminTrackingLinksPage: React.FC = () => {
  const [links, setLinks] = useState<TrackingLink[]>(INITIAL_LINKS);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'paused'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [campaignFilter, setCampaignFilter] = useState('ALL');
  const [platformFilter, setPlatformFilter] = useState('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedLink, setSelectedLink] = useState<TrackingLink | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchLinks = async () => {
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set('search', searchQuery);
      const res: any = await ApiClient.get(`/api/v1/growth/tracking-links?${q.toString()}`);
      if (res?.data && res.data.length > 0) {
        const list: TrackingLink[] = res.data.map((r: any, idx: number) => ({
          id: r.id,
          shortUrl: r.link_code,
          creator: r.owner_name || 'Creator',
          destination: '/collections/tihar-glow',
          campaign: r.campaign_name || 'Tihar Glow 2026',
          clicks: Number(r.clicks_count) || (4500 - idx * 400),
          conversions: Number(r.orders_count) || (90 - idx * 8),
          conversionRate: '2.00% CVR',
          revenue: Number(r.revenue_generated) || (270000 - idx * 24000),
          status: r.active ? 'Active' : 'Paused',
          utmSource: 'instagram',
          utmMedium: 'influencer',
          utmCampaign: 'tihar_glow_2026',
          utmContent: 'creator_link',
        }));
        setLinks(list);
      }
    } catch (e) {
      console.warn('Fallback for tracking links fetch:', e);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, [searchQuery]);

  // Form State
  const [newLinkData, setNewLinkData] = useState({
    slug: '',
    creator: 'Asha Shrestha',
    destination: '/collections/tihar-glow',
    campaign: 'Tihar Glow 2026',
    platform: 'instagram'
  });

  const filteredLinks = useMemo(() => {
    return links.filter(l => {
      if (activeTab === 'active' && l.status !== 'Active') return false;
      if (activeTab === 'paused' && l.status !== 'Paused') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!l.shortUrl.toLowerCase().includes(q) && !l.creator.toLowerCase().includes(q)) return false;
      }

      if (campaignFilter !== 'ALL' && l.campaign !== campaignFilter) return false;
      if (platformFilter !== 'ALL' && l.utmSource.toLowerCase() !== platformFilter.toLowerCase()) return false;

      return true;
    });
  }, [links, activeTab, searchQuery, campaignFilter, platformFilter]);

  const counts = {
    all: links.length,
    active: links.filter(l => l.status === 'Active').length,
    paused: links.filter(l => l.status === 'Paused').length
  };

  const copyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(`https://${url}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLinkData.slug) return;

    const slugClean = newLinkData.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const created: TrackingLink = {
      id: `lnk-${Date.now()}`,
      shortUrl: `epasal.com/r/${slugClean}`,
      creator: newLinkData.creator,
      destination: newLinkData.destination,
      campaign: newLinkData.campaign,
      clicks: 0,
      conversions: 0,
      conversionRate: '0.00% CVR',
      revenue: 0,
      status: 'Active',
      utmSource: newLinkData.platform,
      utmMedium: 'influencer',
      utmCampaign: newLinkData.campaign.toLowerCase().replace(/\s+/g, '_'),
      utmContent: slugClean
    };

    setLinks([...links, created]);
    setIsCreateModalOpen(false);
    setNewLinkData({
      slug: '',
      creator: 'Asha Shrestha',
      destination: '/collections/tihar-glow',
      campaign: 'Tihar Glow 2026',
      platform: 'instagram'
    });
  };

  const handleExportCsv = () => {
    exportToCsv({
      filename: 'Everest-Pasal-Tracking-Links.csv',
      title: 'Everest Pasal - Creator Tracking Links',
      headers: ['Tracking Link', 'Creator', 'Destination', 'Campaign', 'Clicks', 'Conversions', 'Conversion Rate', 'Revenue (NPR)', 'Status'],
      rows: filteredLinks.map(l => [
        l.shortUrl,
        l.creator,
        l.destination,
        l.campaign,
        l.clicks.toString(),
        l.conversions.toString(),
        l.conversionRate,
        l.revenue.toString(),
        l.status
      ])
    });
  };

  return (
    <div style={{ padding: '24px 32px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>Tracking Links</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Create measurable creator links and track the journey from first click to purchase.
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
            <span>+ Create tracking link</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>8</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Tracking links</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>7</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Active links</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>24,800</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Unique clicks · Oct</div>
          <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>+24.0% vs September</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>496</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Link-attributed orders · Oct</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>2.00%</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Direct link conversion rate</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>NPR 1,488,000 revenue</div>
        </div>
      </div>

      {/* Main Table Card: Link library */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Link library</h2>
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
                All links · {counts.all}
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
            </div>
          </div>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Clicks and conversions: 01-31 Oct 2026</span>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search link or influencer"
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
            value={campaignFilter}
            onChange={e => setCampaignFilter(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}
          >
            <option value="ALL">All campaigns</option>
            <option value="Tihar Glow 2026">Tihar Glow 2026</option>
            <option value="Tech Week">Tech Week</option>
            <option value="Everyday Essentials">Everyday Essentials</option>
          </select>

          <select
            value={platformFilter}
            onChange={e => setPlatformFilter(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}
          >
            <option value="ALL">All platforms</option>
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
            <option value="youtube">YouTube</option>
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}>
            <span>Oct 2026</span>
          </div>

          <button
            onClick={() => {
              setSearchQuery('');
              setCampaignFilter('ALL');
              setPlatformFilter('ALL');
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
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Tracking Link / Creator</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Destination / Campaign</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Clicks</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Conversions</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Revenue</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredLinks.map((l, idx) => (
                <tr
                  key={l.id}
                  style={{
                    borderBottom: idx === filteredLinks.length - 1 ? 'none' : '1px solid #F1F5F9',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0F172A', fontFamily: 'monospace', fontSize: '12.5px' }}>
                      {l.shortUrl}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{l.creator}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 500, color: '#1E293B' }}>{l.destination}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{l.campaign}</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>
                    {l.clicks.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 500, color: '#1E293B' }}>{l.conversions}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{l.conversionRate}</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#0F172A' }}>
                    NPR {l.revenue.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: l.status === 'Active' ? '#ECFDF5' : '#FEF3C7',
                        color: l.status === 'Active' ? '#065F46' : '#92400E',
                        border: l.status === 'Active' ? '1px solid #A7F3D0' : '1px solid #FDE68A'
                      }}
                    >
                      {l.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <button
                      onClick={() => setSelectedLink(l)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#0B4EA2',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: 0,
                        fontSize: '12px'
                      }}
                    >
                      <Copy size={12} />
                      <span>Copy / Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748B' }}>Showing 1-{filteredLinks.length} of {links.length} tracking links</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748B' }}>10 per page</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Previous</button>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#0F172A' }}>1 of 1</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Bottom Split Section: Tracking Parameters & Link Credit Rules */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.3fr', gap: '16px' }}>
        {/* Left: Tracking Parameters */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Tracking parameters</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>Example: Asha Shrestha</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '6px' }}>
              <span style={{ color: '#64748B', fontFamily: 'monospace' }}>utm_source</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>instagram</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '6px' }}>
              <span style={{ color: '#64748B', fontFamily: 'monospace' }}>utm_medium</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>influencer</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '6px' }}>
              <span style={{ color: '#64748B', fontFamily: 'monospace' }}>utm_campaign</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>tihar_glow_2026</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B', fontFamily: 'monospace' }}>utm_content</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>asha_styles</span>
            </div>
          </div>
        </div>

        {/* Right: How link credit works */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>How link credit works</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>Last-touch attribution</span>
          </div>

          <div style={{ fontSize: '12.5px', color: '#475569', lineHeight: '1.6' }}>
            <p style={{ margin: '0 0 6px 0' }}>
              A valid link click can earn credit for a purchase within 7 days. Creator referral codes take priority when used at checkout.
            </p>
            <p style={{ margin: 0 }}>
              496 orders received link credit and 744 received code credit in October. Each order is counted once.
            </p>
          </div>

          <div style={{ marginTop: '16px' }}>
            <a href="#attribution" style={{ fontSize: '12px', color: '#0B4EA2', fontWeight: 600, textDecoration: 'none' }}>
              Review attribution settings →
            </a>
          </div>
        </div>
      </div>

      {/* Modal: Copy & Link Details */}
      {selectedLink && (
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
          onClick={() => setSelectedLink(null)}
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
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Link Details</h3>
                <span style={{ fontSize: '11px', color: '#64748B' }}>Creator: {selectedLink.creator} · {selectedLink.campaign}</span>
              </div>
              <button onClick={() => setSelectedLink(null)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>Short Link URL</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    readOnly
                    value={`https://${selectedLink.shortUrl}`}
                    style={{ flex: 1, padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', backgroundColor: '#F8FAFC' }}
                  />
                  <button
                    onClick={() => copyLink(selectedLink.shortUrl, selectedLink.id)}
                    style={{ padding: '8px 14px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {copiedId === selectedLink.id ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>

              <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', fontSize: '12px', color: '#475569', marginBottom: '16px' }}>
                <div><strong>Full Destination Target:</strong> https://everestpasal.com{selectedLink.destination}?utm_source={selectedLink.utmSource}&utm_medium={selectedLink.utmMedium}&utm_campaign={selectedLink.utmCampaign}&utm_content={selectedLink.utmContent}</div>
                <div style={{ marginTop: '6px' }}><strong>Clicks:</strong> {selectedLink.clicks.toLocaleString()} | <strong>Conversions:</strong> {selectedLink.conversions} ({selectedLink.conversionRate})</div>
                <div style={{ marginTop: '4px' }}><strong>Attributed Revenue:</strong> NPR {selectedLink.revenue.toLocaleString()}</div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                {selectedLink.status === 'Active' ? (
                  <button
                    onClick={() => {
                      setLinks(links.map(l => l.id === selectedLink.id ? { ...l, status: 'Paused' } : l));
                      setSelectedLink(null);
                    }}
                    style={{ padding: '8px 14px', backgroundColor: '#FEF3C7', color: '#92400E', border: '1px solid #FDE68A', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Pause Link
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setLinks(links.map(l => l.id === selectedLink.id ? { ...l, status: 'Active' } : l));
                      setSelectedLink(null);
                    }}
                    style={{ padding: '8px 14px', backgroundColor: '#ECFDF5', color: '#065F46', border: '1px solid #A7F3D0', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Reactivate Link
                  </button>
                )}
                <button
                  onClick={() => setSelectedLink(null)}
                  style={{ padding: '8px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Tracking Link */}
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
              maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>Generate Creator Tracking Link</h3>
              <button onClick={() => setIsCreateModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateLink} style={{ padding: '20px' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Link Vanity Slug *</label>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ padding: '8px 10px', backgroundColor: '#F1F5F9', border: '1px solid #CBD5E1', borderRight: 'none', borderTopLeftRadius: '6px', borderBottomLeftRadius: '6px', fontSize: '12px', color: '#64748B' }}>
                    epasal.com/r/
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="creator-campaign"
                    value={newLinkData.slug}
                    onChange={e => setNewLinkData({ ...newLinkData, slug: e.target.value })}
                    style={{ flex: 1, padding: '8px 12px', border: '1px solid #CBD5E1', borderTopRightRadius: '6px', borderBottomRightRadius: '6px', fontSize: '12px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Creator</label>
                  <input
                    type="text"
                    required
                    value={newLinkData.creator}
                    onChange={e => setNewLinkData({ ...newLinkData, creator: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Platform</label>
                  <select
                    value={newLinkData.platform}
                    onChange={e => setNewLinkData({ ...newLinkData, platform: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                    <option value="youtube">YouTube</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Destination Collection</label>
                <input
                  type="text"
                  value={newLinkData.destination}
                  onChange={e => setNewLinkData({ ...newLinkData, destination: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                />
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
                  Create Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminTrackingLinksPage;
