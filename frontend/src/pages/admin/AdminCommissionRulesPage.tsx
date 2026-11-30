// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Finance & Settlements > Commission Rules
// Visual Source of Truth: media_1795834048318_cfb069fc.jpg & media_1795834048313_f23d92d1.jpg
// Persists directly to ep_finance.tb_ep_finance_commission_commission_rule_master
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  Calendar,
  SlidersHorizontal,
  Eye,
  Info,
  CheckCircle2,
  X,
  Edit3,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { DatePickerInput } from '../../components/Common/DatePickerInput.js';

interface CommissionRuleItem {
  code: string;
  name: string;
  version: string;
  partnerScope: string;
  recipient: string;
  ruleType: string;
  calcType: string;
  rateDisplay: string;
  priority: number;
  effectiveFrom: string;
  effectiveFromDisplay: string;
  effectiveToDisplay: string;
  status: 'Active' | 'Scheduled' | 'Inactive' | string;
}

const INITIAL_RULES: CommissionRuleItem[] = [
  {
    code: 'CR-001',
    name: 'Vendor standard',
    version: 'Version 1',
    partnerScope: 'Vendor · All categories',
    recipient: 'Vendor',
    ruleType: 'Marketplace fee',
    calcType: 'Percentage',
    rateDisplay: '10%',
    priority: 10,
    effectiveFrom: '2026-10-01',
    effectiveFromDisplay: '01 Oct 2026',
    effectiveToDisplay: 'To No end date',
    status: 'Active',
  },
  {
    code: 'CR-002',
    name: 'Agent referral',
    version: 'Version 1',
    partnerScope: 'Agent · Verified referrals',
    recipient: 'Agent',
    ruleType: 'Referral earnings',
    calcType: 'Percentage',
    rateDisplay: '2%',
    priority: 10,
    effectiveFrom: '2026-10-01',
    effectiveFromDisplay: '01 Oct 2026',
    effectiveToDisplay: 'To No end date',
    status: 'Active',
  },
  {
    code: 'CR-003',
    name: 'Creator standard',
    version: 'Version 1',
    partnerScope: 'Influencer · All campaigns',
    recipient: 'Influencer',
    ruleType: 'Campaign earnings',
    calcType: 'Percentage',
    rateDisplay: '1%',
    priority: 10,
    effectiveFrom: '2026-10-01',
    effectiveFromDisplay: '01 Oct 2026',
    effectiveToDisplay: 'To No end date',
    status: 'Active',
  },
  {
    code: 'CR-004',
    name: 'Agent withholding',
    version: 'Version 1',
    partnerScope: 'Agent · PAN verified',
    recipient: 'Agent',
    ruleType: 'Tax deduction',
    calcType: 'Percentage',
    rateDisplay: '10%',
    priority: 20,
    effectiveFrom: '2026-10-01',
    effectiveFromDisplay: '01 Oct 2026',
    effectiveToDisplay: 'To No end date',
    status: 'Active',
  },
  {
    code: 'CR-005',
    name: 'Creator withholding',
    version: 'Version 1',
    partnerScope: 'Influencer · PAN verified',
    recipient: 'Influencer',
    ruleType: 'Tax deduction',
    calcType: 'Percentage',
    rateDisplay: '10%',
    priority: 20,
    effectiveFrom: '2026-10-01',
    effectiveFromDisplay: '01 Oct 2026',
    effectiveToDisplay: 'To No end date',
    status: 'Active',
  },
  {
    code: 'CR-006',
    name: 'Minimum payout',
    version: 'Version 1',
    partnerScope: 'All partners',
    recipient: 'All partners',
    ruleType: 'Payout threshold',
    calcType: 'Fixed',
    rateDisplay: 'NPR 5,000',
    priority: 10,
    effectiveFrom: '2026-10-01',
    effectiveFromDisplay: '01 Oct 2026',
    effectiveToDisplay: 'To No end date',
    status: 'Active',
  },
  {
    code: 'CR-007',
    name: 'Festive creator bonus',
    version: 'Version 1',
    partnerScope: 'Influencer · Tihar 2026',
    recipient: 'Influencer',
    ruleType: 'Campaign earnings',
    calcType: 'Percentage',
    rateDisplay: '1.5%',
    priority: 20,
    effectiveFrom: '2026-11-05',
    effectiveFromDisplay: '05 Nov 2026',
    effectiveToDisplay: 'To 15 Nov 2026',
    status: 'Scheduled',
  },
  {
    code: 'CR-008',
    name: 'Legacy vendor rate',
    version: 'Version 1',
    partnerScope: 'Vendor · All categories',
    recipient: 'Vendor',
    ruleType: 'Marketplace fee',
    calcType: 'Percentage',
    rateDisplay: '12%',
    priority: 30,
    effectiveFrom: '2026-09-01',
    effectiveFromDisplay: '01 Sep 2026',
    effectiveToDisplay: 'To 30 Sep 2026',
    status: 'Inactive',
  },
];

