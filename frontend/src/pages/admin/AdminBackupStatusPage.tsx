// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS > Backup Status
// Visual Source of Truth: media_1795932075936_354bde48.png
// ==============================================================================

import React, { useMemo, useState } from 'react';
import { useRouter } from '../../router/index.js';
import { Banner, Btn, Card, Col, exportTable, FilterBar, Grid, KV, Kpis, LinkBtn, Modal, OpsHeader, OpsPage, OpsTable, Pill, Two, useToast, usePersisted } from './OpsKit.js';
import { BACKUPS, BackupRow } from './OpsData.js';

const RESOURCES = ['Primary database', 'Product media', 'System config', 'Search index'];

export const AdminBackupStatusPage: React.FC = () => {
  const { navigate } = useRouter();
  const [toast, showToast] = useToast();
  const [backups, saveBackups] = usePersisted<BackupRow>('backups', BACKUPS);
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('Last 7 days');
  const [resource, setResource] = useState('All resources');
  const [runOpen, setRunOpen] = useState(false);
  const [runTarget, setRunTarget] = useState('Primary database');
  const [detail, setDetail] = useState<BackupRow | null>(null);

  const rows = useMemo(
    () =>
      backups.filter(
        (b) =>
          (resource === 'All resources' || b.resource === resource) &&
          (!search.trim() || `${b.id} ${b.resource}`.toLowerCase().includes(search.toLowerCase()))
      ),
    [backups, search, resource]
  );

  const latestId = backups[0]?.id;

  const runBackup = () => {
    const next: BackupRow = {
      id: `BKP-${11026 + backups.length - BACKUPS.length}`,
      resource: runTarget,
      type: runTarget === 'Primary database' ? 'Incremental' : 'Snapshot',
      status: 'Completed',
      size: runTarget === 'Primary database' ? '84.3 GB' : runTarget === 'Product media' ? '218 GB' : runTarget === 'System config' ? '142 MB' : '12.4 GB',
      completed: '13 Nov · 10:31',
      retain: runTarget === 'Primary database' || runTarget === 'Search index' ? '20 Nov 2026' : '13 Dec 2026',
    };
    saveBackups([next, ...backups]);
    setRunOpen(false);
    showToast(`Manual backup ${next.id} completed for ${runTarget}. Action recorded in the audit log.`);
  };

  const cols: Col<BackupRow>[] = [
    { label: 'Backup / Resource', render: (b) => <b>{b.id} · {b.resource}</b> },
    { label: 'Type', render: (b) => b.type },
    { label: 'Status', render: (b) => <Pill label={b.status} tone="green" /> },
    { label: 'Size', render: (b) => b.size },
    { label: 'Completed (NPT)', render: (b) => b.completed },
    { label: 'Retain until', render: (b) => b.retain },
    {
      label: 'Action',
      render: (b) =>
        b.id === latestId ? (
          <LinkBtn onClick={() => navigate(`/admin/operations/backups/restore?id=${b.id}`)}>Restore test →</LinkBtn>
        ) : (
          <LinkBtn onClick={() => setDetail(b)}>View details →</LinkBtn>
        ),
    },
  ];

  return (
    <OpsPage>
      {toast}
      <OpsHeader
        title="Backup Status"
        subtitle="Track recovery points, retention policies and the evidence that restores actually work."
        onExport={() => exportTable('Backup Status', ['Backup', 'Resource', 'Type', 'Status', 'Size', 'Completed', 'Retain until'], rows.map((b) => [b.id, b.resource, b.type, b.status, b.size, b.completed, b.retain]))}
        primaryLabel="Run backup"
        onPrimary={() => setRunOpen(true)}
      />
      <FilterBar
        search={search}
        onSearch={setSearch}
        placeholder="Search backup or resource"
        selects={[
          { value: range, onChange: setRange, options: ['Last 7 days', 'Last 30 days'] },
          { value: resource, onChange: setResource, options: ['All resources', ...RESOURCES] },
        ]}
        onReset={() => { setSearch(''); setRange('Last 7 days'); setResource('All resources'); }}
      />
      <Kpis
        items={[
          { label: 'Protected resources', value: '4 / 4', sub: 'Database, media, config, search' },
          { label: 'Latest recovery point', value: backups[0]?.completed.slice(-5) || '10:25', sub: '10 Nov 2026 · NPT' },
          { label: 'Recovery point lag', value: '5 min', sub: 'RPO target < 15 min' },
          { label: 'Last restore test', value: 'Passed', sub: '08 Nov · Completed in 18 min' },
        ]}
      />
      <Banner tone="green" title="Recovery objectives are within target" text="Current recovery point lag is 5 minutes. Latest restore test completed in 18 minutes against a 30-minute target." />
      <div style={{ marginBottom: '18px' }}>
        <Card title="Recent backups & recovery points" subtitle="Recovery points are encrypted and retained according to resource policy." pad={false}>
          <OpsTable cols={cols} rows={rows} rowKey={(b) => b.id} pageSize={5} noun="results" />
        </Card>
      </div>
      <div style={{ marginBottom: '18px' }}>
        <Card title="Protection policies" subtitle="4 of 4 critical resources protected · No missed schedules">
          <Grid cols="repeat(4, 1fr)" mb={0}>
            <Two top="Primary database" sub="Every 5 min · 7-day retention" />
            <Two top="Product media" sub="Daily 02:00 · 30-day retention" />
            <Two top="System config" sub="Daily 02:00 · 30-day retention" />
            <Two top="Search index" sub="Daily 02:00 · 7-day retention" />
          </Grid>
        </Card>
      </div>
      <Grid cols="minmax(0,1.5fr) minmax(280px,1fr)">
        <Card title="Restore test evidence" subtitle="Weekly isolated restore · Last run: 08 Nov 2026">
          <KV rows={[['Result', 'Passed · Application checks verified'], ['Resource', 'Primary database'], ['Restore duration', '18 min · RTO target < 30 min'], ['Validation', 'Row counts, checksums & smoke tests'], ['Cleanup', 'Test resource deleted after validation']]} />
        </Card>
        <Card title="Protection & security" subtitle="Controls applied to recovery points">
          <KV rows={[['Encryption', 'AES-256 · Managed key'], ['Off-site copy', 'Verified · 02:30 NPT'], ['Integrity checks', 'Passed'], ['Access', 'Backup admin role']]} />
        </Card>
      </Grid>
      <Card title="Backup activity" subtitle="Upcoming schedule and recent actions">
        <Grid cols="1fr 1fr" mb={0} gap={40}>
          <KV rows={[['Next database recovery point', '10:30 NPT · Due now'], ['Next scheduled snapshot', '11 Nov · 02:00 NPT']]} />
          <KV rows={[['Last manual action', '08 Nov · Restore test by Aarav'], ['Change history', 'All actions recorded in audit log']]} />
        </Grid>
      </Card>

      {runOpen && (
        <Modal title="Run backup" subtitle="Creates an encrypted recovery point immediately" onClose={() => setRunOpen(false)} footer={<>
          <Btn onClick={() => setRunOpen(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={runBackup}>Start backup</Btn>
        </>}>
          <div style={{ marginBottom: '8px' }}>Select resource</div>
          <select value={runTarget} onChange={(e) => setRunTarget(e.target.value)} style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '12.5px' }}>
            {RESOURCES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Modal>
      )}
      {detail && (
        <Modal title={`${detail.id} · ${detail.resource}`} subtitle={`${detail.type} · Completed ${detail.completed} NPT`} onClose={() => setDetail(null)} footer={<Btn variant="primary" onClick={() => setDetail(null)}>Close</Btn>}>
          <KV rows={[['Status', <Pill label={detail.status} tone="green" />], ['Size', detail.size], ['Retain until', detail.retain], ['Encryption', 'AES-256 · Managed key'], ['Integrity', 'Passed']]} />
        </Modal>
      )}
    </OpsPage>
  );
};
