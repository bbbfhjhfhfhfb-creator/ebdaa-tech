import { useState, useEffect, useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { php } from '@codemirror/lang-php';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { sql } from '@codemirror/lang-sql';
import { json } from '@codemirror/lang-json';
import { xml } from '@codemirror/lang-xml';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  Play, Save, Columns2, Wand2, Plus, Trash2, Download, Sparkles, X, Terminal, FolderOpen, History
} from 'lucide-react';
import { api } from '../lib/api';
import { buildPreviewHtml, detectLanguage, formatCodeBasic, exportProjectZip } from '../lib/formatAndPreview';

function getLangExtension(lang) {
  switch ((lang || '').toLowerCase()) {
    case 'html': return html();
    case 'css': return css();
    case 'javascript': case 'js': return javascript({ jsx: true });
    case 'typescript': case 'ts': return javascript({ typescript: true, jsx: true });
    case 'python': return python();
    case 'php': return php();
    case 'java': return java();
    case 'c': case 'cpp': return cpp();
    case 'sql': return sql();
    case 'json': return json();
    case 'xml': return xml();
    default: return html();
  }
}

export function CodeEditorView({ project, files, setFiles, theme, lang, onToast, onOpenProjects, onRefreshProject }) {
  const isAr = lang === 'ar';
  const [openTabs, setOpenTabs] = useState([]);
  const [activePath, setActivePath] = useState('');
  const [splitMode, setSplitMode] = useState(true);
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFile, setShowNewFile] = useState(false);
  const [showAiDrawer, setShowAiDrawer] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  useEffect(() => {
    if (files.length > 0) {
      if (!activePath || !files.some((f) => f.path === activePath)) {
        const first = files[0].path;
        setActivePath(first);
        setOpenTabs((prev) => (prev.length ? prev.filter((p) => files.some((f) => f.path === p)) : [first]));
      }
    }
  }, [files, activePath]);

  useEffect(() => {
    const onMsg = (e) => {
      if (e.data?.type === 'ebdaa-console') {
        setConsoleLogs((prev) => [...prev.slice(-80), { level: e.data.level, text: e.data.text, time: new Date().toLocaleTimeString() }]);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const activeFile = useMemo(() => files.find((f) => f.path === activePath) || null, [files, activePath]);
  const previewSrcDoc = useMemo(() => buildPreviewHtml(files), [files]);

  if (!project) {
    return (
      <div className="content-wrap">
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <FolderOpen size={42} style={{ color: 'var(--primary-hover)', marginBottom: '0.75rem' }} />
          <h2>{isAr ? 'اختر مشروعاً لفتح محرر الأكواد' : 'Select a project to open the IDE'}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            {isAr ? 'يمكنك إنشاء مشروع جديد أو فتح أحد مشاريعك السابقة أو البدء من قالب جاهز.' : 'Create a new project or open an existing one.'}
          </p>
          <button className="btn btn-primary" onClick={onOpenProjects}>{isAr ? 'الانتقال إلى المشاريع' : 'Go to Projects'}</button>
        </div>
      </div>
    );
  }

  const openFile = (p) => {
    setActivePath(p);
    if (!openTabs.includes(p)) setOpenTabs((prev) => [...prev, p]);
  };

  const closeTab = (e, p) => {
    e.stopPropagation();
    const next = openTabs.filter((t) => t !== p);
    setOpenTabs(next);
    if (activePath === p) setActivePath(next[next.length - 1] || '');
  };

  const updateContent = (val) => {
    setFiles((prev) => prev.map((f) => (f.path === activePath ? { ...f, content: val } : f)));
  };

  const saveFile = async (fileObj = activeFile) => {
    if (!fileObj) return;
    setSaving(true);
    try {
      await api(`/api/projects/${project.id}/files`, {
        method: 'PUT',
        body: { path: fileObj.path, language: fileObj.language, content: fileObj.content }
      });
      onToast(isAr ? `تم حفظ ${fileObj.path}` : `Saved ${fileObj.path}`);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      for (const f of files) {
        await api(`/api/projects/${project.id}/files`, {
          method: 'PUT',
          body: { path: f.path, language: f.language, content: f.content }
        });
      }
      onToast(isAr ? 'تم حفظ جميع ملفات المشروع' : 'All files saved');
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRun = async () => {
    if (!activeFile) return;
    const langName = activeFile.language;
    if (langName === 'html' || langName === 'css') {
      setSplitMode(true);
      setPreviewKey((k) => k + 1);
      setConsoleLogs((prev) => [...prev, { level: 'info', text: 'Live HTML/CSS preview refreshed.', time: new Date().toLocaleTimeString() }]);
      return;
    }
    setRunning(true);
    try {
      const res = await api('/api/run', { method: 'POST', body: { language: langName, code: activeFile.content } });
      setConsoleLogs((prev) => [
        ...prev,
        { level: 'info', text: `▶ [${res.runtime}] (${res.durationMs}ms)`, time: new Date().toLocaleTimeString() },
        ...(res.stdout ? [{ level: 'log', text: res.stdout, time: '' }] : []),
        ...(res.stderr ? [{ level: 'error', text: res.stderr, time: '' }] : [])
      ]);
    } catch (err) {
      setConsoleLogs((prev) => [...prev, { level: 'error', text: err.message, time: new Date().toLocaleTimeString() }]);
    } finally {
      setRunning(false);
    }
  };

  const handleCreateFile = async (e) => {
    e.preventDefault();
    const cleaned = newFileName.trim();
    if (!cleaned) return;
    const detected = detectLanguage(cleaned);
    try {
      await api(`/api/projects/${project.id}/files`, {
        method: 'PUT',
        body: { path: cleaned, language: detected, content: '' }
      });
      setFiles((prev) => [...prev.filter((f) => f.path !== cleaned), { path: cleaned, language: detected, content: '' }]);
      setNewFileName('');
      setShowNewFile(false);
      openFile(cleaned);
      onToast(isAr ? `تم إنشاء ${cleaned}` : `Created ${cleaned}`);
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleDeleteFile = async (p) => {
    if (!window.confirm(isAr ? `حذف الملف ${p}؟` : `Delete ${p}?`)) return;
    try {
      await api(`/api/projects/${project.id}/files?path=${encodeURIComponent(p)}`, { method: 'DELETE' });
      const next = files.filter((f) => f.path !== p);
      setFiles(next);
      setOpenTabs((t) => t.filter((x) => x !== p));
      if (activePath === p) setActivePath(next[0]?.path || '');
      onToast(isAr ? `تم حذف ${p}` : `Deleted ${p}`);
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleSnapshot = async () => {
    try {
      await saveAll();
      await api(`/api/projects/${project.id}/versions`, {
        method: 'POST',
        body: { message: isAr ? `حفظ نسخة من ${activePath || 'المشروع'}` : `Snapshot of ${activePath || 'project'}` }
      });
      onRefreshProject?.();
      onToast(isAr ? 'تم حفظ نسخة في سجل الإصدارات' : 'Version snapshot saved');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleAskAI = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim() && !activeFile) return;
    setAiLoading(true);
    try {
      const res = await api('/api/ai', {
        method: 'POST',
        body: { mode: 'chat', prompt: aiPrompt, code: activeFile?.content || '', language: activeFile?.language || '' }
      });
      setAiReply(`[${res.source === 'local' ? 'المحرك المحلي' : res.source.toUpperCase()}]\n${res.reply}`);
    } catch (err) {
      setAiReply(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="ide-root">
      <aside className="ide-sidebar">
        <div className="ide-sidebar-head">
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.name}</span>
          <button className="btn btn-ghost btn-icon" title={isAr ? 'ملف جديد' : 'New File'} onClick={() => setShowNewFile((s) => !s)}>
            <Plus size={15} />
          </button>
        </div>

        {showNewFile && (
          <form onSubmit={handleCreateFile} style={{ padding: '0.5rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '0.3rem' }}>
            <input className="input" dir="ltr" placeholder="app.py" value={newFileName} onChange={(e) => setNewFileName(e.target.value)} style={{ padding: '0.32rem 0.5rem', fontSize: '0.8rem' }} />
            <button type="submit" className="btn btn-primary btn-sm">+</button>
          </form>
        )}

        <div className="ide-files">
          {files.map((f) => (
            <div key={f.path} className={`ide-file-row ${f.path === activePath ? 'active' : ''}`} onClick={() => openFile(f.path)}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.path}</span>
              <button className="btn btn-ghost btn-icon" style={{ width: 22, height: 22 }} onClick={(e) => { e.stopPropagation(); handleDeleteFile(f.path); }}>
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </aside>

      <div className="ide-main">
        <div className="ide-toolbar">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={handleRun} disabled={running}>
              <Play size={14} /> {running ? (isAr ? 'جارٍ التشغيل...' : 'Running...') : (isAr ? 'تشغيل' : 'Run')}
            </button>
            <button className="btn btn-sm" onClick={() => saveFile()} disabled={saving}>
              <Save size={14} /> {isAr ? 'حفظ' : 'Save'}
            </button>
            <button className="btn btn-sm" onClick={() => activeFile && updateContent(formatCodeBasic(activeFile.content, activeFile.language))}>
              <Wand2 size={14} /> {isAr ? 'تنسيق' : 'Format'}
            </button>
            <button className="btn btn-sm" onClick={handleSnapshot} title={isAr ? 'حفظ إصدار' : 'Save Snapshot'}>
              <History size={14} /> {isAr ? 'إصدار' : 'Snapshot'}
            </button>
            <button className="btn btn-sm" onClick={() => exportProjectZip(project.name, files)}>
              <Download size={14} /> ZIP
            </button>
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
            <span className="badge badge-blue mono">{activeFile?.language || 'text'}</span>
            <button className={`btn btn-sm ${splitMode ? 'btn-primary' : ''}`} onClick={() => setSplitMode((s) => !s)}>
              <Columns2 size={14} /> {isAr ? 'معاينة' : 'Preview'}
            </button>
            <button className={`btn btn-sm ${showAiDrawer ? 'btn-primary' : ''}`} onClick={() => setShowAiDrawer((s) => !s)}>
              <Sparkles size={14} /> AI
            </button>
          </div>
        </div>

        <div className="ide-tabs">
          {openTabs.map((t) => (
            <button key={t} className={`ide-tab ${t === activePath ? 'active' : ''}`} onClick={() => setActivePath(t)}>
              <span>{t}</span>
              <X size={12} onClick={(e) => closeTab(e, t)} />
            </button>
          ))}
        </div>

        <div className={`ide-workspace ${splitMode ? 'split' : ''}`}>
          <div className="ide-editor-pane">
            <div className="ide-editor-scroll">
              {activeFile ? (
                <CodeMirror
                  value={activeFile.content}
                  height="100%"
                  theme={theme === 'dark' ? oneDark : 'light'}
                  extensions={[getLangExtension(activeFile.language)]}
                  onChange={updateContent}
                  basicSetup={{
                    lineNumbers: true,
                    highlightActiveLineGutter: true,
                    foldGutter: true,
                    autocompletion: true,
                    searchKeymap: true,
                    bracketMatching: true,
                    closeBrackets: true
                  }}
                />
              ) : (
                <div style={{ padding: '2rem', color: 'var(--text-soft)', textAlign: 'center' }}>
                  {isAr ? 'افتح ملفاً من القائمة الجانبية' : 'Open a file from the sidebar'}
                </div>
              )}
            </div>
          </div>

          {splitMode && (
            <div className="ide-preview-pane">
              <iframe
                key={previewKey}
                title="EBDaa Live Preview"
                className="ide-preview-frame"
                sandbox="allow-scripts allow-modals allow-forms"
                srcDoc={previewSrcDoc}
              />
            </div>
          )}
        </div>

        {showAiDrawer && (
          <div style={{ padding: '0.75rem', background: 'var(--bg-elev)', borderTop: '1px solid var(--border)' }}>
            <form onSubmit={handleAskAI} style={{ display: 'flex', gap: '0.5rem', marginBottom: aiReply ? '0.6rem' : 0 }}>
              <input className="input" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder={isAr ? 'اسأل المساعد عن الملف الحالي: اشرحه أو اكتشف الأخطاء...' : 'Ask AI to explain, debug, or refactor...'} />
              <button type="submit" className="btn btn-primary btn-sm" disabled={aiLoading}>{aiLoading ? '...' : (isAr ? 'تحليل' : 'Ask')}</button>
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => setShowAiDrawer(false)}><X size={15} /></button>
            </form>
            {aiReply && <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '0.82rem', maxHeight: 130, overflowY: 'auto', color: 'var(--text-muted)' }}>{aiReply}</pre>}
          </div>
        )}

        <div className="ide-console">
          <div className="ide-console-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Terminal size={13} /> Console</span>
            <button className="btn btn-ghost btn-sm" style={{ padding: '0.1rem 0.5rem', color: '#94a3b8' }} onClick={() => setConsoleLogs([])}>
              {isAr ? 'مسح' : 'Clear'}
            </button>
          </div>
          <div className="ide-console-body">
            {consoleLogs.length === 0 ? (
              <span style={{ color: '#64748b' }}>{isAr ? 'اضغط "تشغيل" لتشغيل الكود أو تحديث المعاينة (JS, TS, Python, PHP, Java, C, C++, SQL, JSON, XML).' : 'Click Run to execute code or refresh live preview.'}</span>
            ) : (
              consoleLogs.map((l, i) => (
                <div key={i} style={{ color: l.level === 'error' ? '#f87171' : l.level === 'warn' ? '#fbbf24' : l.level === 'info' ? '#60a5fa' : '#e2e8f0', marginBottom: 4 }}>
                  {l.time ? `[${l.time}] ` : ''}{l.text}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
