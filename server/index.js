import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { db, initDatabase, uid, logAudit, notify, PUBLISHED_DIR, USER_DB_DIR, UPLOADS_DIR } from './db.js';
import { runCode } from './runner.js';
import { callAI } from './ai.js';

dotenv.config();
initDatabase();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function sanitizePath(p) {
  const cleaned = String(p || '').replace(/\\/g, '/').replace(/^\/+/, '').replace(/\.\./g, '');
  if (!cleaned || cleaned.includes('\0')) return null;
  return cleaned;
}

function sanitizeSlug(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || `site-${Date.now()}`;
}

function createSession(userId, deviceInfo = 'Web Browser') {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const id = uid('ses');
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 14);
  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, device_info, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, userId, hashToken(rawToken), String(deviceInfo).slice(0, 120), now.toISOString(), expires.toISOString());
  return { token: rawToken, sessionId: id };
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return res.status(401).json({ error: 'غير مصرح. يرجى تسجيل الدخول.' });
  const row = db.prepare(`
    SELECT s.id AS session_id, s.expires_at, u.id, u.name, u.email, u.role, u.avatar_url, u.bio, u.preferred_lang, u.theme, u.created_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(hashToken(token));
  if (!row || new Date(row.expires_at) < new Date()) {
    return res.status(401).json({ error: 'انتهت الجلسة. يرجى إعادة تسجيل الدخول.' });
  }
  req.user = row;
  next();
}

function adminMiddleware(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'هذه العملية متاحة للمشرفين فقط.' });
  }
  next();
}

// Health & integration status
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    platform: 'إبداع تك | EBDaa Tech',
    time: new Date().toISOString(),
    runtimes: ['html', 'css', 'javascript', 'typescript', 'python', 'php', 'java', 'c', 'cpp', 'sql', 'json', 'xml'],
    integrations: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
      githubConfigured: Boolean(process.env.GITHUB_TOKEN),
      firebaseConfigured: Boolean(process.env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_PROJECT_ID)
    }
  });
});

// ======================== AUTH & ACCOUNT ========================
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({ error: 'يرجى إدخال الاسم والبريد الإلكتروني وكلمة مرور من 6 أحرف على الأقل.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const exists = db.prepare(`SELECT id FROM users WHERE email = ?`).get(normalizedEmail);
  if (exists) {
    return res.status(409).json({ error: 'البريد الإلكتروني مسجل مسبقاً.' });
  }
  const userCount = db.prepare(`SELECT COUNT(*) AS c FROM users`).get().c;
  const role = userCount === 0 ? 'admin' : 'user';
  const id = uid('usr');
  const hash = bcrypt.hashSync(password, 10);
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, name.trim(), normalizedEmail, hash, role, now);

  const { token } = createSession(id, req.headers['user-agent'] || 'Web Browser');
  notify(id, 'مرحباً بك في إبداع تك', role === 'admin' ? 'تم إنشاء حسابك بصلاحية مشرف أول للنظام.' : 'تم إنشاء حسابك بنجاح. ابدأ مشروعك الأول الآن!', 'success');
  logAudit(id, 'AUTH_REGISTER', normalizedEmail, `role=${role}`);
  res.status(201).json({
    token,
    user: { id, name: name.trim(), email: normalizedEmail, role, avatar_url: '', bio: '', preferred_lang: 'ar', theme: 'dark', created_at: now }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = db.prepare(`SELECT * FROM users WHERE email = ?`).get(normalizedEmail);
  if (!user || !bcrypt.compareSync(String(password || ''), user.password_hash)) {
    return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
  }
  const { token } = createSession(user.id, req.headers['user-agent'] || 'Web Browser');
  logAudit(user.id, 'AUTH_LOGIN', normalizedEmail);
  res.json({
    token,
    user: {
      id: user.id, name: user.name, email: user.email, role: user.role,
      avatar_url: user.avatar_url, bio: user.bio, preferred_lang: user.preferred_lang, theme: user.theme, created_at: user.created_at
    }
  });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/logout', authMiddleware, (req, res) => {
  db.prepare(`DELETE FROM sessions WHERE id = ?`).run(req.user.session_id);
  logAudit(req.user.id, 'AUTH_LOGOUT', req.user.email);
  res.json({ ok: true });
});

app.put('/api/account/profile', authMiddleware, (req, res) => {
  const { name, bio, avatar_url, preferred_lang, theme } = req.body || {};
  db.prepare(`
    UPDATE users SET name = ?, bio = ?, avatar_url = ?, preferred_lang = ?, theme = ? WHERE id = ?
  `).run(
    name?.trim() || req.user.name,
    String(bio ?? req.user.bio).slice(0, 400),
    String(avatar_url ?? req.user.avatar_url).slice(0, 500000),
    preferred_lang === 'en' ? 'en' : 'ar',
    theme === 'light' ? 'light' : 'dark',
    req.user.id
  );
  const updated = db.prepare(`SELECT id, name, email, role, avatar_url, bio, preferred_lang, theme, created_at FROM users WHERE id = ?`).get(req.user.id);
  logAudit(req.user.id, 'PROFILE_UPDATE', req.user.email);
  res.json({ user: updated });
});

app.put('/api/account/password', authMiddleware, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.' });
  }
  const user = db.prepare(`SELECT password_hash FROM users WHERE id = ?`).get(req.user.id);
  if (!bcrypt.compareSync(String(currentPassword || ''), user.password_hash)) {
    return res.status(400).json({ error: 'كلمة المرور الحالية غير صحيحة.' });
  }
  db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(bcrypt.hashSync(newPassword, 10), req.user.id);
  logAudit(req.user.id, 'PASSWORD_CHANGE', req.user.email);
  res.json({ ok: true });
});

app.get('/api/account/sessions', authMiddleware, (req, res) => {
  const rows = db.prepare(`SELECT id, device_info, created_at, expires_at FROM sessions WHERE user_id = ? ORDER BY created_at DESC`).all(req.user.id);
  res.json({ sessions: rows.map((r) => ({ ...r, current: r.id === req.user.session_id })) });
});

app.delete('/api/account/sessions/:id', authMiddleware, (req, res) => {
  db.prepare(`DELETE FROM sessions WHERE id = ? AND user_id = ?`).run(req.params.id, req.user.id);
  res.json({ ok: true });
});

// ======================== INTEGRATIONS CONFIG ========================
app.get('/api/integrations', authMiddleware, (req, res) => {
  const rows = db.prepare(`SELECT provider, config_json, updated_at FROM integrations WHERE user_id = ?`).all(req.user.id);
  const safe = {};
  for (const r of rows) {
    const cfg = JSON.parse(r.config_json || '{}');
    safe[r.provider] = {
      configured: true,
      updated_at: r.updated_at,
      // Mask secrets! Never return raw API keys back
      hasApiKey: Boolean(cfg.apiKey),
      hasToken: Boolean(cfg.token),
      provider: cfg.provider || r.provider,
      model: cfg.model || '',
      githubOwner: cfg.owner || '',
      githubRepo: cfg.repo || '',
      firebaseProjectId: cfg.projectId || ''
    };
  }
  res.json({ integrations: safe });
});

app.put('/api/integrations/:provider', authMiddleware, (req, res) => {
  const allowed = ['ai', 'github', 'firebase'];
  if (!allowed.includes(req.params.provider)) return res.status(400).json({ error: 'مزود غير مدعوم' });
  const existing = db.prepare(`SELECT config_json FROM integrations WHERE user_id = ? AND provider = ?`).get(req.user.id, req.params.provider);
  const prev = existing ? JSON.parse(existing.config_json) : {};
  const merged = { ...prev, ...(req.body || {}) };
  db.prepare(`
    INSERT INTO integrations (user_id, provider, config_json, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id, provider) DO UPDATE SET config_json = excluded.config_json, updated_at = excluded.updated_at
  `).run(req.user.id, req.params.provider, JSON.stringify(merged), new Date().toISOString());
  logAudit(req.user.id, 'INTEGRATION_UPDATE', req.params.provider);
  res.json({ ok: true });
});

// ======================== TEMPLATES ========================
app.get('/api/templates', (_req, res) => {
  const rows = db.prepare(`SELECT id, title_ar, title_en, category, description_ar, description_en, price, thumbnail, author_name, downloads, files_json FROM templates WHERE is_public = 1`).all();
  res.json({
    templates: rows.map((r) => ({
      ...r,
      fileCount: JSON.parse(r.files_json || '[]').length,
      files: JSON.parse(r.files_json || '[]')
    }))
  });
});

// ======================== PROJECTS & FILES ========================
app.get('/api/projects', authMiddleware, (req, res) => {
  const rows = db.prepare(`
    SELECT p.*, (SELECT COUNT(*) FROM project_files f WHERE f.project_id = p.id) AS file_count,
           (SELECT COUNT(*) FROM project_versions v WHERE v.project_id = p.id) AS version_count
    FROM projects p WHERE p.user_id = ? ORDER BY p.updated_at DESC
  `).all(req.user.id);
  res.json({ projects: rows });
});

app.post('/api/projects', authMiddleware, (req, res) => {
  const { name, description = '', templateId = '', files = null } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'اسم المشروع مطلوب.' });
  const id = uid('prj');
  const now = new Date().toISOString();
  const shareCode = crypto.randomBytes(5).toString('hex');
  db.prepare(`
    INSERT INTO projects (id, user_id, name, description, template_id, visibility, share_code, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'private', ?, ?, ?)
  `).run(id, req.user.id, name.trim(), String(description).slice(0, 400), templateId, shareCode, now, now);

  let initialFiles = Array.isArray(files) && files.length ? files : null;
  if (!initialFiles && templateId) {
    const tpl = db.prepare(`SELECT files_json FROM templates WHERE id = ?`).get(templateId);
    if (tpl) {
      initialFiles = JSON.parse(tpl.files_json || '[]');
      db.prepare(`UPDATE templates SET downloads = downloads + 1 WHERE id = ?`).run(templateId);
    }
  }
  if (!initialFiles) {
    initialFiles = [
      { path: 'index.html', language: 'html', content: `<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${name.trim()}</title>\n  <link rel="stylesheet" href="style.css" />\n</head>\n<body>\n  <main class="container">\n    <h1>مرحباً بك في ${name.trim()}</h1>\n    <p>تم إنشاء هذا المشروع داخل منصة إبداع تك | EBDaa Tech.</p>\n    <button id="hello-btn">اضغط للتجربة</button>\n  </main>\n  <script src="script.js"></script>\n</body>\n</html>` },
      { path: 'style.css', language: 'css', content: `body { font-family: system-ui, sans-serif; background: #0a0d14; color: #f8fafc; display: grid; place-items: center; min-height: 100vh; margin: 0; }\n.container { text-align: center; padding: 2rem; border: 1px solid #1e293b; border-radius: 16px; background: #111827; }\nbutton { background: linear-gradient(135deg, #2563eb, #7c3aed); color: #fff; border: none; padding: 0.7rem 1.4rem; border-radius: 8px; cursor: pointer; font-weight: 700; margin-top: 1rem; }` },
      { path: 'script.js', language: 'javascript', content: `document.getElementById('hello-btn')?.addEventListener('click', () => {\n  console.log('يعمل المشروع بنجاح!');\n  alert('أهلاً بك في إبداع تك | EBDaa Tech');\n});` }
    ];
  }

  const insFile = db.prepare(`INSERT INTO project_files (id, project_id, path, language, content, updated_at) VALUES (?, ?, ?, ?, ?, ?)`);
  for (const f of initialFiles) {
    const safePath = sanitizePath(f.path);
    if (!safePath) continue;
    insFile.run(uid('fil'), id, safePath, f.language || 'text', String(f.content ?? ''), now);
  }
  db.prepare(`INSERT INTO project_versions (id, project_id, message, author_name, snapshot_json, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(uid('ver'), id, 'الإصدار الأولي للمشروع', req.user.name, JSON.stringify(initialFiles), now);

  logAudit(req.user.id, 'PROJECT_CREATE', name.trim());
  notify(req.user.id, 'تم إنشاء مشروع جديد', `تم إنشاء المشروع "${name.trim()}" بنجاح.`, 'success');
  const project = db.prepare(`SELECT * FROM projects WHERE id = ?`).get(id);
  const projectFiles = db.prepare(`SELECT * FROM project_files WHERE project_id = ? ORDER BY path`).all(id);
  res.status(201).json({ project, files: projectFiles });
});

app.get('/api/projects/:id', authMiddleware, (req, res) => {
  const project = db.prepare(`SELECT * FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!project) return res.status(404).json({ error: 'المشروع غير موجود.' });
  const files = db.prepare(`SELECT * FROM project_files WHERE project_id = ? ORDER BY path`).all(project.id);
  const versions = db.prepare(`SELECT id, message, author_name, created_at FROM project_versions WHERE project_id = ? ORDER BY created_at DESC`).all(project.id);
  const collaborators = db.prepare(`SELECT id, email, role, created_at FROM project_collaborators WHERE project_id = ?`).all(project.id);
  res.json({ project, files, versions, collaborators });
});

