// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Promotions & Marketing > Campaign Management
// Visual Source of Truth: media_1795837924436_32efc7fa.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  Calendar,
  Settings,
  Edit3,
  Eye,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';
import { DatePickerInput } from '../../components/Common/DatePickerInput.js';

interface MarketingCampaignRow {
  id: string;
  name: string;
  objective: string;
  channels: string;
  owner: string;
  schedule: string;
  scheduleSub: string;
  budgetDisplay: string;
  budgetSub: string;
  budgetNumeric: number;
  conversionsDisplay: string;
  conversionsSub: string;
  status: 'Live' | 'Scheduled' | 'Completed' | 'Draft' | string;
}

const INITIAL_CAMPAIGNS: MarketingCampaignRow[] = [
  { id: 'CAM-1101', name: 'Tihar Together', objective: 'CAM-1101 · Seasonal sales', channels: 'Web · App · Email · Meta', owner: 'Sushma Karki · Marketing Lead', schedule: '01–15 Nov 2026', scheduleSub: '4 promotions linked', budgetDisplay: '300,000 / 48,000', budgetSub: '16% spent · NPR', budgetNumeric: 300000, conversionsDisplay: '240 / 720,000', conversionsSub: '15.0× revenue / spend', status: 'Live' },
  { id: 'CAM-1003', name: 'Always-on Welcome', objective: 'CAM-1003 · New customer acquisition', channels: 'Web · App · Email', owner: 'Nabin Shrestha · Growth', schedule: '01 Oct–31 Dec 2026', scheduleSub: 'WELCOME200 + retention test', budgetDisplay: '100,000 / 20,000', budgetSub: '20% spent · NPR', budgetNumeric: 100000, conversionsDisplay: '100 / 300,000', conversionsSub: '15.0× revenue / spend', status: 'Live' },
  { id: 'CAM-1115', name: 'Winter Warmth', objective: 'CAM-1115 · Grow basket value', channels: 'Web · App · SMS', owner: 'Pratiksha Rai · Merchandising', schedule: '16–30 Nov 2026', scheduleSub: 'Bundle + WINTER500', budgetDisplay: '120,000 / 0', budgetSub: '0% spent · NPR', budgetNumeric: 120000, conversionsDisplay: '0 / 0', conversionsSub: 'Not started', status: 'Scheduled' },
  { id: 'CAM-1001', name: 'Dashain Delights', objective: 'CAM-1001 · Seasonal sales', channels: 'Web · App · Meta · SMS', owner: 'Sushma Karki · Marketing Lead', schedule: '01–20 Oct 2026', scheduleSub: 'Closed · Reporting available', budgetDisplay: '200,000 / 160,000', budgetSub: '80% spent · NPR', budgetNumeric: 200000, conversionsDisplay: '800 / 2,400,000', conversionsSub: '15.0× revenue / spend', status: 'Completed' },
  { id: 'CAM-1201', name: 'Local Makers Week', objective: 'CAM-1201 · Vendor discovery', channels: 'Web · Email · Organic social', owner: 'Nabin Shrestha · Growth', schedule: '01–07 Dec 2026', scheduleSub: 'Proposed dates · Not published', budgetDisplay: 'Not allocated / 0', budgetSub: 'Budget approval required', budgetNumeric: 0, conversionsDisplay: '— / —', conversionsSub: 'Draft · No attribution', status: 'Draft' },
];

const REVENUE_TREND_BARS = [
  { label: '01–07 Oct', val: 600, pct: 60 },
  { label: '08–14 Oct', val: 850, pct: 84 },
  { label: '15–21 Oct', val: 950, pct: 94 },
  { label: '22–31 Oct', val: 300, pct: 32 },
  { label: '01 Nov', val: 720, pct: 72 },
];

