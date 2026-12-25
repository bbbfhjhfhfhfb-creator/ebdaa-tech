import { useState, useRef } from 'react';
import { FolderPlus, FolderOpen, Copy, Trash2, Upload, Download, Cloud, Users } from 'lucide-react';
import { api } from '../lib/api';
import { importProjectZip, exportProjectZip } from '../lib/formatAndPreview';
import { syncProjectToFirestore } from '../lib/firebase';

export function ProjectsView({ user, projects, activeProject, activeFiles, lang, onRefresh, onOpenProject, onToast, onRequireAuth }) {
  const isAr = lang === 'ar';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const fileRef = useRef(null);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!user) return onRequireAuth();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const res = await api('/api/projects', { method: 'POST', body: { name, description } });
      setName(''); setDescription('');
      await onRefresh();
      await onOpenProject(res.project.id);
      onToast(isAr ? 'تم إنشاء المشروع بنجاح' : 'Project created');
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await api(`/api/projects/${id}/duplicate`, { method: 'POST' });
      await onRefresh();
      onToast(isAr ? 'تم نسخ المشروع' : 'Project duplicated');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleDelete = async (id, pName) => {
    if (!window.confirm(isAr ? `هل أنت متأكد من حذف المشروع "${pName}"؟` : `Delete "${pName}"?`)) return;
    try {
      await api(`/api/projects/${id}`, { method: 'DELETE' });
      await onRefresh();
      onToast(isAr ? 'تم حذف المشروع' : 'Project deleted');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleImportZip = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) return onRequireAuth();
    try {
      const extracted = await importProjectZip(file);
      if (!extracted.length) throw new Error(isAr ? 'ملف ZIP فارغ.' : 'ZIP is empty.');
      const res = await api('/api/projects', {
        method: 'POST',
        body: { name: file.name.replace(/\.zip$/i, ''), description: 'Imported from ZIP', files: extracted }
      });
      await onRefresh();
      await onOpenProject(res.project.id);
      onToast(isAr ? `تم استيراد ${extracted.length} ملفاً بنجاح` : `Imported ${extracted.length} files`);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleFirebaseSync = async (p) => {
    try {
      const details = await api(`/api/projects/${p.id}`);
      const pid = await syncProjectToFirestore(details.project, details.files, user?.id);
      onToast(isAr ? `تمت مزامنة المشروع مع Firestore (${pid})` : `Synced to Firestore (${pid})`);
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!activeProject || !inviteEmail.trim()) return;
    try {
      await api(`/api/projects/${activeProject.id}/collaborators`, { method: 'POST', body: { email: inviteEmail, role: 'editor' } });
      setInviteEmail('');
      onToast(isAr ? 'تمت إضافة المتعاون للمشروع' : 'Collaborator added');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? 'إدارة المشاريع' : 'Projects Manager'}</h1>
          <p>{isAr ? 'أنشئ مشاريع متعددة، استورد وصدّر ZIP، وقم بمزامنتها مع Firebase Firestore.' : 'Create projects, import/export ZIP archives, and sync to Firebase Firestore.'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input ref={fileRef} type="file" accept=".zip" hidden onChange={handleImportZip} />
          <button className="btn" onClick={() => fileRef.current?.click()}><Upload size={16} /> {isAr ? 'استيراد ZIP' : 'Import ZIP'}</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>{isAr ? 'اسم المشروع الجديد' : 'Project Name'}</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={isAr ? 'مثال: متجر إلكتروني حديث' : 'e.g. Modern Store'} required />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>{isAr ? 'وصف مختصر' : 'Description'}</label>
            <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={isAr ? 'وصف اختياري للمشروع' : 'Optional description'} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={creating}>
            <FolderPlus size={16} /> {isAr ? 'إنشاء مشروع' : 'Create Project'}
          </button>
        </form>
      </div>

      {projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            {user ? (isAr ? 'لا توجد مشاريع بعد. أنشئ مشروعك الأول أعلاه أو اختر من مكتبة القوالب!' : 'No projects yet. Create one above!') : (isAr ? 'سجّل دخولك لإنشاء وحفظ مشاريعك في قاعدة البيانات.' : 'Sign in to create and save projects.')}
          </p>
          {!user && <button className="btn btn-primary" onClick={onRequireAuth}>{isAr ? 'تسجيل الدخول' : 'Sign In'}</button>}
        </div>
      ) : (
        <div className="grid-3">
          {projects.map((p) => (
            <div className="card card-hover" key={p.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{p.name}</h3>
                <span className="badge badge-blue">{p.file_count || 0} {isAr ? 'ملفات' : 'files'}</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '0 0 0.75rem', minHeight: 38 }}>{p.description || (isAr ? 'بدون وصف' : 'No description')}</p>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-soft)', marginBottom: '0.85rem' }}>
                {isAr ? 'آخر تحديث:' : 'Updated:'} {new Date(p.updated_at).toLocaleDateString(isAr ? 'ar' : 'en')}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                <button className="btn btn-primary btn-sm" onClick={() => onOpenProject(p.id, true)}><FolderOpen size={14} /> {isAr ? 'فتح' : 'Open'}</button>
                <button className="btn btn-sm" onClick={() => handleDuplicate(p.id)} title={isAr ? 'نسخ' : 'Duplicate'}><Copy size={14} /></button>
                <button className="btn btn-sm" onClick={() => handleFirebaseSync(p)} title="Sync to Firebase Firestore"><Cloud size={14} /></button>
                <button className="btn btn-sm" onClick={async () => { const d = await api(`/api/projects/${p.id}`); exportProjectZip(p.name, d.files); }} title="Export ZIP"><Download size={14} /></button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id, p.name)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeProject && (
        <div className="card" style={{ marginTop: '1.25rem' }}>
          <h3 style={{ margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Users size={17} /> {isAr ? `العمل الجماعي على "${activeProject.name}"` : `Collaborators on "${activeProject.name}"`}
          </h3>
          <form onSubmit={handleInvite} style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <input className="input" type="email" style={{ maxWidth: 320 }} value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@example.com" dir="ltr" required />
            <button type="submit" className="btn btn-primary btn-sm">{isAr ? 'دعوة كمحرر' : 'Invite Editor'}</button>
            <span className="badge badge-violet" style={{ alignSelf: 'center' }}>
              {isAr ? `الملفات المفتوحة: ${activeFiles.length}` : `Loaded files: ${activeFiles.length}`}
            </span>
          </form>
        </div>
      )}
    </div>
  );
}