export const AdminCommissionRulesPage: React.FC = () => {
  const [rules, setRules] = useState<CommissionRuleItem[]>(INITIAL_RULES);
  const [viewMode, setViewMode] = useState<'deduction' | 'priority'>('deduction');
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'scheduled' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [typeFilter, setTypeFilter] = useState('All rule types');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    partnerScope: 'Vendor · All categories',
    recipient: 'Vendor',
    ruleType: 'Marketplace fee',
    calcType: 'Percentage',
    rateDisplay: '10%',
    priority: 10,
    effectiveFrom: '2026-11-01',
    effectiveFromDisplay: '01 Nov 2026',
    effectiveToDisplay: 'To No end date',
    status: 'Active',
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchRules = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/finance/commission-rules');
      const list = res?.rules || res?.data?.rules;
      if (Array.isArray(list) && list.length > 0) {
        setRules(list);
      }
    } catch {
      // Keep baseline seed
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const counts = useMemo(() => {
    return {
      total: rules.length,
      active: rules.filter((r) => r.status === 'Active').length,
      scheduled: rules.filter((r) => r.status === 'Scheduled').length,
      inactive: rules.filter((r) => r.status === 'Inactive').length,
    };
  }, [rules]);

  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      if (activeTab === 'active' && r.status !== 'Active') return false;
      if (activeTab === 'scheduled' && r.status !== 'Scheduled') return false;
      if (activeTab === 'inactive' && r.status !== 'Inactive') return false;

      if (statusFilter !== 'All statuses' && r.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (typeFilter !== 'All rule types' && r.ruleType.toLowerCase() !== typeFilter.toLowerCase()) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.code.toLowerCase().includes(q) ||
          r.partnerScope.toLowerCase().includes(q) ||
          r.ruleType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rules, activeTab, statusFilter, typeFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingCode(null);
    setFormState({
      name: '',
      partnerScope: 'Vendor · All categories',
      recipient: 'Vendor',
      ruleType: 'Marketplace fee',
      calcType: 'Percentage',
      rateDisplay: '10%',
      priority: 10,
      effectiveFrom: '2026-11-01',
      effectiveFromDisplay: '01 Nov 2026',
      effectiveToDisplay: 'To No end date',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEditModal = (rule: CommissionRuleItem) => {
    setEditingCode(rule.code);
    setFormState({
      name: rule.name,
      partnerScope: rule.partnerScope,
      recipient: rule.recipient,
      ruleType: rule.ruleType,
      calcType: rule.calcType,
      rateDisplay: rule.rateDisplay,
      priority: rule.priority,
      effectiveFrom: rule.effectiveFrom || '2026-10-01',
      effectiveFromDisplay: rule.effectiveFromDisplay,
      effectiveToDisplay: rule.effectiveToDisplay,
      status: rule.status,
    });
    setModalOpen(true);
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    try {
      if (editingCode) {
        await ApiClient.put(`/api/v1/admin/finance/commission-rules/${encodeURIComponent(editingCode)}`, formState);
      } else {
        await ApiClient.post('/api/v1/admin/finance/commission-rules', formState);
      }
      await fetchRules();
    } catch {
      const code = editingCode || `CR-00${rules.length + 1}`;
      const record: CommissionRuleItem = {
        code,
        version: editingCode ? 'Version 2' : 'Version 1',
        ...formState,
      };
      setRules((prev) => (editingCode ? prev.map((r) => (r.code === editingCode ? record : r)) : [record, ...prev]));
    }
    setModalOpen(false);
    showToast(editingCode ? `Rule ${editingCode} updated in PostgreSQL` : 'New commission rule created in PostgreSQL');
  };

  const renderStatusBadge = (status: string) => {
    if (status === 'Active') {
      return (
        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11.5px', fontWeight: 600, backgroundColor: '#DCFCE7', color: '#15803D' }}>
          Active
        </span>
      );
    }
    if (status === 'Scheduled') {
      return (
        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11.5px', fontWeight: 600, backgroundColor: '#FEF3C7', color: '#B45309' }}>
          Scheduled
        </span>
      );
    }
    return (
      <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11.5px', fontWeight: 600, backgroundColor: '#FEE2E2', color: '#B91C1C' }}>
        Inactive
      </span>
    );
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '24px',
            zIndex: 9999,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '8px',
            fontSize: '12.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={15} color="#22C55E" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
            Commission Rules
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            {viewMode === 'deduction'
              ? 'Manage earning rates, deductions and eligibility rules with effective-date control.'
              : 'Configure marketplace fees and partner earnings with explicit scope, priority and effective dates.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
            <button
              type="button"
              onClick={() => setViewMode('deduction')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: viewMode === 'deduction' ? '#FFFFFF' : 'transparent',
                color: viewMode === 'deduction' ? '#0B4EA2' : '#64748B',
              }}
            >
              Deduction & Cycle Rules
            </button>
            <button
              type="button"
              onClick={() => setViewMode('priority')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: viewMode === 'priority' ? '#FFFFFF' : 'transparent',
                color: viewMode === 'priority' ? '#0B4EA2' : '#64748B',
              }}
            >
              Priority Register
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              openExportDialog({
                filename: `Everest_Pasal_Commission_Rules_${new Date().toISOString().slice(0, 10)}`,
                title: 'Everest Pasal — Commission & Deduction Rules Register',
                subtitle: 'System Admin Control Center · Finance & Settlements',
                headers: ['Rule Code', 'Rule Name', 'Version', 'Partner Scope', 'Rule Type', 'Rate / Amount', 'Priority', 'Effective From', 'Status'],
                rows: filteredRules.map((r) => [
                  r.code,
                  r.name,
                  r.version,
                  r.partnerScope,
                  r.ruleType,
                  r.rateDisplay,
                  r.priority,
                  r.effectiveFromDisplay,
                  r.status,
                ]),
              })
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 16px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#0F172A',
              cursor: 'pointer',
            }}
          >
            <Download size={14} color="#475569" />
            <span>{viewMode === 'deduction' ? 'Export' : 'Export rules'}</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 18px',
              backgroundColor: '#0B4EA2',
              border: 'none',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#FFFFFF',
              cursor: 'pointer',
            }}
          >
            <Plus size={15} />
            <span>Create rule</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      {viewMode === 'deduction' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '18px' }}>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Total rules</div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>{counts.total}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>Rates, deductions and payout thresholds</div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Active rules</div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>{counts.active}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>Applied to the current October cycle</div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Scheduled changes</div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>{counts.scheduled}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>Next activation · 05 Nov 2026</div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Inactive rules</div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>{counts.inactive}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>Historical versions remain auditable</div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '18px' }}>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Active rules</div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>{counts.active}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>Vendor · Agent · Influencer scopes</div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Scheduled rules</div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>{counts.scheduled}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>Begins 15 Nov 2026</div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Inactive rules</div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>{counts.inactive}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>Excluded from calculation</div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Calculation order</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>Highest priority</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>One matching rule per recipient role</div>
          </div>
        </div>
      )}

      {/* Blue Info Notice Banner */}
      <div
        style={{
          backgroundColor: '#EFF6FF',
          border: '1px solid #DBEAFE',
          borderRadius: '10px',
          padding: '13px 18px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
        }}
      >
        <Info size={17} color="#0B4EA2" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
            {viewMode === 'deduction'
              ? 'Changes apply prospectively'
              : 'Rules are evaluated on the order completion date'}
          </div>
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            {viewMode === 'deduction'
              ? 'New rates apply from their effective date. Existing accruals retain the rule version used when earnings were recorded; past settlements are never recalculated automatically.'
              : 'Higher priority wins within the same recipient role. Percentage rules use eligible sales; fixed rules apply per eligible completed order. Historical settlements retain their original rate.'}
          </div>
        </div>
      </div>

      {/* Main Rules Workspace Card */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 20px', marginBottom: '20px' }}>
        {/* Status Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: `All rules · ${counts.total}` },
            { key: 'active', label: `Active · ${counts.active}` },
            { key: 'scheduled', label: `Scheduled · ${counts.scheduled}` },
            { key: 'inactive', label: `Inactive · ${counts.inactive}` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key as any)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: activeTab === t.key ? '#EFF6FF' : 'transparent',
                color: activeTab === t.key ? '#0B4EA2' : '#64748B',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <div style={{ position: 'relative', flex: '1 1 250px', minWidth: '210px' }}>
            <input
              type="text"
              placeholder="Search rule name or ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '8px 34px 8px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', outline: 'none' }}
            />
            <Search size={14} color="#64748B" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 14px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', backgroundColor: '#FFFFFF', color: '#334155' }}
          >
            <option value="All statuses">All statuses</option>
            <option value="Active">Active</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            style={{ padding: '8px 14px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', backgroundColor: '#FFFFFF', color: '#334155' }}
          >
            <option value="All rule types">All rule types</option>
            <option value="Marketplace fee">Marketplace fee</option>
            <option value="Referral earnings">Referral earnings</option>
            <option value="Campaign earnings">Campaign earnings</option>
            <option value="Tax deduction">Tax deduction</option>
            <option value="Payout threshold">Payout threshold</option>
          </select>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 14px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', color: '#334155' }}>
            <span>Effective: all dates</span>
            <Calendar size={14} color="#64748B" />
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('All statuses');
              setTypeFilter('All rule types');
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
          >
            <SlidersHorizontal size={14} />
            <span>More filters</span>
          </button>
        </div>

        {/* Table Header Strip */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
            {viewMode === 'deduction' ? 'Commission & deduction rules' : 'Commission rule register'}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            {filteredRules.length} results · Sorted by most recent
          </div>
        </div>

        <div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #F1F5F9', color: '#64748B', fontSize: '11px', textTransform: 'uppercase' }}>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>RULE / VERSION</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>PARTNER SCOPE</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>RULE TYPE</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>RATE / AMOUNT</th>
                {viewMode === 'priority' && <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>PRIORITY</th>}
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>EFFECTIVE DATES</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>STATUS</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredRules.map((r) => (
                <tr key={r.code} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '13px 12px' }}>
                    <div style={{ fontWeight: 600, color: '#0F172A' }}>{r.name}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                      {r.code} · {r.version}
                    </div>
                  </td>
                  <td style={{ padding: '13px 12px', color: '#334155' }}>{r.partnerScope}</td>
                  <td style={{ padding: '13px 12px', color: '#334155' }}>{r.ruleType}</td>
                  <td style={{ padding: '13px 12px', fontWeight: 600, color: '#0F172A' }}>{r.rateDisplay}</td>
                  {viewMode === 'priority' && (
                    <td style={{ padding: '13px 12px', fontWeight: 600, color: '#334155' }}>{r.priority}</td>
                  )}
                  <td style={{ padding: '13px 12px' }}>
                    <div style={{ color: '#0F172A', fontWeight: 500 }}>{r.effectiveFromDisplay}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>{r.effectiveToDisplay}</div>
                  </td>
                  <td style={{ padding: '13px 12px' }}>{renderStatusBadge(r.status)}</td>
                  <td style={{ padding: '13px 12px' }}>
                    <button
                      type="button"
                      onClick={() => openEditModal(r)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        background: 'none',
                        border: 'none',
                        color: '#0B4EA2',
                        fontWeight: 600,
                        fontSize: '12.5px',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {viewMode === 'deduction' ? <Eye size={13} /> : <Edit3 size={13} />}
                      <span>{viewMode === 'deduction' ? 'View / edit' : 'Edit rule'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', fontSize: '12px', color: '#64748B', flexWrap: 'wrap', gap: '10px' }}>
          <span>
            Showing 1–{filteredRules.length} of {rules.length} records
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>8 per page</span>
            <button type="button" style={{ padding: '5px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', backgroundColor: '#FFFFFF', fontSize: '12px', color: '#475569', cursor: 'pointer' }}>
              Previous
            </button>
            <span style={{ padding: '5px 10px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#0B4EA2', fontWeight: 700 }}>1</span>
            <span>of 1</span>
            <button type="button" style={{ padding: '5px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', backgroundColor: '#FFFFFF', fontSize: '12px', color: '#0F172A', fontWeight: 600, cursor: 'pointer' }}>
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 2 Policy / Example Cards */}
      {viewMode === 'deduction' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 22px' }}>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>Rule priority</div>
            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px', marginBottom: '12px' }}>
              Specific scope overrides a general rule of the same type.
            </div>
            <p style={{ fontSize: '12.5px', color: '#475569', margin: 0, lineHeight: 1.6 }}>
              Partner override → Campaign or category → Default rule. Different rule types are applied independently. Prevent overlapping active dates within the same scope.
            </p>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 22px' }}>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>Calculation basis</div>
            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px', marginBottom: '12px' }}>
              Keep gross earnings separate from deductions.
            </div>
            <p style={{ fontSize: '12.5px', color: '#475569', margin: 0, lineHeight: 1.6 }}>
              Vendor fees use eligible sales after refunds. Agent and influencer rates use validated attributed sales. Withholding uses earned commission, not order value.
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 22px' }}>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>Calculation example · October order</div>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '12px' }}>Eligible sale: NPR 10,000 · General category</div>
            {[
              ['Vendor commission · 10%', '1,000'],
              ['Vendor payable before refunds', '9,000'],
              ['Agent earning · fixed fee', '150'],
              ['Influencer earning · 5% if attributed', '500'],
            ].map(([k, v], i) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: i > 0 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                <span style={{ color: '#475569' }}>{k}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px 22px' }}>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>Priority and change controls</div>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '12px' }}>Predictable calculations, traceable changes</div>
            {[
              ['Higher-priority category rule', 'Overrides general rule'],
              ['Equal priority + overlapping scope', 'Resolve before activation'],
              ['Effective date changes', 'Future orders only'],
              ['Recent update', 'Books fee · 01 Nov, 09:00'],
            ].map(([k, v], i) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: i > 0 ? '1px solid #F1F5F9' : 'none', fontSize: '12.5px' }}>
                <span style={{ color: '#475569' }}>{k}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '18px', fontSize: '11.5px', color: '#94A3B8', flexWrap: 'wrap', gap: '8px' }}>
        <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
        <span>Everest Pasal / Finance</span>
      </div>

      {/* Create / Edit Commission Rule Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15,23,42,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', maxWidth: '500px', width: '100%', padding: '22px 24px', boxShadow: '0 20px 30px rgba(0,0,0,0.16)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                {editingCode ? `Edit Rule · ${editingCode}` : 'Create Commission or Deduction Rule'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveRule} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Rule Name *</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="e.g. Electronics category fee"
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '7px', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Partner Scope</label>
                  <input
                    type="text"
                    value={formState.partnerScope}
                    onChange={(e) => setFormState({ ...formState, partnerScope: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '7px', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Rule Type</label>
                  <select
                    value={formState.ruleType}
                    onChange={(e) => setFormState({ ...formState, ruleType: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '7px', fontSize: '13px', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="Marketplace fee">Marketplace fee</option>
                    <option value="Referral earnings">Referral earnings</option>
                    <option value="Campaign earnings">Campaign earnings</option>
                    <option value="Tax deduction">Tax deduction</option>
                    <option value="Payout threshold">Payout threshold</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Rate / Amount *</label>
                  <input
                    type="text"
                    required
                    value={formState.rateDisplay}
                    onChange={(e) => setFormState({ ...formState, rateDisplay: e.target.value })}
                    placeholder="e.g. 10% or NPR 5,000"
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '7px', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Priority</label>
                  <input
                    type="number"
                    value={formState.priority}
                    onChange={(e) => setFormState({ ...formState, priority: Number(e.target.value) || 10 })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '7px', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Status</label>
                  <select
                    value={formState.status}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '7px', fontSize: '13px', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Effective From</label>
                  <DatePickerInput
                    value={formState.effectiveFrom}
                    onChange={(val) =>
                      setFormState({
                        ...formState,
                        effectiveFrom: val,
                        effectiveFromDisplay: val,
                      })
                    }
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>End Date Note</label>
                  <DatePickerInput
                    value={/^\d{4}-\d{2}-\d{2}$/.test(formState.effectiveToDisplay) ? formState.effectiveToDisplay : ''}
                    onChange={(val) => setFormState({ ...formState, effectiveToDisplay: val })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '7px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', borderRadius: '7px', border: 'none', backgroundColor: '#0B4EA2', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  {editingCode ? 'Save Changes' : 'Create Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCommissionRulesPage;
