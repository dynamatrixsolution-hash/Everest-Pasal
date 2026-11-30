// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Notifications & Communication > Email Templates
// Visual Source of Truth: media_1795843927000_aafe4527.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Edit3, X, CheckCircle2 } from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { BrandLogo } from '../../components/Common/BrandLogo.js';

interface EmailTemplateRow {
  id: string;
  name: string;
  subject: string;
  purpose: 'Transactional' | 'Marketing' | string;
  language: 'en' | 'ne' | string;
  version: string;
  updated: string;
  updatedFull: string;
  updatedBy: string;
  status: 'Active' | 'Draft' | string;
  trigger: string;
  recentJob: string;
  recentStats: string;
  heading: string;
  greeting: string;
  intro: string;
  ctaText: string;
}

const INITIAL_EMAIL_TEMPLATES: EmailTemplateRow[] = [
  {
    id: 'EML-TPL-01',
    name: 'Order confirmation',
    subject: 'Your order {{order_id}} is confirmed',
    purpose: 'Transactional',
    language: 'en',
    version: 'v3',
    updated: '31 Oct 2026',
    updatedFull: 'v3 · 31 Oct 2026, 16:20',
    updatedBy: 'Sita Adhikari',
    status: 'Active',
    trigger: 'order.confirmed',
    recentJob: 'NTF-261101-1047',
    recentStats: '2,400 · 2,328 delivered',
    heading: 'Thank you for your order!',
    greeting: 'Namaste {{first_name}},',
    intro: 'Your order {{order_id}} is confirmed. Our local sellers are getting your items ready for delivery.',
    ctaText: 'Track your order',
  },
  {
    id: 'EML-TPL-02',
    name: 'Order confirmation · Nepali',
    subject: 'तपाईंको अर्डर पुष्टि भएको छ',
    purpose: 'Transactional',
    language: 'ne',
    version: 'v2',
    updated: '30 Oct 2026',
    updatedFull: 'v2 · 30 Oct 2026, 14:10',
    updatedBy: 'Sita Adhikari',
    status: 'Active',
    trigger: 'order.confirmed',
    recentJob: 'NTF-261030-1018',
    recentStats: '620 · 608 delivered',
    heading: 'तपाईंको अर्डरको लागि धन्यवाद!',
    greeting: 'नमस्ते {{first_name}},',
    intro: 'तपाईंको अर्डर {{order_id}} पुष्टि भएको छ। हाम्रा स्थानीय बिक्रेताहरूले डेलिभरीको तयारी गर्दैछन्।',
    ctaText: 'अर्डर ट्र्याक गर्नुहोस्',
  },
  {
    id: 'EML-TPL-03',
    name: 'Payment received',
    subject: 'Payment received for {{order_id}}',
    purpose: 'Transactional',
    language: 'en',
    version: 'v2',
    updated: '28 Oct 2026',
    updatedFull: 'v2 · 28 Oct 2026, 11:45',
    updatedBy: 'Rajesh Sharma',
    status: 'Active',
    trigger: 'payment.captured',
    recentJob: 'NTF-261031-1042',
    recentStats: '950 · 938 delivered',
    heading: 'Payment received',
    greeting: 'Namaste {{first_name}},',
    intro: 'We have received your payment of NPR {{order_total}} for order {{order_id}}.',
    ctaText: 'View payment receipt',
  },
  {
    id: 'EML-TPL-04',
    name: 'Password reset',
    subject: 'Reset your Everest Pasal password',
    purpose: 'Transactional',
    language: 'en',
    version: 'v4',
    updated: '27 Oct 2026',
    updatedFull: 'v4 · 27 Oct 2026, 09:30',
    updatedBy: 'Security Team',
    status: 'Active',
    trigger: 'account.password_reset',
    recentJob: 'NTF-261031-1012',
    recentStats: '180 · 179 delivered',
    heading: 'Reset your password',
    greeting: 'Namaste {{first_name}},',
    intro: 'Use the secure link below within 15 minutes to set a new password for your Everest Pasal account.',
    ctaText: 'Reset password',
  },
  {
    id: 'EML-TPL-05',
    name: 'Refund processed',
    subject: 'Your refund for {{order_id}}',
    purpose: 'Transactional',
    language: 'en',
    version: 'v1',
    updated: '31 Oct 2026',
    updatedFull: 'v1 · 31 Oct 2026, 18:05',
    updatedBy: 'Sita Adhikari',
    status: 'Draft',
    trigger: 'refund.processed',
    recentJob: 'Not yet dispatched',
    recentStats: 'Draft · 0 sent',
    heading: 'Your refund has been initiated',
    greeting: 'Namaste {{first_name}},',
    intro: 'A refund of NPR {{order_total}} for order {{order_id}} has been submitted to your payment provider.',
    ctaText: 'View refund status',
  },
  {
    id: 'EML-TPL-06',
    name: 'Tihar offers',
    subject: 'A little joy, delivered this Tihar',
    purpose: 'Marketing',
    language: 'en',
    version: 'v2',
    updated: '31 Oct 2026',
    updatedFull: 'v2 · 31 Oct 2026, 15:00',
    updatedBy: 'Sita Adhikari',
    status: 'Active',
    trigger: 'campaign.tihar',
    recentJob: 'NTF-261031-1035',
    recentStats: '14,000 · 13,580 delivered',
    heading: 'Celebrate Tihar with local makers',
    greeting: 'Namaste {{first_name}},',
    intro: 'Explore handcrafted brassware, sweets and festive lighting with doorstep delivery in {{delivery_city}}.',
    ctaText: 'Shop Tihar collection',
  },
  {
    id: 'EML-TPL-07',
    name: 'Welcome to Everest Pasal',
    subject: 'Local favourites, now at your door',
    purpose: 'Marketing',
    language: 'en',
    version: 'v3',
    updated: '29 Oct 2026',
    updatedFull: 'v3 · 29 Oct 2026, 12:15',
    updatedBy: 'Sita Adhikari',
    status: 'Active',
    trigger: 'customer.welcome',
    recentJob: 'NTF-261030-1009',
    recentStats: '1,200 · 1,176 delivered',
    heading: 'Welcome to Everest Pasal!',
    greeting: 'Namaste {{first_name}},',
    intro: 'Thank you for joining Nepal’s marketplace for trusted neighbourhood sellers and artisans.',
    ctaText: 'Explore marketplace',
  },
  {
    id: 'EML-TPL-08',
    name: 'Win-back · Nepali',
    subject: 'हामीसँग फेरि किनमेल गर्नुहोस्',
    purpose: 'Marketing',
    language: 'ne',
    version: 'v1',
    updated: '31 Oct 2026',
    updatedFull: 'v1 · 31 Oct 2026, 19:00',
    updatedBy: 'Sita Adhikari',
    status: 'Draft',
    trigger: 'campaign.winback_ne',
    recentJob: 'Not yet dispatched',
    recentStats: 'Draft · 0 sent',
    heading: 'तपाईंको मनपर्ने पसलहरू पर्खिरहेका छन्',
    greeting: 'नमस्ते {{first_name}},',
    intro: 'नयाँ स्थानीय उत्पादनहरू र छिटो डेलिभरी सेवाको अनुभव लिनुहोस्।',
    ctaText: 'अहिले हेर्नुहोस्',
  },
];

