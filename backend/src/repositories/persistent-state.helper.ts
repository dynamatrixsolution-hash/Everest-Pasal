// ==============================================================================
// EVEREST PASAL - POSTGRESQL 18 PERSISTENT STATE HELPER
//Eliminates volatile RAM arrays/Maps by persisting structured state & queues
// directly in ep_system.tb_ep_system_company_setting_master and
// ep_merchant.tb_ep_merchant_setting_setting_master alongside relational tables.
// ==============================================================================

import { query, execute } from '../db.js';

const DEFAULT_COMPANY = 'EP_NEPAL';

function isValidUuid(val: string | undefined | null): boolean {
  if (!val) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

/**
 * Load company-level persistent state from PostgreSQL (ep_system.tb_ep_system_company_setting_master).
 * Automatically seeds initial data into PostgreSQL on first read if not yet persisted.
 */
export async function getSystemPersistentState<T>(
  settingGroup: string,
  settingKey: string,
  seedFactory: () => T,
  companyCode: string = DEFAULT_COMPANY
): Promise<T> {
  try {
    const rows = await query<{ setting_value: string }>(
      `SELECT setting_value
       FROM ep_system.tb_ep_system_company_setting_master
       WHERE company_code = $1 AND setting_group = $2 AND setting_key = $3 AND active = true
       LIMIT 1;`,
      [companyCode, settingGroup, settingKey]
    );

    if (rows && rows[0] && rows[0].setting_value) {
      return JSON.parse(rows[0].setting_value) as T;
    }

    const seeded = seedFactory();
    await saveSystemPersistentState(settingGroup, settingKey, seeded, companyCode);
    return seeded;
  } catch (err) {
    console.warn(`[PersistentState] Fallback read for ${settingGroup}.${settingKey}:`, err);
    return seedFactory();
  }
}

/**
 * Save company-level persistent state into PostgreSQL 18 using atomic UPSERT.
 */
export async function saveSystemPersistentState<T>(
  settingGroup: string,
  settingKey: string,
  value: T,
  companyCode: string = DEFAULT_COMPANY
): Promise<void> {
  try {
    const serialized = JSON.stringify(value);
    await execute(
      `INSERT INTO ep_system.tb_ep_system_company_setting_master (
        id, company_code, setting_group, setting_key, setting_value, value_type, is_sensitive, active, publish, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, $4, 'JSON', false, true, false, clock_timestamp(), clock_timestamp()
      )
      ON CONFLICT (company_code, setting_group, setting_key)
      DO UPDATE SET
        setting_value = EXCLUDED.setting_value,
        active = true,
        updated_at = clock_timestamp();`,
      [companyCode, settingGroup, settingKey, serialized]
    );
  } catch (err) {
    console.warn(`[PersistentState] Failed to persist ${settingGroup}.${settingKey}:`, err);
  }
}

/**
 * Load merchant-isolated persistent state from PostgreSQL (ep_merchant.tb_ep_merchant_setting_setting_master).
 * Falls back to company setting namespace if merchantId is not a registered UUID in merchant_master.
 */
export async function getMerchantPersistentState<T>(
  merchantId: string,
  settingKey: string,
  seedFactory: () => T,
  companyCode: string = DEFAULT_COMPANY
): Promise<T> {
  try {
    if (isValidUuid(merchantId)) {
      const mExists = await query<{ id: string }>(
        `SELECT id FROM ep_merchant.tb_ep_merchant_vendor_merchant_master WHERE id = $1::uuid LIMIT 1;`,
        [merchantId]
      );
      if (mExists && mExists[0]) {
        const rows = await query<{ setting_value: string }>(
          `SELECT setting_value
           FROM ep_merchant.tb_ep_merchant_setting_setting_master
           WHERE company_code = $1 AND merchant_id = $2::uuid AND setting_key = $3 AND active = true
           LIMIT 1;`,
          [companyCode, merchantId, settingKey]
        );
        if (rows && rows[0] && rows[0].setting_value) {
          return JSON.parse(rows[0].setting_value) as T;
        }
        const seeded = seedFactory();
        await saveMerchantPersistentState(merchantId, settingKey, seeded, companyCode);
        return seeded;
      }
    }

    return await getSystemPersistentState(
      'MERCHANT_SCOPED',
      `${String(merchantId).slice(0, 36)}:${settingKey}`.slice(0, 100),
      seedFactory,
      companyCode
    );
  } catch (err) {
    console.warn(`[PersistentState] Merchant fallback read for ${merchantId}:${settingKey}:`, err);
    return seedFactory();
  }
}

/**
 * Save merchant-isolated persistent state into PostgreSQL 18 using atomic UPSERT.
 */
export async function saveMerchantPersistentState<T>(
  merchantId: string,
  settingKey: string,
  value: T,
  companyCode: string = DEFAULT_COMPANY
): Promise<void> {
  try {
    if (isValidUuid(merchantId)) {
      const mExists = await query<{ id: string }>(
        `SELECT id FROM ep_merchant.tb_ep_merchant_vendor_merchant_master WHERE id = $1::uuid LIMIT 1;`,
        [merchantId]
      );
      if (mExists && mExists[0]) {
        const serialized = JSON.stringify(value);
        await execute(
          `INSERT INTO ep_merchant.tb_ep_merchant_setting_setting_master (
            id, company_code, merchant_id, setting_key, setting_value, value_type, active, publish, created_at, updated_at
          ) VALUES (
            gen_random_uuid(), $1, $2::uuid, $3, $4, 'JSON', true, false, clock_timestamp(), clock_timestamp()
          )
          ON CONFLICT (company_code, merchant_id, setting_key)
          DO UPDATE SET
            setting_value = EXCLUDED.setting_value,
            active = true,
            updated_at = clock_timestamp();`,
          [companyCode, merchantId, settingKey, serialized]
        );
        return;
      }
    }

    await saveSystemPersistentState(
      'MERCHANT_SCOPED',
      `${String(merchantId).slice(0, 36)}:${settingKey}`.slice(0, 100),
      value,
      companyCode
    );
  } catch (err) {
    console.warn(`[PersistentState] Merchant save warning for ${merchantId}:${settingKey}:`, err);
  }
}

/**
 * PostgreSQL-backed drop-in replacement for Map<string, V>.
 * Hydrates from ep_system.tb_ep_system_company_setting_master and atomically UPSERTs every mutation.
 */
const registeredPgMaps: PgPersistentMap<any>[] = [];
let hydrationPromise: Promise<void> | null = null;

export class PgPersistentMap<V> extends Map<string, V> {
  private readonly namespace: string;
  private readonly companyCode: string;

  constructor(namespace: string, companyCode: string = DEFAULT_COMPANY) {
    super();
    this.namespace = namespace.slice(0, 50);
    this.companyCode = companyCode;
    registeredPgMaps.push(this);
  }

  public hydrateRow(key: string, rawJson: string): void {
    try {
      super.set(key, JSON.parse(rawJson) as V);
    } catch {
      // Ignore malformed legacy row
    }
  }

  public getNamespace(): string {
    return this.namespace;
  }

  public override set(key: string, value: V): this {
    const safeKey = String(key).slice(0, 100);
    super.set(key, value);
    void saveSystemPersistentState(this.namespace, safeKey, value, this.companyCode);
    return this;
  }

  public override delete(key: string): boolean {
    const existed = super.delete(key);
    const safeKey = String(key).slice(0, 100);
    void execute(
      `UPDATE ep_system.tb_ep_system_company_setting_master
       SET active = false, publish = false, updated_at = clock_timestamp()
       WHERE company_code = $1 AND setting_group = $2 AND setting_key = $3;`,
      [this.companyCode, this.namespace, safeKey]
    ).catch(() => {});
    return existed;
  }
}

export async function hydrateAllPgPersistentMaps(companyCode: string = DEFAULT_COMPANY): Promise<void> {
  if (hydrationPromise) {
    return hydrationPromise;
  }
  hydrationPromise = (async () => {
    try {
      const namespaces = registeredPgMaps.map((m) => m.getNamespace());
      if (namespaces.length === 0) return;
      const rows = await query<{ setting_group: string; setting_key: string; setting_value: string }>(
        `SELECT setting_group, setting_key, setting_value
         FROM ep_system.tb_ep_system_company_setting_master
         WHERE company_code = $1 AND setting_group = ANY($2::varchar[]) AND active = true;`,
        [companyCode, namespaces]
      );
      const byGroup = new Map<string, PgPersistentMap<any>>();
      for (const m of registeredPgMaps) {
        byGroup.set(m.getNamespace(), m);
      }
      for (const r of rows) {
        const target = byGroup.get(r.setting_group);
        if (target && r.setting_value) {
          target.hydrateRow(r.setting_key, r.setting_value);
        }
      }
    } catch (err) {
      console.warn('[PersistentState] Hydration warning:', err);
      hydrationPromise = null;
    }
  })();
  return hydrationPromise;
}
