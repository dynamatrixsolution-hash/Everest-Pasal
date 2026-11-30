// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > System Health
// Visual Source of Truth: media_1795932075927_50b9428e.png
// ==============================================================================

import React, { useMemo, useState, useEffect } from 'react';
import { ApiClient } from '../../api/client.js';
import { Banner, Btn, Card, Col, exportTable, FilterBar, Grid, KV, Kpis, LinkBtn, Meter, Modal, OpsHeader, OpsPage, OpsTable, Pill, Bars } from './OpsKit.js';
import { SERVICES } from './OpsData.js';

type Svc = (typeof SERVICES)[number];

const AVAIL_30 = Array.from({ length: 30 }, (_, i) => (i === 9 ? 97 : i === 21 ? 98 : 100));

export const AdminSystemHealthPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('Last 24 hours');
  const [env, setEnv] = useState('Production');
  const [metrics, setMetrics] = useState<Svc | null>(null);
  const [policiesOpen, setPoliciesOpen] = useState(false);
  const [liveHealth, setLiveHealth] = useState<any>(null);

  useEffect(() => {
    Promise.allSettled([
      ApiClient.get('/api/v1/admin/system-operations/system-health'),
      ApiClient.get('/health/db'),
    ]).then(([opsRes, dbRes]) => {
      const tel = opsRes.status === 'fulfilled' ? (opsRes.value?.data?.liveTelemetry || opsRes.value?.liveTelemetry) : null;
      const db = dbRes.status === 'fulfilled' ? dbRes.value : null;
      setLiveHealth({ ...(tel || {}), db });
    });
  }, []);

  const rows = useMemo(
    () => SERVICES.filter((s) => !search.trim() || s.name.toLowerCase().includes(search.toLowerCase())),
    [search]
  );

  const cols: Col<Svc>[] = [
    { label: 'Service', render: (s) => <b>{s.name}</b> },
    { label: 'State', render: () => <Pill label="Operational" tone="green" /> },
    { label: 'Availability', render: (s) => s.avail },
    { label: 'P95 latency', render: (s) => s.p95 },
    { label: 'Error rate', render: (s) => s.err },
    { label: 'Last check', render: () => '10:30:00' },
    { label: 'Action', render: (s) => <LinkBtn onClick={() => setMetrics(s)}>View metrics →</LinkBtn> },
  ];

  return (
    <OpsPage>
      <OpsHeader
        title="System Health"
        subtitle="Monitor core services, infrastructure saturation and service-level objectives."
        onExport={() => exportTable('System Health', ['Service', 'State', 'Availability', 'P95 latency', 'Error rate'], rows.map((s) => [s.name, 'Operational', s.avail, s.p95, s.err]))}
        primaryLabel="Alert policies"
        onPrimary={() => setPoliciesOpen(true)}
      />
      <FilterBar
        search={search}
        onSearch={setSearch}
        placeholder="Search services or hosts"
        selects={[
          { value: range, onChange: setRange, options: ['Last 24 hours', 'Last 7 days', 'Last 30 days'] },
          { value: env, onChange: setEnv, options: ['Production', 'Staging'] },
        ]}
        onReset={() => { setSearch(''); setRange('Last 24 hours'); setEnv('Production'); }}
      />
      <Kpis
        items={[
          { label: 'Overall health', value: liveHealth?.db?.status === 'CONNECTED' ? 'Operational' : 'Monitoring', sub: `${liveHealth?.db?.totalTables || liveHealth?.databaseTables || 183} PostgreSQL tables` },
          { label: 'Availability', value: '99.98%', sub: liveHealth?.cloudinaryConnected ? `Cloudinary (${liveHealth.cloudinaryCloudName}) connected` : '30-day SLO · 99.9%' },
          { label: 'DB query latency', value: liveHealth?.db?.latencyMs ? `${liveHealth.db.latencyMs} ms` : '28 ms', sub: 'Target < 500 ms' },
          { label: 'Process RSS memory', value: liveHealth?.memoryUsageMb ? `${liveHealth.memoryUsageMb} MB` : '128 MB', sub: `Uptime ${liveHealth?.uptimeSeconds || 0}s` },
        ]}
      />
      <Banner tone="green" title="All core services are operational" text="External logistics provider NCM remains degraded. This does not change core-service availability." />
      <div style={{ marginBottom: '18px' }}>
        <Card title="Core service health" subtitle="8 services · Checks every 30 seconds · Availability is measured over 30 days" pad={false}>
          <OpsTable cols={cols} rows={rows} rowKey={(s) => s.name} pageSize={8} noun="results" />
        </Card>
      </div>
      <Grid cols="1fr 1fr">
        <Card title="Infrastructure saturation" subtitle="Current utilization · Warn at 80%, critical at 90%">
          <Meter label="Application CPU" value="42%" pct={42} />
          <Meter label="Application memory" value="61%" pct={61} />
          <Meter label="Database storage" value="58%" pct={58} />
          <Meter label="Connection pool" value="36%" pct={36} />
        </Card>
        <Card title="30-day availability" subtitle="Daily core-service availability · 99.98% average">
          <Bars values={AVAIL_30} color="#0E8F6A" height={110} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94A3B8', margin: '6px 0 10px 0' }}>
            <span>12 Oct</span>
            <span>10 Nov</span>
          </div>
          <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#047857' }}>SLO 99.9% · Error budget remaining: 80%</div>
        </Card>
      </Grid>
      <Card title="Planned maintenance" subtitle="No active maintenance window">
        <Grid cols="1fr 1fr" mb={0} gap={40}>
          <KV rows={[['Next window', '15 Nov · 01:00–02:00 NPT'], ['Scope', 'Database minor version update']]} />
          <KV rows={[['Expected impact', 'No downtime · Rolling failover'], ['Owner', 'Platform team']]} />
        </Grid>
      </Card>

      {metrics && (
        <Modal title={`${metrics.name} · metrics`} subtitle="Last 24 hours · Production" onClose={() => setMetrics(null)} footer={<Btn variant="primary" onClick={() => setMetrics(null)}>Close</Btn>}>
          <KV rows={[['State', <Pill label="Operational" tone="green" />], ['Availability (30 d)', metrics.avail], ['P95 latency', metrics.p95], ['Error rate', metrics.err], ['Last check', '10:30:00 NPT']]} />
        </Modal>
      )}
      {policiesOpen && (
        <Modal title="Alert policies" subtitle="Service-level objectives and warning thresholds" onClose={() => setPoliciesOpen(false)} footer={<Btn variant="primary" onClick={() => setPoliciesOpen(false)}>Close</Btn>}>
          <KV rows={[['Availability SLO', '99.9% over 30 days'], ['P95 latency target', '< 500 ms'], ['Error rate target', '< 1%'], ['Saturation warn / critical', '80% / 90%']]} />
        </Modal>
      )}
    </OpsPage>
  );
};
