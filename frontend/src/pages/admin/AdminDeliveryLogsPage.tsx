// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Notifications & Communication > Delivery Logs
// Visual Source of Truth: media_1795843927000_48dc46b6.jpg
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  AlertTriangle,
  FileText,
  RotateCw,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { useRouter } from '../../router/index.js';

interface DeliveryEventRow {
  rowId: string;
  messageId: string;
  jobId: string;
  recipient: string;
  channel: 'SMS' | 'Email' | 'Push' | 'WhatsApp' | string;
  provider: string;
  sender: string;
  eventTime: string;
  status: 'Queued' | 'Sent' | 'Delivered' | 'Failed' | string;
  reasonMain: string;
  reasonSub: string;
  attempt: string;
  retryEligible: boolean;
  errorCode: string;
  providerResponse: string;
  nextRetry: string;
}

const INITIAL_DELIVERY_EVENTS: DeliveryEventRow[] = [
  {
    rowId: 'EV-01',
    messageId: 'MSG-1046-0421',
    jobId: 'NTF-261101-1046',
    recipient: '+977 98••••••421',
    channel: 'SMS',
    provider: 'Sparrow SMS',
    sender: 'Sparrow SMS / EVEREST',
    eventTime: '01 Nov · 09:12:00',
    status: 'Queued',
    reasonMain: '—',
    reasonSub: '',
    attempt: '1',
    retryEligible: false,
    errorCode: 'NONE',
    providerResponse: 'Queued in domestic outbound buffer',
    nextRetry: 'Not applicable',
  },
  {
    rowId: 'EV-02',
    messageId: 'MSG-1046-0421',
    jobId: 'NTF-261101-1046',
    recipient: '+977 98••••••421',
    channel: 'SMS',
    provider: 'Sparrow SMS',
    sender: 'Sparrow SMS / EVEREST',
    eventTime: '01 Nov · 09:12:01',
    status: 'Sent',
    reasonMain: '—',
    reasonSub: '',
    attempt: '1',
    retryEligible: false,
    errorCode: 'NONE',
    providerResponse: '202 Accepted by Sparrow SMS gateway',
    nextRetry: 'Not applicable',
  },
  {
    rowId: 'EV-03',
    messageId: 'MSG-1046-0421',
    jobId: 'NTF-261101-1046',
    recipient: '+977 98••••••421',
    channel: 'SMS',
    provider: 'Sparrow SMS',
    sender: 'Sparrow SMS / EVEREST',
    eventTime: '01 Nov · 09:12:04',
    status: 'Delivered',
    reasonMain: '—',
    reasonSub: '',
    attempt: '1',
    retryEligible: false,
    errorCode: 'NONE',
    providerResponse: 'DLR DELIVRD received from carrier',
    nextRetry: 'Not applicable',
  },
  {
    rowId: 'EV-04',
    messageId: 'MSG-1046-0422',
    jobId: 'NTF-261101-1046',
    recipient: '+977 98••••••422',
    channel: 'SMS',
    provider: 'Sparrow SMS',
    sender: 'Sparrow SMS / EVEREST',
    eventTime: '01 Nov · 10:18:22',
    status: 'Failed',
    reasonMain: 'Rate limit · HTTP 429',
    reasonSub: 'Transient · retry after 10:20',
    attempt: '1 / 3',
    retryEligible: true,
    errorCode: 'HTTP 429 · THROTTLED',
    providerResponse: 'Rate limit exceeded; retry later',
    nextRetry: '01 Nov 2026, 10:20 NPT',
  },
  {
    rowId: 'EV-05',
    messageId: 'MSG-1047-0084',
    jobId: 'NTF-261101-1047',
    recipient: 'b***@example.com',
    channel: 'Email',
    provider: 'Amazon SES',
    sender: 'Amazon SES / orders@example.com',
    eventTime: '01 Nov · 10:18:38',
    status: 'Failed',
    reasonMain: 'Provider unavailable · 503',
    reasonSub: 'Transient · provider recovered',
    attempt: '1 / 3',
    retryEligible: true,
    errorCode: 'HTTP 503 · SERVICE_UNAVAILABLE',
    providerResponse: 'Upstream SES endpoint timed out; healthy since 10:10',
    nextRetry: '01 Nov 2026, 10:20 NPT',
  },
  {
    rowId: 'EV-06',
    messageId: 'MSG-1047-0085',
    jobId: 'NTF-261101-1047',
    recipient: 'c***@example.com',
    channel: 'Email',
    provider: 'Amazon SES',
    sender: 'Amazon SES / orders@example.com',
    eventTime: '01 Nov · 10:19:02',
    status: 'Failed',
    reasonMain: 'Mailbox does not exist · 5.1.1',
    reasonSub: 'Permanent · suppress address',
    attempt: '1 / 3',
    retryEligible: false,
    errorCode: 'SMTP 550 · 5.1.1 BOUNCE_HARD',
    providerResponse: '550 5.1.1 The email account that you tried to reach does not exist',
    nextRetry: 'Permanent failure · retries disabled',
  },
  {
    rowId: 'EV-07',
    messageId: 'MSG-1048-0192',
    jobId: 'NTF-261101-1048',
    recipient: 'Device ••••A7C2',
    channel: 'Push',
    provider: 'FCM',
    sender: 'FCM / Everest Pasal Android',
    eventTime: '01 Nov · 09:01:12',
    status: 'Failed',
    reasonMain: 'UNREGISTERED',
    reasonSub: 'Permanent · remove invalid token',
    attempt: '1 / 3',
    retryEligible: false,
    errorCode: 'FCM 404 · UNREGISTERED',
    providerResponse: 'Requested entity was not found; app uninstalled or token rotated',
    nextRetry: 'Permanent failure · token scheduled for removal',
  },
  {
    rowId: 'EV-08',
    messageId: 'MSG-1048-0193',
    jobId: 'NTF-261101-1048',
    recipient: 'Device ••••B8D3',
    channel: 'Push',
    provider: 'APNs',
    sender: 'APNs / Everest Pasal iOS',
    eventTime: '01 Nov · 09:01:14',
    status: 'Sent',
    reasonMain: 'Awaiting device receipt',
    reasonSub: 'No final delivery confirmation',
    attempt: '1',
    retryEligible: false,
    errorCode: 'PENDING_RECEIPT',
    providerResponse: 'APNs accepted push; device currently offline or in Low Data Mode',
    nextRetry: 'Awaiting final webhook',
  },
  {
    rowId: 'EV-09',
    messageId: 'MSG-1045-0036',
    jobId: 'NTF-261101-1045',
    recipient: '+977 98••••••036',
    channel: 'WhatsApp',
    provider: 'Meta Cloud API',
    sender: 'Meta Cloud API / Everest Pasal',
    eventTime: '01 Nov · 08:16:05',
    status: 'Delivered',
    reasonMain: '—',
    reasonSub: '',
    attempt: '1',
    retryEligible: false,
    errorCode: 'NONE',
    providerResponse: 'Webhook status=delivered received from Meta Cloud API',
    nextRetry: 'Not applicable',
  },
  {
    rowId: 'EV-10',
    messageId: 'MSG-1050-0001',
    jobId: 'NTF-261101-1050',
    recipient: '+977 98••••••501',
    channel: 'SMS',
    provider: 'Sparrow SMS',
    sender: 'Sparrow SMS / EVEREST',
    eventTime: '01 Nov · 10:29:41',
    status: 'Queued',
    reasonMain: 'Awaiting submission',
    reasonSub: 'No provider acceptance yet',
    attempt: '0',
    retryEligible: false,
    errorCode: 'QUEUED_BATCH',
    providerResponse: 'Scheduled worker batch awaiting dispatch slot',
    nextRetry: 'Pending initial attempt',
  },
];

