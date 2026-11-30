// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Notifications & Communication > SMS Templates
// Visual Source of Truth: media_1795843927032_790c928d.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, AlertTriangle, Edit3, X, CheckCircle2 } from 'lucide-react';
import { ApiClient } from '../../api/client.js';

interface SmsTemplateRow {
  id: string;
  name: string;
  purpose: 'Transactional' | 'Marketing' | string;
  eventCode: string;
  language: 'en' | 'ne' | string;
  encoding: 'GSM-7' | 'Unicode' | string;
  state: 'Active' | 'Draft' | string;
  routeMain: string;
  routeSub: string;
  version: string;
  updated: string;
  recentJob: string;
  recentStats: string;
  body: string;
}

const INITIAL_SMS_TEMPLATES: SmsTemplateRow[] = [
  {
    id: 'SMS-TPL-01',
    name: 'Out for delivery',
    purpose: 'Transactional',
    eventCode: 'order.out_for_delivery',
    language: 'en',
    encoding: 'GSM-7',
    state: 'Active',
    routeMain: 'Not required',
    routeSub: 'Current domestic route',
    version: 'v2',
    updated: '31 Oct 2026',
    recentJob: 'NTF-261101-1046',
    recentStats: '1,200 / 1,164',
    body: 'Namaste {{first_name}}, your order {{order_id}} is out for delivery. Please keep NPR {{amount}} ready. - Everest Pasal',
  },
  {
    id: 'SMS-TPL-02',
    name: 'Order confirmation',
    purpose: 'Transactional',
    eventCode: 'order.confirmed',
    language: 'en',
    encoding: 'GSM-7',
    state: 'Active',
    routeMain: 'Not required',
    routeSub: 'Current domestic route',
    version: 'v2',
    updated: '30 Oct 2026',
    recentJob: 'NTF-261031-1038',
    recentStats: '1,850 / 1,804',
    body: 'Namaste {{first_name}}, order {{order_id}} for NPR {{amount}} is confirmed. Track in the Everest Pasal app.',
  },
  {
    id: 'SMS-TPL-03',
    name: 'Login verification',
    purpose: 'Transactional',
    eventCode: 'account.otp',
    language: 'en',
    encoding: 'GSM-7',
    state: 'Active',
    routeMain: 'Registered',
    routeSub: 'Approved sender route',
    version: 'v2',
    updated: '29 Oct 2026',
    recentJob: 'NTF-261031-1041',
    recentStats: '340 / 338',
    body: 'Everest Pasal verification code: 482910. Valid for 5 minutes. Do not share this code with anyone.',
  },
  {
    id: 'SMS-TPL-04',
    name: 'Delivery update · Nepali',
    purpose: 'Transactional',
    eventCode: 'order.dispatched',
    language: 'ne',
    encoding: 'Unicode',
    state: 'Active',
    routeMain: 'Not required',
    routeSub: 'Current domestic route',
    version: 'v1',
    updated: '28 Oct 2026',
    recentJob: 'NTF-261030-1022',
    recentStats: '410 / 398',
    body: 'नमस्ते {{first_name}}, तपाईंको अर्डर {{order_id}} पठाइएको छ। कुल रकम NPR {{amount}}। - Everest Pasal',
  },
  {
    id: 'SMS-TPL-05',
    name: 'Payment received',
    purpose: 'Transactional',
    eventCode: 'payment.captured',
    language: 'en',
    encoding: 'GSM-7',
    state: 'Active',
    routeMain: 'Not required',
    routeSub: 'Current domestic route',
    version: 'v1',
    updated: '27 Oct 2026',
    recentJob: 'NTF-261029-1015',
    recentStats: '760 / 748',
    body: 'Everest Pasal: Payment of NPR {{amount}} received for {{order_id}}. Thank you, {{first_name}}.',
  },
  {
    id: 'SMS-TPL-06',
    name: 'Refund update',
    purpose: 'Transactional',
    eventCode: 'refund.processed',
    language: 'en',
    encoding: 'GSM-7',
    state: 'Draft',
    routeMain: 'Not submitted',
    routeSub: 'Route not selected',
    version: 'v1',
    updated: '31 Oct 2026',
    recentJob: 'None',
    recentStats: '0 / 0',
    body: 'Namaste {{first_name}}, refund of NPR {{amount}} for {{order_id}} has been initiated. - Everest Pasal',
  },
  {
    id: 'SMS-TPL-07',
    name: 'Tihar offer reminder',
    purpose: 'Marketing',
    eventCode: 'campaign.tihar',
    language: 'en',
    encoding: 'GSM-7',
    state: 'Draft',
    routeMain: 'Not submitted',
    routeSub: 'Consent review needed',
    version: 'v1',
    updated: '31 Oct 2026',
    recentJob: 'None',
    recentStats: '0 / 0',
    body: 'Namaste {{first_name}}, Tihar specials are live on Everest Pasal! Reply STOP to opt out.',
  },
];

