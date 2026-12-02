// ==============================================================================
// EVEREST PASAL - POSTGRESQL DATABASE CLIENT & QUERY EXECUTOR
// Provides high-performance parameterized access across all 21 schemas
// ==============================================================================

import { AsyncLocalStorage } from 'node:async_hooks';
import { PrismaClient, Prisma } from '@prisma/client';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

export interface DbExecutor {
  query: <T = any>(sql: string, params?: any[]) => Promise<T[]>;
  execute: (sql: string, params?: any[]) => Promise<number>;
}

export type TransactionClient = Prisma.TransactionClient & DbExecutor;

export interface TransactionOptions {
  maxWait?: number;
  timeout?: number;
  isolationLevel?: Prisma.TransactionIsolationLevel;
}

const txStorage = new AsyncLocalStorage<Prisma.TransactionClient>();

function getActiveClient(): PrismaClient | Prisma.TransactionClient {
  return txStorage.getStore() ?? prisma;
}

export function isInsideTransaction(): boolean {
  return txStorage.getStore() !== undefined;
}

/**
 * Execute a parameterized raw query across the 21 PostgreSQL schemas
 */
export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  try {
    return await getActiveClient().$queryRawUnsafe<T[]>(sql, ...params);
  } catch (error: any) {
    console.error(`[DB-ERROR] Query failed: ${sql}`, error);
    throw error;
  }
}

/**
 * Execute a DML/DDL statement
 */
export async function execute(sql: string, params: any[] = []): Promise<number> {
  try {
    return await getActiveClient().$executeRawUnsafe(sql, ...params);
  } catch (error: any) {
    console.error(`[DB-ERROR] Execution failed: ${sql}`, error);
    throw error;
  }
}

export const db: DbExecutor = { query, execute };

function wrapTransactionClient(rawTx: Prisma.TransactionClient): TransactionClient {
  const txQuery = async <T = any>(sql: string, params: any[] = []): Promise<T[]> => {
    try {
      return await rawTx.$queryRawUnsafe<T[]>(sql, ...params);
    } catch (error: any) {
      console.error(`[DB-ERROR] Tx query failed: ${sql}`, error);
      throw error;
    }
  };

  const txExecute = async (sql: string, params: any[] = []): Promise<number> => {
    try {
      return await rawTx.$executeRawUnsafe(sql, ...params);
    } catch (error: any) {
      console.error(`[DB-ERROR] Tx execution failed: ${sql}`, error);
      throw error;
    }
  };

  return new Proxy(rawTx as unknown as TransactionClient, {
    get(target, prop, receiver) {
      if (prop === 'query') return txQuery;
      if (prop === 'execute') return txExecute;
      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

/**
 * Execute a unit of work inside a PostgreSQL transaction.
 * Binds both Proxy tx.query/tx.execute AND AsyncLocalStorage so existing repositories
 * calling query()/execute() automatically share the active transaction.
 * Reuses the active transaction if nested.
 */
export async function withTransaction<T>(
  fn: (tx: TransactionClient) => Promise<T>,
  options: TransactionOptions = {}
): Promise<T> {
  const existingTx = txStorage.getStore();
  if (existingTx) {
    return fn(wrapTransactionClient(existingTx));
  }

  return await prisma.$transaction(
    async (rawTx) => {
      const wrapped = wrapTransactionClient(rawTx);
      return txStorage.run(rawTx, () => fn(wrapped));
    },
    {
      maxWait: options.maxWait ?? 5000,
      timeout: options.timeout ?? 15000,
      isolationLevel: options.isolationLevel ?? Prisma.TransactionIsolationLevel.ReadCommitted,
    }
  );
}

export default prisma;
