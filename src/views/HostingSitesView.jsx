import { useState } from 'react';
import { Globe, ExternalLink, RefreshCw, Trash2, CloudUpload, ShieldCheck, Info } from 'lucide-react';
import { api } from '../lib/api';

export function HostingSitesView({ mode = 'sites', user, projects, sites, lang, onRefreshSites, onToast, onRequireAuth, onGoSettings }) {
  const isAr = lang === 'ar';
  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [slug, setSlug] = useState('');
  const [provider, setProvider] = useState('local-preview');
  const [customDomain, setCustomDomain] = useState('');
  const [autoDeploy, setAutoDeploy] = useState(true);
  const [publishing, setPublishing] = useState(false);

  if (!user) {
    return (
      <div className="content-wrap">
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <Globe size={40} style={{ color: 'var(--primary-hover)', marginBottom: '0.7rem' }} />
          <h2>{isAr ? 'سجّل دخولك لنشر وإدارة مواقعك' : 'Sign in to publish and manage sites'}</h2>
          <button className="btn btn-primary" onClick={onRequireAuth}>{isAr ? 'تسجيل الدخول' : 'Sign In'}</button>
        </div>
      </div>
    );
  }

  const handlePublish = async (e) => {
    e.preventDefault();
    const targetId = projectId || projects[0]?.id;
    if (!targetId) return onToast(isAr ? 'أنشئ مشروعاً أولاً قبل النشر.' : 'Create a project first.', 'error');
    setPublishing(true);
    try {
      const res = await api('/api/sites/publish', {
        method: 'POST',
        body: { projectId: targetId, slug, provider, customDomain, autoDeploy }
      });
      await onRefreshSites();
      onToast(res.message);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async (id) => {
    if (!window.confirm(isAr ? 'هل تريد إلغاء نشر هذا الموقع وحذفه؟' : 'Unpublish and remove this site?')) return;
    await api(`/api/sites/${id}`, { method: 'DELETE' });
    await onRefreshSites();
    onToast(isAr ? 'تم إلغاء نشر الموقع' : 'Site unpublished');
  };

  const handleRedeploy = async (site) => {
    try {
      const res = await api('/api/sites/publish', {
        method: 'POST',
        body: { projectId: site.project_id, slug: site.slug, provider: site.provider, customDomain: site.custom_domain, autoDeploy: Boolean(site.auto_deploy) }
      });
      await onRefreshSites();
      onToast(res.message);
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{mode === 'hosting' ? (isAr ? 'إدارة الاستضافة والنشر' : 'Hosting & Deployment') : (isAr ? 'مواقعي المنشورة' : 'My Published Sites')}</h1>
          <p>{isAr ? 'انشر على خادم المعاينة الفوري أو اربط GitHub Pages وFirebase Hosting لنشر حقيقي على الإنترنت.' : 'Deploy to local preview or connect real GitHub Pages & Firebase Hosting.'}</p>
        </div>
        <button className="btn btn-sm" onClick={onGoSettings}>{isAr ? 'إعدادات GitHub وFirebase' : 'GitHub / Firebase Config'}</button>
      </div>

      <div className="alert alert-info">
        <Info size={18} style={{ flexShrink: 0 }} />
        <span>
          {isAr
            ? 'لروابط إنترنت عامة وشهادات SSL مجانية، اختر مزود GitHub Pages بعد حفظ Token واسم المستودع في "الإعدادات والربط". النشر المحلي يعمل فوراً للمعاينة وإحصائيات الزيارات الحقيقية.'
            : 'For public HTTPS URLs, select GitHub Pages after configuring your token & repo in Settings. Local Preview works immediately with real visit counting.'}
        </span>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ margin: '0 0 0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}><CloudUpload size={18} /> {isAr ? 'نشر مشروع جديد أو تحديثه' : 'Deploy a Project'}</h3>
        <form onSubmit={handlePublish} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem', alignItems: 'end' }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>{isAr ? 'المشروع' : 'Project'}</label>
            <select className="select" value={projectId || projects[0]?.id || ''} onChange={(e) => setProjectId(e.target.value)}>
              {projects.length === 0 ? <option value="">{isAr ? 'لا توجد مشاريع' : 'No projects'}</option> : projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>{isAr ? 'اسم الرابط (Slug)' : 'URL Slug'}</label>
            <input className="input" dir="ltr" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="my-awesome-site" />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>{isAr ? 'مزود الاستضافة' : 'Hosting Provider'}</label>
            <select className="select" value={provider} onChange={(e) => setProvider(e.target.value)}>
              <option value="local-preview">{isAr ? 'خادم المعاينة المحلي (فوري)' : 'Local Preview Server'}</option>
              <option value="github-pages">{isAr ? 'GitHub Pages (نشر حقيقي)' : 'GitHub Pages (Real API)'}</option>
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>{isAr ? 'نطاق خاص (اختياري)' : 'Custom Domain (optional)'}</label>
            <input className="input" dir="ltr" value={customDomain} onChange={(e) => setCustomDomain(e.target.value)} placeholder="www.example.com" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', height: 40 }}>
            <input id="auto-dep" type="checkbox" checked={autoDeploy} onChange={(e) => setAutoDeploy(e.target.checked)} />
            <label htmlFor="auto-dep" style={{ fontSize: '0.84rem' }}>{isAr ? 'نشر تلقائي عند الحفظ' : 'Auto-deploy on save'}</label>
          </div>
          <button type="submit" className="btn btn-primary" disabled={publishing || projects.length === 0}>
            <CloudUpload size={16} /> {publishing ? (isAr ? 'جارٍ النشر...' : 'Deploying...') : (isAr ? 'نشر الآن' : 'Publish Now')}
          </button>
        </form>
      </div>

      <div className="table-wrap card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>{isAr ? 'الموقع' : 'Site'}</th>
              <th>{isAr ? 'الرابط' : 'URL'}</th>
              <th>{isAr ? 'المزود / SSL' : 'Provider / SSL'}</th>
              <th>{isAr ? 'الإصدار' : 'Version'}</th>
              <th>{isAr ? 'الزيارات' : 'Visits'}</th>
              <th>{isAr ? 'تاريخ النشر' : 'Published'}</th>
              <th>{isAr ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {sites.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-soft)', padding: '2rem' }}>{isAr ? 'لم تقم بنشر أي موقع بعد.' : 'No published sites yet.'}</td></tr>
            ) : sites.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.title}</strong></td>
                <td dir="ltr"><a href={s.live_url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>{s.live_url}</a></td>
                <td>
                  <span className={`badge ${s.provider === 'github-pages' ? 'badge-green' : 'badge-amber'}`}>
                    <ShieldCheck size={12} /> {s.provider === 'github-pages' ? 'HTTPS (GitHub)' : (isAr ? 'معاينة محلية' : 'Local HTTP')}
                  </span>
                </td>
                <td>v{s.version_num}</td>
                <td>{s.visits}</td>
                <td>{new Date(s.published_at).toLocaleDateString(isAr ? 'ar' : 'en')}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <a className="btn btn-sm" href={s.live_url} target="_blank" rel="noreferrer" title={isAr ? 'فتح' : 'Open'}><ExternalLink size={13} /></a>
                    <button className="btn btn-sm" onClick={() => handleRedeploy(s)} title={isAr ? 'تحديث' : 'Redeploy'}><RefreshCw size={13} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleUnpublish(s.id)} title={isAr ? 'إلغاء النشر' : 'Unpublish'}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