app.post('/api/projects/:id/duplicate', authMiddleware, (req, res) => {
  const orig = db.prepare(`SELECT * FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!orig) return res.status(404).json({ error: 'المشروع غير موجود.' });
  const files = db.prepare(`SELECT path, language, content FROM project_files WHERE project_id = ?`).all(orig.id);
  const newId = uid('prj');
  const now = new Date().toISOString();
  db.prepare(`INSERT INTO projects (id, user_id, name, description, template_id, visibility, share_code, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'private', ?, ?, ?)`)
    .run(newId, req.user.id, `${orig.name} (نسخة)`, orig.description, orig.template_id, crypto.randomBytes(5).toString('hex'), now, now);
  const ins = db.prepare(`INSERT INTO project_files (id, project_id, path, language, content, updated_at) VALUES (?, ?, ?, ?, ?, ?)`);
  for (const f of files) ins.run(uid('fil'), newId, f.path, f.language, f.content, now);
  logAudit(req.user.id, 'PROJECT_DUPLICATE', orig.name);
  res.status(201).json({ project: db.prepare(`SELECT * FROM projects WHERE id = ?`).get(newId) });
});

app.delete('/api/projects/:id', authMiddleware, (req, res) => {
  const orig = db.prepare(`SELECT name FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!orig) return res.status(404).json({ error: 'المشروع غير موجود.' });
  db.prepare(`DELETE FROM projects WHERE id = ? AND user_id = ?`).run(req.params.id, req.user.id);
  logAudit(req.user.id, 'PROJECT_DELETE', orig.name);
  res.json({ ok: true });
});

