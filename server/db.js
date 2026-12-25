import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { STARTER_TEMPLATES } from './templates.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, 'data');
export const PUBLISHED_DIR = path.join(__dirname, 'published');
export const UPLOADS_DIR = path.join(__dirname, 'uploads');
export const USER_DB_DIR = path.join(DATA_DIR, 'user_dbs');

for (const d of [DATA_DIR, PUBLISHED_DIR, UPLOADS_DIR, USER_DB_DIR]) {
  fs.mkdirSync(d, { recursive: true });
}

export const db = new DatabaseSync(path.join(DATA_DIR, 'ebdaa.sqlite'));

export function initDatabase() {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      avatar_url TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      preferred_lang TEXT DEFAULT 'ar',
      theme TEXT DEFAULT 'dark',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT UNIQUE NOT NULL,
      device_info TEXT DEFAULT 'Web Browser',
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      template_id TEXT DEFAULT '',
      visibility TEXT DEFAULT 'private',
      share_code TEXT UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_files (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      path TEXT NOT NULL,
      language TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      UNIQUE(project_id, path),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_versions (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      message TEXT NOT NULL,
      author_name TEXT NOT NULL,
      snapshot_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_collaborators (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'editor',
      created_at TEXT NOT NULL,
      UNIQUE(project_id, email),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS published_sites (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'local-preview',
      live_url TEXT NOT NULL,
      custom_domain TEXT DEFAULT '',
      ssl_status TEXT DEFAULT 'pending_external_host',
      status TEXT NOT NULL DEFAULT 'published',
      visits INTEGER NOT NULL DEFAULT 0,
      version_num INTEGER NOT NULL DEFAULT 1,
      auto_deploy INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_databases (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      engine TEXT NOT NULL DEFAULT 'sqlite',
      filename TEXT DEFAULT '',
      connection_note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      title_ar TEXT NOT NULL,
      title_en TEXT NOT NULL,
      category TEXT NOT NULL,
      description_ar TEXT NOT NULL,
      description_en TEXT NOT NULL,
      price REAL NOT NULL DEFAULT 0,
      thumbnail TEXT NOT NULL,
      is_public INTEGER NOT NULL DEFAULT 1,
      author_name TEXT NOT NULL,
      files_json TEXT NOT NULL,
      downloads INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_plugins (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      plugin_key TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      UNIQUE(user_id, plugin_key),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      target TEXT DEFAULT '',
      details TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS integrations (
      user_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      config_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, provider),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const upsertTpl = db.prepare(`
    INSERT INTO templates (id, title_ar, title_en, category, description_ar, description_en, price, thumbnail, is_public, author_name, files_json, downloads)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0)
    ON CONFLICT(id) DO UPDATE SET
      title_ar = excluded.title_ar,
      title_en = excluded.title_en,
      description_ar = excluded.description_ar,
      description_en = excluded.description_en,
      thumbnail = excluded.thumbnail,
      files_json = excluded.files_json
  `);

  for (const tpl of STARTER_TEMPLATES) {
    upsertTpl.run(
      tpl.id,
      tpl.title_ar,
      tpl.title_en,
      tpl.category,
      tpl.description_ar,
      tpl.description_en,
      tpl.price,
      tpl.thumbnail,
      tpl.author_name,
      JSON.stringify(tpl.files)
    );
  }
}

export function uid(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

export function logAudit(userId, action, target = '', details = '') {
  try {
    db.prepare(
      `INSERT INTO audit_logs (id, user_id, action, target, details, created_at) VALUES (?, ?, ?, ?, ?, ?)`
    ).run(uid('log'), userId || null, action, target, String(details).slice(0, 500), new Date().toISOString());
  } catch {
    // avoid crashing business flow
  }
}

export function notify(userId, title, body, type = 'info') {
  try {
    db.prepare(
      `INSERT INTO notifications (id, user_id, title, body, type, is_read, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)`
    ).run(uid('ntf'), userId, title, body, type, new Date().toISOString());
  } catch {
    // ignore
  }
}
