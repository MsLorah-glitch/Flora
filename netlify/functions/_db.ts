import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// NOTE on production persistence:
// Netlify Functions run on ephemeral, stateless containers. Writing SQLite to
// disk works perfectly for local development (`netlify dev`) and for a
// single-server / self-hosted deployment, but on Netlify's serverless
// platform the filesystem is NOT guaranteed to persist between invocations.
// For a real production deployment, either:
//   1) point DATABASE_PATH at a mounted persistent volume (self-hosted /
//      containerized deployment of these same functions), or
//   2) swap better-sqlite3 for a hosted SQLite-compatible DB such as Turso
//      (libSQL) or Supabase/Postgres — the query surface below is small and
//      isolated in this one file, so that swap only touches this module.
const DB_PATH = process.env.DATABASE_PATH || path.join("/tmp", "witness.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");

  db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      organization TEXT,
      device_name TEXT,
      os TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  return db;
}

export function nextTicketId(db: Database.Database): string {
  const year = new Date().getFullYear();
  const row = db
    .prepare(`SELECT COUNT(*) as count FROM tickets WHERE ticket_id LIKE ?`)
    .get(`SW-${year}-%`) as { count: number };
  const seq = String(row.count + 1).padStart(4, "0");
  return `SW-${year}-${seq}`;
}
