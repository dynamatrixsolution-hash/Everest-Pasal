// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Promotions & Marketing > Promotions
// Visual Source of Truth: media_1795837924443_b10264d6.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  Calendar,
  AlertTriangle,
  Settings,
  Edit3,
  FileText,
  Eye,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';
import { DatePickerInput } from '../../components/Common/DatePickerInput.js';

interface PromotionActivityRow {
  id: string;
  name: string;
  promoType: string;
  typeSub: string;
  campaign: string;
  audience: string;
  schedule: string;
  scheduleSub: string;
  allocated: number;
  used: number;
  usedSub: string;
  performance: string;
  performanceSub: string;
  status: 'Active' | 'Scheduled' | 'Paused' | 'Completed' | string;
}

const INITIAL_PROMOTIONS: PromotionActivityRow[] = [
  { id: 'PR-1101', name: 'Festive checkout savings', promoType: 'Coupon', typeSub: 'PR-1101 · Coupon · FESTIVE10', campaign: 'Tihar Together', audience: 'All customers · Selected homeware', schedule: '01–15 Nov 2026', scheduleSub: 'Ends 23:59 NPT', allocated: 100000, used: 18000, usedSub: '18% used · NPR', performance: '120 orders', performanceSub: 'NPR 360,000 revenue', status: 'Active' },
  { id: 'PR-1102', name: 'Homeware multi-buy', promoType: 'Automatic discount', typeSub: 'PR-1102 · Automatic discount', campaign: 'Tihar Together', audience: 'Homeware · 3+ eligible items', schedule: '01–15 Nov 2026', scheduleSub: 'Rule DR-101', allocated: 60000, used: 12000, usedSub: '20% used · NPR', performance: '80 orders', performanceSub: 'NPR 240,000 revenue', status: 'Active' },
  { id: 'PR-1103', name: 'Tihar evening flash', promoType: 'Flash sale', typeSub: 'PR-1103 · Flash sale', campaign: 'Tihar Together', audience: '24 selected lighting products', schedule: '01–03 Nov 2026', scheduleSub: '18:00–22:00 daily', allocated: 40000, used: 8000, usedSub: '20% used · NPR', performance: '40 orders', performanceSub: 'NPR 120,000 revenue', status: 'Active' },
  { id: 'PR-1104', name: 'Valley delivery saver', promoType: 'Shipping coupon', typeSub: 'PR-1104 · Shipping coupon', campaign: 'Tihar Together', audience: 'Kathmandu Valley · SHIPFREE', schedule: '01–15 Nov 2026', scheduleSub: 'Eligible delivery zones only', allocated: 20000, used: 6000, usedSub: '30% used · NPR', performance: '60 redemptions', performanceSub: 'May overlap campaign orders', status: 'Active' },
  { id: 'PR-1008', name: 'First order welcome', promoType: 'Coupon', typeSub: 'PR-1008 · Coupon · WELCOME200', campaign: 'Always-on Welcome', audience: 'New customers · First order only', schedule: '01 Oct–31 Dec 2026', scheduleSub: '1 use per customer', allocated: 30000, used: 10000, usedSub: '33% used · NPR', performance: '50 orders', performanceSub: 'NPR 150,000 revenue', status: 'Active' },
  { id: 'PR-1110', name: 'Winter tea bundle', promoType: 'Product bundle', typeSub: 'PR-1110 · Product bundle', campaign: 'Winter Warmth', audience: 'Ilam tea + ceramic mug set', schedule: '16–30 Nov 2026', scheduleSub: 'Launch at 00:00 NPT', allocated: 60000, used: 0, usedSub: '0% used · NPR', performance: 'Not started', performanceSub: '200 bundles allocated', status: 'Scheduled' },
  { id: 'PR-1111', name: 'Winter launch incentive', promoType: 'Coupon', typeSub: 'PR-1111 · Coupon · WINTER500', campaign: 'Winter Warmth', audience: 'Winter essentials · Min NPR 3,000', schedule: '16–30 Nov 2026', scheduleSub: 'Launch at 00:00 NPT', allocated: 50000, used: 0, usedSub: '0% used · NPR', performance: 'Not started', performanceSub: '100 coupon uses allocated', status: 'Scheduled' },
  { id: 'PR-1105', name: 'Returning customer test', promoType: 'Coupon', typeSub: 'PR-1105 · Coupon · LOYAL15', campaign: 'Always-on Welcome', audience: 'Returning customers · 3+ orders', schedule: '01–30 Nov 2026', scheduleSub: 'Paused for eligibility review', allocated: 30000, used: 6000, usedSub: '20% used · NPR', performance: '20 redemptions', performanceSub: 'Max NPR 300 per order', status: 'Paused' },
  { id: 'PR-1001', name: 'Dashain order reward', promoType: 'Coupon', typeSub: 'PR-1001 · Coupon · DASHAIN200', campaign: 'Dashain Delights', audience: 'All customers · Minimum NPR 2,000', schedule: '01–20 Oct 2026', scheduleSub: 'Closed 20 Oct, 23:59 NPT', allocated: 100000, used: 40000, usedSub: '40% used · NPR', performance: '200 orders', performanceSub: 'NPR 600,000 revenue', status: 'Completed' },
];

