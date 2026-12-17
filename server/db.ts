import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import type { PurchaseStatus } from "../shared/course.ts";
import { emptyProgress, normalizeProgress, type ProgressData } from "../shared/progress.ts";

export interface DbUser {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  purchaseStatus: PurchaseStatus;
  purchasedAt: string | null;
  stripeCustomerId: string | null;
  stripeCheckoutSessionId: string | null;
  createdAt: string;
}

export interface DbCertificate {
  id: string;
  userId: string;
  fullName: string;
  courseTitle: string;
  issuedAt: string;
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  purchase_status: string;
  purchased_at: string | null;
  stripe_customer_id: string | null;
  stripe_checkout_session_id: string | null;
  created_at: string;
}

interface Driver {
  kind: "sqlite" | "postgres";
  exec(sql: string): Promise<void>;
  get<T>(sql: string, params?: unknown[]): Promise<T | undefined>;
  run(sql: string, params?: unknown[]): Promise<void>;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    purchase_status TEXT NOT NULL DEFAULT 'none',
    purchased_at TEXT,
    stripe_customer_id TEXT,
    stripe_checkout_session_id TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS progress (
    user_id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS certificates (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    course_title TEXT NOT NULL,
    issued_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
];

let driver: Driver | null = null;

function asStatus(value: string): PurchaseStatus {
  return value === "paid" || value === "demo" ? value : "none";
}

function mapUser(row: UserRow): DbUser {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    fullName: row.full_name,
    purchaseStatus: asStatus(row.purchase_status),
    purchasedAt: row.purchased_at,
    stripeCustomerId: row.stripe_customer_id,
    stripeCheckoutSessionId: row.stripe_checkout_session_id,
    createdAt: row.created_at,
  };
}

function placeholders(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}

function postgresSsl(connectionString: string): { rejectUnauthorized: false } | undefined {
  let hostname = "";
  try {
    hostname = new URL(connectionString).hostname;
  } catch {
    hostname = "";
  }
  if (/sslmode=require/i.test(connectionString) || hostname.endsWith(".render.com")) {
    return { rejectUnauthorized: false };
  }
  return undefined;
}

async function openPostgres(connectionString: string): Promise<Driver> {
  const pool = new Pool({
    connectionString,
    max: 3,
    connectionTimeoutMillis: 10_000,
    ssl: postgresSsl(connectionString),
  });
  let last: unknown;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      await pool.query("SELECT 1");
      last = undefined;
      break;
    } catch (error) {
      last = error;
      if (attempt === 5) break;
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
  if (last) {
    await pool.end().catch(() => undefined);
    throw last;
  }
  return {
    kind: "postgres",
    async exec(sql) {
      await pool.query(sql);
    },
    async get(sql, params = []) {
      const result = await pool.query(placeholders(sql), params);
      return result.rows[0] as never;
    },
    async run(sql, params = []) {
      await pool.query(placeholders(sql), params);
    },
  };
}

async function openSqlite(): Promise<Driver> {
  const { DatabaseSync } = await import("node:sqlite");
  const databasePath = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "harborline.sqlite");
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new DatabaseSync(databasePath);
  try {
    db.exec("PRAGMA journal_mode = WAL");
  } catch {
    // Some environments reject WAL. The default journal still persists.
  }
  db.exec("PRAGMA foreign_keys = ON");
  return {
    kind: "sqlite",
    async exec(sql) {
      db.exec(sql);
    },
    async get(sql, params = []) {
      return db.prepare(sql).get(...(params as (string | number | null)[])) as never;
    },
    async run(sql, params = []) {
      db.prepare(sql).run(...(params as (string | number | null)[]));
    },
  };
}

export function databaseKind(): "sqlite" | "postgres" {
  if (!driver) throw new Error("Database is not open.");
  return driver.kind;
}

export async function initDb(): Promise<void> {
  if (driver) return;
  const url = process.env.DATABASE_URL?.trim();
  driver = url ? await openPostgres(url) : await openSqlite();
  for (const statement of SCHEMA) {
    await driver.exec(statement);
  }
}

export async function pingDb(): Promise<void> {
  await initDb();
  await driver!.get("SELECT 1 AS ok");
}

