// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS SEED DATA
// Shared example operational data (13 Nov 2026, 10:30 NPT)
// ==============================================================================

import { timeShift } from './OpsKit.js';

// ------------------------------------------------------------------ Integrations

export interface IntegrationRow {
  id: string;
  name: string;
  category: string;
  status: 'Connected' | 'Degraded';
  success: string;
  p95: string;
  lastSync: string;
}

export const INTEGRATIONS: IntegrationRow[] = [
  { id: 'esewa', name: 'eSewa', category: 'Payments', status: 'Connected', success: '99.98%', p95: '162 ms', lastSync: '10:30:02' },
  { id: 'khalti', name: 'Khalti', category: 'Payments', status: 'Connected', success: '99.96%', p95: '214 ms', lastSync: '10:29:58' },
  { id: 'ncm', name: 'Nepal Can Move', category: 'Logistics', status: 'Degraded', success: '98.20%', p95: '4,820 ms', lastSync: '10:24:11' },
  { id: 'sparrow', name: 'Sparrow SMS', category: 'Notifications', status: 'Connected', success: '99.92%', p95: '316 ms', lastSync: '10:29:49' },
  { id: 'email', name: 'Email service', category: 'Notifications', status: 'Connected', success: '99.98%', p95: '248 ms', lastSync: '10:29:56' },
  { id: 'storage', name: 'Object storage', category: 'Media', status: 'Connected', success: '100.00%', p95: '98 ms', lastSync: '10:30:00' },
];

export const CONNECTION_CHECKS = [
  { time: '10:30:00', provider: 'Nepal Can Move', check: 'Health endpoint', result: 'Timeout', detail: '5,000 ms limit exceeded' },
  { time: '10:29:00', provider: 'Nepal Can Move', check: 'Authentication', result: 'Passed', detail: 'Credential valid · expires in 42 days' },
  { time: '10:28:00', provider: 'eSewa', check: 'Health endpoint', result: 'Passed', detail: 'HTTP 200 · 164 ms' },
  { time: '10:27:00', provider: 'Khalti', check: 'Health endpoint', result: 'Passed', detail: 'HTTP 200 · 208 ms' },
  { time: '10:26:00', provider: 'Object storage', check: 'Read / write probe', result: 'Passed', detail: 'Probe cleaned up successfully' },
];

// ------------------------------------------------------------------ Webhooks

export type WebhookStatus = 'Retrying' | 'Delivered' | 'Exhausted' | 'Duplicate';

export interface WebhookEvent {
  id: string;
  type: string;
  provider: string;
  endpoint: string;
  response: string;
  status: WebhookStatus;
  attempts: number;
  received: string;
  nextAttempt?: string;
  shipment?: string;
  order?: string;
  manualReplays: number;
  correlation: string;
  replayNote?: string;
}

export const WEBHOOKS: WebhookEvent[] = [
  { id: 'evt_782941', type: 'shipment.status_updated', provider: 'Nepal Can Move', endpoint: '/webhooks/logistics', response: '504', status: 'Retrying', attempts: 3, received: '10:29:52', nextAttempt: '10:35', shipment: 'SHP-60281', order: 'EP-10492', manualReplays: 0, correlation: 'trace_7b29af' },
  { id: 'evt_782940', type: 'payment.completed', provider: 'eSewa', endpoint: '/webhooks/payments', response: '200', status: 'Delivered', attempts: 1, received: '10:29:49', order: 'EP-10491', manualReplays: 0, correlation: 'trace_7b29ae' },
  { id: 'evt_782939', type: 'payment.completed', provider: 'Khalti', endpoint: '/webhooks/payments', response: '200', status: 'Delivered', attempts: 1, received: '10:29:43', order: 'EP-10490', manualReplays: 0, correlation: 'trace_7b29ad' },
  { id: 'evt_782938', type: 'shipment.created', provider: 'Nepal Can Move', endpoint: '/webhooks/logistics', response: '504', status: 'Exhausted', attempts: 5, received: '10:27:10', shipment: 'SHP-60279', order: 'EP-10488', manualReplays: 0, correlation: 'trace_7b29a1' },
  { id: 'evt_782937', type: 'message.delivered', provider: 'Sparrow SMS', endpoint: '/webhooks/messaging', response: '200', status: 'Delivered', attempts: 1, received: '10:26:38', manualReplays: 0, correlation: 'trace_7b2990' },
  { id: 'evt_782936', type: 'payment.refunded', provider: 'eSewa', endpoint: '/webhooks/payments', response: '200', status: 'Delivered', attempts: 2, received: '10:26:20', order: 'EP-10480', manualReplays: 0, correlation: 'trace_7b2985' },
  { id: 'evt_782935', type: 'shipment.status_updated', provider: 'Nepal Can Move', endpoint: '/webhooks/logistics', response: '503', status: 'Retrying', attempts: 2, received: '10:25:44', nextAttempt: '10:33', shipment: 'SHP-60274', order: 'EP-10484', manualReplays: 0, correlation: 'trace_7b2970' },
  { id: 'evt_782934', type: 'payment.completed', provider: 'Khalti', endpoint: '/webhooks/payments', response: '200', status: 'Duplicate', attempts: 1, received: '10:25:16', order: 'EP-10479', manualReplays: 0, correlation: 'trace_7b2966' },
];

