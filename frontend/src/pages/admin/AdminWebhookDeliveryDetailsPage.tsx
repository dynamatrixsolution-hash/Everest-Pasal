// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Webhook Delivery Details
// Visual Source of Truth: media_1795932075878_5fa1632f.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { useRouter } from '../../router/index.js';
import { Banner, Btn, Card, CodeBox, Col, exportTable, FilterBar, Grid, KV, Kpis, LinkBtn, Modal, OpsHeader, OpsPage, OpsTable, Pill, TextArea, toneFor, useToast, usePersisted, Tone } from './OpsKit.js';
import { AttemptRow, buildWebhookAttempts, WEBHOOKS, WebhookEvent } from './OpsData.js';

const RESP_TEXT: Record<string, [string, string]> = {
  '504': ['Gateway timeout', 'Provider gateway timed out after 5,000 ms.'],
  '503': ['Service unavailable', 'Provider service was unavailable.'],
  '200': ['OK', 'Endpoint acknowledged the event.'],
};

export const AdminWebhookDeliveryDetailsPage: React.FC = () => {
  const { navigate, query } = useRouter();
  const [toast, showToast] = useToast();
  const [events, saveEvents] = usePersisted<WebhookEvent>('webhook-logs', WEBHOOKS);
  const id = query.get('id') || 'evt_782941';
  const ev = useMemo(() => events.find((e) => e.id === id) || events[0], [events, id]);
  const [replayOpen, setReplayOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [env, setEnv] = useState('Production');
  const [view, setView] = useState('Event details');

  const attempts = useMemo(() => buildWebhookAttempts(ev), [ev]);
  const [respLabel, respText] = RESP_TEXT[ev.response] || ['Error', 'Unexpected provider response.'];
  const respTone: Tone = ev.response === '200' ? 'green' : 'red';

  const bannerTone: Tone = ev.status === 'Retrying' ? 'amber' : ev.status === 'Exhausted' ? 'red' : ev.status === 'Duplicate' ? 'blue' : 'green';
  const bannerTitle =
    ev.status === 'Retrying' ? `Retry scheduled for ${ev.nextAttempt} NPT`
    : ev.status === 'Exhausted' ? 'Automatic delivery attempts exhausted'
    : ev.status === 'Duplicate' ? 'Duplicate event detected and skipped'
    : 'Event delivered successfully';
  const bannerText =
    ev.status === 'Retrying' ? `The latest attempt returned HTTP ${ev.response}. Manual replay does not cancel the scheduled retry; deduplication prevents repeat processing.`
    : ev.status === 'Exhausted' ? 'All 5 automatic attempts failed. Review the response, fix the cause, then replay this event once.'
    : ev.status === 'Duplicate' ? 'This event ID was already processed. No second processing occurred.'
    : 'The destination acknowledged the event. Replay is available but usually unnecessary.';

  const payload = JSON.stringify(
    { id: ev.id, type: ev.type, ...(ev.shipment ? { shipment_id: ev.shipment } : {}), ...(ev.order ? { order_id: ev.order } : {}), status: 'in_transit', customer_phone: '[REDACTED]', correlation_id: ev.correlation },
    null,
    2
  );

  const confirmReplay = () => {
    saveEvents(events.map((e) => (e.id === ev.id ? { ...e, manualReplays: e.manualReplays + 1 } : e)));
    setReplayOpen(false);
    setReason('');
    showToast(`Replay of ${ev.id} recorded in the audit trail. Original event ID retained.`);
  };

  const cols: Col<AttemptRow>[] = [
    { label: 'Attempt', render: (r) => r.n },
    { label: 'Started (NPT)', render: (r) => r.started },
    { label: 'Response', render: (r) => r.response },
    { label: 'Duration', render: (r) => r.duration },
    { label: 'Outcome', render: (r) => <Pill label={r.outcome} tone={r.outcome === 'Duplicate' ? 'gray' : toneFor(r.outcome)} /> },
    { label: 'Next step', render: (r) => <span style={{ color: '#0B4EA2', fontWeight: 600 }}>{r.next}</span> },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Webhook Delivery Details"
        subtitle={`${ev.id} · ${ev.type} · ${ev.provider}`}
        onExport={() => exportTable(`Webhook ${ev.id}`, ['Attempt', 'Started', 'Response', 'Duration', 'Outcome', 'Next step'], attempts.map((a) => [a.n, a.started, a.response, a.duration, a.outcome, a.next]))}
        primaryLabel="Replay event"
        onPrimary={() => setReplayOpen(true)}
      />
      <FilterBar
        back={{ label: '← Back to Webhook Logs', onClick: () => navigate('/admin/operations/webhooks') }}
        selects={[
          { value: env, onChange: setEnv, options: ['Production', 'Staging'] },
          { value: view, onChange: setView, options: ['Event details', 'Attempts only'] },
        ]}
        onReset={() => { setEnv('Production'); setView('Event details'); }}
      />
      <Kpis
        items={[
          { label: 'Delivery state', value: ev.status, sub: ev.nextAttempt ? `Next attempt · ${ev.nextAttempt} NPT` : 'No further automatic attempts' },
          { label: 'Latest response', value: ev.response, sub: respLabel },
          { label: 'Attempts used', value: `${ev.attempts} / 5`, sub: `${5 - ev.attempts} automatic attempts remain` },
          { label: 'Signature', value: 'Verified', sub: 'Checked on receipt' },
        ]}
      />
      <Banner tone={bannerTone} title={bannerTitle} text={bannerText} />
      <Grid cols="1fr 1fr">
        <Card title="Event context" subtitle="Inbound event · Sensitive values are masked">
          <KV rows={[['Event ID', ev.id], ['Provider', ev.provider], ['Endpoint', ev.endpoint], ['Related shipment', ev.shipment ? `${ev.shipment} · Order ${ev.order}` : ev.order ? `Order ${ev.order}` : '—'], ['Received at', `10 Nov 2026 · ${ev.received} NPT`]]} />
        </Card>
        <Card title="Latest delivery response" subtitle={`Attempt ${ev.attempts} · ${attempts[0].started} NPT`}>
          <div style={{ marginBottom: '12px' }}><Pill label={`${ev.response} · ${respLabel}`} tone={respTone} /></div>
          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '10px' }}>{respText}</div>
          <KV rows={[['Correlation ID', ev.correlation], ['Response body', respLabel], ['Next attempt', ev.nextAttempt ? `${ev.nextAttempt} NPT · Attempt ${ev.attempts + 1} of 5` : 'None scheduled']]} />
        </Card>
      </Grid>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Delivery attempts" subtitle="Newest first · Automatic retry policy: 5 total attempts" pad={false}>
          <OpsTable cols={cols} rows={attempts} rowKey={(r) => String(r.n)} pageSize={5} noun="results" />
        </Card>
      </div>
      <Grid cols="minmax(0,1.6fr) minmax(260px,1fr)" mb={0}>
        <Card title="Event payload" subtitle="JSON · Redacted view · Copy payload" right={<LinkBtn onClick={() => { navigator.clipboard?.writeText(payload); showToast('Redacted payload copied.'); }}>Copy payload</LinkBtn>}>
          <CodeBox minHeight={190}>{payload}</CodeBox>
        </Card>
        <Card title="Security & replay" subtitle="Only authorized administrators can replay events.">
          <KV rows={[['Signature', 'Verified'], ['Duplicate check', ev.status === 'Duplicate' ? 'Skipped · duplicate' : 'Not processed'], ['PII handling', 'Redacted'], ['Manual replays', String(ev.manualReplays)]]} />
          <div style={{ fontSize: '11.5px', color: '#64748B', margin: '14px 0' }}>Replay requires a reason and creates an audit record. The original event ID is retained.</div>
          <LinkBtn onClick={() => navigate('/admin/operations/errors')}>View related errors →</LinkBtn>
        </Card>
      </Grid>

      {replayOpen && (
        <Modal
          title={`Replay ${ev.id}`}
          subtitle="Manual replay is audited and protected by duplicate detection"
          onClose={() => setReplayOpen(false)}
          footer={<>
            <Btn onClick={() => setReplayOpen(false)}>Cancel</Btn>
            <Btn variant="primary" disabled={reason.trim().length < 5} onClick={confirmReplay}>Confirm replay</Btn>
          </>}
        >
          <div style={{ marginBottom: '8px' }}>A reason is required (min. 5 characters).</div>
          <TextArea value={reason} onChange={setReason} placeholder="e.g. Provider recovered; replay to apply final shipment status" />
        </Modal>
      )}
    </OpsPage>
  );
};
