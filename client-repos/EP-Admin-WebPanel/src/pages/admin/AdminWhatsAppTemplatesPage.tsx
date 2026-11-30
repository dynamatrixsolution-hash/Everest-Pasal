// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Notifications & Communication > WhatsApp Templates
// Visual Source of Truth: media_1795843927027_8b0070d1.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  AlertTriangle,
  Eye,
  Edit3,
  Check,
  ExternalLink,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';

interface WhatsAppTemplateRow {
  id: string;
  name: string;
  versionSub: string;
  version: string;
  category: 'Utility' | 'Marketing' | 'Authentication' | string;
  language: 'en' | 'ne' | string;
  providerReview: 'Approved' | 'Pending' | 'Rejected' | string;
  localStatus: 'Enabled' | 'Disabled' | string;
  providerId: string;
  approvedAt: string;
  enabledBy: string;
  recentJob: string;
  recentStats: string;
  headerTitle: string;
  bodyText: string;
  footerText: string;
  buttonLabel: string;
}

const INITIAL_WA_TEMPLATES: WhatsAppTemplateRow[] = [
  {
    id: 'WA-TPL-01',
    name: 'order_dispatched_en',
    versionSub: 'v3 · Updated 31 Oct 2026',
    version: 'v3',
    category: 'Utility',
    language: 'en',
    providerReview: 'Approved',
    localStatus: 'Enabled',
    providerId: 'WA-EP-482103',
    approvedAt: '31 Oct 2026, 14:05 NPT',
    enabledBy: 'Rajesh Sharma',
    recentJob: 'NTF-261101-1045',
    recentStats: '600 / 540',
    headerTitle: 'Your order is on its way',
    bodyText:
      'Namaste {{1}}, your Everest Pasal order {{2}} has been dispatched to {{3}}. Expected delivery: {{4}}. Thank you for shopping local!',
    footerText: 'Everest Pasal · Order updates',
    buttonLabel: 'Track order',
  },
  {
    id: 'WA-TPL-02',
    name: 'order_confirmed_ne',
    versionSub: 'v2 · Updated 30 Oct 2026',
    version: 'v2',
    category: 'Utility',
    language: 'ne',
    providerReview: 'Approved',
    localStatus: 'Enabled',
    providerId: 'WA-EP-481920',
    approvedAt: '30 Oct 2026, 11:20 NPT',
    enabledBy: 'Rajesh Sharma',
    recentJob: 'NTF-261031-1029',
    recentStats: '320 / 298',
    headerTitle: 'तपाईंको अर्डर पुष्टि भयो',
    bodyText:
      'नमस्ते {{1}}, तपाईंको Everest Pasal अर्डर {{2}} ({{3}}) पुष्टि भएको छ। अनुमानित डेलिभरी: {{4}}।',
    footerText: 'Everest Pasal · Order updates',
    buttonLabel: 'Track order',
  },
  {
    id: 'WA-TPL-03',
    name: 'login_otp_en',
    versionSub: 'v2 · Updated 29 Oct 2026',
    version: 'v2',
    category: 'Authentication',
    language: 'en',
    providerReview: 'Approved',
    localStatus: 'Enabled',
    providerId: 'WA-EP-480511',
    approvedAt: '29 Oct 2026, 09:40 NPT',
    enabledBy: 'Sita Adhikari',
    recentJob: 'NTF-261031-1019',
    recentStats: '210 / 204',
    headerTitle: 'Verification code',
    bodyText: '{{1}} is your Everest Pasal verification code. For your security, do not share this code.',
    footerText: 'Expires in 5 minutes',
    buttonLabel: 'Copy code',
  },
  {
    id: 'WA-TPL-04',
    name: 'tihar_offer_en',
    versionSub: 'v1 · Updated 31 Oct 2026',
    version: 'v1',
    category: 'Marketing',
    language: 'en',
    providerReview: 'Pending',
    localStatus: 'Disabled',
    providerId: 'WA-EP-482490',
    approvedAt: 'Awaiting Meta review',
    enabledBy: '—',
    recentJob: 'None',
    recentStats: '0 / 0',
    headerTitle: 'Festive picks for Tihar',
    bodyText: 'Namaste {{1}}, celebrate Tihar with handcrafted local gifts delivered across {{3}}.',
    footerText: 'Reply STOP to opt out',
    buttonLabel: 'View offers',
  },
  {
    id: 'WA-TPL-05',
    name: 'delivery_rescheduled_ne',
    versionSub: 'v1 · Updated 01 Nov 2026',
    version: 'v1',
    category: 'Utility',
    language: 'ne',
    providerReview: 'Pending',
    localStatus: 'Disabled',
    providerId: 'WA-EP-482601',
    approvedAt: 'Awaiting Meta review',
    enabledBy: '—',
    recentJob: 'None',
    recentStats: '0 / 0',
    headerTitle: 'डेलिभरी समय अद्यावधिक',
    bodyText: 'नमस्ते {{1}}, अर्डर {{2}} को नयाँ डेलिभरी मिति {{4}} तोकिएको छ।',
    footerText: 'Everest Pasal · Order updates',
    buttonLabel: 'Track order',
  },
  {
    id: 'WA-TPL-06',
    name: 'winback_offer_en',
    versionSub: 'v1 · Updated 30 Oct 2026',
    version: 'v1',
    category: 'Marketing',
    language: 'en',
    providerReview: 'Rejected',
    localStatus: 'Disabled',
    providerId: 'WA-EP-482012',
    approvedAt: 'Rejected · Category mismatch',
    enabledBy: '—',
    recentJob: 'None',
    recentStats: '0 / 0',
    headerTitle: 'We miss seeing you at Everest Pasal',
    bodyText: 'Namaste {{1}}, enjoy festive savings on your next order in {{3}}!',
    footerText: 'Reply STOP to opt out',
    buttonLabel: 'Shop now',
  },
  {
    id: 'WA-TPL-07',
    name: 'festive_reminder_en',
    versionSub: 'v2 · Updated 28 Oct 2026',
    version: 'v2',
    category: 'Marketing',
    language: 'en',
    providerReview: 'Approved',
    localStatus: 'Disabled',
    providerId: 'WA-EP-479880',
    approvedAt: '28 Oct 2026, 16:15 NPT',
    enabledBy: 'Paused by Rajesh Sharma',
    recentJob: 'NTF-261028-1004',
    recentStats: '480 / 432',
    headerTitle: 'Tihar gift dispatch cutoff',
    bodyText:
      'Namaste {{1}}, place your festive gift orders for {{3}} before {{4}} for guaranteed delivery.',
    footerText: 'Reply STOP to opt out',
    buttonLabel: 'Browse gifts',
  },
];

