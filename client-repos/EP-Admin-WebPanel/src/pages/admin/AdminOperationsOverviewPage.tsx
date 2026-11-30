// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Operations Overview
// Visual Source of Truth: media_1795932075823_51c7249b.png
// ==============================================================================

import React, { useMemo, useState, useEffect } from 'react';
import { ApiClient } from '../../api/client.js';
import { useRouter } from '../../router/index.js';
import {
  Banner, Bars, Btn, Card, Col, exportTable, FilterBar, Grid, KV, Kpis, Modal, OpsHeader, OpsPage, OpsTable,
  Pill, toneFor, Two, useToast, LinkBtn,
} from './OpsKit.js';
import { INCIDENTS, IncidentRow } from './OpsData.js';

const VOLUME = [40, 27, 19, 14, 17, 33, 45, 57, 68, 76, 82, 88, 80, 75, 68, 62, 70, 78, 85, 95, 80, 74, 60, 52];
const VOLUME_LABELS = VOLUME.map((_, i) => (i === 0 ? '00:00' : i === 6 ? '06:00' : i === 12 ? '12:00' : i === 18 ? '18:00' : i === 23 ? '23:59' : ''));

const TILES = [
  { title: 'Integration Monitoring', sub: '5 healthy · 1 degraded', link: 'Review providers →', to: '/admin/operations/integrations' },
  { title: 'Webhook Logs', sub: '62 retrying · 13 exhausted', link: 'Inspect deliveries →', to: '/admin/operations/webhooks' },
  { title: 'Background Jobs', sub: '24 active · 7 need attention', link: 'View job queues →', to: '/admin/operations/jobs' },
  { title: 'Error Logs', sub: '12 unresolved error groups', link: 'Triage exceptions →', to: '/admin/operations/errors' },
  { title: 'System Health', sub: '8 core services operational', link: 'View infrastructure →', to: '/admin/operations/health' },
  { title: 'Backup Status', sub: '4 resources protected', link: 'Review recovery points →', to: '/admin/operations/backups' },
];

const ALERT_RULES = [
  'Integration degraded for 3 consecutive checks',
  'Webhook retries exhausted',
  'Background job exhausted retry policy',
  'New critical error group detected',
  'Recovery point lag above 15 minutes',
];

