// ==============================================================================
// EVEREST PASAL - POSTGRESQL-BACKED IDEMPOTENCY MIDDLEWARE
// Survives process restarts without volatile in-memory storage
// ==============================================================================

import crypto from 'crypto';
import { Response, NextFunction } from 'express';
import { query, execute } from '../db.js';

const IDEMPOTENCY_GROUP = 'IDEMPOTENCY_CACHE';

function hashIdempotencyKey(companyCode: string, key: string, method: string, path: string): string {
  const digest = crypto.createHash('sha256').update(`${companyCode}:${method}:${path}:${key}`).digest('hex').slice(0, 48);
  return `idem_${digest}`;
}

export function requireIdempotency(ttlSeconds: number = 300) {
  return async (req: any, res: Response, next: NextFunction): Promise<void> => {
    const key = req.headers['idempotency-key'] as string;
    if (!key || !key.trim()) {
      return next();
    }

    const companyCode = req.context?.companyCode || 'EP_NEPAL';
    const settingKey = hashIdempotencyKey(companyCode, key.trim(), req.method, req.baseUrl + req.path);

    try {
      const existing = await query<{ setting_value: string }>(
        `SELECT setting_value FROM ep_system.tb_ep_system_company_setting_master
         WHERE company_code = $1 AND setting_group = $2 AND setting_key = $3 AND active = true
         LIMIT 1;`,
        [companyCode, IDEMPOTENCY_GROUP, settingKey]
      );

      if (existing[0]?.setting_value) {
        const parsed = JSON.parse(existing[0].setting_value);
        if (parsed && Number(parsed.expiresAt) > Date.now()) {
          res.setHeader('X-Idempotent-Replay', 'true');
          res.status(Number(parsed.statusCode) || 200).json(parsed.body);
          return;
        }
      }
    } catch (err) {
      console.warn('[Idempotency] DB lookup skipped:', (err as any)?.message);
    }

    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const recordPayload = JSON.stringify({
          statusCode: res.statusCode,
          body,
          createdAt: Date.now(),
          expiresAt: Date.now() + ttlSeconds * 1000,
        });
        execute(
          `INSERT INTO ep_system.tb_ep_system_company_setting_master (
            id, company_code, setting_group, setting_key, setting_value, value_type, is_sensitive, active, publish
          ) VALUES (
            gen_random_uuid(), $1, $2, $3, $4, 'JSON', false, true, false
          )
          ON CONFLICT (company_code, setting_group, setting_key)
          DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = clock_timestamp(), active = true;`,
          [companyCode, IDEMPOTENCY_GROUP, settingKey, recordPayload]
        ).catch((err) => {
          console.warn('[Idempotency] Persist failed:', (err as any)?.message);
        });
      }
      return originalJson(body);
    };

    next();
  };
}