app.put('/api/projects/:id/files', authMiddleware, (req, res) => {
  const project = db.prepare(`SELECT id FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!project) return res.status(404).json({ error: 'المشروع غير موجود.' });
  const safePath = sanitizePath(req.body?.path);
  if (!safePath) return res.status(400).json({ error: 'مسار الملف غير صالح.' });
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO project_files (id, project_id, path, language, content, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(project_id, path) DO UPDATE SET language = excluded.language, content = excluded.content, updated_at = excluded.updated_at
  `).run(uid('fil'), project.id, safePath, req.body?.language || 'text', String(req.body?.content ?? ''), now);
  db.prepare(`UPDATE projects SET updated_at = ? WHERE id = ?`).run(now, project.id);

  // Auto-deploy to local published site if enabled
  const pub = db.prepare(`SELECT * FROM published_sites WHERE project_id = ? AND auto_deploy = 1 AND status = 'published'`).get(project.id);
  if (pub) {
    writePublishedSite(project.id, pub.slug);
    db.prepare(`UPDATE published_sites SET version_num = version_num + 1, updated_at = ? WHERE id = ?`).run(now, pub.id);
  }
  res.json({ ok: true, updated_at: now });
});

app.delete('/api/projects/:id/files', authMiddleware, (req, res) => {
  const project = db.prepare(`SELECT id FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!project) return res.status(404).json({ error: 'المشروع غير موجود.' });
  const safePath = sanitizePath(req.query.path || req.body?.path);
  if (!safePath) return res.status(400).json({ error: 'مسار الملف غير صالح.' });
  db.prepare(`DELETE FROM project_files WHERE project_id = ? AND path = ?`).run(project.id, safePath);
  res.json({ ok: true });
});

app.post('/api/projects/:id/versions', authMiddleware, (req, res) => {
  const project = db.prepare(`SELECT id FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!project) return res.status(404).json({ error: 'المشروع غير موجود.' });
  const files = db.prepare(`SELECT path, language, content FROM project_files WHERE project_id = ? ORDER BY path`).all(project.id);
  const now = new Date().toISOString();
  const id = uid('ver');
  db.prepare(`INSERT INTO project_versions (id, project_id, message, author_name, snapshot_json, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(id, project.id, req.body?.message?.trim() || 'حفظ نسخة احتياطية', req.user.name, JSON.stringify(files), now);
  res.status(201).json({ version: { id, message: req.body?.message?.trim() || 'حفظ نسخة احتياطية', author_name: req.user.name, created_at: now } });
});

app.post('/api/projects/:id/versions/:versionId/restore', authMiddleware, (req, res) => {
  const project = db.prepare(`SELECT id FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!project) return res.status(404).json({ error: 'المشروع غير موجود.' });
  const ver = db.prepare(`SELECT snapshot_json FROM project_versions WHERE id = ? AND project_id = ?`).get(req.params.versionId, project.id);
  if (!ver) return res.status(404).json({ error: 'الإصدار غير موجود.' });
  const files = JSON.parse(ver.snapshot_json || '[]');
  const now = new Date().toISOString();
  db.prepare(`DELETE FROM project_files WHERE project_id = ?`).run(project.id);
  const ins = db.prepare(`INSERT INTO project_files (id, project_id, path, language, content, updated_at) VALUES (?, ?, ?, ?, ?, ?)`);
  for (const f of files) ins.run(uid('fil'), project.id, f.path, f.language, f.content, now);
  db.prepare(`UPDATE projects SET updated_at = ? WHERE id = ?`).run(now, project.id);
  logAudit(req.user.id, 'VERSION_RESTORE', project.id, req.params.versionId);
  res.json({ ok: true, files });
});