const OFFS = [0, 1, 3, 7, 15];
const FAIL_MS = [814, 2000, 5000, 5000, 5000];

export interface AttemptRow {
  n: number;
  started: string;
  response: string;
  duration: string;
  outcome: 'Retrying' | 'Failed' | 'Delivered' | 'Exhausted' | 'Duplicate';
  next: string;
}

export function buildWebhookAttempts(w: WebhookEvent): AttemptRow[] {
  const rows: AttemptRow[] = [];
  for (let n = w.attempts; n >= 1; n--) {
    const last = n === w.attempts;
    const ok = last && (w.status === 'Delivered' || w.status === 'Duplicate');
    const failCode = n === 1 && !last ? '503' : w.response === '200' ? '503' : w.response;
    rows.push({
      n,
      started: timeShift(w.received, OFFS[n - 1]),
      response: `HTTP ${ok ? '200' : failCode}`,
      duration: ok ? '164 ms' : `${FAIL_MS[n - 1].toLocaleString()} ms`,
      outcome: last ? (w.status === 'Delivered' ? 'Delivered' : w.status) : 'Failed',
      next: last
        ? w.status === 'Retrying'
          ? `Next · ${w.nextAttempt} NPT`
          : w.status === 'Exhausted'
          ? 'Manual review required'
          : w.status === 'Duplicate'
          ? 'Skipped · duplicate ID'
          : 'Completed'
        : `Attempt ${n + 1} scheduled`,
    });
  }
  return rows;
}

// ------------------------------------------------------------------ Background jobs

export interface JobRow {
  id: string;
  task: string;
  queue: string;
  state: 'Exhausted' | 'Retrying';
  attempts: number;
  max: number;
  lastRun: string;
  worker: string;
  shipment?: string;
  order?: string;
  created: string;
  correlation: string;
  errorTitle: string;
  errorHint: string;
  errorId: string;
  manualRetries: number;
}

