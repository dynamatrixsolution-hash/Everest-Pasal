// ==============================================================================
// EVEREST PASAL - DYNAMIC GOVERNANCE, AUDIT & OPERATIONS SERVICE
// Hydrates User/Access, Security/Audit & System Operations from live PostgreSQL
// ==============================================================================

import os from 'os';
import fs from 'fs';
import path from 'path';
import { query } from '../../db.js';
import { getCloudinaryValidation } from '../../config/cloudinary.js';
import {
  getSystemPersistentState,
  saveSystemPersistentState,
} from '../../repositories/persistent-state.helper.js';

export class AdminGovernanceService {
  private companyCode: string;

  constructor(companyCode: string = 'EP_NEPAL') {
    this.companyCode = companyCode;
  }

  public async getUserAccessState(section: string): Promise<any> {
    const persisted = await getSystemPersistentState<any[]>(
      'ADMIN_USER_ACCESS',
      `section_${section}`,
      () => [],
      this.companyCode
    );

    if (section === 'admin-users') {
      const dbUsers = await query<any>(
        `SELECT u.id, u.user_code, u.display_name, u.email, u.user_type, u.active, u.last_login_at,
                STRING_AGG(DISTINCT r.role_name, ', ') AS roles
         FROM ep_identity.tb_ep_identity_user_user_master u
         LEFT JOIN ep_identity.tb_ep_identity_role_user_role_map m ON m.user_id = u.id AND m.active = true
         LEFT JOIN ep_identity.tb_ep_identity_role_role_master r ON r.id = m.role_id
         WHERE u.company_code = $1 AND u.user_type IN ('ADMIN', 'SUPER_ADMIN', 'STAFF', 'SUPPORT')
         GROUP BY u.id
         ORDER BY u.created_at DESC
         LIMIT 50;`,
        [this.companyCode]
      ).catch(() => []);

      const mapped = dbUsers.map((u) => ({
        id: u.id,
        userCode: u.user_code,
        name: u.display_name,
        email: u.email,
        department: u.user_type,
        roles: u.roles || u.user_type,
        status: u.active ? 'Active' : 'Suspended',
        lastLogin: u.last_login_at ? new Date(u.last_login_at).toLocaleString('en-GB') : 'Never signed in',
      }));

      return { records: persisted.length > 0 ? persisted : mapped, liveUsers: mapped };
    }

    if (section === 'roles') {
      const dbRoles = await query<any>(
        `SELECT r.id, r.role_code, r.role_name, r.role_scope,
                count(m.id)::int AS assigned_count
         FROM ep_identity.tb_ep_identity_role_role_master r
         LEFT JOIN ep_identity.tb_ep_identity_role_user_role_map m ON m.role_id = r.id AND m.active = true
         WHERE r.company_code = $1 AND r.active = true
         GROUP BY r.id
         ORDER BY r.role_name ASC;`,
        [this.companyCode]
      ).catch(() => []);
      return { records: persisted.length > 0 ? persisted : dbRoles, liveRoles: dbRoles };
    }

    if (section === 'permissions') {
      const dbPerms = await query<any>(
        `SELECT p.id, p.permission_code, p.permission_name, p.module_code, p.active
         FROM ep_identity.tb_ep_identity_role_permission_master p
         WHERE p.company_code = $1 AND p.active = true
         ORDER BY p.module_code ASC, p.permission_code ASC
         LIMIT 100;`,
        [this.companyCode]
      ).catch(() => []);
      return { records: persisted.length > 0 ? persisted : dbPerms, livePermissions: dbPerms };
    }

    if (section === 'access-logs' || section === 'login-sessions') {
      const logs = await query<any>(
        `SELECT a.id, a.activity_type, a.module_code, a.ip_address::text AS ip, a.activity_at,
                COALESCE(u.display_name, u.email, 'Anonymous') AS actor_name,
                COALESCE(u.email, '') AS actor_email
         FROM ep_audit.tb_ep_audit_activity_activity_log a
         LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = a.user_id
         WHERE a.company_code = $1 AND a.active = true
         ORDER BY a.activity_at DESC
         LIMIT 60;`,
        [this.companyCode]
      ).catch(() => []);
      return { records: persisted.length > 0 ? persisted : logs, liveRecords: logs };
    }

    return { records: persisted };
  }

