// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Error Logs
// Visual Source of Truth: media_1795932075923_def2f2ed.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { useRouter } from '../../router/index.js';
import { Banner, Bars, Btn, Card, Col, exportTable, FilterBar, Grid, KV, Kpis, LinkBtn, Modal, OpsHeader, OpsPage, OpsTable, Pill, Tone, Two, useToast, usePersisted } from './OpsKit.js';
import { ERRORS, ERRORS_BY_HOUR, ERRORS_BY_HOUR_LABELS, ErrorGroup } from './OpsData.js';

const sevTone = (s: ErrorGroup['severity']): Tone => (s === 'Critical' ? 'red' : 'amber');
const statusTone = (s: ErrorGroup['status']): Tone => (s === 'Open' ? 'red' : s === 'Resolved' ? 'green' : 'amber');

export const AdminErrorLogsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [toast, showToast] = useToast();
  const [errors] = usePersisted<ErrorGroup>('error-logs', ERRORS);
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('Last 24 hours');
  const [severity, setSeverity] = useState('All severities');
  const [rulesOpen, setRulesOpen] = useState(false);

  const filtered = useMemo(
    () =>
      errors.filter(
        (e) =>
          (severity === 'All severities' || e.severity === severity) &&
          (!search.trim() || `${e.id} ${e.name} ${e.service}`.toLowerCase().includes(search.toLowerCase()))
      ),
    [errors, search, severity]
  );

  const unowned = errors.filter((e) => e.severity === 'Critical' && e.owner === 'Unassigned').length;

  const cols: Col<ErrorGroup>[] = [
    { label: 'Error / Service', render: (e) => <Two top={`${e.id} · ${e.name}`} sub={e.service} /> },
    { label: 'Severity', render: (e) => <Pill label={e.severity} tone={sevTone(e.severity)} /> },
    { label: 'Events', render: (e) => e.events },
    { label: 'Last seen', render: (e) => `${e.lastSeen} NPT` },
    { label: 'Status', render: (e) => <Pill label={e.status} tone={statusTone(e.status)} /> },
    { label: 'Owner', render: (e) => e.owner },
    { label: 'Action', render: (e) => <LinkBtn onClick={() => navigate(`/admin/operations/errors/investigation?id=${e.id}`)}>Investigate →</LinkBtn> },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Error Logs"
        subtitle="Triage grouped exceptions, trace affected requests and track resolution ownership."
        onExport={() => exportTable('Error Logs', ['Error', 'Service', 'Severity', 'Events', 'Last seen', 'Status', 'Owner'], filtered.map((e) => [`${e.id} · ${e.name}`, e.service, e.severity, e.events, e.lastSeen, e.status, e.owner]))}
        primaryLabel="Alert rules"
        onPrimary={() => setRulesOpen(true)}
      />
      <FilterBar
        search={search}
        onSearch={setSearch}
        placeholder="Search message or trace ID"
        selects={[
          { value: range, onChange: setRange, options: ['Last 24 hours', 'Last 7 days'] },
          { value: severity, onChange: setSeverity, options: ['All severities', 'Critical', 'High', 'Medium'] },
        ]}
        onReset={() => { setSearch(''); setRange('Last 24 hours'); setSeverity('All severities'); }}
      />
      <Kpis
        items={[
          { label: 'Error events', value: '186', sub: 'Last 24 hours' },
          { label: 'Unresolved groups', value: '12', sub: '3 critical · 9 high or medium' },
          { label: 'Affected sessions', value: '42', sub: 'Customer and admin sessions' },
          { label: 'New groups', value: '3', sub: 'Since release v2.18.4' },
        ]}
      />
      <Banner tone="red" title={`${unowned} critical error groups need an owner`} text="Prioritize payment and order processing failures. Grouping uses exception type, service and stack fingerprint." />
      <div style={{ marginBottom: '18px' }}>
        <Card title="Grouped errors" subtitle="12 unresolved groups · Sorted by severity, then last seen" pad={false}>
          <OpsTable cols={cols} rows={filtered} rowKey={(e) => e.id} pageSize={6} noun="unresolved groups" total={filtered.length === errors.length ? 12 : filtered.length} />
        </Card>
      </div>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Triage scope" subtitle="Errors include API requests and workers. Provider degradation is tracked separately from core-service availability.">
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>No credentials, authorization headers or customer payment details are retained in this view.</div>
        </Card>
      </div>
      <Grid cols="minmax(0,1.6fr) minmax(260px,1fr)">
        <Card title="Error events by hour" subtitle="Last 12 hours · 186 events across all severities">
          <Bars values={ERRORS_BY_HOUR} labels={ERRORS_BY_HOUR_LABELS} color="#C1213A" height={140} showValues />
        </Card>
        <Card title="Resolution workflow" subtitle="Keep ownership and status visible">
          <div style={{ fontSize: '12.5px', fontWeight: 700, margin: '6px 0 12px 0' }}>Open → Investigating → Monitoring → Resolved</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '28px' }}>Resolving an issue does not delete its history. A recurring exception reopens the group.</div>
          <LinkBtn onClick={() => setRulesOpen(true)}>Configure grouping &amp; alert rules →</LinkBtn>
        </Card>
      </Grid>
      <Card title="Retention & access" subtitle="Operational data is restricted and auditable.">
        <Grid cols="1fr 1fr" mb={0} gap={40}>
          <KV rows={[['Raw event retention', '30 days'], ['Sensitive data', 'PII and secrets redacted']]} />
          <KV rows={[['Resolution history', 'Retained for audit'], ['Access policy', 'Platform & Security roles']]} />
        </Grid>
      </Card>

      {rulesOpen && (
        <Modal title="Grouping & alert rules" subtitle="Applies to all production services" onClose={() => setRulesOpen(false)} footer={<>
          <Btn onClick={() => setRulesOpen(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={() => { setRulesOpen(false); showToast('Alert rules saved and audited.'); }}>Save rules</Btn>
        </>}>
          <KV rows={[['Grouping fingerprint', 'Exception type + service + stack'], ['Page on-call', 'New critical group'], ['Notify owner', 'Group reopened'], ['Retention', '30 days raw · history retained']]} />
        </Modal>
      )}
    </OpsPage>
  );
};
