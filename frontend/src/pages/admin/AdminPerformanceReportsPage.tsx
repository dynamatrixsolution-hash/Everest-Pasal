import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Download,
  Calendar,
  Filter,
  X,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  BarChart2,
  PieChart,
  ArrowUpRight,
  Clock,
  Layers,
  Share2
} from 'lucide-react';
import { exportToCsv } from '../../utils/documentExport.js';
import { ApiClient } from '../../api/client.js';

interface RankedInfluencer {
  id: string;
  name: string;
  handle: string;
  city: string;
  platform: string;
  clicks: number;
  orders: number;
  conversion: string;
  netRevenue: number;
  commission: number;
  revenueShare: string;
}

interface CampaignPerf {
  id: string;
  name: string;
  creators: number;
  orders: number;
  netRevenue: number;
  spend: number;
  roas: string;
  vsSeptember: string;
}

const RANKED_INFLUENCERS: RankedInfluencer[] = [
  {
    id: 'rnk-1',
    name: 'Asha Shrestha',
    handle: '@asha.styles',
    city: 'Kathmandu',
    platform: 'Instagram',
    clicks: 6240,
    orders: 312,
    conversion: '5.00%',
    netRevenue: 936000,
    commission: 46800,
    revenueShare: '25.2%'
  },
  {
    id: 'rnk-2',
    name: 'Sanjay Tamang',
    handle: '@sanjayexplores',
    city: 'Pokhara',
    platform: 'TikTok',
    clicks: 4960,
    orders: 248,
    conversion: '5.00%',
    netRevenue: 744000,
    commission: 37200,
    revenueShare: '20.0%'
  },
  {
    id: 'rnk-3',
    name: 'Pratik Karki',
    handle: '@pratiktech',
    city: 'Lalitpur',
    platform: 'YouTube',
    clicks: 3960,
    orders: 198,
    conversion: '5.00%',
    netRevenue: 594000,
    commission: 29700,
    revenueShare: '16.0%'
  },
  {
    id: 'rnk-4',
    name: 'Riya Gurung',
    handle: '@riya.daily',
    city: 'Kathmandu',
    platform: 'TikTok',
    clicks: 3280,
    orders: 164,
    conversion: '5.00%',
    netRevenue: 492000,
    commission: 24600,
    revenueShare: '13.2%'
  },
  {
    id: 'rnk-5',
    name: 'Nisha Rai',
    handle: '@nisha.home',
    city: 'Dharan',
    platform: 'Instagram',
    clicks: 2640,
    orders: 132,
    conversion: '5.00%',
    netRevenue: 396000,
    commission: 19800,
    revenueShare: '10.6%'
  }
];

const CAMPAIGN_PERFORMANCE: CampaignPerf[] = [
  {
    id: 'cperf-1',
    name: 'Tihar Glow 2026',
    creators: 3,
    orders: 724,
    netRevenue: 2172000,
    spend: 126600,
    roas: '17.16×',
    vsSeptember: 'New campaign'
  },
  {
    id: 'cperf-2',
    name: 'Tech Week',
    creators: 2,
    orders: 294,
    netRevenue: 882000,
    spend: 50100,
    roas: '17.60×',
    vsSeptember: '+10.3% revenue'
  },
  {
    id: 'cperf-3',
    name: 'Everyday Essentials',
    creators: 3,
    orders: 222,
    netRevenue: 666000,
    spend: 39300,
    roas: '16.95×',
    vsSeptember: '+11.0% revenue'
  }
];