  public async getSecurityAuditState(section: string): Promise<any> {
    const persisted = await getSystemPersistentState<any[]>(
      'ADMIN_SECURITY_AUDIT',
      `section_${section}`,
      () => [],
      this.companyCode
    );

    const filterClause =
      section === 'failed-logins'
        ? `AND (a.activity_type ILIKE '%FAIL%' OR a.activity_type ILIKE '%DENIED%' OR a.activity_type ILIKE '%LOCK%')`
        : section === 'security-events'
          ? `AND a.module_code IN ('AUTH', 'SECURITY', 'RBAC', 'KYC')`
          : section === 'data-change-history'
            ? `AND (a.activity_type ILIKE '%UPDATE%' OR a.activity_type ILIKE '%CREATE%' OR a.activity_type ILIKE '%DELETE%' OR a.activity_type ILIKE '%STATUS%')`
            : '';

    const logs = await query<any>(
      `SELECT a.id, a.activity_type, a.module_code, a.reference_type, a.reference_id,
              a.ip_address::text AS ip, a.metadata_json, a.activity_at,
              COALESCE(u.display_name, u.email, 'System') AS actor_name,
              COALESCE(u.email, '') AS actor_email,
              COALESCE(u.user_type, 'SYSTEM') AS actor_role
       FROM ep_audit.tb_ep_audit_activity_activity_log a
       LEFT JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = a.user_id
       WHERE a.company_code = $1 AND a.active = true ${filterClause}
       ORDER BY a.activity_at DESC
       LIMIT 60;`,
      [this.companyCode]
    ).catch(() => []);

    return { records: persisted.length > 0 ? persisted : logs, liveRecords: logs };
  }

  public async getSystemOpsState(section: string): Promise<any> {
    const persisted = await getSystemPersistentState<any[]>(
      'ADMIN_SYSTEM_OPS',
      `section_${section}`,
      () => [],
      this.companyCode
    );

    const dbHealth = await query<{ total: number }>(
      `SELECT count(*)::int AS total FROM information_schema.tables WHERE table_schema LIKE 'ep_%' AND table_type = 'BASE TABLE';`
    ).catch(() => [{ total: 0 }]);

    const webhooks = await query<any>(
      `SELECT w.id, w.external_event_id, w.event_type, w.processing_status, w.received_at
       FROM ep_payment.tb_ep_payment_webhook_payment_webhook_event w
       WHERE w.company_code = $1
       ORDER BY w.received_at DESC
       LIMIT 30;`,
      [this.companyCode]
    ).catch(() => []);

    const outbox = await query<any>(
      `SELECT id, event_type, aggregate_type, attempt_count, occurred_at, published_at
       FROM ep_integration.tb_ep_integration_outbox_outbox_event_queue
       WHERE company_code = $1
       ORDER BY occurred_at DESC
       LIMIT 30;`,
      [this.companyCode]
    ).catch(() => []);

    const backupDir = path.resolve(process.cwd(), 'backups', 'database');
    let backupFiles: any[] = [];
    if (fs.existsSync(backupDir)) {
      backupFiles = fs
        .readdirSync(backupDir)
        .filter((f) => f.endsWith('.sql') || f.endsWith('.gz') || f.endsWith('.dump'))
        .slice(-10)
        .map((name) => {
          const stat = fs.statSync(path.join(backupDir, name));
          return {
            name,
            sizeBytes: stat.size,
            modifiedAt: stat.mtime.toISOString(),
          };
        });
    }

    const cloudinaryStatus = getCloudinaryValidation();

    return {
      records: persisted,
      liveTelemetry: {
        databaseTables: Number(dbHealth[0]?.total || 0),
        memoryUsageMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
        uptimeSeconds: Math.round(process.uptime()),
        loadAverage: os.loadavg()[0] || 0,
        cloudinaryConnected: cloudinaryStatus.configured,
        cloudinaryCloudName: cloudinaryStatus.cloudName,
        recentWebhooks: webhooks,
        recentOutboxJobs: outbox,
        backups: backupFiles,
      },
    };
  }

  public async saveState(group: 'ADMIN_USER_ACCESS' | 'ADMIN_SECURITY_AUDIT' | 'ADMIN_SYSTEM_OPS', section: string, payload: any) {
    const next = Array.isArray(payload?.records) ? payload.records : [];
    await saveSystemPersistentState(group, `section_${section}`, next, this.companyCode);
    return { records: next };
  }
}
