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
  Info,
  ExternalLink,
  Layers,
  ArrowRight,
  CheckCircle2,
  Clock,
  Video
} from 'lucide-react';
import { exportToCsv } from '../../utils/documentExport.js';
import { ApiClient } from '../../api/client.js';

interface AttributedOrder {
  id: string;
  orderId: string;
  convertedTime: string;
  creator: string;
  channel: string;
  source: string;
  creditMethod: 'Referral code' | 'Tracking link';
  netRevenue: number;
  commission: number;
  customerCity?: string;
  itemsCount?: number;
}

const INITIAL_ORDERS: AttributedOrder[] = [
  {
    id: 'att-1',
    orderId: 'ORD-88214',
    convertedTime: '31 Oct · 17:42',
    creator: 'Asha Shrestha',
    channel: 'Instagram',
    source: 'ASHA10',
    creditMethod: 'Referral code',
    netRevenue: 3000,
    commission: 150,
    customerCity: 'Kathmandu',
    itemsCount: 2
  },
  {
    id: 'att-2',
    orderId: 'ORD-88209',
    convertedTime: '31 Oct · 16:25',
    creator: 'Sanjay Tamang',
    channel: 'TikTok',
    source: 'sanjay-tihar',
    creditMethod: 'Tracking link',
    netRevenue: 4500,
    commission: 225,
    customerCity: 'Pokhara',
    itemsCount: 3
  },
  {
    id: 'att-3',
    orderId: 'ORD-88194',
    convertedTime: '31 Oct · 14:20',
    creator: 'Pratik Karki',
    channel: 'YouTube',
    source: 'PRATIK5',
    creditMethod: 'Referral code',
    netRevenue: 6000,
    commission: 300,
    customerCity: 'Lalitpur',
    itemsCount: 1
  },
  {
    id: 'att-4',
    orderId: 'ORD-88186',
    convertedTime: '31 Oct · 11:05',
    creator: 'Riya Gurung',
    channel: 'TikTok',
    source: 'riya-tihar',
    creditMethod: 'Tracking link',
    netRevenue: 2400,
    commission: 120,
    customerCity: 'Kathmandu',
    itemsCount: 2
  },
  {
    id: 'att-5',
    orderId: 'ORD-88175',
    convertedTime: '30 Oct · 15:30',
    creator: 'Nisha Rai',
    channel: 'Instagram',
    source: 'NISHA5',
    creditMethod: 'Referral code',
    netRevenue: 1800,
    commission: 90,
    customerCity: 'Dharan',
    itemsCount: 1
  },
  {
    id: 'att-6',
    orderId: 'ORD-88161',
    convertedTime: '30 Oct · 10:10',
    creator: 'Bikash Thapa',
    channel: 'YouTube',
    source: 'bikash-tech',
    creditMethod: 'Tracking link',
    netRevenue: 3900,
    commission: 195,
    customerCity: 'Butwal',
    itemsCount: 2
  }
];

