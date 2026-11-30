// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Notifications & Communication > Notification History
// Visual Source of Truth: media_1795843927010_9957c214.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Download, AlertTriangle, Eye, CheckCircle2 } from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface NotificationJobRow {
  id: string;
  title: string;
  eventSub: string;
  channel: 'SMS' | 'Push' | 'Email' | 'WhatsApp' | string;
  audience: string;
  recipientsSub: string;
  initiator: string;
  initiatorSub: string;
  sentTime: string;
  sentTimeSub: string;
  status: 'Queued' | 'Sending' | 'Partial failure' | 'Completed' | string;
  previewBody: string;
  platformsLang: string;
  sentDelivered: string;
  failedAwaiting: string;
  uniqueOpens: string;
}

const INITIAL_HISTORY_JOBS: NotificationJobRow[] = [
  {
    id: 'NTF-261101-1050',
    title: 'Delivery slot reminder',
    eventSub: 'delivery.slot_reminder',
    channel: 'SMS',
    audience: 'Kathmandu customers',
    recipientsSub: '400 recipients',
    initiator: 'System',
    initiatorSub: 'Event automation',
    sentTime: 'Not yet sent',
    sentTimeSub: 'Queued at 10:29',
    status: 'Queued',
    previewBody: 'Namaste Asha, your Everest Pasal delivery window starts between 13:00–15:00 NPT today.',
    platformsLang: 'Sparrow SMS / English',
    sentDelivered: '0 / 0 (400 queued)',
    failedAwaiting: '0 / 0',
    uniqueOpens: 'Not applicable (SMS)',
  },
  {
    id: 'NTF-261101-1044',
    title: 'Your weekend picks await',
    eventSub: 'campaign.weekend',
    channel: 'Push',
    audience: 'Returning shoppers',
    recipientsSub: '4,000 devices',
    initiator: 'Sita Adhikari',
    initiatorSub: 'Marketing Admin',
    sentTime: '01 Nov 2026',
    sentTimeSub: '10:25',
    status: 'Sending',
    previewBody: 'New arrivals from your favourite local stores.',
    platformsLang: 'Android + iOS / English',
    sentDelivered: '2,800 / 2,520',
    failedAwaiting: '80 / 200',
    uniqueOpens: '202 · 8.0% of delivered',
  },
  {
    id: 'NTF-261101-1047',
    title: 'Order confirmation',
    eventSub: 'order.confirmed · en v3',
    channel: 'Email',
    audience: 'Order event batch',
    recipientsSub: '2,400 recipients',
    initiator: 'System',
    initiatorSub: 'Event automation',
    sentTime: '01 Nov 2026',
    sentTimeSub: '08:00–10:20',
    status: 'Partial failure',
    previewBody:
      'Your order {{order_id}} is confirmed. Our local sellers are getting your items ready for delivery.',
    platformsLang: 'Amazon SES / English',
    sentDelivered: '2,400 / 2,328',
    failedAwaiting: '48 / 24',
    uniqueOpens: '702 · 30.2% of delivered',
  },
  {
    id: 'NTF-261101-1046',
    title: 'Out for delivery',
    eventSub: 'order.out_for_delivery · en v2',
    channel: 'SMS',
    audience: 'Delivery event batch',
    recipientsSub: '1,200 recipients',
    initiator: 'System',
    initiatorSub: 'Event automation',
    sentTime: '01 Nov 2026',
    sentTimeSub: '08:00–10:20',
    status: 'Partial failure',
    previewBody:
      'Namaste {{first_name}}, your order {{order_id}} is out for delivery. Please keep NPR {{amount}} ready.',
    platformsLang: 'Sparrow SMS / English',
    sentDelivered: '1,200 / 1,164',
    failedAwaiting: '24 / 12',
    uniqueOpens: 'No read receipts (SMS)',
  },
  {
    id: 'NTF-261101-1045',
    title: 'Order dispatched',
    eventSub: 'order_dispatched_en · v3',
    channel: 'WhatsApp',
    audience: 'Dispatch event batch',
    recipientsSub: '600 recipients',
    initiator: 'System',
    initiatorSub: 'Event automation',
    sentTime: '01 Nov 2026',
    sentTimeSub: '08:15–10:00',
    status: 'Partial failure',
    previewBody:
      'Namaste {{1}}, your Everest Pasal order {{2}} has been dispatched to {{3}}.',
    platformsLang: 'Meta Cloud API / English',
    sentDelivered: '600 / 540',
    failedAwaiting: '30 / 30',
    uniqueOpens: '378 read · 70.0% of delivered',
  },
  {
    id: 'NTF-261101-1048',
    title: 'Tihar essentials are here',
    eventSub: 'campaign.tihar',
    channel: 'Push',
    audience: 'Kathmandu Valley',
    recipientsSub: '8,000 devices',
    initiator: 'Sita Adhikari',
    initiatorSub: 'Marketing Admin',
    sentTime: '01 Nov 2026',
    sentTimeSub: '09:00',
    status: 'Partial failure',
    previewBody: 'Shop festive picks and enjoy free delivery in Kathmandu.',
    platformsLang: 'Android + iOS / English',
    sentDelivered: '8,000 / 7,600',
    failedAwaiting: '200 / 200',
    uniqueOpens: '912 · 12.0% of delivered',
  },
  {
    id: 'NTF-261031-1042',
    title: 'Payment received',
    eventSub: 'payment.captured · en v2',
    channel: 'Email',
    audience: 'Paid order customers',
    recipientsSub: '950 recipients',
    initiator: 'System',
    initiatorSub: 'Event automation',
    sentTime: '31 Oct 2026',
    sentTimeSub: '16:00–18:00',
    status: 'Completed',
    previewBody: 'We have received your payment for order {{order_id}}.',
    platformsLang: 'Amazon SES / English',
    sentDelivered: '950 / 950',
    failedAwaiting: '0 / 0',
    uniqueOpens: '342 · 36.0% of delivered',
  },
  {
    id: 'NTF-261031-1041',
    title: 'Login verification',
    eventSub: 'account.otp · en v2',
    channel: 'SMS',
    audience: 'Account sign-ins',
    recipientsSub: '340 recipients',
    initiator: 'System',
    initiatorSub: 'Event automation',
    sentTime: '31 Oct 2026',
    sentTimeSub: '14:00–18:00',
    status: 'Completed',
    previewBody: 'Everest Pasal verification code: ****** (masked in audit history).',
    platformsLang: 'Sparrow SMS / English',
    sentDelivered: '340 / 340',
    failedAwaiting: '0 / 0',
    uniqueOpens: 'No read receipts (SMS)',
  },
];