const PERSONALIZATION_TOKENS = [
  { token: '{{first_name}}', example: 'Asha', source: 'Customer profile' },
  { token: '{{order_id}}', example: 'EP-261101-4821', source: 'Order event' },
  { token: '{{order_total}}', example: '2,450.00', source: 'Paid order total' },
  { token: '{{delivery_city}}', example: 'Kathmandu', source: 'Shipping address' },
  { token: '{{delivery_date}}', example: '03 Nov 2026', source: 'Fulfilment estimate' },
];

export const AdminEmailTemplatesPage: React.FC = () => {
  const [templates, setTemplates] = useState<EmailTemplateRow[]>(INITIAL_EMAIL_TEMPLATES);
  const [selectedId, setSelectedId] = useState<string>('EML-TPL-01');
  const [previewSample, setPreviewSample] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [purposeFilter, setPurposeFilter] = useState('All purposes');
  const [langFilter, setLangFilter] = useState('All languages');
  const [statusFilter, setStatusFilter] = useState('All statuses');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTpl, setEditingTpl] = useState<EmailTemplateRow | null>(null);
  const [formName, setFormName] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formPurpose, setFormPurpose] = useState<'Transactional' | 'Marketing'>('Transactional');
  const [formLang, setFormLang] = useState<'en' | 'ne'>('en');
  const [formStatus, setFormStatus] = useState<'Active' | 'Draft'>('Active');
  const [formIntro, setFormIntro] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  useEffect(() => {
    (async () => {
      try {
        const res: any = await ApiClient.get('/api/v1/admin/notifications/email-templates');
        const payload = res?.data || res;
        if (Array.isArray(payload?.templates) && payload.templates.length > 0) {
          setTemplates(payload.templates);
        }
      } catch { }
    })();
  }, []);

  const filteredRows = useMemo(() => {
    return templates.filter((t) => {
      if (purposeFilter !== 'All purposes' && t.purpose !== purposeFilter) return false;
      if (langFilter !== 'All languages' && t.language !== langFilter) return false;
      if (statusFilter !== 'All statuses' && t.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.subject.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [templates, purposeFilter, langFilter, statusFilter, searchQuery]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedId) || templates[0],
    [templates, selectedId]
  );

  const resolveText = (raw: string) => {
    if (!previewSample) return raw;
    return raw
      .replace(/\{\{first_name\}\}/g, 'Asha')
      .replace(/\{\{order_id\}\}/g, 'EP-261101-4821')
      .replace(/\{\{order_total\}\}/g, '2,450.00')
      .replace(/\{\{delivery_city\}\}/g, 'Kathmandu')
      .replace(/\{\{delivery_date\}\}/g, '03 Nov 2026');
  };

  const cleanTokensForForm = (raw: string) =>
    raw
      .replace(/\{\{first_name\}\}/g, 'Asha')
      .replace(/\{\{order_id\}\}/g, 'EP-261101-4821')
      .replace(/\{\{order_total\}\}/g, '2,450.00')
      .replace(/\{\{delivery_city\}\}/g, 'Kathmandu')
      .replace(/\{\{delivery_date\}\}/g, '03 Nov 2026');

  const openModal = (tpl?: EmailTemplateRow, isDuplicate?: boolean) => {
    setEditingTpl(tpl && !isDuplicate ? tpl : null);
    setFormName(tpl ? (isDuplicate ? `${tpl.name} (Copy)` : tpl.name) : '');
    setFormSubject(tpl ? cleanTokensForForm(tpl.subject) : '');
    setFormPurpose((tpl?.purpose as any) || 'Transactional');
    setFormLang((tpl?.language as any) || 'en');
    setFormStatus(isDuplicate ? 'Draft' : ((tpl?.status as any) || 'Draft'));
    setFormIntro(tpl ? cleanTokensForForm(tpl.intro) : '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...(editingTpl ? { id: editingTpl.id } : {}),
      name: formName,
      subject: formSubject,
      purpose: formPurpose,
      language: formLang,
      status: formStatus,
      intro: formIntro,
    };
    try {
      const res: any = await ApiClient.post('/api/v1/admin/notifications/email-templates', payload);
      const data = res?.data || res;
      if (Array.isArray(data?.templates)) setTemplates(data.templates);
      if (data?.created?.id) setSelectedId(data.created.id);
    } catch {
      if (editingTpl) {
        setTemplates((prev) =>
          prev.map((t) => (t.id === editingTpl.id ? { ...t, ...payload } : t))
        );
      } else {
        const nextId = `EML-TPL-0${templates.length + 1}`;
        const created: EmailTemplateRow = {
          id: nextId,
          name: formName,
          subject: formSubject,
          purpose: formPurpose,
          language: formLang,
          version: 'v1',
          updated: '01 Nov 2026',
          updatedFull: 'v1 · 01 Nov 2026, 10:25',
          updatedBy: 'Rajesh Sharma',
          status: formStatus,
          trigger: 'order.updated',
          recentJob: 'Not yet dispatched',
          recentStats: 'Draft · 0 sent',
          heading: formName,
          greeting: 'Namaste {{first_name}},',
          intro: formIntro,
          ctaText: 'Track your order',
        };
        setTemplates((prev) => [created, ...prev]);
        setSelectedId(nextId);
      }
    } finally {
      setSubmitting(false);
      setModalOpen(false);
      showToast(editingTpl ? `Updated "${formName}"` : `Created template "${formName}"`);
    }
  };

  const activeCount = templates.filter((t) => t.status === 'Active').length;
  const draftCount = templates.filter((t) => t.status === 'Draft').length;
  const txCount = templates.filter((t) => t.purpose === 'Transactional').length;
  const mktCount = templates.filter((t) => t.purpose === 'Marketing').length;

  const renderStatus = (status: string) => {
    const isAct = status === 'Active';
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3.5px 10px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: isAct ? '#DCFCE7' : '#F1F5F9',
          color: isAct ? '#15803D' : '#475569',
        }}
      >
        {status}
      </span>
    );
  };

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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Email Templates</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Manage reusable transactional and marketing emails, languages and published versions.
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
          <span>Create email template</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Email templates</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {templates.length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            {activeCount} active · {draftCount} draft
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Transactional</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {txCount}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Order, payment and account events</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Marketing</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {mktCount}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Consent and unsubscribe required</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Languages</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>2</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>English (en) · Nepali (ne)</div>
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
            flex: '1 1 280px',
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
            placeholder="Search template name or subject"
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
          value={purposeFilter}
          onChange={(e) => setPurposeFilter(e.target.value)}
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
          <option value="All purposes">All purposes</option>
          <option value="Transactional">Transactional</option>
          <option value="Marketing">Marketing</option>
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
          <option value="en">en (English)</option>
          <option value="ne">ne (Nepali)</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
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
          <option value="All statuses">All statuses</option>
          <option value="Active">Active</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {/* Main Split: Template Library + Selected Email Preview */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 1fr',
          gap: '16px',
          alignItems: 'start',
          marginBottom: '16px',
        }}
      >
        {/* Left: Template Library */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '14px',
            }}
          >
            <div>
              <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
                Template library
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                Select a template to inspect its published content
              </div>
            </div>
            <button
              type="button"
              onClick={() => showToast(`Inspecting version history for ${selectedTemplate?.name}`)}
              style={{
                border: 'none',
                background: 'none',
                color: '#0B4EA2',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Manage versions →
            </button>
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
                  {['TEMPLATE / SUBJECT', 'PURPOSE', 'LANGUAGE', 'VERSION / UPDATED', 'STATUS', 'ACTION'].map(
                    (col) => (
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
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => {
                  const active = selectedTemplate?.id === row.id;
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
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.subject}</div>
                      </td>
                      <td style={{ padding: '13px 8px', fontSize: '12px', color: '#334155' }}>
                        {row.purpose}
                      </td>
                      <td style={{ padding: '13px 8px', fontSize: '12px', color: '#334155' }}>
                        {row.language}
                      </td>
                      <td style={{ padding: '13px 8px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.version}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.updated}</div>
                      </td>
                      <td style={{ padding: '13px 8px' }}>{renderStatus(row.status)}</td>
                      <td style={{ padding: '13px 8px' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(row.id);
                            openModal(row);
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
                          <Edit3 size={13} />
                          <span>Edit</span>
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

        {/* Right: Selected Email Preview */}
        {selectedTemplate && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '12px',
              }}
            >
              <div>
                <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
                  Selected email preview
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                  {selectedTemplate.name} · {selectedTemplate.language} · published{' '}
                  {selectedTemplate.version}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewSample((p) => !p)}
                style={{
                  border: 'none',
                  background: 'none',
                  color: '#0B4EA2',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Full preview →
              </button>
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
              {renderStatus(selectedTemplate.status)}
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
                Edit template
              </button>
              <button
                type="button"
                onClick={() => setPreviewSample((v) => !v)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '7px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: previewSample ? '#EFF6FF' : '#FFFFFF',
                  color: previewSample ? '#0B4EA2' : '#0F172A',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {previewSample ? 'Showing sample' : 'Preview sample'}
              </button>
            </div>

            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '4px' }}>
              From: Everest Pasal &lt;orders@example.com&gt;
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
              To: a***@example.com
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '14px' }}>
              Subject: {resolveText(selectedTemplate.subject)}
            </div>

            {/* Rendered Email Card */}
            <div
              style={{
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '18px',
                backgroundColor: '#FFFFFF',
                marginBottom: '12px',
              }}
            >
              <div style={{ marginBottom: '14px' }}>
                <BrandLogo variant="horizontal" height={32} />
              </div>

              <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '10px' }}>
                {selectedTemplate.heading}
              </div>

              <div style={{ fontSize: '12px', color: '#334155', marginBottom: '8px' }}>
                {resolveText(selectedTemplate.greeting)}
              </div>

              <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.55, marginBottom: '14px' }}>
                {resolveText(selectedTemplate.intro)}
              </div>

              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #F1F5F9',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  fontSize: '12px',
                  marginBottom: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                }}
              >
                <strong>Order {resolveText('{{order_id}}')}</strong>
                <span>Total: NPR {resolveText('{{order_total}}')}</span>
                <span>Delivering to: {resolveText('{{delivery_city}}')}</span>
                <span>Estimated arrival: {resolveText('{{delivery_date}}')}</span>
              </div>

              <button
                type="button"
                onClick={() => showToast('Preview CTA resolves to customer order tracking URL')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '7px',
                  border: 'none',
                  backgroundColor: '#0B4EA2',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginBottom: '14px',
                }}
              >
                {selectedTemplate.ctaText}
              </button>

              <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '6px' }}>
                Need help? Reply to this email or contact support@example.com.
              </div>
              <div style={{ fontSize: '10.5px', color: '#94A3B8', lineHeight: 1.45 }}>
                Everest Pasal · Kathmandu, Nepal. This service email relates to your order and contains no promotional offers.
              </div>
            </div>

            <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.45 }}>
              Preview only · placeholders remain visible. CTA resolves to the order tracking URL after personalization.
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row: Personalization Contract + Publishing and Usage */}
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
            Personalization contract
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            Required values are validated before a message is queued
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
                {['TOKEN', 'EXAMPLE VALUE', 'SOURCE'].map((c) => (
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
              {PERSONALIZATION_TOKENS.map((t) => (
                <tr key={t.token} style={{ borderBottom: '1px solid #F1F5F9', fontSize: '12px' }}>
                  <td style={{ padding: '12px 8px', fontWeight: 600 }}>{t.token}</td>
                  <td style={{ padding: '12px 8px', color: '#334155' }}>{t.example}</td>
                  <td style={{ padding: '12px 8px', color: '#475569' }}>{t.source}</td>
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
              Publishing and usage
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
              Changes remain a draft until a new version is activated
            </div>

            {[
              { k: 'Latest published version', v: selectedTemplate.updatedFull },
              { k: 'Last updated by', v: selectedTemplate.updatedBy },
              { k: 'Trigger', v: selectedTemplate.trigger },
              { k: 'Recent job', v: selectedTemplate.recentJob },
              { k: 'Messages in recent job', v: selectedTemplate.recentStats },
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

            <p style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.55, margin: '12px 0 14px 0' }}>
              Activating a new version affects future jobs only. Existing jobs retain their original template snapshot and audit trail.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => showToast(`Showing version audit log for ${selectedTemplate.name}`)}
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
                Version history
              </button>
              <button
                type="button"
                onClick={() => openModal(selectedTemplate, true)}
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
                Duplicate template
              </button>
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 10:20 NPT · Asia/Kathmandu</span>
        <span>Everest Pasal / Notifications &amp; Communication</span>
      </div>

      {/* Create / Edit Email Template Modal */}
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
                {editingTpl ? 'Edit Email Template' : 'Create Email Template'}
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
                Template name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Order dispatched notification"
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

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                Email subject line
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Your Everest Pasal order is on its way"
                value={formSubject}
                onChange={(e) => setFormSubject(e.target.value)}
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
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '10px',
                marginBottom: '12px',
              }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                  Purpose
                </label>
                <select
                  value={formPurpose}
                  onChange={(e) => setFormPurpose(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '9px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12px',
                  }}
                >
                  <option value="Transactional">Transactional</option>
                  <option value="Marketing">Marketing</option>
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
                    fontSize: '12px',
                  }}
                >
                  <option value="en">en</option>
                  <option value="ne">ne</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                  Status
                </label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '9px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12px',
                  }}
                >
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                Body copy
              </label>
              <textarea
                rows={3}
                required
                placeholder="Write the email body message..."
                value={formIntro}
                onChange={(e) => setFormIntro(e.target.value)}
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
                {submitting ? 'Saving...' : 'Save template'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
