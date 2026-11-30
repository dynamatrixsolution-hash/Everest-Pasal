// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Notifications & Communication > Push Notifications
// Visual Source of Truth: media_1795843927039_bc2fc6fc.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  AlertTriangle,
  Eye,
  Edit3,
  Copy,
  X,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { BrandLogo } from '../../components/Common/BrandLogo.js';
import { useRouter } from '../../router/index.js';
import { DatePickerInput } from '../../components/Common/DatePickerInput.js';

interface PushBroadcastRow {
  id: string;
  title: string;
  body: string;
  subtitle: string;
  audience: string;
  audiencePlatformSub: string;
  platform: string;
  audienceGroup: string;
  scheduleDate: string;
  scheduleSub: string;
  sent: number | null;
  delivered: number | null;
  failed: number;
  awaitingFinal: number;
  androidCount: number;
  iosCount: number;
  engagementMain: string;
  engagementSub: string;
  state: 'Completed' | 'Sending' | 'Scheduled' | 'Draft' | string;
  actionLabel: string;
  deepLink: string;
  ctaLabel: string;
  createdBy: string;
  language: string;
}

const INITIAL_PUSH_BROADCASTS: PushBroadcastRow[] = [
  {
    id: 'NTF-261101-1048',
    title: 'Tihar essentials are here',
    body: 'Shop festive picks and enjoy free delivery in Kathmandu.',
    subtitle: 'NTF-261101-1048 · Shop festive picks and enjoy free delivery in Kathmandu.',
    audience: '8,000 app customers',
    audiencePlatformSub: 'Kathmandu Valley · Android + iOS',
    platform: 'Android + iOS',
    audienceGroup: 'App customers',
    scheduleDate: '01 Nov 2026',
    scheduleSub: '09:00 · Sent',
    sent: 8000,
    delivered: 7600,
    failed: 200,
    awaitingFinal: 200,
    androidCount: 6200,
    iosCount: 1800,
    engagementMain: '912 unique opens',
    engagementSub: '12.0% of delivered',
    state: 'Completed',
    actionLabel: 'View report',
    deepLink: 'everestpasal://collections/tihar',
    ctaLabel: 'Explore festive picks →',
    createdBy: 'Sita Adhikari · Marketing Admin',
    language: 'English (en)',
  },
  {
    id: 'NTF-261101-1044',
    title: 'Your weekend picks await',
    body: 'New arrivals from your favourite local stores.',
    subtitle: 'NTF-261101-1044 · New arrivals from your favourite local stores.',
    audience: '4,000 returning shoppers',
    audiencePlatformSub: 'Nepal · Android + iOS',
    platform: 'Android + iOS',
    audienceGroup: 'Returning shoppers',
    scheduleDate: '01 Nov 2026',
    scheduleSub: '10:25 · In progress',
    sent: 2800,
    delivered: 2520,
    failed: 80,
    awaitingFinal: 200,
    androidCount: 3100,
    iosCount: 900,
    engagementMain: '202 unique opens',
    engagementSub: '8.0% of delivered',
    state: 'Sending',
    actionLabel: 'View progress',
    deepLink: 'everestpasal://collections/weekend',
    ctaLabel: 'Browse weekend picks →',
    createdBy: 'Sita Adhikari · Marketing Admin',
    language: 'English (en)',
  },
  {
    id: 'NTF-261102-1001',
    title: 'Tihar deals start tomorrow',
    body: 'Save on gifts, lights and home essentials.',
    subtitle: 'NTF-261102-1001 · Save on gifts, lights and home essentials.',
    audience: '12,000 opted-in customers',
    audiencePlatformSub: 'Nepal · Android + iOS',
    platform: 'Android + iOS',
    audienceGroup: 'Opted-in customers',
    scheduleDate: '02 Nov 2026',
    scheduleSub: '08:00 · Scheduled',
    sent: null,
    delivered: null,
    failed: 0,
    awaitingFinal: 0,
    androidCount: 9400,
    iosCount: 2600,
    engagementMain: 'Not sent',
    engagementSub: 'No engagement yet',
    state: 'Scheduled',
    actionLabel: 'Edit schedule',
    deepLink: 'everestpasal://campaigns/tihar-deals',
    ctaLabel: 'Preview Tihar deals →',
    createdBy: 'Sita Adhikari · Marketing Admin',
    language: 'English (en)',
  },
  {
    id: 'DRAFT-PKR-01',
    title: 'Pokhara delivery update',
    body: 'Faster local delivery is coming to your neighbourhood.',
    subtitle: 'Draft · Faster local delivery is coming to your neighbourhood.',
    audience: 'Pokhara customers',
    audiencePlatformSub: 'Segment not finalized',
    platform: 'Android + iOS',
    audienceGroup: 'Pokhara customers',
    scheduleDate: 'Not scheduled',
    scheduleSub: 'Updated 31 Oct · 18:40',
    sent: null,
    delivered: null,
    failed: 0,
    awaitingFinal: 0,
    androidCount: 1400,
    iosCount: 400,
    engagementMain: 'Not sent',
    engagementSub: 'Draft only',
    state: 'Draft',
    actionLabel: 'Edit draft',
    deepLink: 'everestpasal://delivery/pokhara',
    ctaLabel: 'Check delivery zones →',
    createdBy: 'Rajesh Sharma · Super Admin',
    language: 'English (en)',
  },
  {
    id: 'NTF-261031-1039',
    title: 'Welcome to Everest Pasal',
    body: 'Discover local stores, delivered to your door.',
    subtitle: 'NTF-261031-1039 · Discover local stores, delivered to your door.',
    audience: '2,000 new app customers',
    audiencePlatformSub: 'Nepal · Android',
    platform: 'Android',
    audienceGroup: 'New app customers',
    scheduleDate: '31 Oct 2026',
    scheduleSub: '17:00 · Sent',
    sent: 2000,
    delivered: 1920,
    failed: 40,
    awaitingFinal: 40,
    androidCount: 2000,
    iosCount: 0,
    engagementMain: '288 unique opens',
    engagementSub: '15.0% of delivered',
    state: 'Completed',
    actionLabel: 'Duplicate',
    deepLink: 'everestpasal://welcome',
    ctaLabel: 'Start exploring →',
    createdBy: 'System · Onboarding Flow',
    language: 'English (en)',
  },
];

