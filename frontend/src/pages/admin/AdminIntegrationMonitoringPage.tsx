// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Integration Monitoring
// Visual Source of Truth: media_1795932075839_0a2e992d.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { Banner, Btn, Card, Col, exportTable, FilterBar, Kpis, KV, LinkBtn, Modal, OpsHeader, OpsPage, OpsTable, Pill, toneFor, Two, useToast, usePersisted } from './OpsKit.js';
import { CONNECTION_CHECKS, INTEGRATIONS, IntegrationRow } from './OpsData.js';

type Check = (typeof CONNECTION_CHECKS)[number];

export const AdminIntegrationMonitoringPage: React.FC = () => {
  const [toast, showToast] = useToast();
  const [rows, saveRows] = usePersisted<IntegrationRow>('integrations', INTEGRATIONS);
  const [search, setSearch] = useState('');
  const [provider, setProvider] = useState('All providers');
  const [status, setStatus] = useState('All statuses');
  const [detail, setDetail] = useState<IntegrationRow | null>(null);
  const [log, setLog] = useState<Check | null>(null);
  const [testing, setTesting] = useState(false);

  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          (provider === 'All providers' || r.name === provider) &&
          (status === 'All statuses' || r.status === status) &&
          (!search.trim() || `${r.name} ${r.category}`.toLowerCase().includes(search.toLowerCase()))
      ),
    [rows, search, provider, status]
  );

  const runTests = () => {
    setTesting(true);
    setTimeout(() => {
      saveRows(rows.map((r, i) => ({ ...r, lastSync: `10:31:${String(10 + i * 4).padStart(2, '0')}` })));
      setTesting(false);
      showToast('6 connection checks completed · 5 passed · 1 degraded (Nepal Can Move).');
    }, 900);
  };

  const cols: Col<IntegrationRow>[] = [
    { label: 'Provider / Category', render: (r) => <b>{r.name} · {r.category}</b> },
    { label: 'Status', render: (r) => <Pill label={r.status} tone={toneFor(r.status)} /> },
    { label: 'Success rate', render: (r) => r.success },
    { label: 'P95 latency', render: (r) => r.p95 },
    { label: 'Last sync', render: (r) => r.lastSync },
    { label: 'Action', render: (r) => <LinkBtn onClick={() => setDetail(r)}>{r.status === 'Degraded' ? 'Investigate →' : 'View details →'}</LinkBtn> },
  ];

  const checkCols: Col<Check>[] = [
    { label: 'Time (NPT)', render: (r) => r.time },
    { label: 'Provider', render: (r) => r.provider },
    { label: 'Check', render: (r) => r.check },
    { label: 'Result', render: (r) => <Pill label={r.result} tone={toneFor(r.result)} /> },
    { label: 'Detail', render: (r) => r.detail },
    { label: 'Action', render: (r) => <LinkBtn onClick={() => setLog(r)}>View log →</LinkBtn> },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Integration Monitoring"
        subtitle="Track provider availability, latency, credentials and the last successful synchronization."
        onExport={() => exportTable('Integration Monitoring', ['Provider', 'Category', 'Status', 'Success rate', 'P95 latency', 'Last sync'], filtered.map((r) => [r.name, r.category, r.status, r.success, r.p95, r.lastSync]))}
        primaryLabel={testing ? 'Testing…' : 'Test connections'}
        onPrimary={runTests}
      />
      <FilterBar
        search={search}
        onSearch={setSearch}
        placeholder="Search integrations"
        selects={[
          { value: provider, onChange: setProvider, options: ['All providers', ...INTEGRATIONS.map((i) => i.name)] },
          { value: status, onChange: setStatus, options: ['All statuses', 'Connected', 'Degraded'] },
        ]}
        onReset={() => { setSearch(''); setProvider('All providers'); setStatus('All statuses'); }}
      />
      <Kpis
        items={[
          { label: 'Connected', value: String(rows.filter((r) => r.status === 'Connected').length), sub: `of ${rows.length} configured providers` },
          { label: 'Degraded', value: String(rows.filter((r) => r.status === 'Degraded').length), sub: 'Nepal Can Move · Logistics' },
          { label: 'P95 response time', value: '842 ms', sub: 'Across provider requests' },
          { label: 'Failed requests', value: '38', sub: 'Last 24 hours' },
        ]}
      />
      <Banner
        tone="amber"
        title="Nepal Can Move is responding slowly"
        text="P95 latency is 4,820 ms; 38 requests failed in the last 24 hours. Credentials are valid."
        action="Investigate →"
        onAction={() => setDetail(rows.find((r) => r.status === 'Degraded') || rows[0])}
      />
      <div style={{ marginBottom: '18px' }}>
        <Card title="Configured integrations" subtitle="6 providers · Health based on the latest connection check" pad={false}>
          <OpsTable cols={cols} rows={filtered} rowKey={(r) => r.id} pageSize={6} noun="results" />
        </Card>
      </div>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Monitoring policy" subtitle="Checks every 60 seconds · Alert after 3 consecutive failures · Owner: Platform team">
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>Connection health, response time and credential expiry are monitored independently.</div>
        </Card>
      </div>
      <Card title="Recent connection checks" subtitle="Latest result for each provider · Credentials are never displayed" pad={false}>
        <OpsTable cols={checkCols} rows={CONNECTION_CHECKS} rowKey={(r) => r.time + r.provider + r.check} pageSize={5} noun="results" />
      </Card>

      {detail && (
        <Modal
          title={`${detail.name} · ${detail.category}`}
          subtitle={detail.status === 'Degraded' ? 'Degraded · automatic retries remain enabled' : 'Connected · healthy'}
          onClose={() => setDetail(null)}
          footer={<Btn variant="primary" onClick={() => setDetail(null)}>Close</Btn>}
        >
          <KV rows={[['Status', <Pill label={detail.status} tone={toneFor(detail.status)} />], ['Success rate', detail.success], ['P95 latency', detail.p95], ['Last sync', `${detail.lastSync} NPT`], ['Credentials', 'Valid · never displayed']]} />
        </Modal>
      )}
      {log && (
        <Modal title={`Connection log · ${log.provider}`} subtitle={`${log.check} · ${log.time} NPT`} onClose={() => setLog(null)} footer={<Btn variant="primary" onClick={() => setLog(null)}>Close</Btn>}>
          <Two top={<Pill label={log.result} tone={toneFor(log.result)} />} sub={log.detail} />
        </Modal>
      )}
    </OpsPage>
  );
};
