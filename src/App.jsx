import { useState, useEffect, useMemo, useRef } from 'react';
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
  Play, Columns2, Wand2, Plus, Trash2, Download, Upload, X, Terminal,
  Sun, Moon, Languages, Monitor, Tablet, Smartphone, RotateCcw, FileCode2, FolderOpen
} from 'lucide-react';
import { BrandLogo } from './components/Logo';
import { STARTER_TEMPLATES } from './lib/starterTemplates';
import {
  buildPreviewHtml, detectLanguage, formatCodeBasic, exportProjectZip, importProjectZip
} from './lib/formatAndPreview';

const STORAGE_KEY = 'ebdaa_editor_files_v1';
const STORAGE_NAME_KEY = 'ebdaa_editor_project_name_v1';

const DEFAULT_FILES = STARTER_TEMPLATES[0].files;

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

function loadSavedFiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore corrupt storage
  }
  return DEFAULT_FILES;
}

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('ebdaa_lang') || 'ar');
  const [theme, setTheme] = useState(() => localStorage.getItem('ebdaa_theme') || 'dark');
  const isAr = lang === 'ar';

  const [projectName, setProjectName] = useState(() => localStorage.getItem(STORAGE_NAME_KEY) || 'مشروعي');
  const [files, setFiles] = useState(loadSavedFiles);
  const [openTabs, setOpenTabs] = useState(() => {
    const init = loadSavedFiles();
    return init.length ? [init[0].path] : [];
  });
  const [activePath, setActivePath] = useState(() => {
    const init = loadSavedFiles();
    return init.length ? init[0].path : '';
  });

  const [splitMode, setSplitMode] = useState(true);
  const [showConsole, setShowConsole] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);
  const [device, setDevice] = useState('desktop');
  const [previewKey, setPreviewKey] = useState(0);
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFile, setShowNewFile] = useState(false);
  const [toast, setToast] = useState('');
  const zipInputRef = useRef(null);

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(notify._t);
    notify._t = setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    localStorage.setItem('ebdaa_lang', lang);
  }, [lang, isAr]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ebdaa_theme', theme);
  }, [theme]);

  // Real auto-save to browser localStorage (no login required)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      localStorage.setItem(STORAGE_NAME_KEY, projectName);
    } catch {
      // ignore quota errors
    }
  }, [files, projectName]);

  useEffect(() => {
    const onMsg = (e) => {
      if (e.data?.type === 'ebdaa-console') {
        setConsoleLogs((prev) => [
          ...prev.slice(-100),
          { level: e.data.level, text: e.data.text, time: new Date().toLocaleTimeString() }
        ]);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const activeFile = useMemo(() => files.find((f) => f.path === activePath) || null, [files, activePath]);
  const previewSrcDoc = useMemo(() => buildPreviewHtml(files), [files]);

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

  const handleRun = () => {
    if (!activeFile) return;
    const l = (activeFile.language || '').toLowerCase();
    const time = new Date().toLocaleTimeString();

    if (l === 'json') {
      setShowConsole(true);
      try {
        const parsed = JSON.parse(activeFile.content);
        setConsoleLogs((prev) => [...prev, { level: 'info', text: 'JSON صالح (Valid JSON): ' + Object.keys(parsed).length + ' keys', time }]);
      } catch (err) {
        setConsoleLogs((prev) => [...prev, { level: 'error', text: 'JSON Error: ' + err.message, time }]);
      }
      return;
    }

    if (l === 'xml') {
      setShowConsole(true);
      const parser = new DOMParser();
      const doc = parser.parseFromString(activeFile.content, 'application/xml');
      const errNode = doc.querySelector('parsererror');
      setConsoleLogs((prev) => [
        ...prev,
        errNode
          ? { level: 'error', text: 'XML Error: ' + errNode.textContent.slice(0, 180), time }
          : { level: 'info', text: 'XML صالح (Well-formed XML)', time }
      ]);
      return;
    }

    // HTML / CSS / JS live preview refresh
    setSplitMode(true);
    setPreviewKey((k) => k + 1);
    setConsoleLogs((prev) => [...prev, { level: 'info', text: isAr ? '▶ تم تحديث المعاينة المباشرة.' : '▶ Live preview refreshed.', time }]);
  };

  const handleCreateFile = (e) => {
    e.preventDefault();
    const cleaned = newFileName.trim().replace(/^\/+/, '');
    if (!cleaned) return;
    if (files.some((f) => f.path === cleaned)) {
      openFile(cleaned);
      setNewFileName('');
      setShowNewFile(false);
      return;
    }
    const detected = detectLanguage(cleaned);
    setFiles((prev) => [...prev, { path: cleaned, language: detected, content: '' }]);
    setNewFileName('');
    setShowNewFile(false);
    openFile(cleaned);
    notify(isAr ? `تم إنشاء ${cleaned}` : `Created ${cleaned}`);
  };

  const handleDeleteFile = (p) => {
    if (files.length <= 1) {
      notify(isAr ? 'يجب إبقاء ملف واحد على الأقل.' : 'At least one file is required.');
      return;
    }
    if (!window.confirm(isAr ? `حذف الملف ${p}؟` : `Delete ${p}?`)) return;
    const next = files.filter((f) => f.path !== p);
    setFiles(next);
    setOpenTabs((t) => t.filter((x) => x !== p));
    if (activePath === p) setActivePath(next[0]?.path || '');
    notify(isAr ? `تم حذف ${p}` : `Deleted ${p}`);
  };

  const handleLoadTemplate = (tplId) => {
    if (!tplId) return;
    const tpl = STARTER_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    if (!window.confirm(isAr ? `استبدال الملفات الحالية بقالب "${tpl.title_ar}"؟` : `Replace current files with "${tpl.title_en}"?`)) return;
    const cloned = tpl.files.map((f) => ({ ...f }));
    setFiles(cloned);
    setProjectName(isAr ? tpl.title_ar : tpl.title_en);
    setOpenTabs(cloned[0] ? [cloned[0].path] : []);
    setActivePath(cloned[0]?.path || '');
    setPreviewKey((k) => k + 1);
    notify(isAr ? `تم تحميل قالب: ${tpl.title_ar}` : `Loaded: ${tpl.title_en}`);
  };

  const handleImportZip = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const extracted = await importProjectZip(file);
      if (!extracted.length) {
        notify(isAr ? 'ملف ZIP فارغ.' : 'ZIP file is empty.');
        return;
      }
      setFiles(extracted);
      setProjectName(file.name.replace(/\.zip$/i, ''));
      setOpenTabs([extracted[0].path]);
      setActivePath(extracted[0].path);
      setPreviewKey((k) => k + 1);
      notify(isAr ? `تم استيراد ${extracted.length} ملفاً` : `Imported ${extracted.length} files`);
    } catch (err) {
      notify(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = () => {
    if (!window.confirm(isAr ? 'إعادة ضبط المحرر إلى الملفات الافتراضية؟' : 'Reset editor to starter files?')) return;
    const cloned = DEFAULT_FILES.map((f) => ({ ...f }));
    setFiles(cloned);
    setProjectName('متجر إبداع تك');
    setOpenTabs([cloned[0].path]);
    setActivePath(cloned[0].path);
    setConsoleLogs([]);
    setPreviewKey((k) => k + 1);
    notify(isAr ? 'تمت إعادة الضبط' : 'Editor reset');
  };

  const deviceWidth = device === 'mobile' ? '390px' : device === 'tablet' ? '768px' : '100%';

  return (
    <div className="editor-only-shell">
      <header className="editor-topbar">
        <div className="topbar-left">
          <BrandLogo onClick={() => setPreviewKey((k) => k + 1)} />
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setShowSidebar((s) => !s)}
            title={isAr ? 'إظهار/إخفاء الملفات' : 'Toggle Files'}
          >
            <FolderOpen size={17} />
          </button>
          <select
            className="select editor-template-select"
            defaultValue=""
            onChange={(e) => { handleLoadTemplate(e.target.value); e.target.value = ''; }}
            aria-label={isAr ? 'قوالب جاهزة' : 'Templates'}
          >
            <option value="" disabled>{isAr ? 'تحميل قالب...' : 'Load Template...'}</option>
            {STARTER_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>{isAr ? t.title_ar : t.title_en}</option>
            ))}
          </select>
        </div>

        <div className="topbar-right">
          <button className="btn btn-primary btn-sm" onClick={handleRun}>
            <Play size={14} /> {isAr ? 'تشغيل' : 'Run'}
          </button>
          <button
            className="btn btn-sm"
            onClick={() => activeFile && updateContent(formatCodeBasic(activeFile.content, activeFile.language))}
            title={isAr ? 'تنسيق الكود' : 'Format Code'}
          >
            <Wand2 size={14} /> <span className="hide-sm">{isAr ? 'تنسيق' : 'Format'}</span>
          </button>
          <input ref={zipInputRef} type="file" accept=".zip" hidden onChange={handleImportZip} />
          <button className="btn btn-sm" onClick={() => zipInputRef.current?.click()} title={isAr ? 'استيراد ZIP' : 'Import ZIP'}>
            <Upload size={14} />
          </button>
          <button className="btn btn-sm" onClick={() => exportProjectZip(projectName, files)} title={isAr ? 'تصدير ZIP' : 'Export ZIP'}>
            <Download size={14} /> <span className="hide-sm">ZIP</span>
          </button>
          <button className={`btn btn-sm ${splitMode ? 'btn-primary' : ''}`} onClick={() => setSplitMode((s) => !s)} title={isAr ? 'معاينة' : 'Preview'}>
            <Columns2 size={14} />
          </button>
          <button className={`btn btn-sm ${showConsole ? 'btn-primary' : ''}`} onClick={() => setShowConsole((s) => !s)} title="Console">
            <Terminal size={14} />
          </button>
          <button className="btn btn-ghost btn-icon" onClick={handleReset} title={isAr ? 'إعادة ضبط' : 'Reset'}>
            <RotateCcw size={15} />
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))} title="Language">
            <Languages size={15} /> {isAr ? 'EN' : 'عربي'}
          </button>
          <button className="btn btn-ghost btn-icon" onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} title="Theme">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      <div className={`ide-root standalone ${showSidebar ? '' : 'no-sidebar'}`}>
        {showSidebar && (
          <aside className="ide-sidebar">
            <div className="ide-sidebar-head">
              <input
                className="project-name-input"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                title={isAr ? 'اسم المشروع' : 'Project name'}
              />
              <button className="btn btn-ghost btn-icon" style={{ width: 28, height: 28 }} title={isAr ? 'ملف جديد' : 'New File'} onClick={() => setShowNewFile((s) => !s)}>
                <Plus size={15} />
              </button>
            </div>

            {showNewFile && (
              <form onSubmit={handleCreateFile} style={{ padding: '0.5rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '0.3rem' }}>
                <input
                  className="input"
                  dir="ltr"
                  placeholder="app.js"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                  autoFocus
                />
                <button type="submit" className="btn btn-primary btn-sm">+</button>
              </form>
            )}

            <div className="ide-files">
              {files.map((f) => (
                <div key={f.path} className={`ide-file-row ${f.path === activePath ? 'active' : ''}`} onClick={() => openFile(f.path)}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <FileCode2 size={13} style={{ flexShrink: 0, opacity: 0.75 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.path}</span>
                  </span>
                  <button
                    className="btn btn-ghost btn-icon"
                    style={{ width: 22, height: 22 }}
                    title={isAr ? 'حذف' : 'Delete'}
                    onClick={(e) => { e.stopPropagation(); handleDeleteFile(f.path); }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="ide-sidebar-foot">
              <span className="badge badge-blue mono">{activeFile?.language || 'text'}</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-soft)' }}>
                {isAr ? 'حفظ تلقائي محلي' : 'Auto-saved locally'}
              </span>
            </div>
          </aside>
        )}

        <main className="ide-main">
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
                    {isAr ? 'افتح ملفاً من القائمة الجانبية' : 'Select a file from the sidebar'}
                  </div>
                )}
              </div>
            </div>

            {splitMode && (
              <div className="ide-preview-pane">
                <div className="preview-toolbar">
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {isAr ? 'معاينة مباشرة' : 'Live Preview'}
                  </span>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button className={`btn btn-ghost btn-icon ${device === 'desktop' ? 'active-dev' : ''}`} style={{ width: 26, height: 26 }} onClick={() => setDevice('desktop')} title="Desktop"><Monitor size={13} /></button>
                    <button className={`btn btn-ghost btn-icon ${device === 'tablet' ? 'active-dev' : ''}`} style={{ width: 26, height: 26 }} onClick={() => setDevice('tablet')} title="Tablet"><Tablet size={13} /></button>
                    <button className={`btn btn-ghost btn-icon ${device === 'mobile' ? 'active-dev' : ''}`} style={{ width: 26, height: 26 }} onClick={() => setDevice('mobile')} title="Mobile"><Smartphone size={13} /></button>
                  </div>
                </div>
                <div className="preview-stage">
                  <iframe
                    key={previewKey}
                    title="EBDaa Tech Live Preview"
                    className="ide-preview-frame"
                    style={{ width: deviceWidth, maxWidth: '100%', margin: '0 auto', borderRadius: device === 'desktop' ? 0 : 10, boxShadow: device === 'desktop' ? 'none' : '0 8px 24px rgba(0,0,0,0.35)' }}
                    sandbox="allow-scripts allow-modals allow-forms"
                    srcDoc={previewSrcDoc}
                  />
                </div>
              </div>
            )}
          </div>

          {showConsole && (
            <div className="ide-console">
              <div className="ide-console-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Terminal size={13} /> Console</span>
                <button className="btn btn-ghost btn-sm" style={{ padding: '0.1rem 0.5rem', color: '#94a3b8' }} onClick={() => setConsoleLogs([])}>
                  {isAr ? 'مسح' : 'Clear'}
                </button>
              </div>
              <div className="ide-console-body">
                {consoleLogs.length === 0 ? (
                  <span style={{ color: '#64748b' }}>
                    {isAr ? 'اكتب كودك في المحرر وسيظهر ناتج المعاينة ورسائل console.log هنا مباشرة. (Ctrl+F للبحث والاستبدال)' : 'Edit your code to see live preview & console output here. (Ctrl+F to find & replace)'}
                  </span>
                ) : (
                  consoleLogs.map((l, i) => (
                    <div key={i} style={{ color: l.level === 'error' ? '#f87171' : l.level === 'warn' ? '#fbbf24' : l.level === 'info' ? '#60a5fa' : '#e2e8f0', marginBottom: 4 }}>
                      {l.time ? `[${l.time}] ` : ''}{l.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div className="toast-stack">
          <div className="toast" style={{ borderColor: 'var(--primary)' }}>{toast}</div>
        </div>
      )}
    </div>
  );
}