export const AdminPushNotificationsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [broadcasts, setBroadcasts] = useState<PushBroadcastRow[]>(INITIAL_PUSH_BROADCASTS);
  const [selectedId, setSelectedId] = useState<string>('NTF-261101-1048');

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('26 Oct–01 Nov 2026');
  const [platformFilter, setPlatformFilter] = useState('All platforms');
  const [stateFilter, setStateFilter] = useState('All states');
  const [audienceFilter, setAudienceFilter] = useState('All audiences');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<PushBroadcastRow | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formAudience, setFormAudience] = useState('8,000 app customers');
  const [formPlatform, setFormPlatform] = useState('Android + iOS');
  const [formSchedule, setFormSchedule] = useState('03 Nov 2026');
  const [formDeepLink, setFormDeepLink] = useState('everestpasal://collections/tihar');
  const [formState, setFormState] = useState<'Scheduled' | 'Draft'>('Scheduled');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  useEffect(() => {
    (async () => {
      try {
        const res: any = await ApiClient.get('/api/v1/admin/notifications/push');
        const payload = res?.data || res;
        if (Array.isArray(payload?.broadcasts) && payload.broadcasts.length > 0) {
          setBroadcasts(payload.broadcasts);
        }
      } catch {}
    })();
  }, []);

  const filteredRows = useMemo(() => {
    return broadcasts.filter((b) => {
      if (platformFilter !== 'All platforms' && b.platform !== platformFilter) return false;
      if (stateFilter !== 'All states' && b.state !== stateFilter) return false;
      if (audienceFilter !== 'All audiences' && b.audienceGroup !== audienceFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !b.title.toLowerCase().includes(q) &&
          !b.id.toLowerCase().includes(q) &&
          !b.body.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [broadcasts, platformFilter, stateFilter, audienceFilter, searchQuery]);

  const selectedBroadcast = useMemo(
    () => broadcasts.find((b) => b.id === selectedId) || broadcasts[0],
    [broadcasts, selectedId]
  );

  const scheduledCount = useMemo(
    () => broadcasts.filter((b) => b.state === 'Scheduled').length,
    [broadcasts]
  );
  const draftCount = useMemo(
    () => broadcasts.filter((b) => b.state === 'Draft').length,
    [broadcasts]
  );

  const openCreateModal = (duplicateFrom?: PushBroadcastRow) => {
    setEditingRow(null);
    setFormTitle(duplicateFrom ? `${duplicateFrom.title} (Copy)` : '');
    setFormBody(duplicateFrom ? duplicateFrom.body : '');
    setFormAudience(duplicateFrom ? duplicateFrom.audience : '8,000 app customers');
    setFormPlatform(duplicateFrom ? duplicateFrom.platform : 'Android + iOS');
    setFormSchedule('03 Nov 2026');
    setFormDeepLink(duplicateFrom ? duplicateFrom.deepLink : 'everestpasal://collections/tihar');
    setFormState('Scheduled');
    setModalOpen(true);
  };

  const openEditModal = (row: PushBroadcastRow) => {
    setEditingRow(row);
    setFormTitle(row.title);
    setFormBody(row.body);
    setFormAudience(row.audience);
    setFormPlatform(row.platform);
    setFormSchedule(row.scheduleDate === 'Not scheduled' ? '03 Nov 2026' : row.scheduleDate);
    setFormDeepLink(row.deepLink);
    setFormState(row.state === 'Draft' ? 'Draft' : 'Scheduled');
    setModalOpen(true);
  };

  const handleSaveBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...(editingRow ? { id: editingRow.id } : {}),
      title: formTitle,
      body: formBody,
      audience: formAudience,
      platform: formPlatform,
      scheduleDate: formState === 'Draft' ? 'Not scheduled' : formSchedule,
      deepLink: formDeepLink,
      state: formState,
    };
    try {
      const res: any = await ApiClient.post('/api/v1/admin/notifications/push', payload);
      const data = res?.data || res;
      if (Array.isArray(data?.broadcasts)) setBroadcasts(data.broadcasts);
      if (data?.created?.id) setSelectedId(data.created.id);
    } catch {
      if (editingRow) {
        setBroadcasts((prev) =>
          prev.map((b) =>
            b.id === editingRow.id
              ? {
                  ...b,
                  title: formTitle,
                  body: formBody,
                  subtitle: `${b.id} · ${formBody}`,
                  audience: formAudience,
                  platform: formPlatform,
                  scheduleDate: formState === 'Draft' ? 'Not scheduled' : formSchedule,
                  deepLink: formDeepLink,
                  state: formState,
                }
              : b
          )
        );
      } else {
        const nextId = `NTF-261102-${1002 + broadcasts.length}`;
        const created: PushBroadcastRow = {
          id: nextId,
          title: formTitle,
          body: formBody,
          subtitle: `${nextId} · ${formBody}`,
          audience: formAudience,
          audiencePlatformSub: `Nepal · ${formPlatform}`,
          platform: formPlatform,
          audienceGroup: 'App customers',
          scheduleDate: formState === 'Draft' ? 'Not scheduled' : formSchedule,
          scheduleSub: formState === 'Draft' ? 'Draft saved' : '09:00 · Scheduled',
          sent: null,
          delivered: null,
          failed: 0,
          awaitingFinal: 0,
          androidCount: 6200,
          iosCount: 1800,
          engagementMain: 'Not sent',
          engagementSub: formState === 'Draft' ? 'Draft only' : 'No engagement yet',
          state: formState,
          actionLabel: formState === 'Draft' ? 'Edit draft' : 'Edit schedule',
          deepLink: formDeepLink,
          ctaLabel: 'Explore festive picks →',
          createdBy: 'Rajesh Sharma · Super Admin',
          language: 'English (en)',
        };
        setBroadcasts((prev) => [created, ...prev]);
        setSelectedId(nextId);
      }
    } finally {
      setSubmitting(false);
      setModalOpen(false);
      showToast(editingRow ? `Updated "${formTitle}"` : `Saved broadcast "${formTitle}"`);
    }
  };

  const renderStatePill = (state: string) => {
    const styles: Record<string, { bg: string; color: string }> = {
      Completed: { bg: '#DCFCE7', color: '#15803D' },
      Sending: { bg: '#FEF3C7', color: '#92400E' },
      Scheduled: { bg: '#FEF3C7', color: '#92400E' },
      Draft: { bg: '#F1F5F9', color: '#475569' },
    };
    const s = styles[state] || styles.Draft;
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3.5px 10px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: s.bg,
          color: s.color,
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Push Notifications</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Create and monitor app broadcasts for customers across Nepal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal()}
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
          <span>Create push notification</span>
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
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Sent · last 7 days</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>48,000</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Provider-accepted device messages</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Delivery rate</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>95.00%</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>45,600 delivered / 48,000 sent</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Unique opens</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>5,472</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>12.0% of delivered · tracked devices</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Upcoming broadcasts</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {scheduledCount + draftCount}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            {scheduledCount} scheduled · {draftCount} draft
          </div>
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
            placeholder="Search title or broadcast ID"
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
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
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
          <option value="26 Oct–01 Nov 2026">26 Oct–01 Nov 2026</option>
          <option value="Last 24 hours">Last 24 hours</option>
        </select>

        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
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
          <option value="All platforms">All platforms</option>
          <option value="Android + iOS">Android + iOS</option>
          <option value="Android">Android</option>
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
          <option value="Completed">Completed</option>
          <option value="Sending">Sending</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Draft">Draft</option>
        </select>

        <select
          value={audienceFilter}
          onChange={(e) => setAudienceFilter(e.target.value)}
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
          <option value="All audiences">All audiences</option>
          <option value="App customers">App customers</option>
          <option value="Returning shoppers">Returning shoppers</option>
          <option value="Opted-in customers">Opted-in customers</option>
          <option value="Pokhara customers">Pokhara customers</option>
          <option value="New app customers">New app customers</option>
        </select>
      </div>

      {/* Amber Token Banner */}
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
              1,200 device tokens are no longer registered
            </div>
            <div style={{ fontSize: '12px', color: '#475569' }}>
              Exclude invalid tokens before your next broadcast. Delivery tracking and opens depend on platform SDK support.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin/notifications/delivery-logs')}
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
          Review tokens →
        </button>
      </div>

      {/* Broadcast Management Table Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '20px 22px',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '14px',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Broadcast management
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
              {broadcasts.length} broadcasts · sent and delivered are device-message counts
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/customers')}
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
            Manage audiences →
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '880px' }}>
            <thead>
              <tr
                style={{
                  borderTop: '1px solid #F1F5F9',
                  borderBottom: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                }}
              >
                {[
                  'BROADCAST / MESSAGE',
                  'AUDIENCE / PLATFORM',
                  'SCHEDULE · NPT',
                  'SENT / DELIVERED',
                  'ENGAGEMENT',
                  'STATE',
                  'ACTIONS',
                ].map((col) => (
                  <th
                    key={col}
                    style={{
                      textAlign: 'left',
                      padding: '11px 10px',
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
                const isSelected = selectedBroadcast?.id === row.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      backgroundColor: isSelected ? '#F8FAFC' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '14px 10px', maxWidth: '280px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>
                        {row.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.4 }}>
                        {row.subtitle}
                      </div>
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>
                        {row.audience}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{row.audiencePlatformSub}</div>
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.scheduleDate}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{row.scheduleSub}</div>
                    </td>
                    <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>
                      {row.sent !== null && row.delivered !== null
                        ? `${row.sent.toLocaleString()} / ${row.delivered.toLocaleString()}`
                        : '— / —'}
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.engagementMain}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{row.engagementSub}</div>
                    </td>
                    <td style={{ padding: '14px 10px' }}>{renderStatePill(row.state)}</td>
                    <td style={{ padding: '14px 10px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(row.id);
                          if (row.actionLabel.startsWith('Edit')) {
                            openEditModal(row);
                          } else if (row.actionLabel === 'Duplicate') {
                            openCreateModal(row);
                          } else {
                            showToast(`Selected ${row.id} (${row.title})`);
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
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        {row.actionLabel.startsWith('Edit') ? (
                          <Edit3 size={13} />
                        ) : row.actionLabel === 'Duplicate' ? (
                          <Copy size={13} />
                        ) : (
                          <Eye size={13} />
                        )}
                        <span>{row.actionLabel}</span>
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
            Showing {filteredRows.length > 0 ? `1–${filteredRows.length}` : '0'} of {broadcasts.length}{' '}
            records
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

      {/* Selected Broadcast + Push Preview */}
      {selectedBroadcast && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.28fr 1fr',
            gap: '16px',
            marginBottom: '16px',
          }}
        >
          {/* Left: Selected Broadcast */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Selected broadcast
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
              {selectedBroadcast.id} · {selectedBroadcast.title}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '14px',
              }}
            >
              {renderStatePill(selectedBroadcast.state)}
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                {selectedBroadcast.state === 'Completed'
                  ? 'Submission finished · delivery events may still arrive'
                  : selectedBroadcast.scheduleSub}
              </span>
            </div>

            {[
              {
                k: 'Audience snapshot',
                v: `${(selectedBroadcast.androidCount + selectedBroadcast.iosCount).toLocaleString()} eligible devices`,
              },
              {
                k: 'Android / iOS',
                v: `${selectedBroadcast.androidCount.toLocaleString()} / ${selectedBroadcast.iosCount.toLocaleString()}`,
              },
              {
                k: 'Delivered / failed / awaiting final',
                v:
                  selectedBroadcast.delivered !== null
                    ? `${selectedBroadcast.delivered.toLocaleString()} / ${selectedBroadcast.failed} / ${selectedBroadcast.awaitingFinal}`
                    : 'Not yet dispatched',
              },
              { k: 'Deep link', v: selectedBroadcast.deepLink },
              { k: 'Created by', v: selectedBroadcast.createdBy },
            ].map((item) => (
              <div
                key={item.k}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10.5px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12.5px',
                }}
              >
                <span style={{ color: '#64748B' }}>{item.k}</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{item.v}</span>
              </div>
            ))}

            <p style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.55, margin: '12px 0 14px 0' }}>
              Recipient consent and quiet-hour rules were checked before submission. Opens are unique notification opens, not order conversions.
            </p>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => navigate('/admin/notifications/history')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0F172A',
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                View report
              </button>
              <button
                type="button"
                onClick={() => openCreateModal(selectedBroadcast)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0F172A',
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Duplicate broadcast
              </button>
            </div>
          </div>

          {/* Right: Push Preview */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>Push preview</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
              Illustrative Android notification · expanded view
            </div>

            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #F1F5F9',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: '#64748B',
                  marginBottom: '12px',
                  maxWidth: '220px',
                }}
              >
                <span>09:00</span>
                <span>01 NOV 2026</span>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '15px 16px',
                  marginBottom: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px',
                  }}
                >
                  <BrandLogo variant="horizontal" height={22} />
                  <span style={{ fontSize: '11px', color: '#64748B' }}>now</span>
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '4px' }}>
                  {selectedBroadcast.title}
                </div>
                <div style={{ fontSize: '12px', color: '#334155', marginBottom: '10px', lineHeight: 1.5 }}>
                  {selectedBroadcast.body}
                </div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#0B4EA2' }}>
                  {selectedBroadcast.ctaLabel}
                </div>
              </div>

              <div style={{ fontSize: '11px', color: '#64748B' }}>
                Tap opens the Tihar collection. Appearance varies by device and operating system.
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid #F1F5F9',
                fontSize: '12.5px',
              }}
            >
              <span style={{ color: '#64748B' }}>Title / body length</span>
              <span style={{ fontWeight: 700 }}>
                {selectedBroadcast.title.length} / {selectedBroadcast.body.length} characters
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 0 2px 0',
                fontSize: '12.5px',
              }}
            >
              <span style={{ color: '#64748B' }}>Language</span>
              <span style={{ fontWeight: 700 }}>{selectedBroadcast.language}</span>
            </div>
          </div>
        </div>
      )}

      {/* Sending Safeguards */}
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
          Sending safeguards
        </div>
        <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
          Applied to every broadcast before it reaches a provider
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '18px',
          }}
        >
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Consent first</div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              Only opted-in app devices are included. Unsubscribed and invalid tokens are suppressed.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>
              Local-time scheduling
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              All dates use Nepal time (UTC+05:45). Quiet hours: 21:00–07:00 NPT.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>
              Delivery is not an open
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              Provider acceptance, confirmed delivery and app opens are measured separately.
            </div>
          </div>
        </div>
      </div>

      {/* Footer Metadata */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '11px',
          color: '#64748B',
        }}
      >
        <span>Illustrative data · 01 Nov 2026, 10:20 NPT · Asia/Kathmandu</span>
        <span>Everest Pasal / Notifications &amp; Communication</span>
      </div>

      {/* Create / Edit Push Broadcast Modal */}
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
            onSubmit={handleSaveBroadcast}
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
                {editingRow ? 'Edit Push Broadcast' : 'Create Push Notification'}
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
                Notification title
              </label>
              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Tihar essentials are here"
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
                Message body
              </label>
              <textarea
                required
                rows={2}
                value={formBody}
                onChange={(e) => setFormBody(e.target.value)}
                placeholder="Shop festive picks and enjoy free delivery in Kathmandu."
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
                  Platform
                </label>
                <select
                  value={formPlatform}
                  onChange={(e) => setFormPlatform(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                >
                  <option value="Android + iOS">Android + iOS</option>
                  <option value="Android">Android</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                  Broadcast state
                </label>
                <select
                  value={formState}
                  onChange={(e) => setFormState(e.target.value as 'Scheduled' | 'Draft')}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                  }}
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                  Schedule date (NPT)
                </label>
                <DatePickerInput
                  value={/^\d{4}-\d{2}-\d{2}$/.test(formSchedule) ? formSchedule : ''}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={setFormSchedule}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px' }}>
                  Deep link
                </label>
                <input
                  type="text"
                  value={formDeepLink}
                  onChange={(e) => setFormDeepLink(e.target.value)}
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
                {submitting ? 'Saving...' : 'Save broadcast'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