app.post('/api/projects/:id/collaborators', authMiddleware, (req, res) => {
  const project = db.prepare(`SELECT id FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!project) return res.status(404).json({ error: 'المشروع غير موجود.' });
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ error: 'البريد الإلكتروني مطلوب.' });
  db.prepare(`INSERT OR REPLACE INTO project_collaborators (id, project_id, email, role, created_at) VALUES (?, ?, ?, ?, ?)`)
    .run(uid('col'), project.id, email, req.body?.role === 'viewer' ? 'viewer' : 'editor', new Date().toISOString());
  res.status(201).json({ collaborators: db.prepare(`SELECT id, email, role, created_at FROM project_collaborators WHERE project_id = ?`).all(project.id) });
});

// ======================== CODE RUNNER ========================
app.post('/api/run', authMiddleware, async (req, res) => {
  const { language, code } = req.body || {};
  if (typeof code !== 'string' || code.length > 200000) {
    return res.status(400).json({ error: 'الكود غير صالح أو كبير جداً.' });
  }
  const result = await runCode({ language, code });
  res.json(result);
});

// ======================== AI ASSISTANT ========================
app.post('/api/ai', authMiddleware, async (req, res) => {
  try {
    const intRow = db.prepare(`SELECT config_json FROM integrations WHERE user_id = ? AND provider = 'ai'`).get(req.user.id);
    const providerConfig = intRow ? JSON.parse(intRow.config_json) : null;
    const out = await callAI({ ...req.body, providerConfig });
    logAudit(req.user.id, 'AI_REQUEST', req.body?.mode || 'chat', `source=${out.source}`);
    res.json(out);
  } catch (err) {
    res.status(502).json({ error: err.message || 'تعذر الاتصال بخدمة الذكاء الاصطناعي.' });
  }
});

// ======================== PUBLISHING & HOSTING ========================
function writePublishedSite(projectId, slug) {
  const dir = path.join(PUBLISHED_DIR, sanitizeSlug(slug));
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const files = db.prepare(`SELECT path, content FROM project_files WHERE project_id = ?`).all(projectId);
  for (const f of files) {
    const safe = sanitizePath(f.path);
    if (!safe) continue;
    const dest = path.join(dir, safe);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, f.content, 'utf8');
  }
}

app.get('/api/sites', authMiddleware, (req, res) => {
  const rows = db.prepare(`
    SELECT s.*, p.name AS project_name
    FROM published_sites s JOIN projects p ON p.id = s.project_id
    WHERE s.user_id = ? ORDER BY s.updated_at DESC
  `).all(req.user.id);
  res.json({ sites: rows });
});

app.post('/api/sites/publish', authMiddleware, async (req, res) => {
  const { projectId, title, slug: customSlug, provider = 'local-preview', customDomain = '', autoDeploy = false } = req.body || {};
  const project = db.prepare(`SELECT * FROM projects WHERE id = ? AND user_id = ?`).get(projectId, req.user.id);
  if (!project) return res.status(404).json({ error: 'المشروع غير موجود.' });

  const slug = sanitizeSlug(customSlug || project.name);
  const now = new Date().toISOString();
  let liveUrl = `/sites/${slug}/`;
  let status = 'published';
  let sslStatus = 'local_http';
  let message = 'تم نشر الموقع على خادم المعاينة المحلي. لرابط إنترنت عام وشهادة SSL، اربط GitHub Pages أو Firebase Hosting.';

  if (provider === 'github-pages') {
    const ghRow = db.prepare(`SELECT config_json FROM integrations WHERE user_id = ? AND provider = 'github'`).get(req.user.id);
    const ghCfg = ghRow ? JSON.parse(ghRow.config_json) : null;
    if (!ghCfg?.token || !ghCfg?.owner || !ghCfg?.repo) {
      return res.status(400).json({ error: 'لنشر الموقع على GitHub Pages، يرجى حفظ GitHub Token واسم المالك والمستودع في صفحة الإعدادات أو إدارة الاستضافة أولاً.' });
    }
    try {
      const files = db.prepare(`SELECT path, content FROM project_files WHERE project_id = ?`).all(project.id);
      for (const f of files) {
        const apiUrl = `https://api.github.com/repos/${encodeURIComponent(ghCfg.owner)}/${encodeURIComponent(ghCfg.repo)}/contents/${f.path}`;
        const existingResp = await fetch(apiUrl, { headers: { Authorization: `Bearer ${ghCfg.token}`, 'User-Agent': 'EBDaa-Tech' } });
        const sha = existingResp.ok ? (await existingResp.json()).sha : undefined;
        const putResp = await fetch(apiUrl, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${ghCfg.token}`, 'Content-Type': 'application/json', 'User-Agent': 'EBDaa-Tech' },
          body: JSON.stringify({
            message: `Publish ${project.name} from EBDaa Tech`,
            content: Buffer.from(f.content, 'utf8').toString('base64'),
            ...(sha ? { sha } : {})
          })
        });
        if (!putResp.ok) throw new Error(`GitHub API HTTP ${putResp.status}`);
      }
      liveUrl = `https://${ghCfg.owner}.github.io/${ghCfg.repo}/`;
      sslStatus = 'https_github';
      message = 'تم رفع الملفات بنجاح إلى مستودع GitHub. قد يستغرق تفعيل GitHub Pages دقيقة واحدة.';
    } catch (err) {
      return res.status(502).json({ error: `فشل النشر على GitHub: ${err.message}` });
    }
  } else {
    writePublishedSite(project.id, slug);
  }

  const existing = db.prepare(`SELECT id, version_num FROM published_sites WHERE project_id = ?`).get(project.id);
  if (existing) {
    db.prepare(`
      UPDATE published_sites SET title = ?, slug = ?, provider = ?, live_url = ?, custom_domain = ?, ssl_status = ?, status = ?, auto_deploy = ?, version_num = version_num + 1, updated_at = ?
      WHERE id = ?
    `).run(title?.trim() || project.name, slug, provider, liveUrl, customDomain, sslStatus, status, autoDeploy ? 1 : 0, now, existing.id);
  } else {
    db.prepare(`
      INSERT INTO published_sites (id, user_id, project_id, slug, title, provider, live_url, custom_domain, ssl_status, status, visits, version_num, auto_deploy, published_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?, ?, ?)
    `).run(uid('site'), req.user.id, project.id, slug, title?.trim() || project.name, provider, liveUrl, customDomain, sslStatus, status, autoDeploy ? 1 : 0, now, now);
  }
  logAudit(req.user.id, 'SITE_PUBLISH', slug, `provider=${provider}`);
  notify(req.user.id, 'تم نشر موقعك', message, 'success');
  const site = db.prepare(`SELECT * FROM published_sites WHERE project_id = ?`).get(project.id);
  res.json({ site, message });
});

