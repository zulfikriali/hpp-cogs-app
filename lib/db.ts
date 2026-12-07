import { Pool, type QueryResultRow } from "pg";
import { readFileSync } from "node:fs";
import path from "node:path";

const g = globalThis as unknown as { __pool?: Pool; __ready?: Promise<void> };

function getPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL belum di-set. Lihat .env.example");
  }
  return (g.__pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  }));
}

// Membuat tabel otomatis pada akses pertama (idempoten).
function ensureSchema(): Promise<void> {
  return (g.__ready ??= getPool()
    .query(readFileSync(path.join(process.cwd(), "sql", "schema.sql"), "utf8"))
    .then(() => undefined)
    .catch((e) => {
      g.__ready = undefined;
      throw e;
    }));
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  await ensureSchema();
  const res = await getPool().query<T>(text, params);
  return res.rows;
}