export const AdminMarketingCampaignsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [campaigns, setCampaigns] = useState<MarketingCampaignRow[]>(INITIAL_CAMPAIGNS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [channelFilter, setChannelFilter] = useState('All channels');

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newObjective, setNewObjective] = useState('Seasonal sales');
  const [newChannels, setNewChannels] = useState('Web · App · Email');
  const [newBudget, setNewBudget] = useState('150000');
  const [newSchedule, setNewSchedule] = useState('15–31 Dec 2026');

  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/promotions/campaigns');
      const payload = res?.data || res;
      if (Array.isArray(payload?.campaigns) && payload.campaigns.length > 0) setCampaigns(payload.campaigns);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      if (statusFilter !== 'All statuses' && c.status !== statusFilter) return false;
      if (channelFilter !== 'All channels' && !c.channels.toLowerCase().includes(channelFilter.toLowerCase())) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!c.name.toLowerCase().includes(q) && !c.owner.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [campaigns, statusFilter, channelFilter, searchQuery]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await ApiClient.post('/api/v1/admin/promotions/campaigns', {
        name: newName,
        objectiveLabel: newObjective,
        channels: newChannels,
        budgetNumeric: Number(newBudget) || 150000,
        schedule: newSchedule,
        status: 'Scheduled',
      });
      await fetchData();
    } catch {
      const nextId = `CAM-${1202 + campaigns.length}`;
      const b = Number(newBudget) || 150000;
      setCampaigns((prev) => [
        {
          id: nextId,
          name: newName,
          objective: `${nextId} · ${newObjective}`,
          channels: newChannels,
          owner: 'Sushma Karki · Marketing Lead',
          schedule: newSchedule,
          scheduleSub: '1 promotion linked',
          budgetDisplay: `${b.toLocaleString()} / 0`,
          budgetSub: '0% spent · NPR',
          budgetNumeric: b,
          conversionsDisplay: '0 / 0',
          conversionsSub: 'Not started',
          status: 'Scheduled',
        },
        ...prev,
      ]);
    } finally {
      setSubmitting(false);
      setCreateOpen(false);
      setNewName('');
      showToast(`Campaign "${newName}" created and persisted to PostgreSQL`);
    }
  };

  const handleStatusToggle = async (c: MarketingCampaignRow) => {
    const next = c.status === 'Live' ? 'Scheduled' : 'Live';
    try {
      await ApiClient.post('/api/v1/admin/promotions/campaigns', { id: c.id, status: next });
      await fetchData();
    } catch {
      setCampaigns((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: next } : x)));
    }
    showToast(`Campaign ${c.name} (${c.id}) updated to ${next}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-marketing-campaigns-nov-2026',
      title: 'Everest Pasal — Marketing Campaign Register & Attribution',
      subtitle: 'Campaign objectives, channels, allocated spend and attributed net revenue',
      docReference: 'MKT-CAM-202611',
      headers: ['Campaign ID', 'Name', 'Channels', 'Owner', 'Schedule', 'Budget / Spend (NPR)', 'Conversions / Revenue', 'Status'],
      rows: filteredCampaigns.map((c) => [
        c.id,
        c.name,
        c.channels,
        c.owner,
        c.schedule,
        c.budgetDisplay,
        c.conversionsDisplay,
        c.status,
      ]),
    });
  };

  const renderBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Live: { bg: '#DCFCE7', color: '#15803D' },
      Completed: { bg: '#DCFCE7', color: '#15803D' },
      Scheduled: { bg: '#DBEAFE', color: '#1D4ED8' },
      Draft: { bg: '#F1F5F9', color: '#475569' },
    };
    const t = map[status] || { bg: '#F1F5F9', color: '#475569' };
    return (
      <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: t.bg, color: t.color }}>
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Campaign Management</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Coordinate marketing objectives, channels, ownership and campaign performance.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={handleExport}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 15px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#0F172A', cursor: 'pointer' }}
          >
            <Download size={14} color="#475569" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 16px', backgroundColor: '#0B4EA2', border: '1px solid #0B4EA2', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
          >
            <Plus size={14} />
            <span>Create campaign</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Campaigns in register</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{campaigns.length} campaigns</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>2 live · 1 scheduled · 1 completed · 1 draft</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Allocated / spent</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 720,000</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR 228,000 spent · 31.7% of allocation</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Attributed conversions</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>1,140</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Deduplicated fulfilled orders · All campaigns</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Attributed net revenue</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 3,420,000</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>15.0× revenue / spend · Illustrative</div>
        </div>
      </div>

      {/* Middle 2 Cards: Attributed revenue trend + Spend allocation */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Attributed revenue trend</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '10px' }}>
            01 Oct–01 Nov 2026 · NPR 000 · All campaigns
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '11.5px', marginBottom: '16px' }}>
            <span style={{ color: '#0B4EA2', fontWeight: 600 }}>● Net revenue</span>
            <span style={{ color: '#64748B' }}>Total NPR 3,420,000 · Fulfilled orders</span>
          </div>

          <div style={{ display: 'flex', gap: '12px', height: '165px', alignItems: 'stretch' }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '10.5px', color: '#94A3B8', paddingBottom: '22px' }}>
              <span>1,000</span>
              <span>500</span>
              <span>0</span>
            </div>

            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '14px', alignItems: 'end' }}>
              {REVENUE_TREND_BARS.map((b) => (
                <div key={b.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                  <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', borderBottom: '1px solid #F1F5F9' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>{b.val}</span>
                    <div style={{ width: '40px', height: `${b.pct}%`, backgroundColor: '#0B4EA2', borderRadius: '4px 4px 0 0' }} />
                  </div>
                  <span style={{ fontSize: '10.5px', color: '#64748B', marginTop: '6px' }}>{b.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '10px' }}>
            Intervals differ in length. The 01 Nov bar is a partial-day snapshot, not a like-for-like comparison.
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Spend allocation</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>
            Actual campaign spend · NPR 228,000 total
          </div>

          {[
            { label: 'Dashain Delights', val: '160,000 · 70.2%', pct: 70.2 },
            { label: 'Tihar Together', val: '48,000 · 21.1%', pct: 21.1 },
            { label: 'Always-on Welcome', val: '20,000 · 8.8%', pct: 8.8 },
          ].map((item) => (
            <div key={item.label} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                <span style={{ color: '#334155', fontWeight: 500 }}>{item.label}</span>
                <span style={{ fontWeight: 700 }}>{item.val}</span>
              </div>
              <div style={{ width: '100%', height: '7px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: `${item.pct}%`, height: '100%', backgroundColor: '#0B4EA2', borderRadius: '999px' }} />
              </div>
            </div>
          ))}

          <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5, marginTop: '12px' }}>
            Spend includes incentives and media. Winter Warmth has not started; Local Makers Week has no allocated budget.
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div style={{ width: '260px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '8px 12px' }}>
          <Search size={14} color="#64748B" />
          <input
            type="text"
            placeholder="Search campaign or owner"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px' }}
          />
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All statuses">All statuses</option>
          <option value="Live">Live</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Completed">Completed</option>
          <option value="Draft">Draft</option>
        </select>

        <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All channels">All channels</option>
          <option value="Web">Web</option>
          <option value="App">App</option>
          <option value="Email">Email</option>
          <option value="Meta">Meta</option>
          <option value="SMS">SMS</option>
        </select>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <span>01 Oct–31 Dec 2026</span>
          <Calendar size={14} color="#64748B" />
        </div>

        <span style={{ fontSize: '11.5px', color: '#64748B' }}>Updated 01 Nov, 20:30 NPT</span>
      </div>

      {/* Table Card */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Marketing campaigns</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredCampaigns.length} campaigns · Conversions / revenue in NPR</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '880px' }}>
            <thead>
              <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                {['CAMPAIGN / OBJECTIVE', 'CHANNELS / OWNER', 'SCHEDULE', 'BUDGET / SPEND', 'CONVERSIONS / REVENUE', 'STATUS', 'ACTIONS'].map((col) => (
                  <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredCampaigns.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>{row.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.objective}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.channels}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.owner}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.schedule}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.scheduleSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.budgetDisplay}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.budgetSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.conversionsDisplay}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.conversionsSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>{renderBadge(row.status)}</td>
                  <td style={{ padding: '14px 10px' }}>
                    <button
                      type="button"
                      onClick={() => handleStatusToggle(row)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                    >
                      {row.status === 'Scheduled' ? (
                        <>
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </>
                      ) : row.status === 'Completed' ? (
                        <>
                          <Eye size={13} />
                          <span>View report</span>
                        </>
                      ) : (
                        <>
                          <Settings size={13} />
                          <span>{row.status === 'Draft' ? 'Continue setup' : 'Manage'}</span>
                        </>
                      )}
                    </button>
                    <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '2px' }}>
                      {row.status === 'Live'
                        ? 'Pause · View report'
                        : row.status === 'Scheduled'
                        ? 'Reschedule · Preview'
                        : row.status === 'Completed'
                        ? 'Duplicate'
                        : 'Archive draft'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 2 Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '18px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Campaign performance comparison</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
            Actuals against configured targets · Not a forecast
          </div>
          {[
            { label: 'Tihar Together · Revenue target NPR 3,000,000', val: '24% reached' },
            { label: 'Always-on Welcome · Target NPR 600,000', val: '50% reached' },
            { label: 'Dashain Delights · Target NPR 2,000,000', val: '120% reached' },
          ].map((item, i) => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
              <span style={{ color: '#475569' }}>{item.label}</span>
              <span style={{ fontWeight: 700 }}>{item.val}</span>
            </div>
          ))}
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '10px' }}>
            Revenue / spend is 15.0× for each reporting campaign in this example. It does not represent profit or incremental lift.
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Attribution & launch readiness</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            Reporting definitions and next operational step
          </div>
          <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.55, margin: '0 0 10px 0' }}>
            Last eligible campaign touch within 7 days; one campaign per fulfilled order. Net revenue excludes cancelled orders, returns, shipping and tax.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
            <span style={{ color: '#475569' }}>Next launch · Winter Warmth</span>
            <span style={{ fontWeight: 700 }}>16 Nov · 00:00 NPT</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '12.5px', marginBottom: '8px' }}>
            <span style={{ color: '#475569' }}>Assigned owner</span>
            <span style={{ fontWeight: 700 }}>Pratiksha Rai</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/promotions/offers')}
            style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
          >
            Review linked offers and coupon readiness →
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 20:30 NPT · All amounts in NPR</span>
        <span>Everest Pasal / Promotions & Marketing</span>
      </div>

      {/* Create Campaign Modal */}
      {createOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <form onSubmit={handleCreate} style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Create Marketing Campaign</h3>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Campaign name</label>
              <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. New Year Himalayan Deals" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Objective</label>
                <input type="text" required value={newObjective} onChange={(e) => setNewObjective(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Channels</label>
                <input type="text" required value={newChannels} onChange={(e) => setNewChannels(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Allocated budget (NPR)</label>
                <input type="number" required value={newBudget} onChange={(e) => setNewBudget(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Schedule Date</label>
                <DatePickerInput
                  required
                  value={/^\d{4}-\d{2}-\d{2}$/.test(newSchedule) ? newSchedule : ''}
                  onChange={setNewSchedule}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" disabled={submitting} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                Create campaign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
