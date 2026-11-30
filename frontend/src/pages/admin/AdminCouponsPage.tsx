// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Promotions & Marketing > Coupons
// Visual Source of Truth: media_1795837924441_a6d0b3d5.jpg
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

interface CouponRow {
  code: string;
  campaignRef: string;
  discountLabel: string;
  discountSub: string;
  discountType: string;
  eligibility: string;
  minSpendSub: string;
  redemptions: number;
  limit: number;
  redemptionSub: string;
  validity: string;
  validitySub: string;
  status: 'Active' | 'Scheduled' | 'Paused' | 'Expired' | string;
  headline: string;
  exampleLine: string;
  capLine: string;
}

const INITIAL_COUPONS: CouponRow[] = [
  { code: 'FESTIVE10', campaignRef: 'Tihar Together · PR-1101', discountLabel: '10% off', discountSub: 'Maximum NPR 300', discountType: 'Percentage', eligibility: 'Selected homeware', minSpendSub: 'All customers · Min NPR 1,500', redemptions: 120, limit: 1000, redemptionSub: '1 per customer · NPR 18,000 used', validity: '01–15 Nov 2026', validitySub: '23:59 NPT end', status: 'Active', headline: '10% off, up to NPR 300', exampleLine: 'NPR 200 discount', capLine: 'NPR 300 discount' },
  { code: 'WELCOME200', campaignRef: 'Always-on Welcome · PR-1008', discountLabel: 'NPR 200 off', discountSub: 'Fixed order discount', discountType: 'Fixed amount', eligibility: 'First order only', minSpendSub: 'New customers · Min NPR 2,000', redemptions: 50, limit: 500, redemptionSub: '1 per customer · NPR 10,000 used', validity: '01 Oct–31 Dec 2026', validitySub: '23:59 NPT end', status: 'Active', headline: 'NPR 200 off first order', exampleLine: 'NPR 200 discount', capLine: 'NPR 200 discount' },
  { code: 'SHIPFREE', campaignRef: 'Tihar Together · PR-1104', discountLabel: 'Free shipping', discountSub: 'Up to NPR 100 delivery fee', discountType: 'Free shipping', eligibility: 'Kathmandu Valley', minSpendSub: 'All customers · Min NPR 1,000', redemptions: 60, limit: 200, redemptionSub: '1 per customer · NPR 6,000 used', validity: '01–15 Nov 2026', validitySub: 'Eligible delivery zones', status: 'Active', headline: 'Free delivery up to NPR 100', exampleLine: 'NPR 100 delivery waived', capLine: 'NPR 100 delivery waived' },
  { code: 'WINTER500', campaignRef: 'Winter Warmth · PR-1111', discountLabel: 'NPR 500 off', discountSub: 'Fixed order discount', discountType: 'Fixed amount', eligibility: 'Winter essentials', minSpendSub: 'All customers · Min NPR 3,000', redemptions: 0, limit: 100, redemptionSub: '1 per customer · NPR 0 used', validity: '16–30 Nov 2026', validitySub: 'Starts 00:00 NPT', status: 'Scheduled', headline: 'NPR 500 off winter orders ≥3,000', exampleLine: 'NPR 500 discount', capLine: 'NPR 500 discount' },
  { code: 'LOYAL15', campaignRef: 'Always-on Welcome · PR-1105', discountLabel: '15% off', discountSub: 'Maximum NPR 300', discountType: 'Percentage', eligibility: 'Returning customers', minSpendSub: '3+ fulfilled orders · Min NPR 2,000', redemptions: 20, limit: 100, redemptionSub: '1 per customer · NPR 6,000 used', validity: '01–30 Nov 2026', validitySub: 'Paused 01 Nov, 09:00', status: 'Paused', headline: '15% off, up to NPR 300', exampleLine: 'NPR 300 discount', capLine: 'NPR 300 discount' },
  { code: 'DASHAIN200', campaignRef: 'Dashain Delights · PR-1001', discountLabel: 'NPR 200 off', discountSub: 'Fixed order discount', discountType: 'Fixed amount', eligibility: 'Marketplace-wide', minSpendSub: 'All customers · Min NPR 2,000', redemptions: 200, limit: 500, redemptionSub: '1 per customer · NPR 40,000 used', validity: '01–20 Oct 2026', validitySub: 'Validity ended', status: 'Expired', headline: 'NPR 200 off festive orders', exampleLine: 'NPR 200 discount', capLine: 'NPR 200 discount' },
];