export const JOBS: JobRow[] = [
  { id: 'job_92814', task: 'sync_shipment_status', queue: 'logistics', state: 'Exhausted', attempts: 5, max: 5, lastRun: '10:29:00', worker: 'worker-03', shipment: 'SHP-60281', order: 'EP-10492', created: '10 Nov · 10:18:00 NPT', correlation: 'trace_7b29af', errorTitle: 'ProviderTimeoutError · Remote request exceeded 30 seconds', errorHint: 'Automatic retry limit reached. Resolve provider availability before creating a manual retry.', errorId: 'ERR-2048', manualRetries: 0 },
  { id: 'job_92798', task: 'create_shipping_label', queue: 'logistics', state: 'Exhausted', attempts: 5, max: 5, lastRun: '10:28:12', worker: 'worker-04', shipment: 'SHP-60279', order: 'EP-10488', created: '10 Nov · 10:10:12 NPT', correlation: 'trace_7b29a1', errorTitle: 'ProviderTimeoutError · Label request exceeded 30 seconds', errorHint: 'Automatic retry limit reached. Confirm no label was created before retrying.', errorId: 'ERR-2048', manualRetries: 0 },
  { id: 'job_92740', task: 'rebuild_product_index', queue: 'catalog-indexing', state: 'Exhausted', attempts: 3, max: 3, lastRun: '10:18:45', worker: 'worker-07', created: '10 Nov · 10:00:45 NPT', correlation: 'trace_7b2810', errorTitle: 'IndexUnavailableError · Search cluster refused connection', errorHint: 'Automatic retry limit reached. Verify search cluster health before retrying.', errorId: 'ERR-2047', manualRetries: 0 },
  { id: 'job_92821', task: 'sync_shipment_status', queue: 'logistics', state: 'Retrying', attempts: 2, max: 5, lastRun: '10:29:48', worker: 'worker-03', shipment: 'SHP-60283', order: 'EP-10494', created: '10 Nov · 10:25:48 NPT', correlation: 'trace_7b29b1', errorTitle: 'ProviderTimeoutError · Remote request exceeded 30 seconds', errorHint: 'Automatic retry is scheduled. No manual action is required yet.', errorId: 'ERR-2048', manualRetries: 0 },
  { id: 'job_92820', task: 'sync_shipment_status', queue: 'logistics', state: 'Retrying', attempts: 3, max: 5, lastRun: '10:29:44', worker: 'worker-04', shipment: 'SHP-60282', order: 'EP-10493', created: '10 Nov · 10:22:44 NPT', correlation: 'trace_7b29b0', errorTitle: 'ProviderTimeoutError · Remote request exceeded 30 seconds', errorHint: 'Automatic retry is scheduled. No manual action is required yet.', errorId: 'ERR-2048', manualRetries: 0 },
  { id: 'job_92819', task: 'sync_shipment_status', queue: 'logistics', state: 'Retrying', attempts: 1, max: 5, lastRun: '10:29:31', worker: 'worker-03', shipment: 'SHP-60280', order: 'EP-10491', created: '10 Nov · 10:28:31 NPT', correlation: 'trace_7b29ab', errorTitle: 'ProviderTimeoutError · Remote request exceeded 30 seconds', errorHint: 'Automatic retry is scheduled. No manual action is required yet.', errorId: 'ERR-2048', manualRetries: 0 },
  { id: 'job_92817', task: 'sync_shipment_status', queue: 'logistics', state: 'Retrying', attempts: 4, max: 5, lastRun: '10:29:20', worker: 'worker-04', shipment: 'SHP-60278', order: 'EP-10487', created: '10 Nov · 10:17:20 NPT', correlation: 'trace_7b29a8', errorTitle: 'ProviderTimeoutError · Remote request exceeded 30 seconds', errorHint: 'Automatic retry is scheduled. No manual action is required yet.', errorId: 'ERR-2048', manualRetries: 0 },
];

export const QUEUES = [
  { queue: 'orders', active: 8, waiting: 32, retrying: 0, exhausted: 0, oldest: '16 sec' },
  { queue: 'payments', active: 4, waiting: 12, retrying: 0, exhausted: 0, oldest: '9 sec' },
  { queue: 'logistics', active: 6, waiting: 64, retrying: 4, exhausted: 2, oldest: '2m 14s' },
  { queue: 'notifications', active: 3, waiting: 24, retrying: 0, exhausted: 0, oldest: '42 sec' },
  { queue: 'catalog-indexing', active: 3, waiting: 16, retrying: 0, exhausted: 1, oldest: '1m 32s' },
];

export interface JobAttempt {
  n: number;
  started: string;
  worker: string;
  duration: string;
  result: string;
  detail: string;
}

export function buildJobAttempts(j: JobRow): JobAttempt[] {
  const out: JobAttempt[] = [];
  const workers = [j.worker, j.worker, 'worker-04', j.worker, j.worker];
  for (let n = j.attempts; n >= 1; n--) {
    out.push({
      n,
      started: timeShift(j.lastRun, -(j.attempts - n) * 150 - (j.attempts - n > 2 ? 0 : 0)),
      worker: workers[n - 1] || j.worker,
      duration: '30.0 sec',
      result: 'Failed',
      detail: 'Provider request timeout',
    });
  }
  return out;
}

// ------------------------------------------------------------------ Errors

export interface ErrorGroup {
  id: string;
  name: string;
  service: string;
  severity: 'Critical' | 'High' | 'Medium';
  events: number;
  lastSeen: string;
  firstSeen: string;
  status: 'Open' | 'Investigating' | 'Monitoring' | 'Resolved';
  owner: string;
  release: string;
  fingerprint: string;
  impactCount: number;
  impactNoun: string;
  area: string;
  headline: string;
  banner: string;
  trace: string;
  relatedJob: string;
  relatedWebhook: string;
  incident: string;
  stack: string;
  suggested: string[];
  occurrences: { time: string; trace: string; origin: string; context: string }[];
  activity: { time: string; text: string }[];
}

