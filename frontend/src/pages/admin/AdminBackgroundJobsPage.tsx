// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Background Jobs
// Visual Source of Truth: media_1795932075913_aea1a1ce.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { useRouter } from '../../router/index.js';
import { Banner, Bars, Btn, Card, Col, exportTable, FilterBar, Grid, Kpis, LinkBtn, Modal, OpsHeader, OpsPage, OpsTable, Pill, toneFor, useToast, usePersisted } from './OpsKit.js';
import { JOBS, JobRow, QUEUES } from './OpsData.js';

type QueueRow = (typeof QUEUES)[number];

const THROUGHPUT = [38, 44, 36, 52, 50, 42, 58, 52, 62, 60, 56, 66, 54, 60, 63, 58, 66, 62, 60];

export const AdminBackgroundJobsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [toast, showToast] = useToast();
  const [jobs] = usePersisted<JobRow>('background-jobs', JOBS);
  const [search, setSearch] = useState('');
  const [queue, setQueue] = useState('All queues');
  const [state, setState] = useState('All states');
  const [manageOpen, setManageOpen] = useState(false);
  const [paused, setPaused] = useState<Record<string, boolean>>({});

  const filtered = useMemo(
    () =>
      jobs.filter(
        (j) =>
          (queue === 'All queues' || j.queue === queue) &&
          (state === 'All states' || j.state === state) &&
          (!search.trim() || `${j.id} ${j.task} ${j.queue}`.toLowerCase().includes(search.toLowerCase()))
      ),
    [jobs, search, queue, state]
  );

  const exhausted = jobs.filter((j) => j.state === 'Exhausted').length;
  const retrying = jobs.filter((j) => j.state === 'Retrying').length;

  const queueCols: Col<QueueRow>[] = [
    { label: 'Queue', render: (q) => <b>{q.queue}</b> },
    { label: 'Active', render: (q) => q.active },
    { label: 'Waiting', render: (q) => q.waiting },
    { label: 'Retrying', render: (q) => q.retrying },
    { label: 'Exhausted', render: (q) => q.exhausted },
    { label: 'Oldest wait', render: (q) => q.oldest },
    { label: 'Action', render: (q) => <LinkBtn onClick={() => { setQueue(q.queue); showToast(`Filtered jobs to the ${q.queue} queue.`); }}>Inspect queue →</LinkBtn> },
  ];

  const jobCols: Col<JobRow>[] = [
    { label: 'Job / Task', render: (j) => <b>{j.id} · {j.task}</b> },
    { label: 'Queue', render: (j) => j.queue },
    { label: 'State', render: (j) => <Pill label={j.state} tone={toneFor(j.state)} /> },
    { label: 'Attempts', render: (j) => `${j.attempts} / ${j.max}` },
    { label: 'Last run (NPT)', render: (j) => j.lastRun },
    { label: 'Action', render: (j) => <LinkBtn onClick={() => navigate(`/admin/operations/jobs/details?id=${j.id}`)}>Inspect job →</LinkBtn> },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Background Jobs"
        subtitle="Monitor queue throughput, worker capacity and jobs that require intervention."
        onExport={() => exportTable('Background Jobs', ['Job', 'Task', 'Queue', 'State', 'Attempts', 'Last run'], filtered.map((j) => [j.id, j.task, j.queue, j.state, `${j.attempts}/${j.max}`, j.lastRun]))}
        primaryLabel="Manage queues"
        onPrimary={() => setManageOpen(true)}
      />
      <FilterBar
        search={search}
        onSearch={setSearch}
        placeholder="Search job ID or task"
        selects={[
          { value: queue, onChange: setQueue, options: ['All queues', ...QUEUES.map((q) => q.queue)] },
          { value: state, onChange: setState, options: ['All states', 'Exhausted', 'Retrying'] },
        ]}
        onReset={() => { setSearch(''); setQueue('All queues'); setState('All states'); }}
      />
      <Kpis
        items={[
          { label: 'Active jobs', value: '24', sub: 'Across 8 healthy workers' },
          { label: 'Waiting', value: '148', sub: 'Oldest waiting · 2m 14s' },
          { label: 'Retrying', value: String(retrying), sub: 'Automatic retry scheduled' },
          { label: 'Exhausted', value: String(exhausted), sub: 'No automatic retries remain' },
        ]}
      />
      <Banner tone="amber" title={`${exhausted} jobs have exhausted their retry policy`} text={`Inspect the failure before retrying. ${retrying} other jobs are already scheduled for automatic retry.`} />
      <div style={{ marginBottom: '18px' }}>
        <Card title="Queue health" subtitle="8 healthy workers · 24 active jobs · 148 waiting · 4 retrying · 3 exhausted" pad={false}>
          <OpsTable cols={queueCols} rows={QUEUES} rowKey={(q) => q.queue} pageSize={5} noun="results" />
        </Card>
      </div>
      <Grid cols="minmax(0,1.6fr) minmax(260px,1fr)">
        <Card title="Processing throughput" subtitle="Last 60 minutes · 2,840 completed · Average duration 1.8 sec">
          <Bars values={THROUGHPUT} height={110} />
        </Card>
        <Card title="Worker allocation" subtitle="All workers responding within 10 seconds">
          <div style={{ fontSize: '12.5px', fontWeight: 600, lineHeight: 2 }}>
            <div>orders 2 · payments 1 · logistics 2</div>
            <div>notifications 1 · catalog-indexing 2</div>
          </div>
        </Card>
      </Grid>
      <Card title="Jobs requiring attention" subtitle={`${jobs.length} jobs · Select a job to review the full execution history`} pad={false}>
        <OpsTable cols={jobCols} rows={filtered} rowKey={(j) => j.id} pageSize={5} noun="jobs" />
      </Card>

      {manageOpen && (
        <Modal
          title="Manage queues"
          subtitle="Pausing a queue stops new jobs from starting. Running jobs finish normally."
          onClose={() => setManageOpen(false)}
          footer={<>
            <Btn onClick={() => setManageOpen(false)}>Cancel</Btn>
            <Btn variant="primary" onClick={() => { setManageOpen(false); showToast('Queue settings saved and audited.'); }}>Save</Btn>
          </>}
        >
          {QUEUES.map((q) => (
            <label key={q.queue} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #F1F5F9' }}>
              <span><b>{q.queue}</b> · {q.active} active · {q.waiting} waiting</span>
              <span><input type="checkbox" checked={!!paused[q.queue]} onChange={(e) => setPaused({ ...paused, [q.queue]: e.target.checked })} /> Pause</span>
            </label>
          ))}
        </Modal>
      )}
    </OpsPage>
  );
};