const WA_VARIABLES = [
  { token: 'Body · {{1}}', mapsTo: 'first_name', sample: 'Asha' },
  { token: 'Body · {{2}}', mapsTo: 'order_id', sample: 'EP-261101-4821' },
  { token: 'Body · {{3}}', mapsTo: 'delivery_city', sample: 'Kathmandu' },
  { token: 'Body · {{4}}', mapsTo: 'delivery_date', sample: '03 Nov 2026' },
  { token: 'Button URL · {{1}}', mapsTo: 'tracking_reference', sample: 'EP-261101-4821' },
];

export const AdminWhatsAppTemplatesPage: React.FC = () => {
  const [templates, setTemplates] = useState<WhatsAppTemplateRow[]>(INITIAL_WA_TEMPLATES);
  const [selectedId, setSelectedId] = useState<string>('WA-TPL-01');

  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All categories');
  const [langFilter, setLangFilter] = useState('All languages');
  const [reviewFilter, setReviewFilter] = useState('All review states');
  const [localFilter, setLocalFilter] = useState('All local states');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTpl, setEditingTpl] = useState<WhatsAppTemplateRow | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<'Utility' | 'Marketing' | 'Authentication'>('Utility');
  const [formLang, setFormLang] = useState<'en' | 'ne'>('en');
  const [formHeader, setFormHeader] = useState('');
  const [formBody, setFormBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  useEffect(() => {
    (async () => {
      try {
        const res: any = await ApiClient.get('/api/v1/admin/notifications/whatsapp-templates');
        const payload = res?.data || res;
        if (Array.isArray(payload?.templates) && payload.templates.length > 0) {
          setTemplates(payload.templates);
        }
      } catch { }
    })();
  }, []);

  const filteredRows = useMemo(() => {
    return templates.filter((t) => {
      if (catFilter !== 'All categories' && t.category !== catFilter) return false;
      if (langFilter !== 'All languages' && t.language !== langFilter) return false;
      if (reviewFilter !== 'All review states' && t.providerReview !== reviewFilter) return false;
      if (localFilter !== 'All local states' && t.localStatus !== localFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.headerTitle.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [templates, catFilter, langFilter, reviewFilter, localFilter, searchQuery]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedId) || templates[0],
    [templates, selectedId]
  );

  const handleToggleLocalStatus = async (tpl: WhatsAppTemplateRow) => {
    if (tpl.providerReview !== 'Approved') {
      showToast('Only provider-approved templates can be enabled locally.');
      return;
    }
    const nextLocal = tpl.localStatus === 'Enabled' ? 'Disabled' : 'Enabled';
    try {
      const res: any = await ApiClient.post('/api/v1/admin/notifications/whatsapp-templates', {
        id: tpl.id,
        localStatus: nextLocal,
        enabledBy: nextLocal === 'Enabled' ? 'Rajesh Sharma' : 'Paused by Rajesh Sharma',
      });
      const data = res?.data || res;
      if (Array.isArray(data?.templates)) setTemplates(data.templates);
    } catch {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === tpl.id
            ? {
              ...t,
              localStatus: nextLocal,
              enabledBy: nextLocal === 'Enabled' ? 'Rajesh Sharma' : 'Paused by Rajesh Sharma',
            }
            : t
        )
      );
    }
    showToast(`${tpl.name} is now locally ${nextLocal.toLowerCase()}`);
  };

  const cleanWaTokensForForm = (raw: string) =>
    raw
      .replace(/\{\{1\}\}/g, 'Asha')
      .replace(/\{\{2\}\}/g, 'EP-261101-4821')
      .replace(/\{\{3\}\}/g, 'Kathmandu')
      .replace(/\{\{4\}\}/g, '03 Nov 2026');

  const openModal = (tpl?: WhatsAppTemplateRow) => {
    setEditingTpl(tpl || null);
    setFormName(tpl ? tpl.name : '');
    setFormCategory((tpl?.category as any) || 'Utility');
    setFormLang((tpl?.language as any) || 'en');
    setFormHeader(tpl ? tpl.headerTitle : '');
    setFormBody(tpl ? cleanWaTokensForForm(tpl.bodyText) : '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...(editingTpl ? { id: editingTpl.id, providerReview: 'Pending', localStatus: 'Disabled' } : {}),
      name: formName,
      category: formCategory,
      language: formLang,
      headerTitle: formHeader,
      bodyText: formBody,
    };
    try {
      const res: any = await ApiClient.post('/api/v1/admin/notifications/whatsapp-templates', payload);
      const data = res?.data || res;
      if (Array.isArray(data?.templates)) setTemplates(data.templates);
      if (data?.created?.id) setSelectedId(data.created.id);
    } catch {
      if (editingTpl) {
        setTemplates((prev) =>
          prev.map((t) =>
            t.id === editingTpl.id
              ? {
                ...t,
                ...payload,
                providerReview: 'Pending',
                localStatus: 'Disabled',
                versionSub: 'v2 · Submitted for Meta review',
              }
              : t
          )
        );
      } else {
        const nextId = `WA-TPL-0${templates.length + 1}`;
        const created: WhatsAppTemplateRow = {
          id: nextId,
          name: formName.toLowerCase().replace(/\s+/g, '_'),
          versionSub: 'v1 · Updated 01 Nov 2026',
          version: 'v1',
          category: formCategory,
          language: formLang,
          providerReview: 'Pending',
          localStatus: 'Disabled',
          providerId: `WA-EP-${482800 + templates.length}`,
          approvedAt: 'Submitted for Meta review',
          enabledBy: '—',
          recentJob: 'None',
          recentStats: '0 / 0',
          headerTitle: formHeader,
          bodyText: formBody,
          footerText: 'Everest Pasal · Order updates',
          buttonLabel: 'Track order',
        };
        setTemplates((prev) => [created, ...prev]);
        setSelectedId(nextId);
      }
    } finally {
      setSubmitting(false);
      setModalOpen(false);
      showToast(
        editingTpl
          ? `Submitted new version of "${formName}" for provider review`
          : `Created WhatsApp template "${formName}"`
      );
    }
  };

  const renderBadge = (val: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Approved: { bg: '#DCFCE7', color: '#15803D' },
      Enabled: { bg: '#DCFCE7', color: '#15803D' },
      Pending: { bg: '#FEF3C7', color: '#92400E' },
      Rejected: { bg: '#FEE2E2', color: '#B91C1C' },
      Disabled: { bg: '#FEE2E2', color: '#B91C1C' },
    };
    const t = map[val] || { bg: '#F1F5F9', color: '#475569' };
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3.5px 10px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: t.bg,
          color: t.color,
        }}
      >
        {val}
      </span>
    );
  };

  const approvedCount = templates.filter((t) => t.providerReview === 'Approved').length;
  const pendingCount = templates.filter((t) => t.providerReview === 'Pending').length;
  const rejectedCount = templates.filter((t) => t.providerReview === 'Rejected').length;
  const enabledApprovedCount = templates.filter(
    (t) => t.providerReview === 'Approved' && t.localStatus === 'Enabled'
  ).length;

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 18px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 9999,
          }}
        >
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '18px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>
            WhatsApp Templates
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Manage business-message templates, provider review and local availability separately.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '9.5px 16px',
            backgroundColor: '#0B4EA2',
            border: '1px solid #0B4EA2',
            borderRadius: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#FFFFFF',
            cursor: 'pointer',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <Plus size={14} />
          <span>Create WhatsApp template</span>
        </button>
      </div>

      {/* Unified 4-Column KPI Strip */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '20px 24px',
          marginBottom: '16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>
            Business templates
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {templates.length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            3 utility · 3 marketing · 1 authentication
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>
            Provider approved
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {approvedCount}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            {enabledApprovedCount} locally enabled · {approvedCount - enabledApprovedCount} disabled
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Pending review</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {pendingCount}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            Not available for production sending
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Rejected</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {rejectedCount}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Revise content before resubmitting</div>
        </div>
      </div>

      {/* Filter Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            flex: '1 1 260px',
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '9px 14px',
          }}
        >
          <Search size={14} color="#64748B" />
          <input
            type="text"
            placeholder="Search template name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              width: '100%',
              fontSize: '12.5px',
              backgroundColor: 'transparent',
              fontFamily: "'Poppins', sans-serif",
            }}
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          style={{
            padding: '9px 12px',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            fontSize: '12.5px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option value="All categories">All categories</option>
          <option value="Utility">Utility</option>
          <option value="Marketing">Marketing</option>
          <option value="Authentication">Authentication</option>
        </select>

        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          style={{
            padding: '9px 12px',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            fontSize: '12.5px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option value="All languages">All languages</option>
          <option value="en">en</option>
          <option value="ne">ne</option>
        </select>

        <select
          value={reviewFilter}
          onChange={(e) => setReviewFilter(e.target.value)}
          style={{
            padding: '9px 12px',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            fontSize: '12.5px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option value="All review states">All review states</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={localFilter}
          onChange={(e) => setLocalFilter(e.target.value)}
          style={{
            padding: '9px 12px',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            fontSize: '12.5px',
            color: '#334155',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <option value="All local states">All local states</option>
          <option value="Enabled">Enabled</option>
          <option value="Disabled">Disabled</option>
        </select>
      </div>

      {/* Amber Policy Banner */}
      <div
        style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
          borderRadius: '10px',
          padding: '13px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '11px' }}>
          <AlertTriangle size={16} color="#92400E" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>
              Provider approval and local enabled status are independent
            </div>
            <div style={{ fontSize: '12px', color: '#475569' }}>
              Only approved, locally enabled templates can be sent. Editing approved content creates a new version for provider review.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            showToast('Meta Cloud API requires Utility/Marketing/Authentication category alignment.')
          }
          style={{
            border: 'none',
            background: 'none',
            color: '#0B4EA2',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          Review policy →
        </button>
      </div>

      {/* Main Split: Business Template Library + Conversation Preview */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 1fr',
          gap: '16px',
          alignItems: 'start',
          marginBottom: '16px',
        }}
      >
        {/* Left: Business Template Library */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
          }}
        >
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
            Business template library
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
            Meta Cloud API · WhatsApp Business account: Everest Pasal
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px' }}>
              <thead>
                <tr
                  style={{
                    borderTop: '1px solid #F1F5F9',
                    borderBottom: '1px solid #E2E8F0',
                    backgroundColor: '#F8FAFC',
                  }}
                >
                  {[
                    'TEMPLATE NAME',
                    'CATEGORY',
                    'LANGUAGE',
                    'PROVIDER REVIEW',
                    'LOCAL STATUS',
                    'ACTION',
                  ].map((col) => (
                    <th
                      key={col}
                      style={{
                        textAlign: 'left',
                        padding: '10px 8px',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        color: '#64748B',
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => {
                  const active = selectedTemplate?.id === row.id;
                  const canQuickEnable =
                    row.providerReview === 'Approved' && row.localStatus === 'Disabled';
                  const isRejected = row.providerReview === 'Rejected';
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: active ? '#F8FAFC' : '#FFFFFF',
                        cursor: 'pointer',
                      }}
                    >
                      <td style={{ padding: '13px 8px' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>
                          {row.name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.versionSub}</div>
                      </td>
                      <td style={{ padding: '13px 8px', fontSize: '12px' }}>{row.category}</td>
                      <td style={{ padding: '13px 8px', fontSize: '12px' }}>{row.language}</td>
                      <td style={{ padding: '13px 8px' }}>{renderBadge(row.providerReview)}</td>
                      <td style={{ padding: '13px 8px' }}>{renderBadge(row.localStatus)}</td>
                      <td style={{ padding: '13px 8px' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(row.id);
                            if (isRejected) {
                              openModal(row);
                            } else if (canQuickEnable) {
                              handleToggleLocalStatus(row);
                            }
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            border: 'none',
                            background: 'none',
                            color: '#0B4EA2',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          {isRejected ? (
                            <>
                              <Edit3 size={13} />
                              <span>Revise</span>
                            </>
                          ) : canQuickEnable ? (
                            <>
                              <Check size={13} />
                              <span>Enable</span>
                            </>
                          ) : (
                            <>
                              <Eye size={13} />
                              <span>View</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '14px',
              fontSize: '12px',
              color: '#64748B',
            }}
          >
            <span>
              Showing {filteredRows.length > 0 ? `1–${filteredRows.length}` : '0'} of{' '}
              {templates.length} records
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>10 per page</span>
              <button
                type="button"
                disabled
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                }}
              >
                Previous
              </button>
              <span>1 of 1</span>
              <button
                type="button"
                disabled
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Right: Conversation Preview */}
        {selectedTemplate && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Conversation preview
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
              {selectedTemplate.name} · {selectedTemplate.language} ·{' '}
              {selectedTemplate.providerReview.toLowerCase()} {selectedTemplate.version}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px',
                flexWrap: 'wrap',
              }}
            >
              {renderBadge(selectedTemplate.providerReview)}
              {renderBadge(selectedTemplate.localStatus)}
              <button
                type="button"
                onClick={() => openModal(selectedTemplate)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '7px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Edit version
              </button>
            </div>

            {/* WhatsApp Bubble Container */}
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #F1F5F9',
                borderRadius: '12px',
                padding: '15px',
                marginBottom: '14px',
              }}
            >
              <div style={{ fontSize: '12px', marginBottom: '2px' }}>
                <strong>Everest Pasal</strong>{' '}
                <span style={{ color: '#64748B', fontSize: '11px' }}>Business account</span>
              </div>
              <div style={{ fontSize: '10.5px', color: '#64748B', marginBottom: '10px' }}>
                01 Nov 2026 · 08:16 NPT
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  marginBottom: '10px',
                }}
              >
                <div style={{ padding: '14px 15px 12px 15px' }}>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '6px' }}>
                    {selectedTemplate.headerTitle}
                  </div>
                  <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.55, marginBottom: '8px' }}>
                    {selectedTemplate.bodyText}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                    {selectedTemplate.footerText}
                  </div>
                </div>
                <div
                  style={{
                    borderTop: '1px solid #F1F5F9',
                    padding: '9.5px',
                    textAlign: 'center',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#0B4EA2',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '5px',
                  }}
                >
                  <span>{selectedTemplate.buttonLabel}</span>
                  <ExternalLink size={12} />
                </div>
              </div>

              <div style={{ fontSize: '11px', color: '#64748B' }}>
                Variables shown intentionally. URL button uses a dynamic order reference.
              </div>
            </div>

            {[
              { k: 'Header', v: 'Text · static' },
              { k: 'Body variables', v: '{{1}}–{{4}}' },
              { k: 'Footer', v: 'Static · no variables' },
              { k: 'Button', v: 'URL · dynamic {{1}} suffix' },
            ].map((item) => (
              <div
                key={item.k}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '9.5px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12.5px',
                }}
              >
                <span style={{ color: '#64748B' }}>{item.k}</span>
                <span style={{ fontWeight: 700 }}>{item.v}</span>
              </div>
            ))}

            <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5, marginTop: '10px' }}>
              WhatsApp read receipts depend on recipient settings. A delivered event does not prove the customer read the message.
            </div>
          </div>
        )}
      </div>

      {/* Bottom Split: Variable Mapping + Review and Activation */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.08fr 1fr',
          gap: '16px',
          marginBottom: '18px',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
          }}
        >
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
            Variable mapping
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            Body and button variables have independent numbering
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr
                style={{
                  borderTop: '1px solid #F1F5F9',
                  borderBottom: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                }}
              >
                {['COMPONENT / TOKEN', 'MAPS TO', 'SAMPLE VALUE'].map((c) => (
                  <th
                    key={c}
                    style={{
                      textAlign: 'left',
                      padding: '10px 8px',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      color: '#64748B',
                    }}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WA_VARIABLES.map((v) => (
                <tr key={v.token} style={{ borderBottom: '1px solid #F1F5F9', fontSize: '12px' }}>
                  <td style={{ padding: '12px 8px', fontWeight: 600 }}>{v.token}</td>
                  <td style={{ padding: '12px 8px', color: '#334155' }}>{v.mapsTo}</td>
                  <td style={{ padding: '12px 8px', color: '#475569' }}>{v.sample}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '12px',
              marginBottom: '10px',
              fontSize: '11.5px',
              color: '#64748B',
            }}
          >
            <span>Showing 1–5 of 5 records</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>10 per page</span>
              <button
                type="button"
                disabled
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '11.5px',
                }}
              >
                Previous
              </button>
              <span>1 of 1</span>
              <button
                type="button"
                disabled
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '11.5px',
                }}
              >
                Next
              </button>
            </div>
          </div>

          <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5 }}>
            Button base URL: https://example.com/track/ · final URL appends the order reference. Header and footer contain no variable tokens.
          </div>
        </div>

        {selectedTemplate && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Review and activation
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
              Provider decisions are stored separately from local publishing
            </div>

            {[
              { k: 'Provider template ID', v: selectedTemplate.providerId },
              { k: 'Provider approved at', v: selectedTemplate.approvedAt },
              { k: 'Locally enabled by', v: selectedTemplate.enabledBy },
              {
                k: 'Category / language',
                v: `${selectedTemplate.category} / ${selectedTemplate.language === 'ne' ? 'Nepali (ne)' : 'English (en)'
                  }`,
              },
              { k: 'Recent job', v: selectedTemplate.recentJob },
              { k: 'Messages / delivered', v: selectedTemplate.recentStats },
            ].map((item) => (
              <div
                key={item.k}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10.5px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12.5px',
                }}
              >
                <span style={{ color: '#64748B' }}>{item.k}</span>
                <span style={{ fontWeight: 700 }}>{item.v}</span>
              </div>
            ))}

            <p style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.55, margin: '12px 0 14px 0' }}>
              winback_offer_en was rejected for a category/content mismatch. Review the marketing content and resubmit; it cannot be enabled while rejected.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => showToast(`Showing provider review history for ${selectedTemplate.name}`)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Review history
              </button>
              <button
                type="button"
                onClick={() => handleToggleLocalStatus(selectedTemplate)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {selectedTemplate.localStatus === 'Enabled' ? 'Disable locally' : 'Enable locally'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 10:20 NPT · Asia/Kathmandu</span>
        <span>Everest Pasal / Notifications &amp; Communication</span>
      </div>

      {/* Create / Revise WhatsApp Template Modal */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.48)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9000,
            padding: '16px',
          }}
        >
          <form
            onSubmit={handleSave}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '14px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>
                {editingTpl ? 'Edit / Resubmit WhatsApp Template' : 'Create WhatsApp Template'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                Template identifier (snake_case)
              </label>
              <input
                type="text"
                required
                placeholder="e.g. order_ready_pickup_en"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12.5px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                  Category
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '9px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                >
                  <option value="Utility">Utility</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Authentication">Authentication</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                  Language
                </label>
                <select
                  value={formLang}
                  onChange={(e) => setFormLang(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '9px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                >
                  <option value="en">en</option>
                  <option value="ne">ne</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                Static header text
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Your order is ready for pickup"
                value={formHeader}
                onChange={(e) => setFormHeader(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12.5px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                Body message
              </label>
              <textarea
                rows={3}
                required
                placeholder="Write the WhatsApp message to send to customers..."
                value={formBody}
                onChange={(e) => setFormBody(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12.5px',
                  boxSizing: 'border-box',
                  fontFamily: "'Poppins', sans-serif",
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0B4EA2',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {submitting ? 'Submitting...' : 'Submit for review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
