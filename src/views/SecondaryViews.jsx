import { useState, useEffect } from 'react';
import {
  FolderKanban, Globe, Rocket, FileCode2, ShieldCheck, KeyRound, LogOut, Trash2, CheckCircle2, Sparkles, BookOpen, Puzzle
} from 'lucide-react';
import { api, setToken } from '../lib/api';

export function DashboardView({ lang, user, projects, sites, onNavigate, onOpenProject, onRequireAuth }) {
  const isAr = lang === 'ar';
  const totalVisits = sites.reduce((s, x) => s + Number(x.visits || 0), 0);

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? `مرحباً${user ? `، ${user.name}` : ''}` : `Welcome${user ? `, ${user.name}` : ''}`}</h1>
          <p>{isAr ? 'ملخص نشاطك البرمجي، مشاريعك الأخيرة، وحالة المواقع المنشورة.' : 'Summary of your workspace, recent projects, and published sites.'}</p>
        </div>
        {!user && <button className="btn btn-primary" onClick={onRequireAuth}>{isAr ? 'تسجيل الدخول' : 'Sign In'}</button>}
      </div>

      <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
        <div className="card stat-card"><div><div className="stat-value">{projects.length}</div><div className="stat-label">{isAr ? 'المشاريع' : 'Projects'}</div></div><div className="stat-icon"><FolderKanban size={20} /></div></div>
        <div className="card stat-card"><div><div className="stat-value">{sites.length}</div><div className="stat-label">{isAr ? 'المواقع المنشورة' : 'Published'}</div></div><div className="stat-icon" style={{ background: 'var(--accent-soft)', color: '#a78bfa' }}><Globe size={20} /></div></div>
        <div className="card stat-card"><div><div className="stat-value">{totalVisits}</div><div className="stat-label">{isAr ? 'الزيارات' : 'Visits'}</div></div><div className="stat-icon" style={{ background: 'var(--success-soft)', color: '#34d399' }}><Rocket size={20} /></div></div>
        <div className="card stat-card"><div><div className="stat-value">12</div><div className="stat-label">{isAr ? 'لغات مدعومة' : 'Languages'}</div></div><div className="stat-icon"><FileCode2 size={20} /></div></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ margin: '0 0 0.85rem' }}>{isAr ? 'المشاريع الأخيرة' : 'Recent Projects'}</h3>
          {projects.length === 0 ? <p style={{ color: 'var(--text-soft)' }}>{isAr ? 'لا توجد مشاريع بعد.' : 'No projects yet.'}</p> : projects.slice(0, 5).map((p) => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
              <div><strong>{p.name}</strong><div style={{ fontSize: '0.76rem', color: 'var(--text-soft)' }}>{p.file_count || 0} {isAr ? 'ملفات' : 'files'}</div></div>
              <button className="btn btn-sm" onClick={() => onOpenProject(p.id, true)}>{isAr ? 'فتح في المحرر' : 'Open IDE'}</button>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{ margin: '0 0 0.85rem' }}>{isAr ? 'إجراءات سريعة' : 'Quick Actions'}</h3>
          <div style={{ display: 'grid', gap: '0.6rem' }}>
            <button className="btn btn-primary" onClick={() => onNavigate('ai')}><Sparkles size={16} /> {isAr ? 'إنشاء موقع بالذكاء الاصطناعي' : 'Create Site with AI'}</button>
            <button className="btn" onClick={() => onNavigate('builder')}>{isAr ? 'فتح المحرر المرئي' : 'Open Visual Builder'}</button>
            <button className="btn" onClick={() => onNavigate('databases')}>{isAr ? 'إدارة قواعد البيانات' : 'Manage Databases'}</button>
            <button className="btn" onClick={() => onNavigate('sites')}>{isAr ? 'لوحة مواقعي المنشورة' : 'Published Sites'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FileManagerView({ project, files, lang, onOpenEditor }) {
  const isAr = lang === 'ar';
  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? 'مدير الملفات' : 'File Manager'}</h1>
          <p>{project ? project.name : (isAr ? 'اختر مشروعاً لعرض ملفاته' : 'Select a project to inspect files')}</p>
        </div>
        {project && <button className="btn btn-primary" onClick={onOpenEditor}>{isAr ? 'فتح في المحرر' : 'Open in IDE'}</button>}
      </div>
      <div className="table-wrap card" style={{ padding: 0 }}>
        <table>
          <thead><tr><th>{isAr ? 'المسار' : 'Path'}</th><th>{isAr ? 'اللغة' : 'Language'}</th><th>{isAr ? 'الحجم' : 'Size'}</th></tr></thead>
          <tbody>
            {files.length === 0 ? <tr><td colSpan={3} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-soft)' }}>{isAr ? 'لا توجد ملفات معروضة.' : 'No files loaded.'}</td></tr> : files.map((f) => (
              <tr key={f.path}>
                <td className="mono" dir="ltr">{f.path}</td>
                <td><span className="badge badge-blue">{f.language}</span></td>
                <td>{((f.content || '').length / 1024).toFixed(2)} KB</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TemplatesView({ marketplace = false, templates, lang, onUseTemplate }) {
  const isAr = lang === 'ar';
  const [cat, setCat] = useState('all');
  const filtered = cat === 'all' ? templates : templates.filter((t) => t.category === cat);
  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{marketplace ? (isAr ? 'متجر المشاريع والقوالب' : 'Templates Marketplace') : (isAr ? 'مكتبة القوالب الجاهزة' : 'Templates Library')}</h1>
          <p>{isAr ? 'قوالب حقيقية متعددة الملفات قابلة للإنشاء والتعديل والنشر الفوري.' : 'Real multi-file starter templates ready to edit and publish.'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {['all', 'ecommerce', 'saas', 'portfolio', 'backend'].map((c) => (
            <button key={c} className={`btn btn-sm ${cat === c ? 'btn-primary' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </div>
      <div className="grid-3">
        {filtered.map((tpl) => (
          <div className="card card-hover" key={tpl.id}>
            <img src={tpl.thumbnail} alt={tpl.title_ar} className="tpl-thumb" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>{isAr ? tpl.title_ar : tpl.title_en}</h3>
              <span className="badge badge-green">{tpl.price === 0 ? (isAr ? 'مجاني' : 'Free') : `$${tpl.price}`}</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0 0 0.85rem' }}>{isAr ? tpl.description_ar : tpl.description_en}</p>
            <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => onUseTemplate(tpl)}>{isAr ? 'استخدام وإنشاء مشروع' : 'Use Template'}</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AccountView({ user, lang, onUserChange, onLogout, onToast, onRequireAuth }) {
  const isAr = lang === 'ar';
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    if (user) {
      setName(user.name); setBio(user.bio || '');
      api('/api/account/sessions').then((r) => setSessions(r.sessions)).catch(() => {});
    }
  }, [user]);

  if (!user) {
    return (
      <div className="content-wrap">
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h2>{isAr ? 'حساب المستخدم' : 'User Account'}</h2>
          <p style={{ color: 'var(--text-muted)' }}>{isAr ? 'سجّل دخولك أو أنشئ حساباً جديداً لإدارة ملفك الشخصي وجلساتك.' : 'Sign in to manage your profile and active sessions.'}</p>
          <button className="btn btn-primary" onClick={onRequireAuth}>{isAr ? 'تسجيل الدخول' : 'Sign In'}</button>
        </div>
      </div>
    );
  }

  const saveProfile = async (e) => {
    e.preventDefault();
    const res = await api('/api/account/profile', { method: 'PUT', body: { name, bio } });
    onUserChange(res.user);
    onToast(isAr ? 'تم تحديث الملف الشخصي' : 'Profile updated');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api('/api/account/password', { method: 'PUT', body: { currentPassword: curPass, newPassword: newPass } });
      setCurPass(''); setNewPass('');
      onToast(isAr ? 'تم تغيير كلمة المرور بنجاح' : 'Password updated');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const revoke = async (id) => {
    await api(`/api/account/sessions/${id}`, { method: 'DELETE' });
    setSessions((s) => s.filter((x) => x.id !== id));
    onToast(isAr ? 'تم إنهاء الجلسة' : 'Session revoked');
  };

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? 'حساب المستخدم والأمان' : 'Account & Security'}</h1>
          <p>{user.email} · <span className="badge badge-violet">{user.role}</span></p>
        </div>
        <button className="btn btn-danger btn-sm" onClick={() => { api('/api/auth/logout', { method: 'POST' }).finally(() => { setToken(''); onLogout(); }); }}>
          <LogOut size={15} /> {isAr ? 'تسجيل الخروج' : 'Sign Out'}
        </button>
      </div>
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>{isAr ? 'الملف الشخصي' : 'Profile'}</h3>
          <form onSubmit={saveProfile}>
            <div className="field"><label>{isAr ? 'الاسم' : 'Name'}</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="field"><label>{isAr ? 'نبذة شخصية' : 'Bio'}</label><textarea className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} /></div>
            <button type="submit" className="btn btn-primary">{isAr ? 'حفظ التغييرات' : 'Save Profile'}</button>
          </form>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}><KeyRound size={17} /> {isAr ? 'تغيير كلمة المرور' : 'Change Password'}</h3>
          <form onSubmit={changePassword}>
            <div className="field"><label>{isAr ? 'الحالية' : 'Current'}</label><input type="password" className="input" value={curPass} onChange={(e) => setCurPass(e.target.value)} required /></div>
            <div className="field"><label>{isAr ? 'الجديدة' : 'New'}</label><input type="password" className="input" minLength={6} value={newPass} onChange={(e) => setNewPass(e.target.value)} required /></div>
            <button type="submit" className="btn btn-primary">{isAr ? 'تحديث كلمة المرور' : 'Update Password'}</button>
          </form>
        </div>
      </div>
      <div className="card" style={{ marginTop: '1rem' }}>
        <h3 style={{ marginTop: 0 }}>{isAr ? 'الجلسات والأجهزة النشطة' : 'Active Sessions'}</h3>
        {sessions.map((s) => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
            <div><strong>{s.device_info.slice(0, 60)}</strong> {s.current && <span className="badge badge-green">{isAr ? 'الحالية' : 'Current'}</span>}<div style={{ fontSize: '0.76rem', color: 'var(--text-soft)' }}>{new Date(s.created_at).toLocaleString()}</div></div>
            {!s.current && <button className="btn btn-danger btn-sm" onClick={() => revoke(s.id)}><Trash2 size={14} /></button>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsView({ user, lang, onToast, onRequireAuth }) {
  const isAr = lang === 'ar';
  const [aiProvider, setAiProvider] = useState('gemini');
  const [aiKey, setAiKey] = useState('');
  const [ghOwner, setGhOwner] = useState('');
  const [ghRepo, setGhRepo] = useState('');
  const [ghToken, setGhToken] = useState('');
  const [fbJson, setFbJson] = useState(() => localStorage.getItem('ebdaa_firebase_config') || '');
  const [plugins, setPlugins] = useState([]);

  useEffect(() => {
    if (user) {
      api('/api/plugins').then((r) => setPlugins(r.plugins)).catch(() => {});
    }
  }, [user]);

  const saveIntegration = async (provider, body) => {
    if (!user) return onRequireAuth();
    try {
      await api(`/api/integrations/${provider}`, { method: 'PUT', body });
      onToast(isAr ? `تم حفظ إعدادات ${provider.toUpperCase()} بنجاح` : `Saved ${provider} configuration`);
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const saveFirebase = () => {
    try {
      JSON.parse(fbJson);
      localStorage.setItem('ebdaa_firebase_config', fbJson);
      onToast(isAr ? 'تم حفظ إعدادات Firebase بنجاح!' : 'Firebase config saved!');
    } catch {
      onToast(isAr ? 'صيغة JSON غير صحيحة.' : 'Invalid JSON.', 'error');
    }
  };

  const togglePlugin = async (p) => {
    await api(`/api/plugins/${p.key}`, { method: 'PUT', body: { enabled: !p.enabled } });
    setPlugins((prev) => prev.map((x) => (x.key === p.key ? { ...x, enabled: !x.enabled } : x)));
  };

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? 'الإعدادات وربط الخدمات الحقيقية' : 'Settings & Integrations'}</h1>
          <p>{isAr ? 'اربط مفاتيح Gemini/OpenAI، ومستودع GitHub Pages، وقاعدة بيانات Firebase Firestore.' : 'Connect Gemini/OpenAI, GitHub Pages, and Firebase Firestore.'}</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>AI API (Gemini / OpenAI)</h3>
          <div className="field">
            <label>{isAr ? 'المزود' : 'Provider'}</label>
            <select className="select" value={aiProvider} onChange={(e) => setAiProvider(e.target.value)}>
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI</option>
            </select>
          </div>
          <div className="field">
            <label>{isAr ? 'مفتاح API (يحفظ مشفّراً على الخادم)' : 'API Key'}</label>
            <input className="input" type="password" dir="ltr" value={aiKey} onChange={(e) => setAiKey(e.target.value)} placeholder="AIza... / sk-..." />
          </div>
          <button className="btn btn-primary" onClick={() => saveIntegration('ai', { provider: aiProvider, apiKey: aiKey })}>{isAr ? 'حفظ مفتاح الذكاء الاصطناعي' : 'Save AI Key'}</button>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>GitHub Pages Publishing</h3>
          <div className="field"><label>Owner</label><input className="input" dir="ltr" value={ghOwner} onChange={(e) => setGhOwner(e.target.value)} placeholder="username" /></div>
          <div className="field"><label>Repository</label><input className="input" dir="ltr" value={ghRepo} onChange={(e) => setGhRepo(e.target.value)} placeholder="my-site" /></div>
          <div className="field"><label>Personal Access Token (repo scope)</label><input className="input" type="password" dir="ltr" value={ghToken} onChange={(e) => setGhToken(e.target.value)} placeholder="ghp_..." /></div>
          <button className="btn btn-primary" onClick={() => saveIntegration('github', { owner: ghOwner, repo: ghRepo, token: ghToken })}>{isAr ? 'حفظ ربط GitHub' : 'Save GitHub Config'}</button>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Firebase Firestore Config</h3>
          <div className="field">
            <label>{isAr ? 'الصق كائن firebaseConfig بصيغة JSON' : 'Paste firebaseConfig JSON'}</label>
            <textarea className="textarea mono" dir="ltr" value={fbJson} onChange={(e) => setFbJson(e.target.value)} placeholder='{"apiKey":"...","projectId":"..."}' />
          </div>
          <button className="btn btn-primary" onClick={saveFirebase}>{isAr ? 'حفظ إعدادات Firebase' : 'Save Firebase Config'}</button>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}><Puzzle size={17} /> {isAr ? 'نظام الإضافات' : 'Extensions'}</h3>
          {plugins.length === 0 ? <p style={{ color: 'var(--text-soft)' }}>{isAr ? 'سجّل دخولك لتخصيص الإضافات.' : 'Sign in to toggle plugins.'}</p> : plugins.map((p) => (
            <div key={p.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0', borderBottom: '1px solid var(--border)' }}>
              <div><strong>{isAr ? p.name_ar : p.name_en}</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }}>{p.desc_ar}</div></div>
              <button className={`btn btn-sm ${p.enabled ? 'btn-primary' : ''}`} onClick={() => togglePlugin(p)}>{p.enabled ? (isAr ? 'مفعّل' : 'On') : (isAr ? 'معطّل' : 'Off')}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HelpCenterView({ lang }) {
  const isAr = lang === 'ar';
  const guides = [
    { q: isAr ? 'كيف أنشر موقعي على GitHub Pages؟' : 'How to publish to GitHub Pages?', a: isAr ? 'افتح صفحة "الإعدادات والربط"، أدخل اسم المالك والمستودع وGitHub Token، ثم توجه إلى "إدارة الاستضافة" واختر GitHub Pages.' : 'Configure Owner, Repo, and Token in Settings, then choose GitHub Pages in Hosting.' },
    { q: isAr ? 'كيف أربط قاعدة بيانات Firebase Firestore؟' : 'How to connect Firebase Firestore?', a: isAr ? 'أنشئ مشروعاً في Firebase Console، الصق firebaseConfig بصيغة JSON في "الإعدادات والربط"، ثم اضغط أيقونة السحابة في صفحة المشاريع للمزامنة.' : 'Paste your firebaseConfig JSON in Settings, then click the cloud icon on any project card.' },
    { q: isAr ? 'ما هي اختصارات المحرر؟' : 'Editor Shortcuts', a: 'Ctrl/Cmd + F (بحث واستبدال)، Ctrl/Cmd + / (تعليق سطر)، Ctrl/Cmd + Space (إكمال تلقائي)، Ctrl/Cmd + Z (تراجع).' }
  ];
  return (
    <div className="content-wrap">
      <div className="page-head"><div><h1><BookOpen size={22} style={{ verticalAlign: 'middle' }} /> {isAr ? 'مركز المساعدة والدروس' : 'Help Center'}</h1></div></div>
      <div style={{ display: 'grid', gap: '0.9rem' }}>
        {guides.map((g, i) => (
          <div className="card" key={i}><h3 style={{ margin: '0 0 0.4rem' }}>{g.q}</h3><p style={{ margin: 0, color: 'var(--text-muted)' }}>{g.a}</p></div>
        ))}
      </div>
    </div>
  );
}

export function AdminPanelView({ lang }) {
  const isAr = lang === 'ar';
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/api/admin/overview').then(setData).catch((e) => setErr(e.message));
  }, []);

  if (err) return <div className="content-wrap"><div className="alert alert-error">{err}</div></div>;
  if (!data) return <div className="content-wrap"><p>{isAr ? 'جارٍ تحميل بيانات المشرف...' : 'Loading admin metrics...'}</p></div>;

  return (
    <div className="content-wrap">
      <div className="page-head"><div><h1><ShieldCheck size={22} style={{ verticalAlign: 'middle' }} /> {isAr ? 'لوحة تحكم المشرف' : 'Admin Control Panel'}</h1></div></div>
      <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
        <div className="card"><div className="stat-value">{data.stats.users}</div><div className="stat-label">{isAr ? 'المستخدمون' : 'Users'}</div></div>
        <div className="card"><div className="stat-value">{data.stats.projects}</div><div className="stat-label">{isAr ? 'المشاريع' : 'Projects'}</div></div>
        <div className="card"><div className="stat-value">{data.stats.publishedSites}</div><div className="stat-label">{isAr ? 'المواقع المنشورة' : 'Sites'}</div></div>
        <div className="card"><div className="stat-value">{data.stats.databases}</div><div className="stat-label">{isAr ? 'قواعد البيانات' : 'Databases'}</div></div>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>{isAr ? 'سجل العمليات الأمنية (Audit Log)' : 'Security Audit Log'}</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Action</th><th>Target</th><th>Details</th><th>Time</th></tr></thead>
            <tbody>{data.logs.map((l) => <tr key={l.id}><td><span className="badge badge-blue">{l.action}</span></td><td>{l.target}</td><td>{l.details}</td><td>{new Date(l.created_at).toLocaleString()}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