app.put('/api/sites/:id', authMiddleware, (req, res) => {
  const site = db.prepare(`SELECT * FROM published_sites WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!site) return res.status(404).json({ error: 'الموقع غير موجود.' });
  const { custom_domain, auto_deploy, status } = req.body || {};
  db.prepare(`UPDATE published_sites SET custom_domain = ?, auto_deploy = ?, status = ?, updated_at = ? WHERE id = ?`).run(
    custom_domain ?? site.custom_domain,
    typeof auto_deploy === 'boolean' ? (auto_deploy ? 1 : 0) : site.auto_deploy,
    status === 'unpublished' ? 'unpublished' : site.status,
    new Date().toISOString(),
    site.id
  );
  res.json({ site: db.prepare(`SELECT * FROM published_sites WHERE id = ?`).get(site.id) });
});

app.delete('/api/sites/:id', authMiddleware, (req, res) => {
  const site = db.prepare(`SELECT * FROM published_sites WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!site) return res.status(404).json({ error: 'الموقع غير موجود.' });
  fs.rmSync(path.join(PUBLISHED_DIR, sanitizeSlug(site.slug)), { recursive: true, force: true });
  db.prepare(`DELETE FROM published_sites WHERE id = ?`).run(site.id);
  logAudit(req.user.id, 'SITE_UNPUBLISH', site.slug);
  res.json({ ok: true });
});

