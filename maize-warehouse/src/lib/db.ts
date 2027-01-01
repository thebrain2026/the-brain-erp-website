import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import { requireViewer } from "./auth";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";

type QueryFn = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbLocal?: Promise<PGlite>;
  dbReady?: Promise<void>;
};

async function migrationFiles(): Promise<string[]> {
  const dir = path.join(process.cwd(), "migrations");
  return (await readdir(dir).catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
}

async function applyPgMigrations(client: pg.PoolClient | pg.Client): Promise<void> {
  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name as string));
  for (const file of (await migrationFiles()).filter((f) => !done.has(f))) {
    await client.query("begin");
    try {
      await client.query(await readFile(path.join(process.cwd(), "migrations", file), "utf8"));
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite");
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
    );
    for (const file of (await migrationFiles()).filter((f) => !done.has(f))) {
      const migration = await readFile(path.join(process.cwd(), "migrations", file), "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    await db.exec("set time zone 'Asia/Kolkata'");
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}

async function ensureReady(): Promise<void> {
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({
      connectionString: databaseUrl,
      max: 12,
      idleTimeoutMillis: 60_000,
      keepAlive: true,
      options: "-c timezone=Asia/Kolkata",
    });
    cache.dbReady ??= (async () => {
      const client = await cache.dbPool!.connect();
      try {
        await client.query("select pg_advisory_lock(7272741)");
        await applyPgMigrations(client);
      } finally {
        await client.query("select pg_advisory_unlock(7272741)").catch(() => undefined);
        client.release();
      }
    })().catch((error: unknown) => {
      cache.dbReady = undefined;
      throw error;
    });
    await cache.dbReady;
    return;
  }
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  await cache.dbLocal;
}

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  await requireViewer();
  await ensureReady();
  if (databaseUrl !== "") {
    return (await cache.dbPool!.query(text, params)).rows as T[];
  }
  return (await (await cache.dbLocal!).query<T>(text, params)).rows;
}

export async function withTx<T>(fn: (query: QueryFn) => Promise<T>): Promise<T> {
  await requireViewer();
  await ensureReady();
  if (databaseUrl !== "") {
    const client = await cache.dbPool!.connect();
    try {
      await client.query("begin");
      const query: QueryFn = async (text, params = []) => (await client.query(text, params)).rows;
      const result = await fn(query);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }
  const db = await cache.dbLocal!;
  return db.transaction(async (tx) => {
    const query: QueryFn = async (text, params = []) => (await tx.query(text, params)).rows as never;
    return fn(query);
  });
}

export function num(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  if (value == null) return 0;
  return Number(value);
}
