// ==============================================================================
// EVEREST PASAL - VENDOR SUBSCRIPTION & MARKETPLACE PLAN
// Connected to /api/v1/vendor/subscription (PostgreSQL 18 persistent plan state)
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { CreditCard, CheckCircle2, Download } from 'lucide-react';

export const VendorSubscriptionPage: React.FC = () => {
  const [currentTier, setCurrentTier] = useState<'STARTER' | 'GROWTH' | 'ENTERPRISE'>('GROWTH');
  const [validUntil, setValidUntil] = useState<string>('2083 Ashoj 15 (October 1, 2026)');
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    ApiClient.get<any>('/api/v1/vendor/subscription')
      .then((res: any) => {
        const plan = res?.data || res;
        if (plan?.currentTier) setCurrentTier(plan.currentTier);
        if (plan?.validUntil) setValidUntil(plan.validUntil);
      })
      .catch(() => {});
  }, []);

  const handleSwitchPlan = async (tier: 'STARTER' | 'GROWTH' | 'ENTERPRISE') => {
    try {
      setSaving(true);
      const res = await ApiClient.post<any>('/api/v1/vendor/subscription/switch', { tier });
      const plan = res?.data || res;
      setCurrentTier(plan?.currentTier || tier);
      setSuccessMsg(
        `Your merchant plan has been updated to ${
          tier === 'STARTER' ? 'Starter Artisan' : tier === 'GROWTH' ? 'Growth Merchant' : 'Enterprise Hub'
        } and persisted to PostgreSQL.`
      );
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setSuccessMsg(err?.message || 'Failed to switch plan');
    } finally {
      setSaving(false);
    }
  };

  const handleExportStatement = () => {
    openExportDialog({
      filename: 'Everest-Pasal-Merchant-Subscription-Statement',
      title: 'Merchant Subscription & Commission Entitlements',
      headers: ['Plan Tier', 'Monthly Fee (NPR)', 'Marketplace Take Rate', 'Payout Cycle', 'Status'],
      rows: [
        ['Starter Artisan', 1499, '5.0%', 'Standard (T+3)', currentTier === 'STARTER' ? 'ACTIVE' : 'Available'],
        ['Growth Merchant', 4999, '3.5%', 'Fast Next-Day (T+1)', currentTier === 'GROWTH' ? 'ACTIVE' : 'Available'],
        ['Enterprise Hub', 14999, '2.0%', 'Same-Day Instant', currentTier === 'ENTERPRISE' ? 'ACTIVE' : 'Available'],
      ],
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#04382c', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <CreditCard size={22} color="#0B4EA2" /> Merchant Subscription & Tier
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', marginBottom: 0 }}>
            Everest Pasal marketplace tier, platform commission rates, and API quotas
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleExportStatement}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Download size={15} /> Export Plan Invoice
        </button>
      </div>

      {successMsg && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={18} color="#059669" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Current Active Plan Card */}
      <div
        className="card"
        style={{
          padding: '24px',
          background: 'linear-gradient(135deg, #0B4EA2 0%, #1E3A8A 100%)',
          color: '#ffffff',
          borderRadius: '12px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span style={{ backgroundColor: '#10b981', color: '#ffffff', fontSize: '11px', fontWeight: 800, padding: '4px 10px', borderRadius: '20px' }}>
              CURRENT ACTIVE PLAN
            </span>
            <h2 style={{ fontSize: '24px', fontWeight: 800, marginTop: '8px', color: '#ffffff', marginBottom: '4px' }}>
              {currentTier === 'STARTER' ? 'Starter Artisan Tier' : currentTier === 'GROWTH' ? 'Growth Merchant Tier' : 'Enterprise Hub Tier'}
            </h2>
            <p style={{ fontSize: '13px', color: '#bfdbfe', margin: 0 }}>
              Valid until <strong>{validUntil}</strong> • Auto-renew active
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '28px', fontWeight: 800 }}>
              {currentTier === 'STARTER' ? 'NPR 1,499' : currentTier === 'GROWTH' ? 'NPR 4,999' : 'NPR 14,999'}
              <span style={{ fontSize: '14px', fontWeight: 400 }}>/month</span>
            </div>
            <div style={{ fontSize: '12px', color: '#bfdbfe' }}>
              Marketplace Take Rate: <strong>{currentTier === 'STARTER' ? '5.0%' : currentTier === 'GROWTH' ? '3.5%' : '2.0%'}</strong>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.2)', fontSize: '13px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={14} color="#6EE7B7" /> Unlimited Products & SKUs</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={14} color="#6EE7B7" /> Multi-Branch POS Billing</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={14} color="#6EE7B7" /> Real-time Inventory Ledger</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={14} color="#6EE7B7" /> Automated VAT Invoicing</div>
        </div>
      </div>

      {/* Plan Comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: currentTier === 'STARTER' ? '2px solid #0B4EA2' : '1px solid #E2E8F0' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Starter Artisan</h3>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#0B4EA2', margin: '8px 0' }}>NPR 1,499<span style={{ fontSize: '12px', color: '#64748b' }}>/mo</span></div>
            <ul style={{ fontSize: '13px', color: '#475569', lineHeight: '1.8', paddingLeft: '20px' }}>
              <li>Up to 50 active products</li>
              <li>1 Branch POS Terminal</li>
              <li>Standard Escrow Payouts (T+3)</li>
              <li>5.0% Marketplace Commission</li>
            </ul>
          </div>
          <button
            type="button"
            className={`btn ${currentTier === 'STARTER' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ marginTop: '16px', backgroundColor: currentTier === 'STARTER' ? '#0B4EA2' : undefined }}
            disabled={currentTier === 'STARTER' || saving}
            onClick={() => handleSwitchPlan('STARTER')}
          >
            {currentTier === 'STARTER' ? 'Current Plan' : 'Switch to Starter'}
          </button>
        </div>

        <div className="card" style={{ padding: '20px', border: currentTier === 'GROWTH' ? '2px solid #059669' : '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span className="badge badge-success">Recommended</span>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>Growth Merchant</h3>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#04382c', margin: '8px 0' }}>NPR 4,999<span style={{ fontSize: '12px', color: '#64748b' }}>/mo</span></div>
            <ul style={{ fontSize: '13px', color: '#475569', lineHeight: '1.8', paddingLeft: '20px' }}>
              <li>Unlimited Products & SKUs</li>
              <li>Up to 5 Branch POS Outlets</li>
              <li>Fast Next-Day Payouts (T+1)</li>
              <li>3.5% Marketplace Commission</li>
            </ul>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: '16px', backgroundColor: currentTier === 'GROWTH' ? '#04382c' : '#0B4EA2' }}
            disabled={currentTier === 'GROWTH' || saving}
            onClick={() => handleSwitchPlan('GROWTH')}
          >
            {currentTier === 'GROWTH' ? 'Current Plan' : 'Switch to Growth'}
          </button>
        </div>

        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: currentTier === 'ENTERPRISE' ? '2px solid #0B4EA2' : '1px solid #E2E8F0' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Enterprise Hub</h3>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#0B4EA2', margin: '8px 0' }}>NPR 14,999<span style={{ fontSize: '12px', color: '#64748b' }}>/mo</span></div>
            <ul style={{ fontSize: '13px', color: '#475569', lineHeight: '1.8', paddingLeft: '20px' }}>
              <li>Custom Multi-Warehouse Routing</li>
              <li>Unlimited Branches & Staff</li>
              <li>Same-Day Instant Settlements</li>
              <li>2.0% Marketplace Commission</li>
            </ul>
          </div>
          <button
            type="button"
            className={`btn ${currentTier === 'ENTERPRISE' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ marginTop: '16px', backgroundColor: currentTier === 'ENTERPRISE' ? '#0B4EA2' : undefined }}
            disabled={currentTier === 'ENTERPRISE' || saving}
            onClick={() => handleSwitchPlan('ENTERPRISE')}
          >
            {currentTier === 'ENTERPRISE' ? 'Current Plan' : 'Upgrade to Enterprise'}
          </button>
        </div>
      </div>
    </div>
  );
};