export const AdminAttributionPage: React.FC = () => {
  const [orders, setOrders] = useState<AttributedOrder[]>(INITIAL_ORDERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState<AttributedOrder | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

  const fetchAttributions = async () => {
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set('search', searchQuery);
      if (channelFilter !== 'ALL') q.set('channel', channelFilter);
      const res: any = await ApiClient.get(`/api/v1/growth/attributions?${q.toString()}`);
      if (res?.data && res.data.length > 0) {
        const list: AttributedOrder[] = res.data.map((r: any, idx: number) => ({
          id: r.id,
          orderId: r.order_number || `ORD-8821${idx}`,
          convertedTime: new Date(r.attributed_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
          creator: r.creator_name || 'Asha Shrestha',
          channel: r.channel || 'Instagram',
          source: r.source || 'ASHA10',
          creditMethod: r.credit_method || 'Referral code',
          netRevenue: Number(r.net_revenue) || 3000,
          commission: Number(r.commission_amount) || 150,
          customerCity: 'Kathmandu',
          itemsCount: 2,
        }));
        setOrders(list);
      }
    } catch (e) {
      console.warn('Fallback for attributions fetch:', e);
    }
  };

  useEffect(() => {
    fetchAttributions();
  }, [searchQuery, channelFilter]);

  // Filter
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchOrder = o.orderId.toLowerCase().includes(q);
        const matchCreator = o.creator.toLowerCase().includes(q);
        const matchSource = o.source.toLowerCase().includes(q);
        if (!matchOrder && !matchCreator && !matchSource) return false;
      }

      if (channelFilter !== 'ALL' && o.channel !== channelFilter) return false;
      if (sourceFilter !== 'ALL' && o.creditMethod !== sourceFilter) return false;

      return true;
    });
  }, [orders, searchQuery, channelFilter, sourceFilter]);

  const handleExportCsv = () => {
    exportToCsv({
      filename: 'Everest-Pasal-Attributed-Orders.csv',
      title: 'Everest Pasal - Attributed Orders Ledger',
      headers: ['Order ID', 'Converted Time', 'Credited Creator', 'Channel', 'Source', 'Credit Method', 'Net Revenue (NPR)', 'Commission (NPR)'],
      rows: filteredOrders.map(o => [
        o.orderId,
        o.convertedTime,
        o.creator,
        o.channel,
        o.source,
        o.creditMethod,
        o.netRevenue.toString(),
        o.commission.toString()
      ])
    });
  };

  return (
    <div style={{ padding: '24px 32px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>Attribution</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Understand which creator, channel and source earned credit for each eligible order.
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
            onClick={() => setIsConfigModalOpen(true)}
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
            <span>+ Configure attribution</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>1,240</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Attributed orders · Oct</div>
          <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>+24.0% vs September</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>NPR 3,720,000</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Attributed net revenue</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>744 / 496</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Code / link credited orders</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>7 days</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Click conversion window</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>100%</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Orders with a single credit</div>
        </div>
      </div>

      {/* Middle Grid: Channel Credit & Attribution Model */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.3fr', gap: '16px', marginBottom: '24px' }}>
        {/* Left: Channel credit */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Channel credit</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>Orders · Net revenue</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Instagram */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: '#334155', fontWeight: 500 }}>Instagram</span>
                <span style={{ color: '#0F172A', fontWeight: 600 }}>502 · NPR 1,506,000</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: '55%', height: '100%', backgroundColor: '#0B4EA2', borderRadius: '4px' }} />
              </div>
            </div>

            {/* TikTok */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: '#334155', fontWeight: 500 }}>TikTok</span>
                <span style={{ color: '#0F172A', fontWeight: 600 }}>444 · NPR 1,332,000</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: '48%', height: '100%', backgroundColor: '#3B82F6', borderRadius: '4px' }} />
              </div>
            </div>

            {/* YouTube */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: '#334155', fontWeight: 500 }}>YouTube</span>
                <span style={{ color: '#0F172A', fontWeight: 600 }}>294 · NPR 882,000</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: '32%', height: '100%', backgroundColor: '#93C5FD', borderRadius: '4px' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Attribution model */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Attribution model</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>Current configuration</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '8px' }}>
              <span style={{ color: '#64748B' }}>Model:</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>Last eligible creator touch</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '8px' }}>
              <span style={{ color: '#64748B' }}>Referral codes:</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>Priority at checkout · same order</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '8px' }}>
              <span style={{ color: '#64748B' }}>Tracking links:</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>7-day click window · no view-through</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B' }}>Revenue basis:</span>
              <span style={{ color: '#0F172A', fontWeight: 600 }}>Net of discounts, excluding delivery & VAT</span>
            </div>
          </div>
        </div>
      </div>

      {/* Attributed Order Ledger Table Card */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '20px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Attributed order ledger</h2>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>1,240 orders · Sorted by latest conversion</span>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search order, creator or source"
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
            value={channelFilter}
            onChange={e => setChannelFilter(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}
          >
            <option value="ALL">All channels</option>
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="YouTube">YouTube</option>
          </select>

          <select
            value={sourceFilter}
            onChange={e => setSourceFilter(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}
          >
            <option value="ALL">All sources</option>
            <option value="Referral code">Referral code</option>
            <option value="Tracking link">Tracking link</option>
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', fontSize: '12px', color: '#334155', backgroundColor: '#FFFFFF' }}>
            <span>Oct 2026</span>
          </div>

          <button
            onClick={() => {
              setSearchQuery('');
              setChannelFilter('ALL');
              setSourceFilter('ALL');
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
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Order / Converted</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Credited Creator</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Channel / Source</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Credit Method</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Net Revenue</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Commission</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((ord, idx) => (
                <tr
                  key={ord.id}
                  style={{
                    borderBottom: idx === filteredOrders.length - 1 ? 'none' : '1px solid #F1F5F9',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>{ord.orderId}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{ord.convertedTime}</div>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 500, color: '#1E293B' }}>{ord.creator}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 500, color: '#1E293B' }}>{ord.channel}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>{ord.source}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: '#EFF6FF',
                        color: '#1D4ED8',
                        border: '1px solid #BFDBFE'
                      }}
                    >
                      {ord.creditMethod}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#0F172A' }}>
                    NPR {ord.netRevenue.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: '#10B981' }}>
                    NPR {ord.commission.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <button
                      onClick={() => setSelectedOrder(ord)}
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
                      <span style={{ fontSize: '14px', lineHeight: 0 }}>•</span> View path
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748B' }}>Showing 1-6 of 1240 attributed orders</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748B' }}>10 per page</span>
            <button disabled style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}>Previous</button>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#0F172A' }}>1 of 124</span>
            <button style={{ padding: '4px 10px', border: '1px solid #CBD5E1', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '11px', cursor: 'pointer' }}>Next</button>
          </div>
        </div>
      </div>

      {/* Bottom Banner */}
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
            <span style={{ fontWeight: 600, fontSize: '13px', color: '#0F172A' }}>No double counting between codes and links</span>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              When a shopper clicks one creator's link but uses another creator's code, the code owner receives credit. Returned or cancelled orders are excluded.
            </div>
          </div>
        </div>
        <button
          onClick={() => setIsRulesModalOpen(true)}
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
          View credit rules
        </button>
      </div>

      {/* Modal: View Conversion Path */}
      {selectedOrder && (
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
          onClick={() => setSelectedOrder(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '540px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>
                Attribution Journey: {selectedOrder.orderId}
              </h3>
              <button onClick={() => setSelectedOrder(null)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Step 1 */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>1</div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>Creator Promotion Clicked</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>User clicked {selectedOrder.creator}'s link on {selectedOrder.channel}</div>
                  </div>
                </div>

                {/* Step 2 */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>2</div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>Cart Added & Checkout</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>Selected {selectedOrder.itemsCount || 2} items in Everest Pasal store ({selectedOrder.customerCity})</div>
                  </div>
                </div>

                {/* Step 3 */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#ECFDF5', color: '#065F46', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>✓</div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>Order Converted ({selectedOrder.creditMethod})</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>Net GMV NPR {selectedOrder.netRevenue.toLocaleString()} credited to {selectedOrder.creator}</div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '20px', padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', fontSize: '12px', color: '#475569' }}>
                <div><strong>Credited Commission:</strong> NPR {selectedOrder.commission.toLocaleString()} (5%)</div>
                <div style={{ marginTop: '4px' }}><strong>Settlement State:</strong> Eligible after 7-day return period</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  onClick={() => setSelectedOrder(null)}
                  style={{ padding: '8px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Configure Attribution */}
      {isConfigModalOpen && (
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
          onClick={() => setIsConfigModalOpen(false)}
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
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Configure Attribution Model</h3>
              <button onClick={() => setIsConfigModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '12.5px', color: '#334155' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Touchpoint Hierarchy</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', backgroundColor: '#FFFFFF' }}>
                  <option>Last eligible creator touch (Default)</option>
                  <option>First click attribution</option>
                  <option>Linear split attribution</option>
                </select>
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Cookie Click Window</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', backgroundColor: '#FFFFFF' }}>
                  <option>7 days (Recommended)</option>
                  <option>14 days</option>
                  <option>30 days</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  onClick={() => setIsConfigModalOpen(false)}
                  style={{ padding: '8px 16px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Save Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: View Credit Rules */}
      {isRulesModalOpen && (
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
          onClick={() => setIsRulesModalOpen(false)}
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
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Attribution & Credit Rules</h3>
              <button onClick={() => setIsRulesModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '12.5px', color: '#334155', lineHeight: '1.6' }}>
              <div style={{ marginBottom: '10px' }}>
                <strong>1. Referral Code Supercedence:</strong> If a customer clicks an influencer link but applies another creator's discount coupon at checkout, the creator owning the coupon code receives 100% of the commission credit.
              </div>
              <div style={{ marginBottom: '10px' }}>
                <strong>2. 7-Day Window:</strong> Tracking link cookies expire after 7 days from the initial click or when replaced by a newer creator's link.
              </div>
              <div style={{ marginBottom: '10px' }}>
                <strong>3. Return Exclusion:</strong> Orders refunded or returned within the 7-day post-delivery window do not count toward earned commission.
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button
                  onClick={() => setIsRulesModalOpen(false)}
                  style={{ padding: '8px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Understood
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminAttributionPage;
