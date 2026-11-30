// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Promotions & Marketing > Discount Rules
// Visual Source of Truth: media_1795837924455_3331e30d.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  Calendar,
  Edit3,
  FileText,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface DiscountRuleRow {
  id: string;
  name: string;
  campaignSub: string;
  conditions: string;
  conditionsSub: string;
  discountAction: string;
  actionSub: string;
  actionType: string;
  priority: number;
  priorityLabel: string;
  stackingSub: string;
  effectiveDates: string;
  effectiveSub: string;
  state: 'Enabled' | 'Disabled' | string;
}

const INITIAL_DISCOUNT_RULES: DiscountRuleRow[] = [
  { id: 'DR-101', name: 'Homeware multi-buy', campaignSub: 'DR-101 · Tihar Together', conditions: '3+ eligible homeware items', conditionsSub: 'Kathmandu Crafts · All customers', discountAction: '10% off eligible items', actionSub: 'Cap NPR 300 per order', actionType: 'Percentage off', priority: 10, priorityLabel: '10 · Exclusive', stackingSub: 'Blocks coupons + item rules', effectiveDates: '01–15 Nov 2026', effectiveSub: '80 orders · NPR 12,000 saved', state: 'Enabled' },
  { id: 'DR-102', name: 'Tihar evening flash', campaignSub: 'DR-102 · Offer OF-201', conditions: '24 selected lighting SKUs', conditionsSub: '18:00–22:00 NPT · Stock available', discountAction: '20% off selected SKUs', actionSub: 'Cap NPR 200 per order', actionType: 'Percentage off', priority: 5, priorityLabel: '5 · Exclusive', stackingSub: 'Takes precedence over DR-101', effectiveDates: '01–03 Nov 2026', effectiveSub: '40 orders · NPR 8,000 saved', state: 'Enabled' },
  { id: 'DR-103', name: 'Winter tea bundle price', campaignSub: 'DR-103 · Winter Warmth', conditions: '1 Ilam tea + 1 ceramic mug', conditionsSub: 'Himalayan Home · Both in cart', discountAction: 'Set bundle price NPR 1,200', actionSub: 'NPR 1,500 regular · Save 300', actionType: 'Bundle price', priority: 20, priorityLabel: '20 · Exclusive', stackingSub: 'No coupon on bundle items', effectiveDates: '16–30 Nov 2026', effectiveSub: 'Scheduled effective window', state: 'Enabled' },
  { id: 'DR-104', name: 'Valley shipping waiver', campaignSub: 'DR-104 · Tihar Together', conditions: 'Valley zone + subtotal ≥1,000', conditionsSub: 'Code SHIPFREE must be applied', discountAction: 'Waive delivery fee', actionSub: 'Maximum NPR 100', actionType: 'Shipping waiver', priority: 30, priorityLabel: '30 · Shipping only', stackingSub: 'Cannot combine with coupons', effectiveDates: '01–15 Nov 2026', effectiveSub: 'Coupon validator · Not automatic', state: 'Disabled' },
  { id: 'DR-105', name: 'Returning customer reward', campaignSub: 'DR-105 · Retention test', conditions: '3+ fulfilled orders', conditionsSub: 'Customer segment · Min NPR 2,000', discountAction: '5% off eligible subtotal', actionSub: 'Cap NPR 200 per order', actionType: 'Percentage off', priority: 40, priorityLabel: '40 · Exclusive', stackingSub: 'Cannot combine with coupons', effectiveDates: '01–30 Nov 2026', effectiveSub: 'Disabled pending segment review', state: 'Disabled' },
  { id: 'DR-106', name: 'Winter basket saver', campaignSub: 'DR-106 · Winter Warmth', conditions: 'Winter apparel subtotal ≥5,000', conditionsSub: 'Selected vendors · All customers', discountAction: 'NPR 400 off eligible items', actionSub: 'Once per order', actionType: 'Fixed off', priority: 25, priorityLabel: '25 · Exclusive', stackingSub: 'Lower priority than bundle', effectiveDates: '16–30 Nov 2026', effectiveSub: 'Draft conditions · Not published', state: 'Disabled' },
];

