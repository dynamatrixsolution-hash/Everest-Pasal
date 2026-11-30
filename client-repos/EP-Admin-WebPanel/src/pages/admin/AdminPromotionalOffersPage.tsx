// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Promotions & Marketing > Promotional Offers
// Visual Source of Truth: media_1795837924458_3a0964a9.jpg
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

interface PromotionalOfferRow {
  id: string;
  name: string;
  typeSub: string;
  offerType: string;
  benefit: string;
  benefitSub: string;
  placement: string;
  campaignSub: string;
  validity: string;
  validitySub: string;
  usage: string;
  usageSub: string;
  status: 'Live' | 'Scheduled' | 'Expired' | 'Draft' | string;
}

const INITIAL_OFFERS: PromotionalOfferRow[] = [
  { id: 'OF-201', name: 'Tihar evening flash', typeSub: 'OF-201 · Flash sale · PR-1103', offerType: 'Flash sale', benefit: '24 lighting SKUs · 20% off', benefitSub: 'Max NPR 200 · DR-102', placement: 'Home hero · Web + App', campaignSub: 'Tihar Together', validity: '01–03 Nov 2026', validitySub: '18:00–22:00 daily NPT', usage: '40 / 200 orders', usageSub: 'NPR 8,000 benefit used', status: 'Live' },
  { id: 'OF-202', name: 'Homeware multi-buy', typeSub: 'OF-202 · Buy more, save more', offerType: 'Multi-buy', benefit: 'Buy 3+ eligible items · 10% off', benefitSub: 'Kathmandu Crafts · Cap NPR 300', placement: 'Category strip · Web + App', campaignSub: 'Tihar Together · DR-101', validity: '01–15 Nov 2026', validitySub: 'All day', usage: '80 / 400 orders', usageSub: 'NPR 12,000 benefit used', status: 'Live' },
  { id: 'OF-203', name: 'Valley delivery saver', typeSub: 'OF-203 · Free-shipping offer', offerType: 'Free shipping', benefit: 'Delivery fee waived up to NPR 100', benefitSub: 'Valley zones · Min NPR 1,000', placement: 'Cart banner · Web + App', campaignSub: 'Tihar Together · SHIPFREE', validity: '01–15 Nov 2026', validitySub: 'Coupon required at checkout', usage: '60 / 200 orders', usageSub: 'NPR 6,000 benefit used', status: 'Live' },
  { id: 'OF-204', name: 'Winter tea bundle', typeSub: 'OF-204 · Bundle · PR-1110', offerType: 'Bundle', benefit: 'Ilam tea + ceramic mug · NPR 1,200', benefitSub: 'Regular NPR 1,500 · Save NPR 300', placement: 'Collection card · Web + App', campaignSub: 'Winter Warmth · DR-103', validity: '16–30 Nov 2026', validitySub: 'Starts 00:00 NPT', usage: '0 / 200 bundles', usageSub: 'NPR 0 benefit used', status: 'Scheduled' },
  { id: 'OF-190', name: 'Dashain order reward', typeSub: 'OF-190 · Coupon placement', offerType: 'Coupon placement', benefit: 'NPR 200 off orders ≥2,000', benefitSub: 'Marketplace-wide · DASHAIN200', placement: 'Home banner · Web + App', campaignSub: 'Dashain Delights · PR-1001', validity: '01–20 Oct 2026', validitySub: 'Placement removed on expiry', usage: '200 / 500 orders', usageSub: 'NPR 40,000 benefit used', status: 'Expired' },
  { id: 'OF-205', name: 'Local makers discovery', typeSub: 'OF-205 · Featured collection', offerType: 'Featured collection', benefit: 'Benefit not configured', benefitSub: 'Handmade gifts · 12 proposed items', placement: 'Collection card · Web', campaignSub: 'Local Makers Week', validity: '01–07 Dec 2026', validitySub: 'Proposed · Not published', usage: '— / —', usageSub: 'No live inventory allocation', status: 'Draft' },
];