const SMS_TOKENS = [
  { token: '{{first_name}}', sample: 'Asha', validation: 'Required · customer profile' },
  { token: '{{order_id}}', sample: 'EP-261101-4821', validation: 'Required · order identifier' },
  { token: '{{amount}}', sample: '2450', validation: 'Numeric · NPR, no currency symbol' },
];

export const AdminSmsTemplatesPage: React.FC = () => {
  const [templates, setTemplates] = useState<SmsTemplateRow[]>(INITIAL_SMS_TEMPLATES);
  const [selectedId, setSelectedId] = useState<string>('SMS-TPL-01');

  const [searchQuery, setSearchQuery] = useState('');
  const [purposeFilter, setPurposeFilter] = useState('All purposes');
  const [langFilter, setLangFilter] = useState('All languages');
  const [stateFilter, setStateFilter] = useState('All states');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTpl, setEditingTpl] = useState<SmsTemplateRow | null>(null);
  const [formName, setFormName] = useState('');
  const [formPurpose, setFormPurpose] = useState<'Transactional' | 'Marketing'>('Transactional');
  const [formState, setFormState] = useState<'Active' | 'Draft'>('Active');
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
        const res: any = await ApiClient.get('/api/v1/admin/notifications/sms-templates');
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
      if (stateFilter !== 'All states' && t.state !== stateFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.body.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [templates, purposeFilter, langFilter, stateFilter, searchQuery]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedId) || templates[0],
    [templates, selectedId]
  );

  const renderedSample = useMemo(() => {
    if (!selectedTemplate) return '';
    return selectedTemplate.body
      .replace(/\{\{first_name\}\}/g, 'Asha')
      .replace(/\{\{order_id\}\}/g, 'EP-261101-4821')
      .replace(/\{\{amount\}\}/g, '2450');
  }, [selectedTemplate]);

  const singleLimit = selectedTemplate?.encoding === 'Unicode' ? 70 : 160;
  const multiLimit = selectedTemplate?.encoding === 'Unicode' ? 67 : 153;
  const sampleLen = renderedSample.length;
  const segmentCount = sampleLen <= singleLimit ? 1 : Math.ceil(sampleLen / multiLimit);
  const remainingFirst = Math.max(0, singleLimit - sampleLen);

  const cleanTokensForForm = (text: string) =>
    text
      .replace(/\{\{first_name\}\}/g, 'Asha')
      .replace(/\{\{order_id\}\}/g, 'EP-261101-4821')
      .replace(/\{\{amount\}\}/g, '2,450');

  const openModal = (tpl?: SmsTemplateRow, duplicate?: boolean) => {
    setEditingTpl(tpl && !duplicate ? tpl : null);
    setFormName(tpl ? (duplicate ? `${tpl.name} (Copy)` : tpl.name) : '');
    setFormPurpose((tpl?.purpose as any) || 'Transactional');
    setFormState(duplicate ? 'Draft' : ((tpl?.state as any) || 'Draft'));
    setFormBody(tpl ? cleanTokensForForm(tpl.body) : '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const hasUnicode = /[^\x00-\x7F]/.test(formBody);
    const payload = {
      ...(editingTpl ? { id: editingTpl.id } : {}),
      name: formName,
      purpose: formPurpose,
      state: formState,
      body: formBody,
      encoding: hasUnicode ? 'Unicode' : 'GSM-7',
      language: hasUnicode ? 'ne' : 'en',
    };
    try {
      const res: any = await ApiClient.post('/api/v1/admin/notifications/sms-templates', payload);
      const data = res?.data || res;
      if (Array.isArray(data?.templates)) setTemplates(data.templates);
      if (data?.created?.id) setSelectedId(data.created.id);
    } catch {
      if (editingTpl) {
        setTemplates((prev) =>
          prev.map((t) => (t.id === editingTpl.id ? { ...t, ...payload } : t))
        );
      } else {
        const nextId = `SMS-TPL-0${templates.length + 1}`;
        const created: SmsTemplateRow = {
          id: nextId,
          name: formName,
          purpose: formPurpose,
          eventCode: 'order.custom_sms',
          language: hasUnicode ? 'ne' : 'en',
          encoding: hasUnicode ? 'Unicode' : 'GSM-7',
          state: formState,
          routeMain: 'Not required',
          routeSub: 'Current domestic route',
          version: 'v1',
          updated: '01 Nov 2026',
          recentJob: 'None',
          recentStats: '0 / 0',
          body: formBody,
        };
        setTemplates((prev) => [created, ...prev]);
        setSelectedId(nextId);
      }
    } finally {
      setSubmitting(false);
      setModalOpen(false);
      showToast(editingTpl ? `Updated "${formName}"` : `Created SMS template "${formName}"`);
    }
  };

  const renderState = (state: string) => {
    const isAct = state === 'Active';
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
        {state}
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>SMS Templates</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Maintain concise text messages with clear encoding, personalization and segment costs.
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
          <span>Create SMS template</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>SMS templates</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {templates.length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            {templates.filter((t) => t.state === 'Active').length} active ·{' '}
            {templates.filter((t) => t.state === 'Draft').length} draft
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Transactional</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {templates.filter((t) => t.purpose === 'Transactional').length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Order updates and account security</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Marketing</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {templates.filter((t) => t.purpose === 'Marketing').length}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Opt-in audience only</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Encoding coverage</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>2</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>GSM-7 and Unicode (UCS-2)</div>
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
            placeholder="Search template name or message"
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
          <option value="en">en</option>
          <option value="ne">ne</option>
        </select>

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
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
          <option value="All states">All states</option>
          <option value="Active">Active</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {/* Amber Segment Warning Banner */}
      <div
        style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
          borderRadius: '10px',
          padding: '13px 18px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '11px',
          marginBottom: '16px',
        }}
      >
        <AlertTriangle size={16} color="#92400E" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>
            Segment counts are calculated after personalization
          </div>
          <div style={{ fontSize: '12px', color: '#475569' }}>
            GSM-7: 160 characters for one segment, 153 per concatenated segment. Unicode: 70 / 67. Longer names and Nepali text may increase cost.
          </div>
        </div>
      </div>

      {/* Main Split: SMS Template Library + Selected Message Preview */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 1fr',
          gap: '16px',
          alignItems: 'start',
          marginBottom: '16px',
        }}
      >
        {/* Left: SMS Template Library */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
          }}
        >
          <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
            SMS template library
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
            Provider registration is route-specific, not required for every SMS template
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
                    'TEMPLATE / PURPOSE',
                    'LANGUAGE',
                    'ENCODING',
                    'LOCAL STATE',
                    'ROUTE REGISTRATION',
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
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          {row.purpose} · {row.eventCode}
                        </div>
                      </td>
                      <td style={{ padding: '13px 8px', fontSize: '12px' }}>{row.language}</td>
                      <td style={{ padding: '13px 8px', fontSize: '12px' }}>{row.encoding}</td>
                      <td style={{ padding: '13px 8px' }}>{renderState(row.state)}</td>
                      <td style={{ padding: '13px 8px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 500 }}>{row.routeMain}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{row.routeSub}</div>
                      </td>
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

        {/* Right: Selected Message Preview */}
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
              Selected message preview
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
              {selectedTemplate.name} · {selectedTemplate.version} ·{' '}
              {selectedTemplate.language === 'ne' ? 'Nepali' : 'English'}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              {renderState(selectedTemplate.state)}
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
                onClick={() => showToast(`Rendered ${sampleLen} chars (${segmentCount} segment)`)}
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
                Preview
              </button>
            </div>

            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #F1F5F9',
                borderRadius: '10px',
                padding: '13px 14px',
                marginBottom: '12px',
              }}
            >
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#64748B',
                  letterSpacing: '0.4px',
                  marginBottom: '6px',
                }}
              >
                TEMPLATE WITH TOKENS
              </div>
              <div style={{ fontSize: '12px', color: '#0F172A', lineHeight: 1.55 }}>
                {selectedTemplate.body}
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #F1F5F9',
                borderRadius: '10px',
                padding: '14px',
                marginBottom: '14px',
              }}
            >
              <div style={{ fontSize: '11.5px', fontWeight: 700, marginBottom: '2px' }}>
                EVEREST · SMS
              </div>
              <div style={{ fontSize: '10.5px', color: '#64748B', marginBottom: '10px' }}>
                01 Nov 2026 · 09:12 NPT
              </div>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  fontSize: '12px',
                  color: '#0F172A',
                  lineHeight: 1.55,
                  marginBottom: '8px',
                }}
              >
                {renderedSample}
              </div>
              <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                Rendered sample · masked recipient +977 98••••••421
              </div>
            </div>

            {[
              { k: 'Sample character count', v: `${sampleLen} / ${singleLimit}` },
              {
                k: 'Encoding / estimated segments',
                v: `${selectedTemplate.encoding} · ${segmentCount} segment${segmentCount > 1 ? 's' : ''}`,
              },
              { k: 'Remaining in first segment', v: `${remainingFirst} characters` },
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
              Count includes spaces and punctuation in the rendered example, not token names. GSM-7 extended characters consume two septets.
            </div>
          </div>
        )}
      </div>

      {/* Bottom Split: Personalization Values + Routing and Governance */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.08fr 1fr',
          gap: '16px',
          marginBottom: '16px',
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
            Personalization values
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
            Required at send time · no personal data in this preview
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
                {['TOKEN', 'SAMPLE VALUE', 'VALIDATION'].map((c) => (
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
              {SMS_TOKENS.map((t) => (
                <tr key={t.token} style={{ borderBottom: '1px solid #F1F5F9', fontSize: '12px' }}>
                  <td style={{ padding: '12px 8px', fontWeight: 600 }}>{t.token}</td>
                  <td style={{ padding: '12px 8px', color: '#334155' }}>{t.sample}</td>
                  <td style={{ padding: '12px 8px', color: '#475569' }}>{t.validation}</td>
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
            <span>Showing 1–3 of 3 records</span>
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
            Replacing any token with Nepali text changes the whole message to Unicode. Recalculate the rendered payload before queueing.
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
              Routing and governance
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
              Selected template · operational configuration
            </div>

            {[
              { k: 'Sender / provider', v: 'EVEREST / Sparrow SMS' },
              {
                k: 'Purpose / consent',
                v:
                  selectedTemplate.purpose === 'Marketing'
                    ? 'Marketing · explicit opt-in'
                    : 'Transactional · order service',
              },
              {
                k: 'Route registration',
                v:
                  selectedTemplate.routeMain === 'Registered'
                    ? 'Registered on approved sender route'
                    : 'Not required on selected route',
              },
              {
                k: 'Version / updated',
                v: `${selectedTemplate.version} · ${selectedTemplate.updated}`,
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

            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <button
                type="button"
                onClick={() => showToast(`Showing version history for ${selectedTemplate.name}`)}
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

      {/* Before Activation Checklist */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '20px 22px',
          marginBottom: '18px',
        }}
      >
        <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
          Before activation
        </div>
        <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
          A compact checklist for predictable SMS delivery
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '18px',
          }}
        >
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>
              Personalization
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              Resolve every required token; do not send empty names, order IDs or amounts.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>
              Encoding &amp; cost
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              Preview the longest realistic values and review any multi-segment messages.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>
              Recipient policy
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              Use masked recipients in logs. Marketing needs opt-in and an approved opt-out path.
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 10:20 NPT · Asia/Kathmandu</span>
        <span>Everest Pasal / Notifications &amp; Communication</span>
      </div>

      {/* Create / Edit SMS Template Modal */}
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
              maxWidth: '460px',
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
                {editingTpl ? 'Edit SMS Template' : 'Create SMS Template'}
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
                placeholder="e.g. Delivery slot confirmation"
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
                    fontSize: '12.5px',
                  }}
                >
                  <option value="Transactional">Transactional</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                  Local state
                </label>
                <select
                  value={formState}
                  onChange={(e) => setFormState(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '9px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                >
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                SMS body ({formBody.length} chars · {/[^\x00-\x7F]/.test(formBody) ? 'Unicode' : 'GSM-7'})
              </label>
              <textarea
                rows={3}
                required
                placeholder="Write the SMS message to send to the customer..."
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
                {submitting ? 'Saving...' : 'Save SMS template'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
