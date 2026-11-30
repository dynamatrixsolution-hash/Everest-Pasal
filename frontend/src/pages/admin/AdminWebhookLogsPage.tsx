// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Webhook Logs
// Visual Source of Truth: media_1795932075859_b4cf039b.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { useRouter } from '../../router/index.js';
import { Banner, Btn, Card, Col, exportTable, FilterBar, Grid, KV, Kpis, LinkBtn, Modal, OpsHeader, OpsPage, OpsTable, Pill, toneFor, Two, useToast, usePersisted } from './OpsKit.js';
import { WEBHOOKS, WebhookEvent } from './OpsData.js';

export const AdminWebhookLogsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [toast] = useToast();
  const [events] = usePersisted<WebhookEvent>('webhook-logs', WEBHOOKS);
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('Last 24 hours');
  const [state, setState] = useState('All delivery states');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          (state === 'All delivery states' || e.status === state) &&
          (!search.trim() || `${e.id} ${e.type} ${e.provider} ${e.order || ''} ${e.shipment || ''}`.toLowerCase().includes(search.toLowerCase()))
      ),
    [events, search, state]
  );

  const inspect = (e: WebhookEvent) => navigate(`/admin/operations/webhooks/details?id=${e.id}`);

  const cols: Col<WebhookEvent>[] = [
    { label: 'Event ID / Type', render: (e) => <Two top={e.id} sub={e.type} /> },
    { label: 'Provider', render: (e) => e.provider },
    { label: 'Response', render: (e) => e.response },
    { label: 'Status', render: (e) => <Pill label={e.status} tone={e.status === 'Duplicate' ? 'gray' : toneFor(e.status)} /> },
    { label: 'Attempts', render: (e) => `${e.attempts} / 5` },
    { label: 'Received (NPT)', render: (e) => e.received },
    { label: 'Action', render: (e) => <LinkBtn onClick={() => inspect(e)}>Inspect →</LinkBtn> },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Webhook Logs"
        subtitle="Inspect incoming events, delivery attempts and safe replay eligibility."
        onExport={() => exportTable('Webhook Logs', ['Event ID', 'Type', 'Provider', 'Response', 'Status', 'Attempts', 'Received'], filtered.map((e) => [e.id, e.type, e.provider, e.response, e.status, `${e.attempts}/5`, e.received]))}
        primaryLabel="Delivery settings"
        onPrimary={() => setSettingsOpen(true)}
      />
      <FilterBar
        search={search}
        onSearch={setSearch}
        placeholder="Search event ID or order"
        selects={[
          { value: range, onChange: setRange, options: ['Last 24 hours', 'Last 7 days'] },
          { value: state, onChange: setState, options: ['All delivery states', 'Delivered', 'Retrying', 'Exhausted', 'Duplicate'] },
        ]}
        onReset={() => { setSearch(''); setRange('Last 24 hours'); setState('All delivery states'); }}
      />
      <Kpis
        items={[
          { label: 'Received events', value: '12,480', sub: 'Last 24 hours' },
          { label: 'Delivered', value: '12,405', sub: '99.4% delivery rate' },
          { label: 'Retry scheduled', value: '62', sub: 'Exponential backoff enabled' },
          { label: 'Retries exhausted', value: '13', sub: 'Manual investigation required' },
        ]}
      />
      <Banner tone="amber" title="13 events have exhausted automatic delivery attempts" text="Review response errors before replaying. Duplicate events are checked against their event ID." />
      <div style={{ marginBottom: '18px' }}>
        <Card title="Incoming webhook events" subtitle="12,480 events in scope · Sorted by most recent delivery attempt" pad={false}>
          <OpsTable cols={cols} rows={filtered} rowKey={(e) => e.id} pageSize={8} noun="events" total={filtered.length === events.length ? 12480 : filtered.length} />
        </Card>
      </div>
      <Grid cols="1fr 1fr">
        <Card title="Delivery policy & safeguards" subtitle="Controls applied to every incoming event">
          <KV rows={[['Verification', 'Provider signature required'], ['Deduplication', 'Event ID checked before processing'], ['Automatic attempts', '5 attempts · Exponential backoff'], ['Retention', '30 days · Sensitive fields redacted']]} />
        </Card>
        <Card title="Endpoint activity" subtitle="Latest checks · Production ingress">
          <KV rows={[['Payments endpoint', '/webhooks/payments · Healthy'], ['Logistics endpoint', '/webhooks/logistics · Degraded'], ['Messaging endpoint', '/webhooks/messaging · Healthy'], ['Last security check', '10:30 NPT · All signatures verified']]} />
        </Card>
      </Grid>
      <Card title="Replay safely" subtitle="Investigate the response, fix the cause, then replay only the selected event">
        <Grid cols="1fr 1fr 1fr" mb={0}>
          <Two top="1. Inspect delivery" sub="Review attempts, response and correlation ID." />
          <Two top="2. Verify eligibility" sub="Confirm signature and duplicate protection." />
          <Two top="3. Replay & audit" sub="Manual replay is recorded with actor and reason." />
        </Grid>
      </Card>

      {settingsOpen && (
        <Modal title="Delivery settings" subtitle="Applied to all production ingress endpoints" onClose={() => setSettingsOpen(false)} footer={<Btn variant="primary" onClick={() => setSettingsOpen(false)}>Close</Btn>}>
          <KV rows={[['Max automatic attempts', '5'], ['Backoff', 'Exponential · 30 sec base'], ['Signature verification', 'Required'], ['Replay permission', 'Platform admins only']]} />
        </Modal>
      )}
    </OpsPage>
  );
};