export const AdminPromotionsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [promotions, setPromotions] = useState<PromotionActivityRow[]>(INITIAL_PROMOTIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [typeFilter, setTypeFilter] = useState('All promotion types');

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('Coupon');
  const [newCampaign, setNewCampaign] = useState('Tihar Together');
  const [newBudget, setNewBudget] = useState('45000');
  const [newSchedule, setNewSchedule] = useState('05–20 Nov 2026');

  const [manageRow, setManageRow] = useState<PromotionActivityRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/promotions/register');
      const payload = res?.data || res;
      if (Array.isArray(payload?.promotions) && payload.promotions.length > 0) setPromotions(payload.promotions);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredRows = useMemo(() => {
    return promotions.filter((p) => {
      if (statusFilter !== 'All statuses' && p.status !== statusFilter) return false;
      if (typeFilter !== 'All promotion types' && p.promoType !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q) && !p.campaign.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [promotions, statusFilter, typeFilter, searchQuery]);

  const activeCount = useMemo(() => promotions.filter((p) => p.status === 'Active').length, [promotions]);
  const scheduledCount = useMemo(() => promotions.filter((p) => p.status === 'Scheduled').length, [promotions]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await ApiClient.post('/api/v1/admin/promotions/register', {
        name: newName,
        promoType: newType,
        campaign: newCampaign,
        allocated: Number(newBudget) || 45000,
        schedule: newSchedule,
        status: 'Scheduled',
      });
      await fetchData();
    } catch {
      const nextId = `PR-${1112 + promotions.length}`;
      setPromotions((prev) => [
        {
          id: nextId,
          name: newName,
          promoType: newType,
          typeSub: `${nextId} · ${newType}`,
          campaign: newCampaign,
          audience: 'All customers · Marketplace-wide',
          schedule: newSchedule,
          scheduleSub: 'Starts 00:00 NPT',
          allocated: Number(newBudget) || 45000,
          used: 0,
          usedSub: '0% used · NPR',
          performance: 'Not started',
          performanceSub: 'Configured budget active',
          status: 'Scheduled',
        },
        ...prev,
      ]);
    } finally {
      setSubmitting(false);
      setCreateOpen(false);
      setNewName('');
      showToast(`Promotion "${newName}" added to register`);
    }
  };

  const handleTogglePause = async (row: PromotionActivityRow) => {
    const nextStatus = row.status === 'Active' ? 'Paused' : 'Active';
    setSubmitting(true);
    try {
      await ApiClient.post('/api/v1/admin/promotions/register', { id: row.id, status: nextStatus });
      await fetchData();
    } catch {
      setPromotions((prev) => prev.map((p) => (p.id === row.id ? { ...p, status: nextStatus } : p)));
    } finally {
      setSubmitting(false);
      setManageRow(null);
      showToast(`${row.id} (${row.name}) is now ${nextStatus}`);
    }
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-promotions-register-nov-2026',
      title: 'Everest Pasal — Marketplace Promotion Register',
      subtitle: 'All promotional activities, campaign allocations and redeemed discounts',
      docReference: 'MKT-PRM-202611',
      headers: ['ID', 'Promotion', 'Type', 'Campaign', 'Schedule', 'Allocated (NPR)', 'Used (NPR)', 'Performance', 'Status'],
      rows: filteredRows.map((p) => [
        p.id,
        p.name,
        p.promoType,
        p.campaign,
        p.schedule,
        p.allocated,
        p.used,
        `${p.performance} (${p.performanceSub})`,
        p.status,
      ]),
      totals: {
        'Allocated Promotion Budget': 'NPR 490,000',
        'Used Promotion Budget': 'NPR 100,000 (20.4%)',
      },
    });
  };

  const renderStatus = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Active: { bg: '#DCFCE7', color: '#15803D' },
      Completed: { bg: '#DCFCE7', color: '#15803D' },
      Scheduled: { bg: '#DBEAFE', color: '#1D4ED8' },
      Paused: { bg: '#FEE2E2', color: '#B91C1C' },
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Promotions</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Plan, monitor and manage every promotional activity across your marketplace.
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
            <span>Create promotion</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Promotion register</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{promotions.length} activities</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>{activeCount} active · {scheduledCount} scheduled · 1 paused · 1 completed</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Allocated promotion budget</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 490,000</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Across all {promotions.length} registered activities</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Used promotion budget</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 100,000</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>20.4% of allocation · Discounts only</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Upcoming launches</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>2 promotions</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Winter Warmth · 16 Nov 2026</div>
        </div>
      </div>

      {/* Amber Alert Banner */}
      <div
        style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
          borderRadius: '10px',
          padding: '13px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <AlertTriangle size={16} color="#B45309" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
              Tihar Together is now live
            </div>
            <div style={{ fontSize: '12px', color: '#475569' }}>
              4 linked activities are active. Check coupon limits, flash-sale inventory and delivery-zone eligibility before scaling.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin/promotions/campaigns')}
          style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
        >
          Open campaign →
        </button>
      </div>

      {/* Middle 2 Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Budget by campaign</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
            Promotion allocations / used · NPR · Not total campaign spend
          </div>
          {[
            { label: 'Tihar Together · 4 activities', val: '220,000 / 44,000' },
            { label: 'Always-on Welcome · 2 activities', val: '60,000 / 16,000' },
            { label: 'Winter Warmth / Dashain Delights', val: '210,000 / 40,000' },
          ].map((item, i) => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
              <span style={{ color: '#475569' }}>{item.label}</span>
              <span style={{ fontWeight: 700 }}>{item.val}</span>
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Lifecycle snapshot</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>All registered activities · As of 01 Nov 2026</div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span>Active</span>
              <span style={{ fontWeight: 700 }}>{activeCount} activities</span>
            </div>
            <div style={{ width: '100%', height: '7px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: '56%', height: '100%', backgroundColor: '#0B4EA2', borderRadius: '999px' }} />
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span>Scheduled</span>
              <span style={{ fontWeight: 700 }}>{scheduledCount} activities</span>
            </div>
            <div style={{ width: '100%', height: '7px', backgroundColor: '#F1F5F9', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: '24%', height: '100%', backgroundColor: '#8AB4F8', borderRadius: '999px' }} />
            </div>
          </div>

          <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5 }}>
            Paused: 1 · Completed: 1 · Attributed activity revenue may overlap. Do not add it across rows.
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div style={{ width: '260px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '8px 12px' }}>
          <Search size={14} color="#64748B" />
          <input
            type="text"
            placeholder="Search promotion name or ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px' }}
          />
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All statuses">All statuses</option>
          <option value="Active">Active</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Paused">Paused</option>
          <option value="Completed">Completed</option>
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All promotion types">All promotion types</option>
          <option value="Coupon">Coupon</option>
          <option value="Automatic discount">Automatic discount</option>
          <option value="Flash sale">Flash sale</option>
          <option value="Shipping coupon">Shipping coupon</option>
          <option value="Product bundle">Product bundle</option>
        </select>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <span>01 Oct–31 Dec 2026</span>
          <Calendar size={14} color="#64748B" />
        </div>

        <span style={{ fontSize: '11.5px', color: '#64748B' }}>Updated 01 Nov, 20:30 NPT</span>
      </div>

      {/* Main Table Card */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Promotion register</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredRows.length} activities · All campaigns · Budgets in NPR</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '880px' }}>
            <thead>
              <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                {['PROMOTION / TYPE', 'CAMPAIGN / AUDIENCE', 'SCHEDULE', 'ALLOCATED / USED', 'PERFORMANCE', 'STATUS', 'ACTIONS'].map((col) => (
                  <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>{row.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.typeSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.campaign}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.audience}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.schedule}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.scheduleSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>
                      {row.allocated.toLocaleString()} / {row.used.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.usedSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.performance}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.performanceSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>{renderStatus(row.status)}</td>
                  <td style={{ padding: '14px 10px' }}>
                    <button
                      type="button"
                      onClick={() => setManageRow(row)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                    >
                      {row.status === 'Scheduled' ? (
                        <>
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </>
                      ) : row.status === 'Paused' ? (
                        <>
                          <FileText size={13} />
                          <span>Review</span>
                        </>
                      ) : row.status === 'Completed' ? (
                        <>
                          <Eye size={13} />
                          <span>View report</span>
                        </>
                      ) : (
                        <>
                          <Settings size={13} />
                          <span>Manage</span>
                        </>
                      )}
                    </button>
                    <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '2px' }}>
                      {row.status === 'Scheduled'
                        ? 'Reschedule · Cancel'
                        : row.status === 'Paused'
                        ? 'Resume · View coupon'
                        : row.status === 'Completed'
                        ? 'Duplicate'
                        : 'Pause · Duplicate'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', fontSize: '12px', color: '#64748B' }}>
          <span>Showing 1–{filteredRows.length} of {promotions.length} records</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>9 per page ▾</span>
            <button type="button" disabled style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px' }}>Previous</button>
            <span>1 of 1</span>
            <button type="button" disabled style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Bottom 2 Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '18px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '8px' }}>Budget controls</div>
          <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: '0 0 12px 0' }}>
            Activity budgets cap incentive cost. Campaign budgets also include paid media and production; they are not additional promotion allocations.
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/promotions/campaigns')}
            style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
          >
            Review allocation history →
          </button>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '8px' }}>Recent update</div>
          <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
            Sushma Karki activated Tihar Together&apos;s four linked activities.
          </div>
          <div style={{ fontSize: '12px', color: '#64748B' }}>01 Nov 2026, 00:00 NPT · Scheduled launch completed</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 20:30 NPT · All amounts in NPR</span>
        <span>Everest Pasal / Promotions & Marketing</span>
      </div>

      {/* Create Promotion Modal */}
      {createOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <form onSubmit={handleCreate} style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Create Promotional Activity</h3>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Promotion name</label>
              <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Festive Electronics Saver" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Type</label>
                <select value={newType} onChange={(e) => setNewType(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}>
                  <option value="Coupon">Coupon</option>
                  <option value="Automatic discount">Automatic discount</option>
                  <option value="Flash sale">Flash sale</option>
                  <option value="Product bundle">Product bundle</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Campaign</label>
                <select value={newCampaign} onChange={(e) => setNewCampaign(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}>
                  <option value="Tihar Together">Tihar Together</option>
                  <option value="Always-on Welcome">Always-on Welcome</option>
                  <option value="Winter Warmth">Winter Warmth</option>
                </select>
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
                {submitting ? 'Saving...' : 'Save promotion'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manage Row Modal */}
      {manageRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>{manageRow.id} · {manageRow.name}</h3>
              <button type="button" onClick={() => setManageRow(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Campaign</span>
                <strong>{manageRow.campaign}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Allocated / Used</span>
                <strong>NPR {manageRow.allocated.toLocaleString()} / NPR {manageRow.used.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Performance</span>
                <strong>{manageRow.performance} ({manageRow.performanceSub})</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setManageRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
              {manageRow.status !== 'Completed' && (
                <button type="button" disabled={submitting} onClick={() => handleTogglePause(manageRow)} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                  {manageRow.status === 'Active' ? 'Pause promotion' : 'Activate promotion'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