// Serve real published preview sites and increment real visit counter
app.use('/sites/:slug', (req, res, next) => {
  const slug = sanitizeSlug(req.params.slug);
  const site = db.prepare(`SELECT id, status FROM published_sites WHERE slug = ?`).get(slug);
  if (!site || site.status !== 'published') return res.status(404).send('الموقع غير منشور حالياً.');
  if (req.path === '/' || req.path === '/index.html') {
    db.prepare(`UPDATE published_sites SET visits = visits + 1 WHERE id = ?`).run(site.id);
  }
  return express.static(path.join(PUBLISHED_DIR, slug))(req, res, next);
});

// ======================== DATABASE MANAGER (Real SQLite!) ========================
app.get('/api/databases', authMiddleware, (req, res) => {
  const rows = db.prepare(`SELECT * FROM user_databases WHERE user_id = ? ORDER BY created_at DESC`).all(req.user.id);
  res.json({ databases: rows });
});

app.post('/api/databases', authMiddleware, (req, res) => {
  const { name, engine = 'sqlite', connectionNote = '' } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'اسم قاعدة البيانات مطلوب.' });
  const id = uid('udb');
  const filename = engine === 'sqlite' ? `${id}.sqlite` : '';
  if (engine === 'sqlite') {
    const udb = new DatabaseSync(path.join(USER_DB_DIR, filename));
    udb.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE, created_at TEXT DEFAULT CURRENT_TIMESTAMP);`);
    udb.close();
  }
  const now = new Date().toISOString();
  db.prepare(`INSERT INTO user_databases (id, user_id, name, engine, filename, connection_note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(id, req.user.id, name.trim(), ['sqlite', 'mysql', 'postgresql'].includes(engine) ? engine : 'sqlite', filename, String(connectionNote).slice(0, 200), now);
  logAudit(req.user.id, 'DB_CREATE', name.trim(), `engine=${engine}`);
  res.status(201).json({ database: db.prepare(`SELECT * FROM user_databases WHERE id = ?`).get(id) });
});

