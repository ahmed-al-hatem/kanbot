/**
 * The database connection. Two drivers behind one small interface:
 *  - DATABASE_URL set   → node-postgres pool (Neon in production, or any Postgres).
 *  - DATABASE_URL empty → PGlite, an embedded Postgres stored in PGLITE_DIR,
 *    so `npm run dev` works with no database server. `memory://` keeps it in RAM.
 * Both run the same SQL and the same migrations.
 */
import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';
import { env } from '../config/env.js';
import { MIGRATIONS } from './migrations.js';

export interface Queryable {
  /** Runs one parameterized statement and returns its rows. */
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

export interface Database extends Queryable {
  /** Runs `fn` in a transaction: committed if it resolves, rolled back if it throws. */
  transaction<T>(fn: (q: Queryable) => Promise<T>): Promise<T>;
  /** Runs several statements with no parameters (migrations). */
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
  readonly driver: 'postgres' | 'pglite';
}

function postgres(url: string): Database {
  const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 30_000 });
  // An idle client can be dropped by the server (Neon scales to zero); don't crash on it.
  pool.on('error', (err) => console.error('Postgres pool error:', err.message));
  return {
    driver: 'postgres',
    async query(sql, params) {
      return (await pool.query(sql, params as unknown[])).rows;
    },
    async transaction(fn) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await fn({ query: async (sql, params) => (await client.query(sql, params as unknown[])).rows });
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    },
    async exec(sql) {
      await pool.query(sql);
    },
    close: () => pool.end(),
  };
}

function pglite(dataDir: string): Database {
  const inMemory = dataDir === 'memory://';
  if (!inMemory) mkdirSync(dataDir, { recursive: true }); // PGlite doesn't create missing parent folders
  const lite = new PGlite(inMemory ? undefined : dataDir);
  return {
    driver: 'pglite',
    async query<T>(sql: string, params?: unknown[]) {
      return (await lite.query<T>(sql, params as unknown[])).rows;
    },
    transaction: (fn) => lite.transaction((tx) => fn({ query: async <T>(sql: string, params?: unknown[]) => (await tx.query<T>(sql, params as unknown[])).rows })),
    async exec(sql) {
      await lite.exec(sql);
    },
    close: () => lite.close(),
  };
}

export const db: Database = env.DATABASE_URL ? postgres(env.DATABASE_URL) : pglite(env.PGLITE_DIR);

/** Applies migrations that haven't run yet. Safe to call on every start. */
export async function migrate(): Promise<void> {
  await db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  const done = new Set((await db.query<{ id: string }>('SELECT id FROM schema_migrations')).map((r) => r.id));
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    await db.transaction(async (q) => {
      // Split on statement ends; migrations hold no functions or strings with semicolons.
      for (const statement of m.sql.split(/;\s*$/m).map((s) => s.trim()).filter(Boolean)) await q.query(statement);
      await q.query('INSERT INTO schema_migrations (id) VALUES ($1)', [m.id]);
    });
    console.log(`  applied migration ${m.id}`);
  }
}