export const AdminDeliveryLogsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [events, setEvents] = useState<DeliveryEventRow[]>(INITIAL_DELIVERY_EVENTS);
  const [selectedRowId, setSelectedRowId] = useState<string>('EV-04');
  const [retryCountMetric, setRetryCountMetric] = useState<number>(180);

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('26 Oct–01 Nov 2026');
  const [channelFilter, setChannelFilter] = useState('All channels');
  const [providerFilter, setProviderFilter] = useState('All providers');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3400);
  };

  const fetchLogs = async () => {
    try {
      const res: any = await ApiClient.get('/api/v1/admin/notifications/delivery-logs');
      const payload = res?.data || res;
      if (Array.isArray(payload?.events) && payload.events.length > 0) {
        setEvents(payload.events);
      }
    } catch {}
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredRows = useMemo(() => {
    return events.filter((ev) => {
      if (channelFilter !== 'All channels' && ev.channel !== channelFilter) return false;
      if (providerFilter !== 'All providers' && ev.provider !== providerFilter) return false;
      if (statusFilter !== 'All statuses' && ev.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !ev.messageId.toLowerCase().includes(q) &&
          !ev.jobId.toLowerCase().includes(q) &&
          !ev.reasonMain.toLowerCase().includes(q) &&
          !ev.errorCode.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [events, channelFilter, providerFilter, statusFilter, searchQuery]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.rowId === selectedRowId) || events[3] || events[0],
    [events, selectedRowId]
  );

  const handleRetryMessage = async (row: DeliveryEventRow) => {
    if (!row.retryEligible) {
      showToast('Only transient failures with remaining attempts can be retried.');
      return;
    }
    setSubmitting(true);
    try {
      const res: any = await ApiClient.post('/api/v1/admin/notifications/delivery-logs/retry', {
        rowId: row.rowId,
        messageId: row.messageId,
      });
      const payload = res?.data || res;
      if (Array.isArray(payload?.events)) setEvents(payload.events);
    } catch {
      setEvents((prev) =>
        prev.map((e) =>
          e.rowId === row.rowId
            ? {
                ...e,
                retryEligible: false,
                reasonSub: 'Retry queued · Attempt 2 / 3',
                attempt: '2 / 3',
              }
            : e
        )
      );
    } finally {
      setSubmitting(false);
      setRetryCountMetric((c) => Math.max(0, c - 1));
      showToast(`Retry attempt queued for ${row.messageId}`);
    }
  };

  const handleCopyDiagnostic = () => {
    if (!selectedEvent) return;
    const text = `${selectedEvent.messageId} (${selectedEvent.jobId}) | ${selectedEvent.sender} | ${selectedEvent.errorCode} | ${selectedEvent.providerResponse}`;
    try {
      navigator.clipboard?.writeText(text);
    } catch {}
    showToast(`Copied diagnostic for ${selectedEvent.messageId}`);
  };

  const handleExportLogs = () => {
    openExportDialog({
      filename: 'everest-pasal-delivery-logs-nov-2026',
      title: 'Everest Pasal — Recipient Delivery Event Logs',
      subtitle: `Append-only per-recipient events (${dateFilter}) · Masked PII`,
      docReference: 'NTF-DLG-20261101',
      headers: [
        'Message ID',
        'Job ID',
        'Masked Recipient',
        'Channel / Provider',
        'Event Time (NPT)',
        'Status',
        'Failure Reason / Code',
        'Attempt',
      ],
      rows: filteredRows.map((e) => [
        e.messageId,
        e.jobId,
        e.recipient,
        `${e.channel} · ${e.provider}`,
        e.eventTime,
        e.status,
        e.reasonMain,
        e.attempt,
      ]),
      totals: {
        'Delivered Messages (7 Days)': '114,600',
        'Failed Messages': '3,000 (2,820 permanent)',
        'Retry-Eligible Failures': String(retryCountMetric),
        'Awaiting Final Receipt': '2,400',
      },
    });
  };

  const renderStatus = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Queued: { bg: '#FEF3C7', color: '#92400E' },
      Sent: { bg: '#E0E7FF', color: '#3730A3' },
      Delivered: { bg: '#DCFCE7', color: '#15803D' },
      Failed: { bg: '#FEE2E2', color: '#B91C1C' },
    };
    const t = map[status] || { bg: '#F1F5F9', color: '#475569' };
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Delivery Logs</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Inspect per-recipient delivery events, provider errors and retry-eligible attempts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportLogs}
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
          <span>Export delivery logs</span>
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
            Delivered messages · 7 days
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            114,600
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            Unique messages · not event-row count
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>Failed messages</div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            3,000
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Latest outcome · 2,820 permanent</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>
            Retry-eligible failures
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            {retryCountMetric}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            120 SMS rate limits · 60 SES 503s
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>
            Awaiting final receipt
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '5px', lineHeight: 1.2 }}>
            2,400
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Sent to provider · not yet delivered</div>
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
            placeholder="Search message ID, job ID or error code"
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
          <option value="SMS">SMS</option>
          <option value="Email">Email</option>
          <option value="Push">Push</option>
          <option value="WhatsApp">WhatsApp</option>
        </select>

        <select
          value={providerFilter}
          onChange={(e) => setProviderFilter(e.target.value)}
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
          <option value="All providers">All providers</option>
          <option value="Sparrow SMS">Sparrow SMS</option>
          <option value="Amazon SES">Amazon SES</option>
          <option value="FCM">FCM</option>
          <option value="APNs">APNs</option>
          <option value="Meta Cloud API">Meta Cloud API</option>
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
          <option value="Sent">Sent</option>
          <option value="Delivered">Delivered</option>
          <option value="Failed">Failed</option>
        </select>
      </div>

      {/* Amber Append-Only Banner */}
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
            Delivery events are append-only and can repeat a message ID
          </div>
          <div style={{ fontSize: '12px', color: '#475569' }}>
            Queued → sent → delivered are separate events. Sent means accepted by a provider, not received by the customer. Only transient failures with attempts remaining can be retried.
          </div>
        </div>
      </div>

      {/* Recipient Delivery Events Table Card */}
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
              Recipient delivery events
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>
              {events.length} illustrative events · masked recipients · event timestamps in NPT
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              fetchLogs();
              showToast('Refreshed delivery event stream');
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
            <span>Refresh events</span>
            <RotateCw size={13} />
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
                  'MESSAGE / JOB ID',
                  'MASKED RECIPIENT',
                  'CHANNEL / PROVIDER',
                  'EVENT TIME',
                  'STATUS',
                  'FAILURE REASON / CODE',
                  'ATTEMPT',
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
              {filteredRows.map((ev) => {
                const active = selectedEvent?.rowId === ev.rowId;
                return (
                  <tr
                    key={ev.rowId}
                    onClick={() => setSelectedRowId(ev.rowId)}
                    style={{
                      borderBottom: '1px solid #F1F5F9',
                      backgroundColor: active ? '#F8FAFC' : '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '13px 10px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '2px' }}>
                        {ev.messageId}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{ev.jobId}</div>
                    </td>
                    <td style={{ padding: '13px 10px', fontSize: '12.5px', color: '#334155' }}>
                      {ev.recipient}
                    </td>
                    <td style={{ padding: '13px 10px' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, marginBottom: '2px' }}>
                        {ev.channel}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{ev.provider}</div>
                    </td>
                    <td style={{ padding: '13px 10px' }}>
                      <div style={{ fontSize: '12.5px', marginBottom: '2px' }}>{ev.eventTime}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>NPT</div>
                    </td>
                    <td style={{ padding: '13px 10px' }}>{renderStatus(ev.status)}</td>
                    <td style={{ padding: '13px 10px' }}>
                      <div style={{ fontSize: '12px', color: '#0F172A' }}>{ev.reasonMain}</div>
                      {ev.reasonSub && (
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                          {ev.reasonSub}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '13px 10px', fontSize: '12.5px' }}>{ev.attempt}</td>
                    <td style={{ padding: '13px 10px' }}>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRowId(ev.rowId);
                          if (ev.retryEligible) {
                            handleRetryMessage(ev);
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
                        {ev.retryEligible ? (
                          <>
                            <RotateCw size={13} />
                            <span>Retry</span>
                          </>
                        ) : (
                          <>
                            <FileText size={13} />
                            <span>Inspect</span>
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
            Showing {filteredRows.length > 0 ? `1–${filteredRows.length}` : '0'} of {events.length}{' '}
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

      {/* Selected Failure Diagnostic + Attempt Timeline */}
      {selectedEvent && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.32fr 1fr',
            gap: '16px',
            alignItems: 'start',
            marginBottom: '18px',
          }}
        >
          {/* Left: Selected Failure Diagnostic */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Selected failure diagnostic
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '12px' }}>
              {selectedEvent.messageId} · {selectedEvent.jobId}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              {renderStatus(selectedEvent.status)}
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: selectedEvent.retryEligible ? '#0B4EA2' : '#64748B',
                }}
              >
                {selectedEvent.retryEligible
                  ? 'Transient · retry eligible'
                  : selectedEvent.reasonSub || 'Event telemetry snapshot'}
              </span>
            </div>

            {[
              { k: 'Provider / sender', v: selectedEvent.sender },
              { k: 'Error code', v: selectedEvent.errorCode },
              { k: 'Provider response', v: selectedEvent.providerResponse },
              { k: 'Last attempt / maximum', v: selectedEvent.attempt },
              { k: 'Next eligible retry', v: selectedEvent.nextRetry },
              { k: 'Recipient', v: selectedEvent.recipient },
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
                <span style={{ fontWeight: 700, textAlign: 'right' }}>{item.v}</span>
              </div>
            ))}

            <p style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.55, margin: '12px 0 14px 0' }}>
              Provider rate limit has cleared. Retry creates a new attempt for this failed message only; delivered recipients are never replayed.
            </p>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                disabled={submitting || !selectedEvent.retryEligible}
                onClick={() => handleRetryMessage(selectedEvent)}
                style={{
                  padding: '8.5px 15px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: selectedEvent.retryEligible ? '#0B4EA2' : '#94A3B8',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: selectedEvent.retryEligible ? 'pointer' : 'not-allowed',
                }}
              >
                Retry failed message
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/notifications/history')}
                style={{
                  padding: '8.5px 14px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                View job
              </button>
              <button
                type="button"
                onClick={handleCopyDiagnostic}
                style={{
                  padding: '8.5px 14px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Copy diagnostic
              </button>
            </div>
          </div>

          {/* Right: Attempt Timeline */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px 22px',
            }}
          >
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '2px' }}>
              Attempt timeline
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '16px' }}>
              Selected message · one provider attempt so far
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '14px' }}>
              {[
                {
                  t: '10:18:20',
                  title: 'Queued',
                  desc: 'Message prepared with out-for-delivery template v2.',
                },
                {
                  t: '10:18:21',
                  title: 'Sent',
                  desc: 'Provider accepted the submission for processing.',
                },
                {
                  t: '10:18:22',
                  title: 'Failed',
                  desc: 'HTTP 429 returned downstream. No delivered receipt received.',
                },
                {
                  t: '10:20:00',
                  title: 'Retry eligible',
                  desc: 'Backoff elapsed; retry has not been requested.',
                },
              ].map((step) => (
                <div key={step.t} style={{ display: 'flex', gap: '14px', fontSize: '12px' }}>
                  <span style={{ color: '#64748B', minWidth: '50px', fontSize: '11.5px' }}>
                    {step.t}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: '2px' }}>{step.title}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.45 }}>
                      {step.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5 }}>
              Retries use exponential backoff with a maximum of 3 attempts. Permanent errors and delivered messages cannot be retried.
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
        <span>Illustrative data · 01 Nov 2026, 10:20 NPT · Asia/Kathmandu</span>
        <span>Everest Pasal / Notifications &amp; Communication</span>
      </div>
    </div>
  );
};