const mkOcc = (t: string, base: string, origin: string, ctx: string) => [
  { time: t, trace: base, origin, context: ctx },
  { time: timeShift(t, -30), trace: base, origin: 'Worker', context: ctx },
  { time: timeShift(t, -96), trace: 'trace_19e2bd', origin: 'API request', context: ctx },
];

export const ERRORS: ErrorGroup[] = [
  {
    id: 'ERR-2051', name: 'PaymentCaptureError', service: 'payment-service', severity: 'Critical', events: 14, lastSeen: '10:29', firstSeen: '09:58', status: 'Open', owner: 'Unassigned', release: 'v2.18.4', fingerprint: 'payment_capture_failed', impactCount: 9, impactNoun: 'payments', area: 'Payment capture',
    headline: 'Payment capture failures need an owner', banner: 'Unowned critical group · Payment capture is failing for a subset of gateway confirmations.',
    trace: 'trace_a41f02', relatedJob: 'job_92830 · Retrying', relatedWebhook: 'evt_782944 · Delivered', incident: 'None linked',
    stack: 'PaymentCaptureError: capture rejected by gateway\n\n  at GatewayClient.capture (gateway-client.ts:112)\n  at PaymentService.confirm (payment-service.ts:204)\n  at Worker.process (payments-worker.ts:58)\n\ntrace_id: trace_a41f02\norder_id: EP-10489',
    suggested: ['Check gateway capture status.', 'Confirm no duplicate capture exists.', 'Review affected payment references.', 'Assign a payments owner.'],
    occurrences: mkOcc('10:29:12', 'trace_a41f02', 'Payments worker', 'job_92830 · EP-10489'),
    activity: [{ time: '09:58', text: 'Issue first detected' }],
  },
  {
    id: 'ERR-2050', name: 'OrderWriteConflict', service: 'order-service', severity: 'Critical', events: 9, lastSeen: '10:27', firstSeen: '10:02', status: 'Open', owner: 'Unassigned', release: 'v2.18.4', fingerprint: 'order_write_conflict', impactCount: 6, impactNoun: 'orders', area: 'Order processing',
    headline: 'Concurrent order writes are conflicting', banner: 'Unowned critical group · Order updates are retrying after write conflicts.',
    trace: 'trace_b52c10', relatedJob: 'job_92822 · Retrying', relatedWebhook: 'evt_782943 · Delivered', incident: 'None linked',
    stack: 'OrderWriteConflict: row version mismatch\n\n  at OrderRepository.update (order-repo.ts:88)\n  at OrderService.transition (order-service.ts:141)\n  at Worker.process (orders-worker.ts:33)\n\ntrace_id: trace_b52c10\norder_id: EP-10486',
    suggested: ['Inspect lock contention on orders table.', 'Check concurrent status transitions.', 'Confirm idempotency of order updates.', 'Assign an orders owner.'],
    occurrences: mkOcc('10:27:40', 'trace_b52c10', 'Orders worker', 'job_92822 · EP-10486'),
    activity: [{ time: '10:02', text: 'Issue first detected' }],
  },
  {
    id: 'ERR-2049', name: 'RefundStateMismatch', service: 'payment-service', severity: 'Critical', events: 7, lastSeen: '10:24', firstSeen: '09:41', status: 'Open', owner: 'Unassigned', release: 'v2.18.4', fingerprint: 'refund_state_mismatch', impactCount: 4, impactNoun: 'refunds', area: 'Refund processing',
    headline: 'Refund state differs from gateway state', banner: 'Unowned critical group · Refund reconciliation found mismatched states.',
    trace: 'trace_c63d21', relatedJob: 'job_92811 · Completed', relatedWebhook: 'evt_782936 · Delivered', incident: 'None linked',
    stack: 'RefundStateMismatch: local=PENDING gateway=REFUNDED\n\n  at RefundReconciler.verify (refund-reconciler.ts:73)\n  at PaymentService.refund (payment-service.ts:310)\n  at Worker.process (payments-worker.ts:91)\n\ntrace_id: trace_c63d21\norder_id: EP-10480',
    suggested: ['Compare gateway and local refund state.', 'Pause duplicate refund attempts.', 'Reconcile affected refund IDs.', 'Assign a finance operations owner.'],
    occurrences: mkOcc('10:24:08', 'trace_c63d21', 'Payments worker', 'job_92811 · EP-10480'),
    activity: [{ time: '09:41', text: 'Issue first detected' }],
  },
  {
    id: 'ERR-2048', name: 'ProviderTimeoutError', service: 'shipment-service', severity: 'High', events: 38, lastSeen: '10:30', firstSeen: '09:42', status: 'Investigating', owner: 'Platform team', release: 'v2.18.4', fingerprint: 'provider_timeout.ncm', impactCount: 21, impactNoun: 'shipments', area: 'Logistics synchronization',
    headline: 'Provider latency is delaying shipment synchronization', banner: 'Linked incident INC-108 · No payment or order creation outage detected.',
    trace: 'trace_7b29af', relatedJob: 'job_92814 · Exhausted', relatedWebhook: 'evt_782941 · Retrying', incident: 'INC-108 · Investigating',
    stack: 'ProviderTimeoutError: request exceeded 30000 ms\n\n  at NcmClient.fetchStatus (ncm-client.ts:84)\n  at ShipmentSync.execute (shipment-sync.ts:126)\n  at Worker.process (logistics-worker.ts:42)\n\ntrace_id: trace_7b29af\nshipment_id: SHP-60281',
    suggested: ['Check provider health and latency.', 'Inspect retries and queue age.', 'Confirm idempotency before replay.', 'Monitor backlog recovery.'],
    occurrences: [
      { time: '10:30:00', trace: 'trace_7b29af', origin: 'Webhook processor', context: 'evt_782941 · SHP-60281' },
      { time: '10:29:30', trace: 'trace_7b29af', origin: 'Logistics worker', context: 'job_92814 · SHP-60281' },
      { time: '10:28:54', trace: 'trace_19e2bd', origin: 'Logistics worker', context: 'job_92602 · SHP-60274' },
    ],
    activity: [
      { time: '10:05', text: 'Aarav Shrestha assigned Platform team' },
      { time: '09:48', text: 'Linked to INC-108' },
      { time: '09:42', text: 'Issue first detected' },
    ],
  },
  {
    id: 'ERR-2047', name: 'SearchIndexLag', service: 'catalog-service', severity: 'Medium', events: 21, lastSeen: '10:22', firstSeen: '09:15', status: 'Monitoring', owner: 'Catalog team', release: 'v2.18.4', fingerprint: 'search_index_lag', impactCount: 120, impactNoun: 'products', area: 'Catalog search',
    headline: 'Search index is lagging behind catalog updates', banner: 'Linked incident INC-107 · Catalog search results may be briefly stale.',
    trace: 'trace_d74e32', relatedJob: 'job_92740 · Exhausted', relatedWebhook: 'None', incident: 'INC-107 · Monitoring',
    stack: 'SearchIndexLag: indexing delay exceeded 120 s\n\n  at IndexQueue.enqueue (index-queue.ts:61)\n  at CatalogService.publish (catalog-service.ts:177)\n  at Worker.process (indexing-worker.ts:29)\n\ntrace_id: trace_d74e32',
    suggested: ['Check search cluster health.', 'Inspect indexing queue age.', 'Rebuild index after cluster recovery.', 'Monitor staleness window.'],
    occurrences: mkOcc('10:22:05', 'trace_d74e32', 'Indexing worker', 'job_92740 · catalog'),
    activity: [{ time: '09:50', text: 'Catalog team started monitoring' }, { time: '09:15', text: 'Issue first detected' }],
  },
  {
    id: 'ERR-2046', name: 'RateLimitExceeded', service: 'notification-service', severity: 'Medium', events: 16, lastSeen: '10:18', firstSeen: '09:30', status: 'Open', owner: 'Messaging team', release: 'v2.18.4', fingerprint: 'provider_rate_limit.sms', impactCount: 16, impactNoun: 'messages', area: 'Messaging delivery',
    headline: 'SMS provider is rate limiting outbound messages', banner: 'Messaging team owns this group · Deferred messages are retrying automatically.',
    trace: 'trace_e85f43', relatedJob: 'job_92805 · Retrying', relatedWebhook: 'evt_782937 · Delivered', incident: 'None linked',
    stack: 'RateLimitExceeded: provider returned 429\n\n  at SparrowClient.send (sparrow-client.ts:47)\n  at NotificationService.dispatch (notification-service.ts:152)\n  at Worker.process (notifications-worker.ts:21)\n\ntrace_id: trace_e85f43',
    suggested: ['Review outbound send rate.', 'Check provider quota.', 'Confirm retry backoff settings.', 'Monitor deferred message backlog.'],
    occurrences: mkOcc('10:18:30', 'trace_e85f43', 'Notifications worker', 'job_92805 · message'),
    activity: [{ time: '09:40', text: 'Assigned to Messaging team' }, { time: '09:30', text: 'Issue first detected' }],
  },
];