export async function createUser(user: DbUser): Promise<void> {
  await driver!.run(
    `INSERT INTO users (id, email, password_hash, full_name, purchase_status, purchased_at, stripe_customer_id, stripe_checkout_session_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      user.email,
      user.passwordHash,
      user.fullName,
      user.purchaseStatus,
      user.purchasedAt,
      user.stripeCustomerId,
      user.stripeCheckoutSessionId,
      user.createdAt,
    ],
  );
  await saveProgress(user.id, emptyProgress());
}

export async function getUserByEmail(email: string): Promise<DbUser | null> {
  const row = await driver!.get<UserRow>("SELECT * FROM users WHERE email = ?", [email]);
  return row ? mapUser(row) : null;
}

export async function getUserById(id: string): Promise<DbUser | null> {
  const row = await driver!.get<UserRow>("SELECT * FROM users WHERE id = ?", [id]);
  return row ? mapUser(row) : null;
}

export async function updateFullName(id: string, fullName: string): Promise<void> {
  await driver!.run("UPDATE users SET full_name = ? WHERE id = ?", [fullName, id]);
}

export async function markPurchase(
  id: string,
  status: Exclude<PurchaseStatus, "none">,
  sessionId: string | null,
): Promise<DbUser | null> {
  const now = new Date().toISOString();
  await driver!.run(
    `UPDATE users
     SET purchase_status = ?, purchased_at = COALESCE(purchased_at, ?), stripe_checkout_session_id = COALESCE(?, stripe_checkout_session_id)
     WHERE id = ?`,
    [status, now, sessionId, id],
  );
  return getUserById(id);
}

export async function createSession(id: string, userId: string, expiresAt: string): Promise<void> {
  await driver!.run("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)", [id, userId, expiresAt]);
}

export async function getSession(id: string): Promise<{ userId: string; expiresAt: string } | null> {
  const row = await driver!.get<{ user_id: string; expires_at: string }>(
    "SELECT user_id, expires_at FROM sessions WHERE id = ?",
    [id],
  );
  return row ? { userId: row.user_id, expiresAt: row.expires_at } : null;
}

export async function deleteSession(id: string): Promise<void> {
  await driver!.run("DELETE FROM sessions WHERE id = ?", [id]);
}

export async function refreshSession(id: string, expiresAt: string): Promise<void> {
  await driver!.run("UPDATE sessions SET expires_at = ? WHERE id = ?", [expiresAt, id]);
}

export async function getProgress(userId: string): Promise<ProgressData> {
  const row = await driver!.get<{ data: string }>("SELECT data FROM progress WHERE user_id = ?", [userId]);
  if (!row) return emptyProgress();
  try {
    return normalizeProgress(JSON.parse(row.data));
  } catch {
    return emptyProgress();
  }
}

export async function saveProgress(userId: string, progress: ProgressData): Promise<void> {
  const now = new Date().toISOString();
  await driver!.run(
    `INSERT INTO progress (user_id, data, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
    [userId, JSON.stringify(progress), now],
  );
}

export async function getCertificateByUser(userId: string): Promise<DbCertificate | null> {
  const row = await driver!.get<{ id: string; user_id: string; full_name: string; course_title: string; issued_at: string }>(
    "SELECT * FROM certificates WHERE user_id = ?",
    [userId],
  );
  return row
    ? { id: row.id, userId: row.user_id, fullName: row.full_name, courseTitle: row.course_title, issuedAt: row.issued_at }
    : null;
}

export async function getCertificateById(id: string): Promise<DbCertificate | null> {
  const row = await driver!.get<{ id: string; user_id: string; full_name: string; course_title: string; issued_at: string }>(
    "SELECT * FROM certificates WHERE id = ?",
    [id],
  );
  return row
    ? { id: row.id, userId: row.user_id, fullName: row.full_name, courseTitle: row.course_title, issuedAt: row.issued_at }
    : null;
}

export async function insertCertificate(certificate: DbCertificate): Promise<void> {
  await driver!.run(
    "INSERT INTO certificates (id, user_id, full_name, course_title, issued_at) VALUES (?, ?, ?, ?, ?)",
    [certificate.id, certificate.userId, certificate.fullName, certificate.courseTitle, certificate.issuedAt],
  );
}
