import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export function createDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS departments (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      lead_doctor TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      monthly_reel_target INTEGER NOT NULL DEFAULT 25,
      monthly_long_target INTEGER NOT NULL DEFAULT 4,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      department_id TEXT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
      platform TEXT NOT NULL CHECK (platform IN ('youtube', 'instagram', 'facebook')),
      account_role TEXT NOT NULL CHECK (account_role IN ('youtube_channel', 'ig_personal', 'ig_department', 'facebook_page')),
      label TEXT NOT NULL,
      handle TEXT NOT NULL,
      profile_url TEXT NOT NULL,
      automation_method TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS content_items (
      id TEXT PRIMARY KEY,
      month_key TEXT NOT NULL,
      week_of_month INTEGER NOT NULL CHECK (week_of_month BETWEEN 1 AND 5),
      department_id TEXT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      format TEXT NOT NULL CHECK (format IN ('reel', 'short', 'long_video')),
      title TEXT NOT NULL,
      topic_category TEXT NOT NULL,
      scheduled_at TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('scheduled', 'queued', 'posted', 'failed')),
      posted_url TEXT,
      posted_at TEXT,
      link_verified INTEGER NOT NULL DEFAULT 0,
      bot_notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_content_month_dept
      ON content_items (month_key, department_id, scheduled_at);

    CREATE INDEX IF NOT EXISTS idx_content_account_month
      ON content_items (account_id, month_key);

    CREATE TABLE IF NOT EXISTS webhook_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      received_at TEXT NOT NULL,
      content_id TEXT,
      account_id TEXT,
      platform TEXT,
      status TEXT NOT NULL,
      posted_url TEXT,
      payload_json TEXT NOT NULL,
      message TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  return db;
}

export function getSetting(db, key, fallback = null) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

export function setSetting(db, key, value) {
  db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(key, String(value));
}

export function ensureDefaults(db) {
  if (!getSetting(db, 'org_name')) {
    setSetting(db, 'org_name', 'TRH Medical Network');
  }
  if (!getSetting(db, 'timezone')) {
    setSetting(db, 'timezone', 'Asia/Kolkata');
  }
  if (!getSetting(db, 'webhook_secret')) {
    // Deterministic dev default if env var unset, rotatable anytime in Agency Ops
    const initial = process.env.TRH_WEBHOOK_SECRET || `trh_wh_${crypto.randomBytes(12).toString('hex')}`;
    setSetting(db, 'webhook_secret', initial);
  }
}