export const ERRORS_BY_HOUR = [5, 3, 4, 8, 7, 12, 9, 16, 18, 27, 40, 38];
export const ERRORS_BY_HOUR_LABELS = ['23:00', '', '', '02:00', '', '', '05:00', '', '', '08:00', '', '10:00'];

// ------------------------------------------------------------------ Backups

export interface BackupRow {
  id: string;
  resource: string;
  type: 'Incremental' | 'Snapshot';
  status: 'Completed' | 'Running';
  size: string;
  completed: string;
  retain: string;
}

export const BACKUPS: BackupRow[] = [
  { id: 'BKP-11025', resource: 'Primary database', type: 'Incremental', status: 'Completed', size: '84.2 GB', completed: '10 Nov · 10:25', retain: '17 Nov 2026' },
  { id: 'BKP-11020', resource: 'Primary database', type: 'Incremental', status: 'Completed', size: '84.1 GB', completed: '10 Nov · 10:20', retain: '17 Nov 2026' },
  { id: 'BKP-11002', resource: 'Product media', type: 'Snapshot', status: 'Completed', size: '218 GB', completed: '10 Nov · 02:18', retain: '10 Dec 2026' },
  { id: 'BKP-11001', resource: 'System config', type: 'Snapshot', status: 'Completed', size: '142 MB', completed: '10 Nov · 02:02', retain: '10 Dec 2026' },
  { id: 'BKP-11000', resource: 'Search index', type: 'Snapshot', status: 'Completed', size: '12.4 GB', completed: '10 Nov · 02:00', retain: '17 Nov 2026' },
];

