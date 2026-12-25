import { useState, useEffect, useCallback } from 'react';
import * as Icons from 'lucide-react';
import { BrandLogo } from './components/Logo';
import { AuthModal } from './components/AuthModal';
import { NAV_GROUPS } from './lib/nav';
import { api, getToken } from './lib/api';

import { HomeView } from './views/HomeView';
import { CodeEditorView } from './views/CodeEditorView';
import { VisualBuilderView } from './views/VisualBuilderView';
import { ProjectsView } from './views/ProjectsView';
import { PreviewTestView } from './views/PreviewTestView';
import { AIStudioView } from './views/AIStudioView';
import { DatabasesView } from './views/DatabasesView';
import { HostingSitesView } from './views/HostingSitesView';
import {
  DashboardView, FileManagerView, TemplatesView, AccountView, SettingsView, HelpCenterView, AdminPanelView
} from './views/SecondaryViews';

import { STARTER_TEMPLATES } from '../server/templates.js';

const STATIC_TEMPLATES = STARTER_TEMPLATES.map((t) => ({ ...t, fileCount: t.files.length }));

export default function App() {
  const [view, setView] = useState('home');
  const [lang, setLang] = useState(() => localStorage.getItem('ebdaa_lang') || 'ar');
  const [theme, setTheme] = useState(() => localStorage.getItem('ebdaa_theme') || 'dark');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [authModal, setAuthModal] = useState(false);
  const [templates, setTemplates] = useState(STATIC_TEMPLATES);
  const [projects, setProjects] = useState([]);
  const [sites, setSites] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [activeFiles, setActiveFiles] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [toasts, setToasts] = useState([]);

  const isAr = lang === 'ar';

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('ebdaa_lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ebdaa_theme', theme);
  }, [theme]);

  useEffect(() => {
    api('/api/templates')
      .then((r) => {
        if (r.templates?.length) setTemplates(r.templates);
      })
      .catch(() => setTemplates(STATIC_TEMPLATES));
  }, []);

  const loadUserWorkspace = useCallback(async () => {
    try {
      const [pRes, sRes, nRes] = await Promise.all([
        api('/api/projects'),
        api('/api/sites'),
        api('/api/notifications')
      ]);
      setProjects(pRes.projects || []);
      setSites(sRes.sites || []);
      setNotifications(nRes.notifications || []);
      if (pRes.projects?.length && !activeProject) {
        const d = await api(`/api/projects/${pRes.projects[0].id}`);
        setActiveProject(d.project);
        setActiveFiles(d.files || []);
      }
    } catch {
      // handled silently when logged out
    }
  }, [activeProject]);

  useEffect(() => {
    if (getToken()) {
      api('/api/auth/me')
        .then((r) => { setUser(r.user); })
        .catch(() => setUser(null));
    }
  }, []);

  useEffect(() => {
    if (user) loadUserWorkspace();
    else { setProjects([]); setSites([]); setActiveProject(null); setActiveFiles([]); setNotifications([]); }
  }, [user, loadUserWorkspace]);

  const openProject = async (id, switchToEditor = false) => {
    try {
      const d = await api(`/api/projects/${id}`);
      setActiveProject(d.project);
      setActiveFiles(d.files || []);
      if (switchToEditor) setView('editor');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleUseTemplate = async (tpl) => {
    if (!user) { setAuthModal(true); return; }
    try {
      const res = await api('/api/projects', {
        method: 'POST',
        body: { name: isAr ? tpl.title_ar : tpl.title_en, description: isAr ? tpl.description_ar : tpl.description_en, templateId: tpl.id }
      });
      await loadUserWorkspace();
      await openProject(res.project.id, true);
      toast(isAr ? `تم إنشاء مشروع من قالب "${tpl.title_ar}"` : `Created project from ${tpl.title_en}`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const navigate = (nextView) => {
    setView(nextView);
    setSidebarOpen(false);
    setShowNotif(false);
  };

  const renderView = () => {
    switch (view) {
      case 'home':
        return <HomeView lang={lang} projects={projects} sites={sites} templates={templates} onNavigate={navigate} onUseTemplate={handleUseTemplate} />;
      case 'dashboard':
        return <DashboardView lang={lang} user={user} projects={projects} sites={sites} onNavigate={navigate} onOpenProject={openProject} onRequireAuth={() => setAuthModal(true)} />;
      case 'editor':
        return <CodeEditorView project={activeProject} files={activeFiles} setFiles={setActiveFiles} theme={theme} lang={lang} onToast={toast} onOpenProjects={() => navigate('projects')} onRefreshProject={() => activeProject && openProject(activeProject.id)} />;
      case 'files':
        return <FileManagerView project={activeProject} files={activeFiles} lang={lang} onOpenEditor={() => navigate('editor')} />;
      case 'projects':
        return <ProjectsView user={user} projects={projects} activeProject={activeProject} activeFiles={activeFiles} lang={lang} onRefresh={loadUserWorkspace} onOpenProject={openProject} onToast={toast} onRequireAuth={() => setAuthModal(true)} />;
      case 'new-site':
        return (
          <div className="content-wrap">
            <div className="page-head">
              <div>
                <h1>{isAr ? 'إنشاء موقع جديد' : 'Create a New Website'}</h1>
                <p>{isAr ? 'اختر الطريقة المناسبة لبدء موقعك الآن.' : 'Choose how you want to start your website.'}</p>
              </div>
            </div>
            <div className="grid-3">
              <div className="card card-hover" style={{ cursor: 'pointer' }} onClick={() => navigate('ai')}>
                <div className="stat-icon" style={{ background: 'var(--accent-soft)', color: '#a78bfa', marginBottom: '0.8rem' }}><Icons.Sparkles size={22} /></div>
                <h3>{isAr ? 'صانع المواقع الذكي (AI)' : 'Smart AI Builder'}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{isAr ? 'اكتب وصفاً عربياً وسيتم إنشاء الموقع الكامل لك.' : 'Describe your site and generate files instantly.'}</p>
              </div>
              <div className="card card-hover" style={{ cursor: 'pointer' }} onClick={() => navigate('builder')}>
                <div className="stat-icon" style={{ marginBottom: '0.8rem' }}><Icons.Blocks size={22} /></div>
                <h3>{isAr ? 'التصميم بالسحب والإفلات' : 'Visual Drag & Drop'}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{isAr ? 'ابنِ الصفحات بصرياً وصدّرها إلى HTML وCSS.' : 'Compose layouts visually and export HTML/CSS.'}</p>
              </div>
              <div className="card card-hover" style={{ cursor: 'pointer' }} onClick={() => navigate('templates')}>
                <div className="stat-icon" style={{ background: 'var(--success-soft)', color: '#34d399', marginBottom: '0.8rem' }}><Icons.LayoutTemplate size={22} /></div>
                <h3>{isAr ? 'من قالب جاهز' : 'Start from Template'}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{isAr ? 'متجر، SaaS، معرض أعمال، أو Python/SQL.' : 'E-commerce, SaaS, Portfolio, or Python/SQL.'}</p>
              </div>
            </div>
          </div>
        );
      case 'builder':
        return <VisualBuilderView project={activeProject} lang={lang} onToast={toast} onFilesUpdated={() => activeProject && openProject(activeProject.id)} onOpenEditor={() => navigate('editor')} />;
      case 'preview':
        return <PreviewTestView project={activeProject} files={activeFiles} lang={lang} onToast={toast} />;
      case 'ai':
        return <AIStudioView user={user} lang={lang} onToast={toast} onRequireAuth={() => setAuthModal(true)} onProjectCreated={async (id) => { await loadUserWorkspace(); await openProject(id, true); }} />;
      case 'databases':
        return <DatabasesView user={user} lang={lang} onToast={toast} onRequireAuth={() => setAuthModal(true)} />;
      case 'sites':
        return <HostingSitesView mode="sites" user={user} projects={projects} sites={sites} lang={lang} onRefreshSites={loadUserWorkspace} onToast={toast} onRequireAuth={() => setAuthModal(true)} onGoSettings={() => navigate('settings')} />;
      case 'hosting':
        return <HostingSitesView mode="hosting" user={user} projects={projects} sites={sites} lang={lang} onRefreshSites={loadUserWorkspace} onToast={toast} onRequireAuth={() => setAuthModal(true)} onGoSettings={() => navigate('settings')} />;
      case 'templates':
        return <TemplatesView templates={templates} lang={lang} onUseTemplate={handleUseTemplate} />;
      case 'marketplace':
        return <TemplatesView marketplace templates={templates} lang={lang} onUseTemplate={handleUseTemplate} />;
      case 'account':
        return <AccountView user={user} lang={lang} onUserChange={setUser} onLogout={() => setUser(null)} onToast={toast} onRequireAuth={() => setAuthModal(true)} />;
      case 'settings':
        return <SettingsView user={user} lang={lang} onToast={toast} onRequireAuth={() => setAuthModal(true)} />;
      case 'help':
        return <HelpCenterView lang={lang} />;
      case 'admin':
        return <AdminPanelView lang={lang} />;
      default:
        return <HomeView lang={lang} projects={projects} sites={sites} templates={templates} onNavigate={navigate} onUseTemplate={handleUseTemplate} />;
    }
  };

  return (
    <div className="app-shell">
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-head">
          <BrandLogo onClick={() => navigate('home')} />
        </div>
        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.label_en}>
              <div className="nav-group-label">{isAr ? group.label_ar : group.label_en}</div>
              {group.items
                .filter((it) => !it.adminOnly || user?.role === 'admin')
                .map((it) => {
                  const Icon = Icons[it.icon] || Icons.Circle;
                  return (
                    <button
                      key={it.id}
                      id={`nav-${it.id}`}
                      className={`nav-item ${view === it.id ? 'active' : ''}`}
                      onClick={() => navigate(it.id)}
                    >
                      <Icon size={17} />
                      <span>{isAr ? it.ar : it.en}</span>
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          {user ? (
            <button className="btn" style={{ width: '100%', justifyContent: 'space-between' }} onClick={() => navigate('account')}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</span>
              <span className="badge badge-blue">{user.role}</span>
            </button>
          ) : (
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setAuthModal(true)}>
              <Icons.LogIn size={16} /> {isAr ? 'تسجيل الدخول' : 'Sign In'}
            </button>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="btn btn-ghost btn-icon mobile-menu-btn" onClick={() => setSidebarOpen((s) => !s)} aria-label="Menu">
              <Icons.Menu size={20} />
            </button>
            {activeProject && (
              <span className="badge badge-blue" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeProject.name}
              </span>
            )}
          </div>
          <div className="topbar-right">
            <button className="btn btn-ghost btn-sm" onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))} title="Switch Language">
              <Icons.Languages size={16} /> {isAr ? 'EN' : 'عربي'}
            </button>
            <button className="btn btn-ghost btn-icon" onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} title="Toggle Theme">
              {theme === 'dark' ? <Icons.Sun size={18} /> : <Icons.Moon size={18} />}
            </button>
            {user && (
              <div style={{ position: 'relative' }}>
                <button className="btn btn-ghost btn-icon" onClick={() => { setShowNotif((s) => !s); if (unreadCount) { api('/api/notifications/read-all', { method: 'POST' }).then(() => setNotifications((ns) => ns.map((n) => ({ ...n, is_read: 1 })))); } }}>
                  <Icons.Bell size={18} />
                  {unreadCount > 0 && <span style={{ position: 'absolute', top: 4, insetInlineEnd: 4, width: 8, height: 8, borderRadius: 99, background: '#ef4444' }} />}
                </button>
                {showNotif && (
                  <div className="card" style={{ position: 'absolute', top: 42, insetInlineEnd: 0, width: 290, zIndex: 50, maxHeight: 320, overflowY: 'auto' }}>
                    <strong style={{ display: 'block', marginBottom: '0.5rem' }}>{isAr ? 'الإشعارات' : 'Notifications'}</strong>
                    {notifications.length === 0 ? <p style={{ color: 'var(--text-soft)', fontSize: '0.84rem' }}>{isAr ? 'لا توجد إشعارات.' : 'No notifications.'}</p> : notifications.map((n) => (
                      <div key={n.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                        <strong>{n.title}</strong>
                        <div style={{ color: 'var(--text-muted)' }}>{n.body}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className={view === 'editor' ? 'content-wrap flush' : ''}>
          {renderView()}
        </main>
      </div>

      {authModal && (
        <AuthModal lang={lang} onClose={() => setAuthModal(false)} onSuccess={(u) => { setUser(u); toast(isAr ? `أهلاً بك يا ${u.name}!` : `Welcome, ${u.name}!`); }} />
      )}

      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className="toast" style={{ borderColor: t.type === 'error' ? 'var(--danger)' : 'var(--primary)' }}>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
