import pg from "pg";
import { readFileSync } from "node:fs";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL belum di-set");
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8"));
await client.end();
console.log("Migrasi selesai.");
