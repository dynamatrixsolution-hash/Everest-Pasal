// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Error Investigation
// Visual Source of Truth: media_1795932075946_7a959877.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { useRouter } from '../../router/index.js';
import { Banner, Btn, Card, CodeBox, Col, exportTable, FilterBar, Grid, KV, Kpis, LinkBtn, Modal, NumList, OpsHeader, OpsPage, OpsTable, useToast, usePersisted } from './OpsKit.js';
import { ERRORS, ErrorGroup } from './OpsData.js';

type Occ = ErrorGroup['occurrences'][number];

const OWNERS = ['Platform team', 'Catalog team', 'Messaging team', 'Payments team', 'Orders team'];

export const AdminErrorInvestigationPage: React.FC = () => {
  const { navigate, query } = useRouter();
  const [toast, showToast] = useToast();
  const [errors, saveErrors] = usePersisted<ErrorGroup>('error-logs', ERRORS);
  const id = query.get('id') || 'ERR-2048';
  const err = useMemo(() => errors.find((e) => e.id === id) || errors[0], [errors, id]);
  const [env, setEnv] = useState('Production');
  const [view, setView] = useState('Issue details');
  const [assignOpen, setAssignOpen] = useState(false);
  const [owner, setOwner] = useState('Platform team');
  const [trace, setTrace] = useState<Occ | null>(null);

  const confirmAssign = () => {
    saveErrors(
      errors.map((e) =>
        e.id === err.id
          ? {
              ...e,
              owner,
              status: e.status === 'Open' ? 'Investigating' : e.status,
              activity: [{ time: '10:31', text: `Rajesh Sharma assigned ${owner}` }, ...e.activity],
            }
          : e
      )
    );
    setAssignOpen(false);
    showToast(`${err.id} assigned to ${owner}. Ownership change recorded.`);
  };

  const cols: Col<Occ>[] = [
    { label: 'Time (NPT)', render: (o) => o.time },
    { label: 'Trace ID', render: (o) => o.trace },
    { label: 'Origin', render: (o) => o.origin },
    { label: 'Context', render: (o) => o.context },
    { label: 'Action', render: (o) => <LinkBtn onClick={() => setTrace(o)}>View trace →</LinkBtn> },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Error Investigation"
        subtitle={`${err.id} · ${err.name} · ${err.service}`}
        onExport={() => exportTable(`Error ${err.id}`, ['Time', 'Trace ID', 'Origin', 'Context'], err.occurrences.map((o) => [o.time, o.trace, o.origin, o.context]))}
        primaryLabel="Assign owner"
        onPrimary={() => { setOwner(err.owner === 'Unassigned' ? 'Platform team' : err.owner); setAssignOpen(true); }}
      />
      <FilterBar
        back={{ label: '← Back to Error Logs', onClick: () => navigate('/admin/operations/errors') }}
        selects={[
          { value: env, onChange: setEnv, options: ['Production', 'Staging'] },
          { value: view, onChange: setView, options: ['Issue details', 'Occurrences only'] },
        ]}
        onReset={() => { setEnv('Production'); setView('Issue details'); }}
      />
      <Kpis
        items={[
          { label: 'Severity', value: err.severity, sub: err.area },
          { label: 'Occurrences', value: String(err.events), sub: `First seen · ${err.firstSeen} NPT` },
          { label: `Affected ${err.impactNoun}`, value: String(err.impactCount), sub: `${err.area} impacted` },
          { label: 'Issue status', value: err.status, sub: `Owner · ${err.owner}` },
        ]}
      />
      <Banner tone={err.severity === 'Critical' ? 'red' : 'amber'} title={err.headline} text={err.banner} />
      <Grid cols="1fr 1fr">
        <Card title="Issue summary" subtitle={`${err.id} · Group fingerprint ${err.fingerprint}`}>
          <KV rows={[['Service', err.service], ['Release', err.release], ['First seen', `10 Nov · ${err.firstSeen} NPT`], ['Last seen', `10 Nov · ${err.lastSeen} NPT`], ['Owner', err.owner]]} />
        </Card>
        <Card title="Impact & correlations" subtitle="Trace one failure across the operational workflow.">
          <KV rows={[['Occurrences', `${err.events} · ${err.impactCount} ${err.impactNoun} affected`], ['Example trace', err.trace], ['Related job', err.relatedJob], ['Related webhook', err.relatedWebhook], ['Related incident', err.incident]]} />
        </Card>
      </Grid>
      <Grid cols="minmax(0,1.6fr) minmax(260px,1fr)">
        <Card title="Exception stack" subtitle="Representative occurrence · Sensitive values redacted">
          <CodeBox minHeight={200}>{err.stack}</CodeBox>
        </Card>
        <Card title="Suggested investigation" subtitle="Runbook · Logistics provider degradation">
          <NumList items={err.suggested} />
          <div style={{ marginTop: '18px' }}><LinkBtn onClick={() => showToast('Opening provider runbook…')}>Open provider runbook →</LinkBtn></div>
        </Card>
      </Grid>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Recent occurrences" subtitle="Representative events in this error group" pad={false}>
          <OpsTable cols={cols} rows={err.occurrences} rowKey={(o) => o.time + o.trace} pageSize={5} noun="results" />
        </Card>
      </div>
      <Card title="Investigation activity" subtitle="Status and ownership changes are retained.">
        <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap', fontSize: '11.5px', color: '#475569' }}>
          {err.activity.map((a) => (
            <span key={a.time + a.text}>{a.time} · {a.text}</span>
          ))}
        </div>
      </Card>

      {assignOpen && (
        <Modal
          title={`Assign owner · ${err.id}`}
          subtitle="Assigning an owner moves an Open group to Investigating"
          onClose={() => setAssignOpen(false)}
          footer={<>
            <Btn onClick={() => setAssignOpen(false)}>Cancel</Btn>
            <Btn variant="primary" onClick={confirmAssign}>Assign owner</Btn>
          </>}
        >
          <select value={owner} onChange={(e) => setOwner(e.target.value)} style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '12.5px' }}>
            {OWNERS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Modal>
      )}
      {trace && (
        <Modal title={`Trace ${trace.trace}`} subtitle={`${trace.origin} · ${trace.time} NPT`} onClose={() => setTrace(null)} footer={<Btn variant="primary" onClick={() => setTrace(null)}>Close</Btn>}>
          <KV rows={[['Context', trace.context], ['Service', err.service], ['Release', err.release], ['Sensitive data', 'Redacted']]} />
        </Modal>
      )}
    </OpsPage>
  );
};