export const AdminDiscountRulesPage: React.FC = () => {
  const { navigate } = useRouter();
  const [rules, setRules] = useState<DiscountRuleRow[]>(INITIAL_DISCOUNT_RULES);
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('All enable states');
  const [actionFilter, setActionFilter] = useState('All rule actions');

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newConditions, setNewConditions] = useState('3+ eligible items in cart');
  const [newAction, setNewAction] = useState('10% off eligible items');
  const [newPriority, setNewPriority] = useState('15');

  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simSubtotal, setSimSubtotal] = useState('2400');
  const [simQty, setSimQty] = useState('3');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/promotions/discount-rules');
      const payload = res?.data || res;
      if (Array.isArray(payload?.rules) && payload.rules.length > 0) setRules(payload.rules);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      if (stateFilter !== 'All enable states' && r.state !== stateFilter) return false;
      if (actionFilter !== 'All rule actions' && r.actionType !== actionFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.name.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q) && !r.campaignSub.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [rules, stateFilter, actionFilter, searchQuery]);

  const enabledCount = useMemo(() => rules.filter((r) => r.state === 'Enabled').length, [rules]);
  const disabledCount = useMemo(() => rules.filter((r) => r.state === 'Disabled').length, [rules]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await ApiClient.post('/api/v1/admin/promotions/discount-rules', {
        name: newName,
        conditions: newConditions,
        discountAction: newAction,
        priority: Number(newPriority) || 15,
        state: 'Enabled',
      });
      await fetchData();
    } catch {
      const nextId = `DR-${101 + rules.length}`;
      setRules((prev) => [
        {
          id: nextId,
          name: newName,
          campaignSub: `${nextId} · Tihar Together`,
          conditions: newConditions,
          conditionsSub: 'All customers · Verified stock',
          discountAction: newAction,
          actionSub: 'Cap NPR 300 per order',
          actionType: 'Percentage off',
          priority: Number(newPriority) || 15,
          priorityLabel: `${Number(newPriority) || 15} · Exclusive`,
          stackingSub: 'Blocks coupons + item rules',
          effectiveDates: '01–30 Nov 2026',
          effectiveSub: '0 orders · Newly configured',
          state: 'Enabled',
        },
        ...prev,
      ]);
    } finally {
      setSubmitting(false);
      setCreateOpen(false);
      setNewName('');
      showToast(`Discount rule "${newName}" created`);
    }
  };

  const handleToggleState = async (rule: DiscountRuleRow) => {
    const nextState = rule.state === 'Enabled' ? 'Disabled' : 'Enabled';
    try {
      await ApiClient.post('/api/v1/admin/promotions/discount-rules', { id: rule.id, state: nextState });
      await fetchData();
    } catch {
      setRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, state: nextState } : r)));
    }
    showToast(`${rule.id} (${rule.name}) ${nextState.toLowerCase()}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-discount-rules-nov-2026',
      title: 'Everest Pasal — Automatic Discount & Pricing Rules',
      subtitle: 'Evaluation priority, exclusivity and checkout discount rules',
      docReference: 'MKT-DRL-202611',
      headers: ['Rule ID', 'Name', 'Conditions', 'Discount Action', 'Priority / Stacking', 'Effective Dates', 'State'],
      rows: filteredRules.map((r) => [
        r.id,
        r.name,
        `${r.conditions} (${r.conditionsSub})`,
        `${r.discountAction} (${r.actionSub})`,
        `${r.priorityLabel} · ${r.stackingSub}`,
        r.effectiveDates,
        r.state,
      ]),
    });
  };

  const simDiscount = useMemo(() => {
    const sub = Number(simSubtotal) || 0;
    const qty = Number(simQty) || 0;
    if (qty < 3) return 0;
    return Math.min(300, Math.round(sub * 0.1));
  }, [simSubtotal, simQty]);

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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Discount Rules</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Configure automatic pricing logic, evaluation priority and discount compatibility.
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
            <span>Create discount rule</span>
          </button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Enabled automatic rules</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{enabledCount} rules</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>2 effective now · 1 starts 16 Nov</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Disabled rules</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{disabledCount} rules</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Excluded from pricing evaluation</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Orders with automatic savings</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>120</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>80 multi-buy + 40 flash-sale orders</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Automatic discounts applied</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 20,000</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR 12,000 multi-buy + 8,000 flash</div>
        </div>
      </div>

      {/* Middle 2 Cards: How DR-101 works + Evaluation order */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>How DR-101 works · Homeware multi-buy</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Automatic at checkout · No coupon code required</div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '12px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>IF</div>
              <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '2px' }}>3 or more eligible homeware items</div>
              <div style={{ fontSize: '11px', color: '#64748B' }}>From Kathmandu Crafts</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '12px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>THEN</div>
              <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '2px' }}>Take 10% off eligible items</div>
              <div style={{ fontSize: '11px', color: '#64748B' }}>Maximum NPR 300 per order</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '12px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>WHEN</div>
              <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '2px' }}>01–15 Nov 2026</div>
              <div style={{ fontSize: '11px', color: '#64748B' }}>Priority 10 · Exclusive</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px', marginBottom: '8px' }}>
            <span style={{ color: '#475569' }}>Example · 3 eligible items, subtotal NPR 2,400</span>
            <span style={{ fontWeight: 700 }}>NPR 240 off → NPR 2,160</span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            Shipping and taxes are excluded. At NPR 4,000, the discount is capped at NPR 300.
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Evaluation order</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Lower priority number is evaluated first</div>

          {[
            { label: '1. Priority 5 · Flash sale', val: 'Evaluate first' },
            { label: '2. Priority 10 · Multi-buy', val: 'If eligible' },
            { label: '3. Priority 20 · Tea bundle', val: 'From 16 Nov' },
          ].map((item, i) => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
              <span style={{ color: '#475569' }}>{item.label}</span>
              <span style={{ fontWeight: 700 }}>{item.val}</span>
            </div>
          ))}

          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '12px', lineHeight: 1.5 }}>
            The first matching exclusive rule wins. Disabled and out-of-date rules are skipped; conflicting discounts are not added together.
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div style={{ width: '260px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '8px 12px' }}>
          <Search size={14} color="#64748B" />
          <input
            type="text"
            placeholder="Search rule name or ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px' }}
          />
        </div>

        <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All enable states">All enable states</option>
          <option value="Enabled">Enabled</option>
          <option value="Disabled">Disabled</option>
        </select>

        <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All rule actions">All rule actions</option>
          <option value="Percentage off">Percentage off</option>
          <option value="Bundle price">Bundle price</option>
          <option value="Fixed off">Fixed off</option>
          <option value="Shipping waiver">Shipping waiver</option>
        </select>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <span>01 Oct–31 Dec 2026</span>
          <Calendar size={14} color="#64748B" />
        </div>

        <span style={{ fontSize: '11.5px', color: '#64748B' }}>Updated 01 Nov, 20:30 NPT</span>
      </div>

      {/* Pricing Rules Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Pricing rules</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredRules.length} rules · Enable state is separate from effective date</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '880px' }}>
            <thead>
              <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                {['RULE / CAMPAIGN', 'CONDITIONS / ELIGIBILITY', 'DISCOUNT ACTION', 'PRIORITY / STACKING', 'EFFECTIVE DATES', 'STATE', 'ACTIONS'].map((col) => (
                  <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRules.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>{row.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.campaignSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.conditions}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.conditionsSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.discountAction}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.actionSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.priorityLabel}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.stackingSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.effectiveDates}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.effectiveSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '3px 10px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: row.state === 'Enabled' ? '#DCFCE7' : '#FEE2E2',
                        color: row.state === 'Enabled' ? '#15803D' : '#B91C1C',
                      }}
                    >
                      {row.state}
                    </span>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <button
                      type="button"
                      onClick={() => handleToggleState(row)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                    >
                      {row.state === 'Enabled' ? <Edit3 size={13} /> : <FileText size={13} />}
                      <span>{row.state === 'Enabled' ? 'Edit rule' : 'Review'}</span>
                    </button>
                    <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '2px' }}>
                      {row.state === 'Enabled' ? 'Disable · Test cart' : 'Enable · Test cart'}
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
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Validation notes</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            Keep code-based incentives separate from automatic discounts
          </div>
          <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: '0 0 12px 0' }}>
            DR-104 is a disabled legacy shipping rule. SHIPFREE is managed as a coupon, so its eligibility and delivery cap are validated in Coupons instead.
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/promotions/coupons')}
            style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
          >
            Open coupon SHIPFREE →
          </button>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Test before enabling</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            Preview a cart without changing live prices
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
            <span style={{ color: '#475569' }}>Eligible cart · DR-101</span>
            <span style={{ fontWeight: 700 }}>3 items · NPR 2,400</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', fontSize: '12.5px', marginBottom: '10px' }}>
            <span style={{ color: '#475569' }}>Expected discount / payable subtotal</span>
            <span style={{ fontWeight: 700 }}>NPR 240 / 2,160</span>
          </div>
          <button
            type="button"
            onClick={() => setSimulatorOpen(true)}
            style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
          >
            Open rule simulator →
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 20:30 NPT · All amounts in NPR</span>
        <span>Everest Pasal / Promotions & Marketing</span>
      </div>

      {/* Create Discount Rule Modal */}
      {createOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <form onSubmit={handleCreate} style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Create Automatic Discount Rule</h3>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Rule name</label>
              <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Electronics Bundle Saver" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>IF condition</label>
              <input type="text" required value={newConditions} onChange={(e) => setNewConditions(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>THEN discount action</label>
                <input type="text" required value={newAction} onChange={(e) => setNewAction(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Priority</label>
                <input type="number" required value={newPriority} onChange={(e) => setNewPriority(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" disabled={submitting} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                Save rule
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rule Simulator Modal */}
      {simulatorOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '440px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>Cart Pricing Rule Simulator (DR-101)</h3>
              <button type="button" onClick={() => setSimulatorOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Eligible items count</label>
                <input type="number" value={simQty} onChange={(e) => setSimQty(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Cart subtotal (NPR)</label>
                <input type="number" value={simSubtotal} onChange={(e) => setSimSubtotal(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Applied discount (10%, cap NPR 300)</span>
                <strong style={{ color: '#15803D' }}>- NPR {simDiscount.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Payable subtotal</span>
                <strong style={{ color: '#0B4EA2' }}>NPR {Math.max(0, (Number(simSubtotal) || 0) - simDiscount).toLocaleString()}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setSimulatorOpen(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