app.get('/api/databases/:id/tables', authMiddleware, (req, res) => {
  const meta = db.prepare(`SELECT * FROM user_databases WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!meta) return res.status(404).json({ error: 'قاعدة البيانات غير موجودة.' });
  if (meta.engine !== 'sqlite') {
    return res.json({ tables: [], note: `اتصال ${meta.engine.toUpperCase()} الخارجي يتطلب بيانات المضيف (Host/User/Password) في خادم الإنتاج.` });
  }
  const udb = new DatabaseSync(path.join(USER_DB_DIR, meta.filename));
  try {
    const tables = udb.prepare(`SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`).all();
    const detailed = tables.map((t) => {
      const columns = udb.prepare(`PRAGMA table_info("${t.name.replace(/"/g, '""')}")`).all();
      const rows = udb.prepare(`SELECT * FROM "${t.name.replace(/"/g, '""')}" LIMIT 100`).all();
      return { name: t.name, sql: t.sql, columns, rows };
    });
    res.json({ tables: detailed });
  } finally {
    udb.close();
  }
});

app.post('/api/databases/:id/query', authMiddleware, (req, res) => {
  const meta = db.prepare(`SELECT * FROM user_databases WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!meta || meta.engine !== 'sqlite') return res.status(400).json({ error: 'تنفيذ SQL المباشر متاح لقواعد بيانات SQLite المحلية.' });
  const sql = String(req.body?.sql || '').trim();
  if (!sql) return res.status(400).json({ error: 'يرجى إدخال استعلام SQL.' });
  const udb = new DatabaseSync(path.join(USER_DB_DIR, meta.filename));
  try {
    const statements = sql.split(';').map((s) => s.trim()).filter(Boolean);
    const results = [];
    for (const stmt of statements) {
      if (/^(select|pragma|with|explain)\b/i.test(stmt)) {
        results.push({ type: 'rows', sql: stmt, rows: udb.prepare(stmt).all() });
      } else {
        const info = udb.prepare(stmt).run();
        results.push({ type: 'exec', sql: stmt, changes: Number(info.changes || 0) });
      }
    }
    res.json({ ok: true, results });
  } catch (err) {
    res.status(400).json({ error: err.message });
  } finally {
    udb.close();
  }
});

app.delete('/api/databases/:id', authMiddleware, (req, res) => {
  const meta = db.prepare(`SELECT * FROM user_databases WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!meta) return res.status(404).json({ error: 'قاعدة البيانات غير موجودة.' });
  if (meta.filename) fs.rmSync(path.join(USER_DB_DIR, meta.filename), { force: true });
  db.prepare(`DELETE FROM user_databases WHERE id = ?`).run(meta.id);
  res.json({ ok: true });
});

