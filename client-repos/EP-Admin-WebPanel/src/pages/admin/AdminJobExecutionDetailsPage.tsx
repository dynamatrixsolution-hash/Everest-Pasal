// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Job Execution Details
// Visual Source of Truth: media_1795932075892_379e260b.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { useRouter } from '../../router/index.js';
import { Banner, Btn, Card, CodeBox, Col, exportTable, FilterBar, Grid, KV, Kpis, LinkBtn, Modal, NumList, OpsHeader, OpsPage, OpsTable, Pill, TextArea, timeShift, useToast, usePersisted } from './OpsKit.js';
import { buildJobAttempts, JOBS, JobAttempt, JobRow } from './OpsData.js';

export const AdminJobExecutionDetailsPage: React.FC = () => {
  const { navigate, query } = useRouter();
  const [toast, showToast] = useToast();
  const [jobs, saveJobs] = usePersisted<JobRow>('background-jobs', JOBS);
  const id = query.get('id') || 'job_92814';
  const job = useMemo(() => jobs.find((j) => j.id === id) || jobs[0], [jobs, id]);
  const [env, setEnv] = useState('Production');
  const [view, setView] = useState('Execution details');
  const [retryOpen, setRetryOpen] = useState(false);
  const [reason, setReason] = useState('');

  const attempts = useMemo(() => buildJobAttempts(job), [job]);
  const exhausted = job.state === 'Exhausted';
  const key = job.shipment ? `shipment:${job.shipment}:sync` : `job:${job.id}`;

  const output = [
    `${job.lastRun}  INFO  Starting ${job.task}`,
    `${job.lastRun}  INFO  ${job.shipment ? `Shipment ${job.shipment} · ` : ''}Provider NCM`,
    `${job.lastRun}  INFO  Request dispatched · Timeout 30000ms`,
    `${timeShift(job.lastRun, 30)}  ERROR ProviderTimeoutError: request timed out`,
    `${timeShift(job.lastRun, 30)}  INFO  Attempt ${job.attempts} of ${job.max} completed`,
    exhausted ? `${timeShift(job.lastRun, 30)}  WARN  Automatic retries exhausted` : `${timeShift(job.lastRun, 30)}  INFO  Retry scheduled with exponential backoff`,
    exhausted ? `${timeShift(job.lastRun, 30)}  INFO  Moved to failed queue` : '',
  ].filter(Boolean).join('\n');

  const confirmRetry = () => {
    saveJobs(jobs.map((j) => (j.id === job.id ? { ...j, state: 'Retrying', manualRetries: j.manualRetries + 1 } : j)));
    setRetryOpen(false);
    setReason('');
    showToast(`Manual retry for ${job.id} queued as a new audited execution with the original idempotency key.`);
  };

  const cols: Col<JobAttempt>[] = [
    { label: 'Attempt', render: (a) => a.n },
    { label: 'Started (NPT)', render: (a) => a.started },
    { label: 'Worker', render: (a) => a.worker },
    { label: 'Duration', render: (a) => a.duration },
    { label: 'Result', render: (a) => <Pill label={a.result} tone="red" /> },
    { label: 'Detail', render: (a) => <span style={{ color: '#0B4EA2', fontWeight: 600 }}>{a.detail}</span> },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Job Execution Details"
        subtitle={`${job.id} · ${job.task} · ${job.queue} queue`}
        onExport={() => exportTable(`Job ${job.id}`, ['Attempt', 'Started', 'Worker', 'Duration', 'Result', 'Detail'], attempts.map((a) => [a.n, a.started, a.worker, a.duration, a.result, a.detail]))}
        primaryLabel="Retry job"
        onPrimary={() => (exhausted ? setRetryOpen(true) : showToast('Automatic retry is already scheduled for this job.'))}
      />
      <FilterBar
        back={{ label: '← Back to Background Jobs', onClick: () => navigate('/admin/operations/jobs') }}
        selects={[
          { value: env, onChange: setEnv, options: ['Production', 'Staging'] },
          { value: view, onChange: setView, options: ['Execution details', 'Attempts only'] },
        ]}
        onReset={() => { setEnv('Production'); setView('Execution details'); }}
      />
      <Kpis
        items={[
          { label: 'Execution state', value: exhausted ? 'Failed' : 'Retrying', sub: exhausted ? 'Automatic attempts exhausted' : 'Automatic retry scheduled' },
          { label: 'Attempts used', value: `${job.attempts} / ${job.max}`, sub: `Last attempt · ${job.lastRun.slice(0, 5)} NPT` },
          { label: 'Last duration', value: '30.0 s', sub: 'Provider request timed out' },
          { label: 'Worker', value: job.worker, sub: 'Logistics · concurrency 4' },
        ]}
      />
      <Banner tone={exhausted ? 'red' : 'amber'} title={job.errorTitle} text={job.errorHint} />
      <Grid cols="1fr 1fr">
        <Card title="Execution context" subtitle="Job metadata · Read-only">
          <KV rows={[['Job ID', job.id], ['Task', job.task], ['Related shipment', job.shipment ? `${job.shipment} · ${job.order}` : '—'], ['Created', job.created], ['Correlation ID', job.correlation]]} />
        </Card>
        <Card title="Retry configuration" subtitle="Effective policy for this execution">
          <KV rows={[['Automatic attempts', `${job.max} total · ${exhausted ? 'Exhausted' : 'In progress'}`], ['Backoff', 'Exponential · 30 sec base'], ['Timeout', '30 sec per attempt'], ['Idempotency key', key], ['Manual retry', job.manualRetries ? `${job.manualRetries} audited execution(s)` : 'New audited execution']]} />
        </Card>
      </Grid>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Execution attempts" subtitle={`${attempts.length} attempts · Latest failure at ${timeShift(job.lastRun, 30).slice(0, 5)}:${timeShift(job.lastRun, 30).slice(6)} NPT`} pad={false}>
          <OpsTable cols={cols} rows={attempts} rowKey={(a) => String(a.n)} pageSize={5} noun="results" />
        </Card>
      </div>
      <Grid cols="minmax(0,1.6fr) minmax(260px,1fr)" mb={0}>
        <Card title="Execution output" subtitle="Latest attempt · Sanitized worker output">
          <CodeBox minHeight={190}>{output}</CodeBox>
        </Card>
        <Card title="Recovery checklist" subtitle="Before retrying this job">
          <NumList items={['Verify provider connectivity', 'Confirm no shipment update was applied', 'Retain the original idempotency key', 'Record a manual retry reason']} />
          <div style={{ marginTop: '18px' }}><LinkBtn onClick={() => navigate(`/admin/operations/errors/investigation?id=${job.errorId}`)}>View related error {job.errorId} →</LinkBtn></div>
        </Card>
      </Grid>

      {retryOpen && (
        <Modal
          title={`Retry ${job.id}`}
          subtitle="Creates a new audited execution that reuses the original idempotency key"
          onClose={() => setRetryOpen(false)}
          footer={<>
            <Btn onClick={() => setRetryOpen(false)}>Cancel</Btn>
            <Btn variant="primary" disabled={reason.trim().length < 5} onClick={confirmRetry}>Confirm retry</Btn>
          </>}
        >
          <div style={{ marginBottom: '8px' }}>Confirm provider connectivity first, then record why you are retrying.</div>
          <TextArea value={reason} onChange={setReason} placeholder="e.g. NCM latency recovered; no shipment update was applied" />
        </Modal>
      )}
    </OpsPage>
  );
};