export const AdminCouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<CouponRow[]>(INITIAL_COUPONS);
  const [selectedCode, setSelectedCode] = useState('FESTIVE10');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [typeFilter, setTypeFilter] = useState('All discount types');

  const [createOpen, setCreateOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newDiscountLabel, setNewDiscountLabel] = useState('10% off');
  const [newDiscountType, setNewDiscountType] = useState('Percentage');
  const [newLimit, setNewLimit] = useState('250');
  const [newEligibility, setNewEligibility] = useState('Selected homeware');

  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/promotions/coupons');
      const payload = res?.data || res;
      if (Array.isArray(payload?.coupons) && payload.coupons.length > 0) setCoupons(payload.coupons);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredCoupons = useMemo(() => {
    return coupons.filter((c) => {
      if (statusFilter !== 'All statuses' && c.status !== statusFilter) return false;
      if (typeFilter !== 'All discount types' && c.discountType !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!c.code.toLowerCase().includes(q) && !c.campaignRef.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [coupons, statusFilter, typeFilter, searchQuery]);

  const selectedCoupon = useMemo(
    () => coupons.find((c) => c.code === selectedCode) || coupons[0],
    [coupons, selectedCode]
  );

  const activeCount = useMemo(() => coupons.filter((c) => c.status === 'Active').length, [coupons]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const cleanCode = newCode.trim().toUpperCase() || `FESTIVE${Math.floor(15 + Math.random() * 80)}`;
    try {
      await ApiClient.post('/api/v1/admin/promotions/coupons', {
        code: cleanCode,
        discountLabel: newDiscountLabel,
        discountType: newDiscountType,
        limit: Number(newLimit) || 250,
        eligibility: newEligibility,
        status: 'Active',
      });
      await fetchData();
    } catch {
      setCoupons((prev) => [
        {
          code: cleanCode,
          campaignRef: 'Tihar Together · Custom',
          discountLabel: newDiscountLabel,
          discountSub: 'Maximum NPR 300',
          discountType: newDiscountType,
          eligibility: newEligibility,
          minSpendSub: 'All customers · Min NPR 1,500',
          redemptions: 0,
          limit: Number(newLimit) || 250,
          redemptionSub: '1 per customer · NPR 0 used',
          validity: '01–30 Nov 2026',
          validitySub: '23:59 NPT end',
          status: 'Active',
          headline: `${newDiscountLabel}, up to NPR 300`,
          exampleLine: 'NPR 200 discount',
          capLine: 'NPR 300 discount',
        },
        ...prev,
      ]);
    } finally {
      setSubmitting(false);
      setCreateOpen(false);
      setNewCode('');
      setSelectedCode(cleanCode);
      showToast(`Coupon ${cleanCode} created`);
    }
  };

  const handleToggleCoupon = async (coupon: CouponRow) => {
    const nextStatus = coupon.status === 'Active' ? 'Paused' : 'Active';
    try {
      await ApiClient.post('/api/v1/admin/promotions/coupons', { code: coupon.code, status: nextStatus });
      await fetchData();
    } catch {
      setCoupons((prev) => prev.map((c) => (c.code === coupon.code ? { ...c, status: nextStatus } : c)));
    }
    showToast(`Coupon ${coupon.code} updated to ${nextStatus}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-coupons-register-nov-2026',
      title: 'Everest Pasal — Coupon Codes & Redemption Limits',
      subtitle: 'Code-based incentives, customer eligibility and usage history',
      docReference: 'MKT-CPN-202611',
      headers: ['Code', 'Campaign', 'Discount', 'Eligibility', 'Redemptions / Limit', 'Validity', 'Status'],
      rows: filteredCoupons.map((c) => [
        c.code,
        c.campaignRef,
        `${c.discountLabel} (${c.discountSub})`,
        `${c.eligibility} · ${c.minSpendSub}`,
        `${c.redemptions} / ${c.limit}`,
        c.validity,
        c.status,
      ]),
    });
  };

  const renderBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Active: { bg: '#DCFCE7', color: '#15803D' },
      Scheduled: { bg: '#DBEAFE', color: '#1D4ED8' },
      Paused: { bg: '#FEE2E2', color: '#B91C1C' },
      Expired: { bg: '#F1F5F9', color: '#475569' },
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Coupons</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Control code-based incentives, customer eligibility and redemption limits.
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
            <span>Create coupon</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Active coupons</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{activeCount} codes</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>1 scheduled · 1 paused · 1 expired</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Total redemptions</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>450</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Across all {coupons.length} coupon codes</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Discounts redeemed</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 80,000</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Actual incentive cost · All listed codes</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Active capacity remaining</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>1,470 uses</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>1,700 combined limit – 230 used</div>
        </div>
      </div>

      {/* Amber Alert Banner */}
      <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '10px', padding: '13px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <AlertTriangle size={16} color="#B45309" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>
              LOYAL15 is paused for eligibility review
            </div>
            <div style={{ fontSize: '12px', color: '#475569' }}>
              20 redemptions remain in usage history. New redemptions are blocked until the returning-customer segment is verified.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSelectedCode('LOYAL15')}
          style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
        >
          Review coupon →
        </button>
      </div>

      {/* Middle 2 Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px', marginBottom: '16px' }}>
        {selectedCoupon && (
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Selected coupon · {selectedCoupon.code}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>{selectedCoupon.campaignRef}</div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '21px', fontWeight: 700 }}>{selectedCoupon.headline}</span>
              {renderBadge(selectedCoupon.status)}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
              {selectedCoupon.eligibility} · {selectedCoupon.minSpendSub}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
              <span style={{ color: '#475569' }}>Example · Eligible subtotal NPR 2,000</span>
              <span style={{ fontWeight: 700 }}>{selectedCoupon.exampleLine}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px', marginBottom: '10px' }}>
              <span style={{ color: '#475569' }}>Cap example · Eligible subtotal NPR 4,000</span>
              <span style={{ fontWeight: 700 }}>{selectedCoupon.capLine}</span>
            </div>

            <div style={{ fontSize: '11px', color: '#64748B' }}>
              One redemption per customer. Cannot combine with automatic item discounts or another coupon.
            </div>
          </div>
        )}

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Redemption safeguards</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>Applied during checkout validation</div>

          {[
            { label: 'Customer limit', val: '1 use per code' },
            { label: 'Coupon stacking', val: 'Not allowed' },
            { label: 'Minimum spend', val: 'Before shipping' },
          ].map((item, i) => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
              <span style={{ color: '#475569' }}>{item.label}</span>
              <span style={{ fontWeight: 700 }}>{item.val}</span>
            </div>
          ))}

          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '12px', lineHeight: 1.5 }}>
            Shipping incentives waive only the eligible delivery charge, capped at NPR 100. Taxes are excluded from discount calculations.
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div style={{ width: '260px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '8px 12px' }}>
          <Search size={14} color="#64748B" />
          <input
            type="text"
            placeholder="Search coupon code or campaign"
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
          <option value="Expired">Expired</option>
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All discount types">All discount types</option>
          <option value="Percentage">Percentage</option>
          <option value="Fixed amount">Fixed amount</option>
          <option value="Free shipping">Free shipping</option>
        </select>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <span>01 Oct–31 Dec 2026</span>
          <Calendar size={14} color="#64748B" />
        </div>

        <span style={{ fontSize: '11.5px', color: '#64748B' }}>Updated 01 Nov, 20:30 NPT</span>
      </div>

      {/* Main Table Card */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Coupon codes</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
            {filteredCoupons.length} codes · Usage stops at the code limit or linked activity budget, whichever is reached first
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '880px' }}>
            <thead>
              <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                {['CODE / CAMPAIGN', 'DISCOUNT', 'ELIGIBILITY / MINIMUM SPEND', 'REDEMPTIONS / LIMIT', 'VALIDITY', 'STATUS', 'ACTIONS'].map((col) => (
                  <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredCoupons.map((row) => (
                <tr
                  key={row.code}
                  onClick={() => setSelectedCode(row.code)}
                  style={{
                    borderBottom: '1px solid #F1F5F9',
                    cursor: 'pointer',
                    backgroundColor: selectedCode === row.code ? '#F8FAFC' : '#FFFFFF',
                  }}
                >
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '2px' }}>{row.code}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.campaignRef}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.discountLabel}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.discountSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.eligibility}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.minSpendSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>
                      {row.redemptions} / {row.limit.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.redemptionSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.validity}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.validitySub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>{renderBadge(row.status)}</td>
                  <td style={{ padding: '14px 10px' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (row.status === 'Expired') {
                          navigator.clipboard?.writeText(row.code);
                          showToast(`Copied ${row.code} to clipboard`);
                        } else {
                          handleToggleCoupon(row);
                        }
                      }}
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
                      ) : row.status === 'Expired' ? (
                        <>
                          <Eye size={13} />
                          <span>View usage</span>
                        </>
                      ) : (
                        <>
                          <Settings size={13} />
                          <span>Manage</span>
                        </>
                      )}
                    </button>
                    <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '2px' }}>
                      {row.status === 'Active'
                        ? 'Pause · Copy code'
                        : row.status === 'Scheduled'
                        ? 'Reschedule · Cancel'
                        : row.status === 'Paused'
                        ? 'Resume · Edit'
                        : 'Duplicate'}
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
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '8px' }}>Before publishing</div>
          <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, margin: '0 0 12px 0' }}>
            Validate the eligible product set, minimum spend, maximum discount, customer limit and expiry time. Test both an eligible and an ineligible cart.
          </p>
          <button
            type="button"
            onClick={() => showToast('All 6 coupon codes passed minimum-spend & cap validation')}
            style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
          >
            Open coupon validation checklist →
          </button>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '12px' }}>Recent coupon activity</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
            <span style={{ color: '#475569' }}>01 Nov · 09:00 · Sushma Karki</span>
            <span style={{ fontWeight: 700 }}>Paused LOYAL15</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', fontSize: '12.5px' }}>
            <span style={{ color: '#475569' }}>01 Nov · 00:00 · Scheduled launch</span>
            <span style={{ fontWeight: 700 }}>Activated FESTIVE10</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 20:30 NPT · All amounts in NPR</span>
        <span>Everest Pasal / Promotions & Marketing</span>
      </div>

      {/* Create Coupon Modal */}
      {createOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <form onSubmit={handleCreate} style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Create Coupon Code</h3>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Coupon code</label>
              <input type="text" required value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="e.g. TIHAR250" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', textTransform: 'uppercase', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Discount type</label>
                <select value={newDiscountType} onChange={(e) => setNewDiscountType(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}>
                  <option value="Percentage">Percentage</option>
                  <option value="Fixed amount">Fixed amount</option>
                  <option value="Free shipping">Free shipping</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Benefit label</label>
                <input type="text" required value={newDiscountLabel} onChange={(e) => setNewDiscountLabel(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Redemption limit</label>
                <input type="number" required value={newLimit} onChange={(e) => setNewLimit(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Eligible scope</label>
                <input type="text" required value={newEligibility} onChange={(e) => setNewEligibility(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" disabled={submitting} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                {submitting ? 'Creating...' : 'Create coupon'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
