// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Restore Backup (isolated test restore)
// Visual Source of Truth: media_1795932075864_1aaee3d4.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { useRouter } from '../../router/index.js';
import { Banner, Btn, Card, exportTable, FilterBar, Grid, KV, Kpis, LinkBtn, Modal, OpsHeader, OpsPage, TextArea, Two, useToast, usePersisted } from './OpsKit.js';
import { BACKUPS, BackupRow } from './OpsData.js';

interface RestoreJob {
  id: string;
  recoveryPoint: string;
  target: string;
  reason: string;
  requestedBy: string;
  window: string;
  status: string;
}

const labelStyle: React.CSSProperties = { fontSize: '11.5px', color: '#64748B', marginBottom: '4px', display: 'block' };
const fieldStyle: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '9px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12.5px', fontFamily: "'Poppins', sans-serif", backgroundColor: '#FFFFFF' };

export const AdminRestoreBackupPage: React.FC = () => {
  const { navigate, query } = useRouter();
  const [toast, showToast] = useToast();
  const [backups] = usePersisted<BackupRow>('backups', BACKUPS);
  const [jobs, saveJobs] = usePersisted<RestoreJob>('restore-jobs', []);
  const dbPoints = useMemo(() => backups.filter((b) => b.resource === 'Primary database'), [backups]);
  const [pointId, setPointId] = useState(query.get('id') || 'BKP-11025');
  const point = dbPoints.find((b) => b.id === pointId) || dbPoints[0] || BACKUPS[0];
  const time = point.completed.slice(-5);

  const [mode, setMode] = useState('Isolated recovery test (recommended)');
  const [target, setTarget] = useState('ep-db-restore-test-20261110');
  const [window, setWindowSel] = useState('2 hours · Automatically delete after validation');
  const [reason, setReason] = useState('Weekly recovery readiness validation');
  const [c1, setC1] = useState(true);
  const [c2, setC2] = useState(true);
  const [step, setStep] = useState('Review & confirm');
  const [guideOpen, setGuideOpen] = useState(false);
  const [startedJob, setStartedJob] = useState<RestoreJob | null>(null);

  const valid = reason.trim().length >= 5 && c1 && c2 && target.trim().length > 3;

  const start = () => {
    const job: RestoreJob = {
      id: `RST-${String(7001 + jobs.length)}`,
      recoveryPoint: `${point.id} · ${point.completed} NPT`,
      target,
      reason,
      requestedBy: 'Rajesh Sharma',
      window,
      status: 'Provisioning isolated resource',
    };
    saveJobs([job, ...jobs]);
    setStartedJob(job);
  };

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Restore Backup"
        subtitle="Prepare an isolated recovery test without changing production data."
        onExport={() => exportTable('Restore Backup Request', ['Recovery point', 'Source', 'Target', 'Reason'], [[`${point.id} · ${point.completed}`, 'Primary database', target, reason]])}
        primaryLabel="View recovery guide"
        onPrimary={() => setGuideOpen(true)}
      />
      <FilterBar
        back={{ label: '← Back to Backup Status', onClick: () => navigate('/admin/operations/backups') }}
        selects={[
          { value: 'Test restore', onChange: () => {}, options: ['Test restore'] },
          { value: step, onChange: setStep, options: ['Configure', 'Review & confirm'] },
        ]}
        onReset={() => { setMode('Isolated recovery test (recommended)'); setTarget('ep-db-restore-test-20261110'); setReason('Weekly recovery readiness validation'); setC1(true); setC2(true); setStep('Review & confirm'); }}
      />
      <Kpis
        items={[
          { label: 'Selected recovery point', value: time, sub: '10 Nov 2026 · NPT' },
          { label: 'Source resource', value: 'Primary database', sub: `PostgreSQL · ${point.size}` },
          { label: 'Restore target', value: 'Isolated test', sub: 'No production overwrite' },
          { label: 'Estimated duration', value: '20 min', sub: 'RTO target < 30 min' },
        ]}
      />
      <Banner tone="blue" title="Test restore only · Production data will not be changed" text="Creates an isolated resource, validates the restore, then deletes the test resource after the validation window." />
      <Grid cols="minmax(0,1.6fr) minmax(280px,1fr)">
        <Card title="Restore configuration" subtitle="Recovery point selected · Configure target · Review & confirm">
          <div style={{ display: 'grid', gap: '14px' }}>
            <label><span style={labelStyle}>Recovery point</span>
              <select value={point.id} onChange={(e) => setPointId(e.target.value)} style={fieldStyle}>
                {dbPoints.map((b) => <option key={b.id} value={b.id}>{b.id} · {b.completed.replace('10 Nov', '10 Nov 2026')} NPT</option>)}
              </select>
            </label>
            <label><span style={labelStyle}>Restore mode</span>
              <select value={mode} onChange={(e) => setMode(e.target.value)} style={fieldStyle}>
                <option>Isolated recovery test (recommended)</option>
              </select>
            </label>
            <label><span style={labelStyle}>Target resource name</span>
              <input value={target} onChange={(e) => setTarget(e.target.value)} style={fieldStyle} />
            </label>
            <label><span style={labelStyle}>Validation window</span>
              <select value={window} onChange={(e) => setWindowSel(e.target.value)} style={fieldStyle}>
                <option>2 hours · Automatically delete after validation</option>
                <option>4 hours · Automatically delete after validation</option>
                <option>24 hours · Automatically delete after validation</option>
              </select>
            </label>
            <label><span style={labelStyle}>Reason for restore *</span>
              <TextArea value={reason} onChange={setReason} placeholder="Why is this test restore needed?" />
            </label>
            <label style={{ fontSize: '12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input type="checkbox" checked={c1} onChange={(e) => setC1(e.target.checked)} /> I confirm this restore targets an isolated test resource.
            </label>
            <label style={{ fontSize: '12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input type="checkbox" checked={c2} onChange={(e) => setC2(e.target.checked)} /> I acknowledge temporary resource and storage costs.
            </label>
          </div>
        </Card>
        <Card title="Preflight checks" subtitle="Validated before a restore can start">
          <KV rows={[['Permission', 'Backup admin · Authorized'], ['Recovery point', 'Available · Integrity passed'], ['Encryption key', 'Accessible'], ['Target network', 'Isolated recovery subnet'], ['Capacity', 'Sufficient quota'], ['Production target', 'Not selected']]} />
          <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px 16px', margin: '16px 0' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Production recovery is separate</div>
            <div style={{ fontSize: '11.5px', color: '#64748B' }}>A production restore requires an approved change, explicit overwrite confirmation and a maintenance plan.</div>
          </div>
          <LinkBtn onClick={() => showToast('Target is an isolated recovery subnet; production is not selectable here.')}>Review target &amp; permissions →</LinkBtn>
        </Card>
      </Grid>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Review restore request" subtitle="A new restore job starts only after confirmation.">
          <Grid cols="1.4fr 1fr" mb={0}>
            <KV rows={[['Source', `Primary database · ${point.size}`], ['Recovery point', `${point.id} · ${time} NPT`], ['Target', target]]} />
            <div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Estimated completion</div>
              <div style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0' }}>20 minutes</div>
              <div style={{ fontSize: '11.5px', color: '#64748B' }}>Within 30-minute recovery objective</div>
            </div>
          </Grid>
        </Card>
      </div>
      <Card title="What happens next" subtitle="All stages and validation results appear in the restore job history.">
        <Grid cols="1fr 1fr 1fr" mb={14}>
          <Two top={<><span style={{ color: '#0B4EA2', marginRight: 14 }}>01</span>Provision isolated resource</>} sub="Restore encrypted backup to the test subnet." />
          <Two top={<><span style={{ color: '#0B4EA2', marginRight: 14 }}>02</span>Validate application readiness</>} sub="Run row counts, checksums and smoke tests." />
          <Two top={<><span style={{ color: '#0B4EA2', marginRight: 14 }}>03</span>Record evidence &amp; clean up</>} sub="Save results; remove the temporary resource." />
        </Grid>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <span style={{ fontSize: '11.5px', color: '#64748B' }}>Requested by Rajesh Sharma · Reason and target saved to audit history</span>
          <span style={{ display: 'inline-flex', gap: '10px' }}>
            <Btn onClick={() => navigate('/admin/operations/backups')}>Cancel</Btn>
            <Btn variant="primary" disabled={!valid} onClick={start}>Start test restore</Btn>
          </span>
        </div>
      </Card>

      {guideOpen && (
        <Modal title="Recovery guide" subtitle="Isolated test restore procedure" onClose={() => setGuideOpen(false)} footer={<Btn variant="primary" onClick={() => setGuideOpen(false)}>Close</Btn>}>
          <ol style={{ paddingLeft: '18px', margin: 0 }}>
            <li>Select an integrity-checked recovery point.</li>
            <li>Restore to an isolated subnet; never to production.</li>
            <li>Validate row counts, checksums and smoke tests.</li>
            <li>Delete the test resource after the validation window.</li>
          </ol>
        </Modal>
      )}
      {startedJob && (
        <Modal
          title="Test restore started"
          subtitle={`${startedJob.id} · Requested by ${startedJob.requestedBy}`}
          onClose={() => setStartedJob(null)}
          footer={<Btn variant="primary" onClick={() => { setStartedJob(null); navigate('/admin/operations/backups'); }}>Back to Backup Status</Btn>}
        >
          <KV rows={[['Recovery point', startedJob.recoveryPoint], ['Target', startedJob.target], ['Status', startedJob.status], ['Production data', 'Not changed']]} />
        </Modal>
      )}
    </OpsPage>
  );
};