export const AdminNotificationHistoryPage: React.FC = () => {
  const { navigate } = useRouter();
  const [jobs, setJobs] = useState<NotificationJobRow[]>(INITIAL_HISTORY_JOBS);
  const [selectedId, setSelectedId] = useState<string>('NTF-261101-1048');

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('26 Oct–01 Nov 2026');
  const [channelFilter, setChannelFilter] = useState('All channels');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  useEffect(() => {
    (async () => {
      try {
        const res: any = await ApiClient.get('/api/v1/admin/notifications/history');
        const payload = res?.data || res;
        if (Array.isArray(payload?.jobs) && payload.jobs.length > 0) {
          setJobs(payload.jobs);
        }
      } catch {}
    })();
  }, []);

  const filteredRows = useMemo(() => {
    return jobs.filter((j) => {
      if (channelFilter !== 'All channels' && j.channel !== channelFilter) return false;
      if (statusFilter !== 'All statuses' && j.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !j.id.toLowerCase().includes(q) &&
          !j.title.toLowerCase().includes(q) &&
          !j.initiator.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [jobs, channelFilter, statusFilter, searchQuery]);

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedId) || jobs[5] || jobs[0],
    [jobs, selectedId]
  );

  const handleExportHistory = () => {
    openExportDialog({
      filename: 'everest-pasal-notification-history-nov-2026',
      title: 'Everest Pasal — Notification Job Audit History',
      subtitle: `Cross-channel notification jobs (${dateFilter}) · Nepal Time (NPT)`,
      docReference: 'NTF-HST-20261101',
      headers: [
        'Notification ID',
        'Message / Event',
        'Channel',
        'Audience / Recipients',
        'Initiator',
        'Sent Time (NPT)',
        'Aggregate Status',
      ],
      rows: filteredRows.map((j) => [
        j.id,
        `${j.title} (${j.eventSub})`,
        j.channel,
        `${j.audience} (${j.recipientsSub})`,
        `${j.initiator} (${j.initiatorSub})`,
        `${j.sentTime} ${j.sentTimeSub}`,
        j.status,
      ]),
      totals: {
        'Notification Jobs (7 Days)': '32',
        Completed: '24',
        'Partial Failure': '6',
        'In Progress': '2 (1 sending · 1 queued)',
      },
    });
  };

  const renderStatus = (status: string) => {
    const isCompleted = status === 'Completed';
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3.5px 10px',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: isCompleted ? '#DCFCE7' : '#FEF3C7',
          color: isCompleted ? '#15803D' : '#92400E',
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>
            Notification History
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Audit notification jobs and broadcasts across channels, from initiation to aggregate outcome.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportHistory}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '9px 15px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#0F172A',
            cursor: 'pointer',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <Download size={14} color="#475569" />
          <span>Export history</span>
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
            Notification jobs · 7 days
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>32</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>26 Oct–01 Nov · all channels</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Completed</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>24</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            Submission finished · no known failures
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Partial failure</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>6</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            Submission finished · some recipients failed
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>In progress</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>2</div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>1 sending · 1 queued</div>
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
            placeholder="Search notification ID, message or initiator"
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
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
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
          <option value="All channels">All channels</option>
          <option value="Push">Push</option>
          <option value="Email">Email</option>
          <option value="SMS">SMS</option>
          <option value="WhatsApp">WhatsApp</option>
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
          <option value="Queued">Queued</option>
          <option value="Sending">Sending</option>
          <option value="Partial failure">Partial failure</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {/* Amber Info Banner */}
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
              This history shows jobs, not individual delivery events
            </div>
            <div style={{ fontSize: '12px', color: '#475569' }}>
              One job may target thousands of recipients. Open Delivery Logs for per-recipient attempts, provider responses and timestamped transitions.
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
          Open delivery logs →
        </button>
      </div>

      {/* Notification Jobs Table Card */}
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
              Notification jobs
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
              Most recent 8 of 32 jobs · all timestamps in Nepal time
            </div>
          </div>
          <button
            type="button"
            onClick={handleExportHistory}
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
            Saved exports →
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
                  'NOTIFICATION ID',
                  'MESSAGE / EVENT',
                  'CHANNEL',
                  'AUDIENCE / RECIPIENTS',
                  'INITIATOR',
                  'SENT TIME · NPT',
                  'AGGREGATE STATUS',
                  'ACTION',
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
                const active = selectedJob?.id === row.id;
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
                    <td style={{ padding: '14px 10px', fontSize: '12.5px', fontWeight: 600 }}>
                      {row.id}
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>
                        {row.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{row.eventSub}</div>
                    </td>
                    <td style={{ padding: '14px 10px', fontSize: '12.5px' }}>{row.channel}</td>
                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>
                        {row.audience}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{row.recipientsSub}</div>
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.initiator}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{row.initiatorSub}</div>
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{row.sentTime}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{row.sentTimeSub}</div>
                    </td>
                    <td style={{ padding: '14px 10px' }}>{renderStatus(row.status)}</td>
                    <td style={{ padding: '14px 10px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(row.id);
                          showToast(`Loaded snapshot for ${row.id}`);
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
                        <Eye size={13} />
                        <span>Details</span>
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
          <span>Showing 1–{filteredRows.length} of 32 jobs · Page 1 of 4</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>8 per page</span>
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
            <span>1 of 4</span>
            <button
              type="button"
              onClick={() => showToast('Showing most recent 8 jobs in illustrative snapshot')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Job Snapshot + Job Timeline */}
      {selectedJob && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.32fr 1fr',
            gap: '16px',
            alignItems: 'start',
            marginBottom: '16px',
          }}
        >
          {/* Left: Job Snapshot */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Job snapshot
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
              {selectedJob.id} · {selectedJob.title}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              {renderStatus(selectedJob.status)}
              <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                Broadcast submission completed at 09:04 NPT
              </span>
            </div>

            <div style={{ fontSize: '12.5px', color: '#0F172A', marginBottom: '12px' }}>
              {selectedJob.previewBody}
            </div>

            {[
              { k: 'Initiated by', v: `${selectedJob.initiator} · ${selectedJob.initiatorSub}` },
              {
                k: 'Audience snapshot',
                v:
                  selectedJob.id === 'NTF-261101-1048'
                    ? '8,000 eligible devices'
                    : `${selectedJob.audience} · ${selectedJob.recipientsSub}`,
              },
              { k: 'Platforms / language', v: selectedJob.platformsLang },
              { k: 'Sent / delivered', v: selectedJob.sentDelivered },
              { k: 'Failed / awaiting final event', v: selectedJob.failedAwaiting },
              { k: 'Unique opens', v: selectedJob.uniqueOpens },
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

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px' }}>
              <button
                type="button"
                onClick={() => showToast(`Viewing full execution manifest for ${selectedJob.id}`)}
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
                View full details
              </button>
              <button
                type="button"
                onClick={handleExportHistory}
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
                Export recipients
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/notifications/delivery-logs')}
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
                Open delivery logs
              </button>
            </div>
          </div>

          {/* Right: Job Timeline */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Job timeline
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>
              Job-level checkpoints · recipient events are in Delivery Logs
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                {
                  t: '08:45',
                  title: 'Created',
                  desc: 'Audience and content snapshot saved by Sita Adhikari.',
                },
                {
                  t: '08:58',
                  title: 'Validated',
                  desc: '8,000 opted-in devices; invalid tokens suppressed.',
                },
                {
                  t: '09:00',
                  title: 'Submission started',
                  desc: 'Messages dispatched to FCM and APNs.',
                },
                {
                  t: '09:04',
                  title: 'Submission completed',
                  desc: '8,000 accepted by providers; not all delivered.',
                },
                {
                  t: '10:20',
                  title: 'Current aggregate',
                  desc: '7,600 delivered, 200 failed, 200 awaiting final.',
                },
              ].map((cp) => (
                <div key={cp.t} style={{ display: 'flex', gap: '14px', fontSize: '12px' }}>
                  <span style={{ color: '#64748B', minWidth: '38px', fontSize: '11.5px' }}>{cp.t}</span>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: '2px' }}>{cp.title}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.45 }}>
                      {cp.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* How to Read Aggregate Statuses */}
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
          How to read aggregate statuses
        </div>
        <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '14px' }}>
          Job state describes the batch; delivery state describes an individual message
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '18px',
          }}
        >
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Completed</div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              Submission ended with no known recipient failures. Final receipts may still be pending.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>
              Partial failure
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              Submission ended and at least one recipient failed. Delivery totals continue to update.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>
              Sending / queued
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.55 }}>
              Submission is still running or has not started. These are not delivered states.
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 10:20 NPT · Asia/Kathmandu</span>
        <span>Everest Pasal / Notifications &amp; Communication</span>
      </div>
    </div>
  );
};