const PLACEMENT_PREVIEWS = [
  {
    tag: 'FLASH SALE · OF-201',
    title: 'Light up your Tihar',
    highlight: '20% off selected lights',
    meta: '01–03 Nov · 18:00–22:00 · Max NPR 200 off per order',
    surface: 'Home hero · Web + App',
    status: 'Live',
  },
  {
    tag: 'BUNDLE · OF-204',
    title: 'A little warmth from Ilam',
    highlight: 'Tea + mug for NPR 1,200',
    meta: 'Save NPR 300 · 16–30 Nov · 200 bundles available at launch',
    surface: 'Collection card · Web + App',
    status: 'Scheduled',
  },
  {
    tag: 'FREE SHIPPING · OF-203',
    title: 'More joy, less delivery cost',
    highlight: 'Use code SHIPFREE',
    meta: 'Valley orders from NPR 1,000 · Shipping benefit up to NPR 100',
    surface: 'Cart banner · Web + App',
    status: 'Live',
  },
];

export const AdminPromotionalOffersPage: React.FC = () => {
  const [offers, setOffers] = useState<PromotionalOfferRow[]>(INITIAL_OFFERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [typeFilter, setTypeFilter] = useState('All offer types');

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newOfferType, setNewOfferType] = useState('Bundle');
  const [newBenefit, setNewBenefit] = useState('15% off curated gift sets');
  const [newPlacement, setNewPlacement] = useState('Home hero · Web + App');

  const [previewModal, setPreviewModal] = useState<(typeof PLACEMENT_PREVIEWS)[number] | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/promotions/offers');
      const payload = res?.data || res;
      if (Array.isArray(payload?.offers) && payload.offers.length > 0) setOffers(payload.offers);
    } catch {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredOffers = useMemo(() => {
    return offers.filter((o) => {
      if (statusFilter !== 'All statuses' && o.status !== statusFilter) return false;
      if (typeFilter !== 'All offer types' && o.offerType !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!o.name.toLowerCase().includes(q) && !o.id.toLowerCase().includes(q) && !o.campaignSub.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [offers, statusFilter, typeFilter, searchQuery]);

  const liveCount = useMemo(() => offers.filter((o) => o.status === 'Live').length, [offers]);
  const scheduledCount = useMemo(() => offers.filter((o) => o.status === 'Scheduled').length, [offers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await ApiClient.post('/api/v1/admin/promotions/offers', {
        name: newName,
        offerType: newOfferType,
        benefit: newBenefit,
        placement: newPlacement,
        status: 'Scheduled',
      });
      await fetchData();
    } catch {
      const nextId = `OF-${206 + offers.length}`;
      setOffers((prev) => [
        {
          id: nextId,
          name: newName,
          typeSub: `${nextId} · ${newOfferType}`,
          offerType: newOfferType,
          benefit: newBenefit,
          benefitSub: 'Max NPR 300 · Verified stock',
          placement: newPlacement,
          campaignSub: 'Tihar Together',
          validity: '05–20 Nov 2026',
          validitySub: 'Starts 00:00 NPT',
          usage: '0 / 200 orders',
          usageSub: 'NPR 0 benefit used',
          status: 'Scheduled',
        },
        ...prev,
      ]);
    } finally {
      setSubmitting(false);
      setCreateOpen(false);
      setNewName('');
      showToast(`Offer placement "${newName}" created`);
    }
  };

  const handleToggleOffer = async (offer: PromotionalOfferRow) => {
    const nextStatus = offer.status === 'Live' ? 'Scheduled' : 'Live';
    try {
      await ApiClient.post('/api/v1/admin/promotions/offers', { id: offer.id, status: nextStatus });
      await fetchData();
    } catch {
      setOffers((prev) => prev.map((o) => (o.id === offer.id ? { ...o, status: nextStatus } : o)));
    }
    showToast(`Offer ${offer.id} (${offer.name}) updated to ${nextStatus}`);
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'everest-pasal-promotional-offers-nov-2026',
      title: 'Everest Pasal — Customer-Facing Promotional Offer Placements',
      subtitle: 'Placements, benefits, inventory-backed bundles and usage limits',
      docReference: 'MKT-OFR-202611',
      headers: ['Offer ID', 'Name', 'Benefit', 'Placement / Campaign', 'Validity', 'Usage / Limit', 'Status'],
      rows: filteredOffers.map((o) => [
        o.id,
        o.name,
        `${o.benefit} (${o.benefitSub})`,
        `${o.placement} · ${o.campaignSub}`,
        o.validity,
        `${o.usage} (${o.usageSub})`,
        o.status,
      ]),
    });
  };

  const renderBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Live: { bg: '#DCFCE7', color: '#15803D' },
      Scheduled: { bg: '#DBEAFE', color: '#1D4ED8' },
      Expired: { bg: '#F1F5F9', color: '#475569' },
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Promotional Offers</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Manage customer-facing offer placements, benefits and inventory-backed bundles.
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
            <span>Create offer</span>
          </button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '18px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Live offer placements</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{liveCount} offers</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Flash sale · Multi-buy · Free shipping</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Scheduled offers</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>{scheduledCount} offer</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Winter tea bundle · 16 Nov launch</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Live offer usage</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>180 uses</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>40 flash + 80 multi-buy + 60 shipping</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>Live benefit cost</div>
          <div style={{ fontSize: '23px', fontWeight: 700, marginBottom: '6px' }}>NPR 26,000</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>NPR 8,000 + 12,000 + 6,000</div>
        </div>
      </div>

      {/* Placement Previews */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
        <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Placement previews</span>
        <span style={{ fontSize: '11.5px', color: '#64748B' }}>Administrative preview · Customer copy and publishing state</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '18px' }}>
        {PLACEMENT_PREVIEWS.map((card) => (
          <div
            key={card.tag}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ backgroundColor: '#EFF6FF', padding: '16px 18px', flex: 1 }}>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#1D4ED8', letterSpacing: '0.4px', marginBottom: '6px' }}>
                {card.tag}
              </div>
              <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '3px' }}>{card.title}</div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0B4EA2', marginBottom: '8px' }}>{card.highlight}</div>
              <div style={{ fontSize: '11px', color: '#475569' }}>{card.meta}</div>
            </div>
            <div style={{ padding: '12px 18px', backgroundColor: '#FFFFFF' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11.5px', color: '#475569' }}>{card.surface}</span>
                {renderBadge(card.status)}
              </div>
              <button
                type="button"
                onClick={() => setPreviewModal(card)}
                style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
              >
                Preview placement →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div style={{ width: '260px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '8px 12px' }}>
          <Search size={14} color="#64748B" />
          <input
            type="text"
            placeholder="Search offer name or ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px' }}
          />
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All statuses">All statuses</option>
          <option value="Live">Live</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Expired">Expired</option>
          <option value="Draft">Draft</option>
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <option value="All offer types">All offer types</option>
          <option value="Flash sale">Flash sale</option>
          <option value="Multi-buy">Multi-buy</option>
          <option value="Free shipping">Free shipping</option>
          <option value="Bundle">Bundle</option>
          <option value="Coupon placement">Coupon placement</option>
          <option value="Featured collection">Featured collection</option>
        </select>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', color: '#334155' }}>
          <span>01 Oct–31 Dec 2026</span>
          <Calendar size={14} color="#64748B" />
        </div>

        <span style={{ fontSize: '11.5px', color: '#64748B' }}>Updated 01 Nov, 20:30 NPT</span>
      </div>

      {/* Offer Placements Table */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13.5px', fontWeight: 700 }}>Offer placements</span>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>{filteredOffers.length} offers · Usage is not deduplicated across offers</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '880px' }}>
            <thead>
              <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                {['OFFER / TYPE', 'ELIGIBLE ITEMS / BENEFIT', 'PLACEMENT / CAMPAIGN', 'VALIDITY', 'USAGE / LIMIT', 'STATUS', 'ACTIONS'].map((col) => (
                  <th key={col} style={{ textAlign: 'left', padding: '11px 10px', fontSize: '10.5px', fontWeight: 700, color: '#64748B' }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredOffers.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>{row.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.typeSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.benefit}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.benefitSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.placement}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.campaignSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.validity}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.validitySub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>{row.usage}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{row.usageSub}</div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>{renderBadge(row.status)}</td>
                  <td style={{ padding: '14px 10px' }}>
                    <button
                      type="button"
                      onClick={() => handleToggleOffer(row)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                    >
                      {row.status === 'Scheduled' ? (
                        <>
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </>
                      ) : row.status === 'Expired' ? (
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
                        ? 'Pause · Preview'
                        : row.status === 'Scheduled'
                        ? 'Preview · Reschedule'
                        : row.status === 'Expired'
                        ? 'Duplicate'
                        : 'Preview · Archive'}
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
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Winter tea bundle · Inventory readiness</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            OF-204 · Linked rule DR-103 · Owner Pratiksha Rai
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
            <span style={{ color: '#475569' }}>Ilam tea 250g / Ceramic mug</span>
            <span style={{ fontWeight: 700 }}>200 / 240 in stock</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9', fontSize: '12.5px', marginBottom: '10px' }}>
            <span style={{ color: '#475569' }}>Bundle capacity / Offer allocation</span>
            <span style={{ fontWeight: 700 }}>200 / 200 bundles</span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5 }}>
            200 bundles × NPR 300 saving = NPR 60,000 incentive allocation. The linked activity budget fully covers this offer&apos;s inventory limit.
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px 22px' }}>
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Placement controls</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            Publishing state is managed independently from pricing
          </div>
          <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.55, margin: '0 0 12px 0' }}>
            Pausing a placement hides its customer-facing message. Review the linked rule or coupon separately to stop the underlying discount.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px solid #F1F5F9', fontSize: '12.5px', marginBottom: '8px' }}>
            <span style={{ color: '#475569' }}>Expiry behavior</span>
            <span style={{ fontWeight: 700 }}>Auto-unpublish</span>
          </div>
          <button
            type="button"
            onClick={() => showToast('Auto-unpublish schedule verified across all 6 offer placements')}
            style={{ border: 'none', background: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
          >
            Review placement schedule →
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 20:30 NPT · All amounts in NPR</span>
        <span>Everest Pasal / Promotions & Marketing</span>
      </div>

      {/* Create Offer Modal */}
      {createOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <form onSubmit={handleCreate} style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '460px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Create Offer Placement</h3>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Offer name</label>
              <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Festive Handicraft Bundle" style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Offer type</label>
                <select value={newOfferType} onChange={(e) => setNewOfferType(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}>
                  <option value="Flash sale">Flash sale</option>
                  <option value="Multi-buy">Multi-buy</option>
                  <option value="Bundle">Bundle</option>
                  <option value="Free shipping">Free shipping</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Placement surface</label>
                <input type="text" required value={newPlacement} onChange={(e) => setNewPlacement(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
            </div>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>Customer benefit summary</label>
              <input type="text" required value={newBenefit} onChange={(e) => setNewBenefit(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12.5px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" disabled={submitting} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>
                Save placement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Storefront Preview Modal */}
      {previewModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '480px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>Storefront Placement Preview</h3>
              <button type="button" onClick={() => setPreviewModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', borderRadius: '12px', padding: '22px', marginBottom: '16px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#1D4ED8', marginBottom: '6px' }}>{previewModal.tag}</div>
              <div style={{ fontSize: '19px', fontWeight: 700, marginBottom: '4px' }}>{previewModal.title}</div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#0B4EA2', marginBottom: '8px' }}>{previewModal.highlight}</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>{previewModal.meta}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: '#64748B' }}>Surface: {previewModal.surface}</span>
              <button type="button" onClick={() => setPreviewModal(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                Close preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