export const AdminPerformanceReportsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [campaignFilter, setCampaignFilter] = useState('ALL');
  const [platformFilter, setPlatformFilter] = useState('ALL');
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [showAllRanking, setShowAllRanking] = useState(false);
  const [rankedInfluencers, setRankedInfluencers] = useState<RankedInfluencer[]>(RANKED_INFLUENCERS);
  const [campaignPerformance, setCampaignPerformance] = useState<CampaignPerf[]>(CAMPAIGN_PERFORMANCE);
  const [reportMetrics, setReportMetrics] = useState({
    clicks: 24800,
    attributedOrders: 1240,
    netRevenue: 3720000,
    conversionRate: '5.00%',
    roas: '17.22×'
  });
  const [channelData, setChannelData] = useState([
    { channel: 'Instagram', pct: '40.5%', revenue: 'NPR 1,506,000', color: '#0B4EA2' },
    { channel: 'TikTok', pct: '35.8%', revenue: 'NPR 1,332,000', color: '#3B82F6' },
    { channel: 'YouTube', pct: '23.7%', revenue: 'NPR 882,000', color: '#93C5FD' },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchReport = async () => {
      try {
        setLoading(true);
        const [repRes, infRes, campRes]: [any, any, any] = await Promise.all([
          ApiClient.get('/api/v1/growth/reports').catch(() => null),
          ApiClient.get('/api/v1/growth/influencers?pageSize=50').catch(() => null),
          ApiClient.get('/api/v1/growth/campaigns?pageSize=50').catch(() => null),
        ]);

        if (!active) return;

        if (repRes?.data) {
          const m = repRes.data.metrics || {};
          setReportMetrics({
            clicks: m.clicks || 24800,
            attributedOrders: m.attributedOrders || 1240,
            netRevenue: m.totalRevenue || 3720000,
            conversionRate: m.conversionRate || '5.00%',
            roas: m.returnOnAdSpend || '17.22×'
          });
          if (Array.isArray(repRes.data.channelBreakdown)) {
            setChannelData(repRes.data.channelBreakdown.map((ch: any) => ({
              channel: ch.channel,
              pct: `${ch.percentage}%`,
              revenue: `NPR ${(ch.revenue || 0).toLocaleString()}`,
              color: ch.color || '#0B4EA2'
            })));
          }
        }

        if (infRes?.data?.data && Array.isArray(infRes.data.data) && infRes.data.data.length > 0) {
          setRankedInfluencers(infRes.data.data.map((i: any) => ({
            id: i.id,
            name: i.displayName || i.display_name || i.handle,
            handle: i.handle,
            city: i.city || 'Kathmandu',
            platform: i.platform || 'Instagram',
            clicks: i.clicks || 5000,
            orders: i.attributedOrders || i.total_orders || 150,
            conversion: '5.00%',
            netRevenue: Number(i.netRevenue || i.net_revenue || 450000),
            commission: Number(i.commissionEarned || i.commission_earned || 22500),
            revenueShare: `${((Number(i.netRevenue || 450000) / 3720000) * 100).toFixed(1)}%`
          })));
        }

        if (campRes?.data?.data && Array.isArray(campRes.data.data) && campRes.data.data.length > 0) {
          setCampaignPerformance(campRes.data.data.map((c: any) => ({
            id: c.id,
            name: c.name || c.campaign_name,
            creators: c.creatorsCount || c.creators || 3,
            orders: c.totalOrders || c.orders || 250,
            netRevenue: Number(c.attributedRevenue || c.revenue || 750000),
            spend: Number(c.spend || c.spent || 45000),
            roas: c.roas || '17.16×',
            vsSeptember: c.status === 'ACTIVE' ? '+11.0% revenue' : 'New campaign'
          })));
        }
      } catch (e) {
        console.warn('Report fetch notice:', e);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchReport();
    return () => { active = false; };
  }, []);

  const filteredRanking = useMemo(() => {
    return rankedInfluencers.filter(inf => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!inf.name.toLowerCase().includes(q) && !inf.handle.toLowerCase().includes(q)) return false;
      }
      if (platformFilter !== 'ALL' && inf.platform !== platformFilter) return false;
      return true;
    });
  }, [rankedInfluencers, searchQuery, platformFilter]);

  const handleExportCsv = () => {
    exportToCsv({
      filename: 'Everest-Pasal-Performance-Report.csv',
      title: 'Everest Pasal - Influencer Performance Report (October 2026)',
      headers: ['Influencer', 'Platform', 'Clicks', 'Orders', 'Conversion', 'Net Revenue (NPR)', 'Commission (NPR)', 'Revenue Share'],
      rows: filteredRanking.map(r => [
        `${r.name} (${r.handle})`,
        r.platform,
        r.clicks.toString(),
        r.orders.toString(),
        r.conversion,
        r.netRevenue.toString(),
        r.commission.toString(),
        r.revenueShare
      ])
    });
  };

  return (
    <div style={{ padding: '24px 32px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>Performance Reports</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Compare creator performance, discover high-value channels and measure campaign return.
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
            onClick={() => setIsScheduleModalOpen(true)}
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
            <Calendar size={15} />
            <span>Schedule report</span>
          </button>
        </div>
      </div>

      {/* Scope Bar */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px 20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>Report scope</span>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Updated 01 Nov 2026, 10:30 NPT</span>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search influencer or campaign"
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

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}>
            <span>01-31 Oct 2026</span>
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
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="YouTube">YouTube</option>
          </select>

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

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', borderTop: '1px solid #F1F5F9', paddingTop: '10px', fontSize: '11px', color: '#64748B' }}>
          <span>Compared with 01-30 Sep 2026 · All 8 influencers · Net revenue in NPR</span>
          <span style={{ fontWeight: 600, color: '#0F172A' }}>Monthly report</span>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>{reportMetrics.clicks.toLocaleString()}</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Unique clicks</div>
          <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>+24.0% · Sep: 20,000</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>{reportMetrics.attributedOrders.toLocaleString()}</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Attributed orders</div>
          <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>+24.0% · Sep: 1,000</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR {(reportMetrics.netRevenue / 1000000).toFixed(2)}m</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Net revenue</div>
          <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>+24.0% · Sep: NPR 3.00m</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>{reportMetrics.conversionRate}</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Overall conversion rate</div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>No change · Sep: 5.00%</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>{reportMetrics.roas}</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Revenue / campaign spend</div>
          <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>+14.8% · Sep: 15.00×</div>
        </div>
      </div>

      {/* Middle Section: Revenue trend & Revenue by channel */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '16px', marginBottom: '24px' }}>
        {/* Left: Revenue trend bar comparison */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Revenue trend</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>Net revenue by reporting interval · NPR</span>
          </div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '20px' }}>
            October · NPR 3.72m &nbsp;|&nbsp; September · NPR 3.00m
          </div>

          {/* Bar Chart Simulation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '160px', padding: '0 10px 10px 10px', borderBottom: '1px solid #E2E8F0' }}>
            {/* Days 1-07 */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '120px' }}>
                <div style={{ width: '22px', height: '52px', backgroundColor: '#BFDBFE', borderRadius: '3px 3px 0 0' }} title="Sep: 520k" />
                <div style={{ width: '22px', height: '72px', backgroundColor: '#0B4EA2', borderRadius: '3px 3px 0 0' }} title="Oct: 720k" />
              </div>
              <span style={{ fontSize: '11px', color: '#64748B' }}>Days 1–07</span>
            </div>

            {/* Days 08-14 */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '120px' }}>
                <div style={{ width: '22px', height: '64px', backgroundColor: '#BFDBFE', borderRadius: '3px 3px 0 0' }} title="Sep: 640k" />
                <div style={{ width: '22px', height: '84px', backgroundColor: '#0B4EA2', borderRadius: '3px 3px 0 0' }} title="Oct: 840k" />
              </div>
              <span style={{ fontSize: '11px', color: '#64748B' }}>Days 08–14</span>
            </div>

            {/* Days 15-21 */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '120px' }}>
                <div style={{ width: '22px', height: '76px', backgroundColor: '#BFDBFE', borderRadius: '3px 3px 0 0' }} title="Sep: 760k" />
                <div style={{ width: '22px', height: '96px', backgroundColor: '#0B4EA2', borderRadius: '3px 3px 0 0' }} title="Oct: 960k" />
              </div>
              <span style={{ fontSize: '11px', color: '#64748B' }}>Days 15–21</span>
            </div>

            {/* Days 22-end */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '120px' }}>
                <div style={{ width: '22px', height: '108px', backgroundColor: '#BFDBFE', borderRadius: '3px 3px 0 0' }} title="Sep: 1.08m" />
                <div style={{ width: '22px', height: '120px', backgroundColor: '#0B4EA2', borderRadius: '3px 3px 0 0' }} title="Oct: 1.20m" />
              </div>
              <span style={{ fontSize: '11px', color: '#64748B' }}>Days 22–end</span>
            </div>
          </div>
        </div>

        {/* Right: Revenue by channel */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Revenue by channel</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>October 2026</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {channelData.map((ch, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                  <span style={{ color: '#334155' }}>{ch.channel} · {ch.pct}</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{ch.revenue}</span>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: ch.pct, height: '100%', backgroundColor: ch.color }} />
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '14px', marginTop: '16px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
            <span style={{ color: '#64748B' }}>Total attributed revenue:</span>
            <span style={{ fontWeight: 700, color: '#0F172A' }}>NPR {reportMetrics.netRevenue.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Influencer Ranking Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Influencer ranking</h2>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Ranked by attributed net revenue · October 2026</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Influencer</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Platform</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Clicks</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Orders</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Conversion</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Net Revenue</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Commission</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Revenue Share</th>
              </tr>
            </thead>
            <tbody>
              {filteredRanking.map((r, idx) => (
                <tr
                  key={r.id}
                  style={{
                    borderBottom: idx === filteredRanking.length - 1 ? 'none' : '1px solid #F1F5F9',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>{r.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{r.handle} · {r.city}</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{r.platform}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{r.clicks.toLocaleString()}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{r.orders}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{r.conversion}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#0F172A' }}>NPR {r.netRevenue.toLocaleString()}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#10B981' }}>NPR {r.commission.toLocaleString()}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#64748B' }}>{r.revenueShare}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748B' }}>Showing top 5 of 8 influencers</span>
          <button
            onClick={() => setShowAllRanking(!showAllRanking)}
            style={{ background: 'none', border: 'none', color: '#0B4EA2', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
          >
            View full ranking →
          </button>
        </div>
      </div>

      {/* Campaign Performance Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '20px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Campaign performance</h2>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Revenue includes code and link attribution</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Campaign</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Creators</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Orders</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Net Revenue</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Campaign Spend</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Return on Spend</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>vs September</th>
              </tr>
            </thead>
            <tbody>
              {campaignPerformance.map((c, idx) => (
                <tr
                  key={c.id}
                  style={{
                    borderBottom: idx === campaignPerformance.length - 1 ? 'none' : '1px solid #F1F5F9',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#0F172A' }}>{c.name}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{c.creators}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{c.orders}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#0F172A' }}>NPR {c.netRevenue.toLocaleString()}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#0F172A' }}>NPR {c.spend.toLocaleString()}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 700, color: '#0B4EA2' }}>{c.roas}</td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: c.vsSeptember.startsWith('+') ? '#10B981' : '#64748B' }}>
                    {c.vsSeptember}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Modal */}
      {isScheduleModalOpen && (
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
          onClick={() => setIsScheduleModalOpen(false)}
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
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Schedule Recurring Performance Report</h3>
              <button onClick={() => setIsScheduleModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Report Frequency</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}>
                  <option>Monthly (1st of every month)</option>
                  <option>Weekly (Every Monday)</option>
                  <option>End of Campaign Cycle</option>
                </select>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Recipient Emails (comma-separated)</label>
                <input
                  type="text"
                  defaultValue="admin@everestpasal.com, marketing@everestpasal.com"
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setIsScheduleModalOpen(false)}
                  style={{ padding: '8px 14px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => setIsScheduleModalOpen(false)}
                  style={{ padding: '8px 18px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Confirm Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminPerformanceReportsPage;