app.get('/api/databases/:id/export', authMiddleware, (req, res) => {
  const meta = db.prepare(`SELECT * FROM user_databases WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!meta || meta.engine !== 'sqlite') return res.status(400).json({ error: 'التصدير متاح لـ SQLite.' });
  const udb = new DatabaseSync(path.join(USER_DB_DIR, meta.filename));
  try {
    const tables = udb.prepare(`SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`).all();
    const dump = tables.map((t) => {
      const rows = udb.prepare(`SELECT * FROM "${t.name.replace(/"/g, '""')}"`).all();
      const inserts = rows.map((r) => {
        const cols = Object.keys(r).map((c) => `"${c}"`).join(', ');
        const vals = Object.values(r).map((v) => v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`).join(', ');
        return `INSERT INTO "${t.name}" (${cols}) VALUES (${vals});`;
      }).join('\n');
      return `${t.sql};\n${inserts}`;
    }).join('\n\n');
    res.json({ filename: `${meta.name}.sql`, sql: dump });
  } finally {
    udb.close();
  }
});

// ======================== TESTING & SECURITY SCANNER ========================
app.post('/api/projects/:id/scan', authMiddleware, (req, res) => {
  const project = db.prepare(`SELECT id FROM projects WHERE id = ? AND user_id = ?`).get(req.params.id, req.user.id);
  if (!project) return res.status(404).json({ error: 'المشروع غير موجود.' });
  const files = db.prepare(`SELECT path, language, content FROM project_files WHERE project_id = ?`).all(project.id);
  const findings = [];
  let brokenLinks = [];
  let formCount = 0;

  for (const f of files) {
    if (/eval\s*\(/.test(f.content)) findings.push({ severity: 'high', file: f.path, message: 'استخدام eval() غير آمن وقد يسمح بتنفيذ كود خبيث.' });
    if (/dangerouslySetInnerHTML|\.innerHTML\s*=/.test(f.content)) findings.push({ severity: 'medium', file: f.path, message: 'تم اكتشاف حقن HTML ديناميكي (innerHTML). تأكد من تعقيم البيانات ضد XSS.' });
    if (/(api[_-]?key|password|secret)\s*[:=]\s*['"][A-Za-z0-9_\-]{8,}['"]/i.test(f.content)) findings.push({ severity: 'high', file: f.path, message: 'احتمال وجود مفتاح API أو كلمة مرور مكشوفة داخل الملف.' });
    if (f.language === 'html') {
      if (!/viewport/i.test(f.content)) findings.push({ severity: 'low', file: f.path, message: 'ينقص وسم viewport لدعم التجاوب على الهواتف.' });
      formCount += (f.content.match(/<form\b/gi) || []).length;
      const hrefs = [...f.content.matchAll(/href=["']([^"'#]+)["']/gi)].map((m) => m[1]);
      for (const h of hrefs) {
        if (!/^https?:|^mailto:|^tel:|^data:/i.test(h)) {
          const exists = files.some((x) => x.path === h.replace(/^\.\//, ''));
          if (!exists) brokenLinks.push({ file: f.path, link: h });
        }
      }
    }
  }
  const totalBytes = files.reduce((s, f) => s + Buffer.byteLength(f.content, 'utf8'), 0);
  res.json({
    ok: true,
    fileCount: files.length,
    totalBytes,
    estimatedLoadMs: Math.max(40, Math.round(totalBytes / 40)),
    formCount,
    brokenLinks,
    findings
  });
});

// ======================== NOTIFICATIONS & PLUGINS ========================
app.get('/api/notifications', authMiddleware, (req, res) => {
  res.json({ notifications: db.prepare(`SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30`).all(req.user.id) });
});

app.post('/api/notifications/read-all', authMiddleware, (req, res) => {
  db.prepare(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`).run(req.user.id);
  res.json({ ok: true });
});

const AVAILABLE_PLUGINS = [
  { key: 'prettier-lite', name_ar: 'منسّق الكود التلقائي', name_en: 'Code Formatter', desc_ar: 'تنسيق سريع لملفات HTML/CSS/JS/JSON.' },
  { key: 'security-shield', name_ar: 'درع فحص الأمان', name_en: 'Security Shield', desc_ar: 'رصد فوري لثغرات XSS وكلمات المرور المكشوفة.' },
  { key: 'rtl-helper', name_ar: 'مساعد RTL العربي', name_en: 'Arabic RTL Helper', desc_ar: 'تحسين عرض الواجهات العربية من اليمين إلى اليسار.' },
  { key: 'firebase-sync', name_ar: 'مزامنة Firebase السحابية', name_en: 'Firebase Cloud Sync', desc_ar: 'ربط المشاريع مع Firestore عند إعداد المفاتيح.' }
];

app.get('/api/plugins', authMiddleware, (req, res) => {
  const states = db.prepare(`SELECT plugin_key, enabled FROM user_plugins WHERE user_id = ?`).all(req.user.id);
  const map = Object.fromEntries(states.map((s) => [s.plugin_key, Boolean(s.enabled)]));
  res.json({ plugins: AVAILABLE_PLUGINS.map((p) => ({ ...p, enabled: map[p.key] ?? true })) });
});

app.put('/api/plugins/:key', authMiddleware, (req, res) => {
  db.prepare(`
    INSERT INTO user_plugins (id, user_id, plugin_key, enabled) VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id, plugin_key) DO UPDATE SET enabled = excluded.enabled
  `).run(uid('plg'), req.user.id, req.params.key, req.body?.enabled ? 1 : 0);
  res.json({ ok: true });
});

// ======================== ADMIN PANEL ========================
app.get('/api/admin/overview', authMiddleware, adminMiddleware, (_req, res) => {
  res.json({
    stats: {
      users: db.prepare(`SELECT COUNT(*) AS c FROM users`).get().c,
      projects: db.prepare(`SELECT COUNT(*) AS c FROM projects`).get().c,
      publishedSites: db.prepare(`SELECT COUNT(*) AS c FROM published_sites`).get().c,
      totalVisits: db.prepare(`SELECT COALESCE(SUM(visits), 0) AS c FROM published_sites`).get().c,
      databases: db.prepare(`SELECT COUNT(*) AS c FROM user_databases`).get().c
    },
    users: db.prepare(`SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 50`).all(),
    logs: db.prepare(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50`).all()
  });
});

// Serve built frontend in production
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/^(?!\/api\/|\/sites\/).*/, (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`EBDaa Tech API server running on http://localhost:${PORT}`);
});