// ------------------------------------------------------------------ Health

export const SERVICES = [
  { name: 'API gateway', avail: '99.98%', p95: '284 ms', err: '0.12%' },
  { name: 'Order service', avail: '99.99%', p95: '164 ms', err: '0.08%' },
  { name: 'Payment service', avail: '99.99%', p95: '208 ms', err: '0.09%' },
  { name: 'Shipment service', avail: '99.97%', p95: '188 ms', err: '0.16%' },
  { name: 'Notification service', avail: '99.98%', p95: '92 ms', err: '0.14%' },
  { name: 'Catalog service', avail: '99.99%', p95: '118 ms', err: '0.06%' },
  { name: 'Primary database', avail: '100.00%', p95: '24 ms', err: '0.00%' },
  { name: 'Redis cache', avail: '100.00%', p95: '3 ms', err: '0.00%' },
];

// ------------------------------------------------------------------ Incidents

export interface IncidentRow {
  id: string;
  title: string;
  priority: 'High' | 'Medium';
  status: 'Investigating' | 'Monitoring';
  started: string;
  owner: string;
  summary: string;
}

export const INCIDENTS: IncidentRow[] = [
  { id: 'INC-108', title: 'Shipment provider latency', priority: 'High', status: 'Investigating', started: '09:42 NPT', owner: 'Platform team', summary: 'Nepal Can Move responses exceed the 30 second timeout. Shipment updates are delayed; checkout and payments are unaffected.' },
  { id: 'INC-107', title: 'Search indexing delay', priority: 'Medium', status: 'Monitoring', started: '09:15 NPT', owner: 'Catalog team', summary: 'Catalog search index is lagging behind product updates. Results may be briefly stale.' },
];

// ------------------------------------------------------------------ Selection helpers

export const pickById = <T extends { id: string }>(rows: T[], id: string | null, fallback: T): T =>
  rows.find((r) => r.id === id) || fallback;