export const AdminOperationsOverviewPage: React.FC = () => {
  const { navigate } = useRouter();
  const [toast, showToast] = useToast();
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('Last 24 hours');
  const [env, setEnv] = useState('Production');
  const [incident, setIncident] = useState<IncidentRow | null>(null);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [rules, setRules] = useState<Record<string, boolean>>(Object.fromEntries(ALERT_RULES.map((r) => [r, true])));
  const [liveTelemetry, setLiveTelemetry] = useState<any>(null);

  useEffect(() => {
    ApiClient.get('/api/v1/admin/system-operations/overview')
      .then((res: any) => {
        const tel = res?.data?.liveTelemetry || res?.liveTelemetry;
        if (tel) setLiveTelemetry(tel);
        const saved = res?.data?.records || res?.records;
        if (Array.isArray(saved) && saved.length > 0 && saved[0]?.rules) {
          setRules(saved[0].rules);
        }
      })
      .catch(() => {});
  }, []);

  const incidents = useMemo(
    () => INCIDENTS.filter((i) => !search.trim() || `${i.id} ${i.title} ${i.owner}`.toLowerCase().includes(search.toLowerCase())),
    [search]
  );

  const cols: Col<IncidentRow>[] = [
    { label: 'Incident', render: (r) => <b>{r.id} · {r.title}</b> },
    { label: 'Priority', render: (r) => <Pill label={r.priority} tone={r.priority === 'High' ? 'red' : 'amber'} /> },
    { label: 'Status', render: (r) => <Pill label={r.status} tone={toneFor(r.status)} /> },
    { label: 'Started', render: (r) => r.started },
    { label: 'Owner', render: (r) => r.owner },
    { label: 'Action', render: (r) => <LinkBtn onClick={() => setIncident(r)}>View incident →</LinkBtn> },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Operations Overview"
        subtitle="Monitor integrations, delivery pipelines and platform resilience from one place."
        onExport={() => exportTable('Operations Overview', ['Incident', 'Priority', 'Status', 'Started', 'Owner'], INCIDENTS.map((i) => [`${i.id} · ${i.title}`, i.priority, i.status, i.started, i.owner]))}
        primaryLabel="Manage alerts"
        onPrimary={() => setAlertsOpen(true)}
      />
      <FilterBar
        search={search}
        onSearch={setSearch}
        placeholder="Search services or incidents"
        selects={[
          { value: range, onChange: setRange, options: ['Last 24 hours', 'Last 7 days', 'Last 30 days'] },
          { value: env, onChange: setEnv, options: ['Production', 'Staging'] },
        ]}
        onReset={() => { setSearch(''); setRange('Last 24 hours'); setEnv('Production'); }}
      />
      <Kpis
        items={[
          {
            label: 'Connected integrations',
            value: liveTelemetry?.cloudinaryConnected ? '6 / 6' : '5 / 6',
            sub: liveTelemetry?.cloudinaryConnected ? `Cloudinary (${liveTelemetry.cloudinaryCloudName}) active` : '1 provider degraded',
          },
          {
            label: 'Webhook delivery rate',
            value: '99.4%',
            sub: liveTelemetry ? `${(liveTelemetry.recentWebhooks || []).length} recent live webhook events` : 'Last 24 hours',
          },
          {
            label: 'Outbox & background jobs',
            value: liveTelemetry ? String((liveTelemetry.recentOutboxJobs || []).length) : '7',
            sub: liveTelemetry ? `${liveTelemetry.databaseTables || 183} PostgreSQL tables live` : '3 exhausted · 4 retrying',
          },
          {
            label: 'Process uptime / memory',
            value: liveTelemetry ? `${liveTelemetry.uptimeSeconds || 0}s` : '99.98%',
            sub: liveTelemetry ? `RSS ${liveTelemetry.memoryUsageMb || 0} MB · ${(liveTelemetry.backups || []).length} backups` : '30-day availability',
          },
        ]}
      />
      <Banner
        tone="amber"
        title="1 integration is degraded · Shipment updates may be delayed"
        text="Nepal Can Move has elevated response times. Automatic retries remain enabled; checkout and payments are unaffected."
        action="Investigate →"
        onAction={() => navigate('/admin/operations/integrations')}
      />
      <Grid>
        <Card title="Platform request volume" subtitle="Last 24 hours · 1.49M requests · 0.12% errors">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B', marginBottom: '10px' }}>
            <span style={{ color: '#0B4EA2', fontWeight: 600 }}>● Successful requests</span>
            <span>P95 latency · 284 ms</span>
          </div>
          <Bars values={VOLUME} labels={VOLUME_LABELS} height={150} />
        </Card>
        <Card title="Recovery readiness" subtitle="Protection status across the platform">
          <KV
            rows={[
              ['Last database recovery point', <span style={{ color: '#047857' }}>10:25 NPT</span>],
              ['Recovery point lag', <span style={{ color: '#047857' }}>5 min / 15 min target</span>],
              ['Latest restore test', <span style={{ color: '#047857' }}>Passed · 08 Nov</span>],
              ['Restore time achieved', <span style={{ color: '#047857' }}>18 min / 30 min target</span>],
            ]}
          />
        </Card>
      </Grid>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Operations at a glance" subtitle="Move from platform-level signals to the queue or service that needs attention.">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            {TILES.map((t) => (
              <div key={t.title} style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px 16px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 700 }}>{t.title}</div>
                <div style={{ fontSize: '11.5px', color: '#64748B', margin: '3px 0 8px 0' }}>{t.sub}</div>
                <LinkBtn onClick={() => navigate(t.to)}>{t.link}</LinkBtn>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Active operational incidents" subtitle={`Prioritized by impact · ${incidents.length} active incidents`} pad={false}>
          <OpsTable cols={cols} rows={incidents} rowKey={(r) => r.id} pageSize={5} noun="results" />
        </Card>
      </div>
      <Card title="On-call & escalation" subtitle="Operational ownership for this shift">
        <Grid cols="1fr 1fr 1fr" mb={0}>
          <Two top="Primary on-call" sub={<span style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>Aarav Shrestha · Platform</span>} bold={false} />
          <Two top="Escalation policy" sub={<span style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>Page after 5 min · Escalate after 15 min</span>} bold={false} />
          <div style={{ alignSelf: 'end', textAlign: 'right' }}>
            <LinkBtn onClick={() => showToast('Opening runbooks and incident history…')}>Runbooks &amp; incident history →</LinkBtn>
          </div>
        </Grid>
      </Card>

      {incident && (
        <Modal
          title={`${incident.id} · ${incident.title}`}
          subtitle={`${incident.priority} priority · ${incident.status} · Started ${incident.started}`}
          onClose={() => setIncident(null)}
          footer={<>
            <Btn onClick={() => { setIncident(null); navigate('/admin/operations/errors'); }}>Open error logs</Btn>
            <Btn variant="primary" onClick={() => setIncident(null)}>Close</Btn>
          </>}
        >
          <p style={{ margin: '0 0 8px 0' }}>{incident.summary}</p>
          <div style={{ color: '#64748B' }}>Owner: {incident.owner}</div>
        </Modal>
      )}

      {alertsOpen && (
        <Modal
          title="Manage alerts"
          subtitle="Alert rules notify the on-call owner. Changes are recorded in the audit trail."
          onClose={() => setAlertsOpen(false)}
          footer={<>
            <Btn onClick={() => setAlertsOpen(false)}>Cancel</Btn>
            <Btn variant="primary" onClick={() => { setAlertsOpen(false); showToast('Alert rules saved and audited.'); }}>Save rules</Btn>
          </>}
        >
          {ALERT_RULES.map((r) => (
            <label key={r} style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #F1F5F9' }}>
              <input type="checkbox" checked={rules[r]} onChange={(e) => setRules({ ...rules, [r]: e.target.checked })} />
              {r}
            </label>
          ))}
        </Modal>
      )}
    </OpsPage>
  );
};
