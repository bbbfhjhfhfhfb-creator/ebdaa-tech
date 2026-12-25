import { useState, useMemo } from 'react';
import { Sparkles, Send, Wand2, Database, FolderPlus, Info } from 'lucide-react';
import { api } from '../lib/api';
import { buildPreviewHtml } from '../lib/formatAndPreview';

export function AIStudioView({ user, lang, onToast, onProjectCreated, onRequireAuth }) {
  const isAr = lang === 'ar';
  const [tab, setTab] = useState('builder');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedSite, setGeneratedSite] = useState(null);
  const [source, setSource] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [sqlPrompt, setSqlPrompt] = useState('');
  const [sqlReply, setSqlReply] = useState('');

  const previewHtml = useMemo(
    () => (generatedSite ? buildPreviewHtml(generatedSite.files) : ''),
    [generatedSite]
  );

  const handleBuildSite = async (e) => {
    e.preventDefault();
    if (!user) return onRequireAuth();
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await api('/api/ai', { method: 'POST', body: { mode: 'website', prompt } });
      setGeneratedSite(res.website);
      setSource(res.source);
      onToast(isAr ? 'تم توليد الموقع بنجاح! راجعه ثم احفظه كمشروع.' : 'Website generated! Preview and save it.');
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAsProject = async () => {
    if (!generatedSite) return;
    try {
      const res = await api('/api/projects', {
        method: 'POST',
        body: { name: generatedSite.name, description: prompt.slice(0, 180), files: generatedSite.files }
      });
      await onProjectCreated(res.project.id);
      onToast(isAr ? 'تم حفظ الموقع كمشروع وفتحه في محرر الأكواد!' : 'Saved as project and opened in IDE!');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleChat = async (e) => {
    e.preventDefault();
    if (!user) return onRequireAuth();
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput('');
    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const res = await api('/api/ai', { method: 'POST', body: { mode: 'chat', prompt: msg } });
      setMessages((prev) => [...prev, { role: 'ai', text: res.reply, source: res.source }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', text: err.message, source: 'error' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSql = async (e) => {
    e.preventDefault();
    if (!user) return onRequireAuth();
    if (!sqlPrompt.trim()) return;
    setLoading(true);
    try {
      const res = await api('/api/ai', { method: 'POST', body: { mode: 'sql', prompt: sqlPrompt } });
      setSqlReply(res.reply);
      setSource(res.source);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? 'صانع المواقع الذكي ومساعد الذكاء الاصطناعي' : 'AI Studio & Smart Website Builder'}</h1>
          <p>{isAr ? 'حوّل أفكارك إلى مواقع متكاملة، اطلب شرح الأكواد بالعربية، أو أنشئ مخططات قواعد البيانات.' : 'Generate responsive websites, debug code, or draft SQL schemas.'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button className={`btn btn-sm ${tab === 'builder' ? 'btn-primary' : ''}`} onClick={() => setTab('builder')}><Wand2 size={15} /> {isAr ? 'صانع المواقع الذكي' : 'Website Builder'}</button>
          <button className={`btn btn-sm ${tab === 'chat' ? 'btn-primary' : ''}`} onClick={() => setTab('chat')}><Sparkles size={15} /> {isAr ? 'المحادثة الذكية' : 'AI Chat'}</button>
          <button className={`btn btn-sm ${tab === 'sql' ? 'btn-primary' : ''}`} onClick={() => setTab('sql')}><Database size={15} /> {isAr ? 'مولّد SQL' : 'SQL Generator'}</button>
        </div>
      </div>

      <div className="alert alert-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          {isAr
            ? 'للتوليد الكامل بنماذج Gemini أو OpenAI، أضف مفتاح API في صفحة "الإعدادات والربط". بدون مفتاح خارجي يعمل "المحرك المحلي الذكي" بشفافية.'
            : 'Connect a Gemini or OpenAI API key in Settings for full LLM generation. Without a key, the transparent Local Engine handles requests.'}
        </span>
      </div>

      {tab === 'builder' && (
        <div className="card">
          <form onSubmit={handleBuildSite} style={{ marginBottom: '1rem' }}>
            <div className="field">
              <label>{isAr ? 'صف الموقع الذي تريد إنشاءه' : 'Describe your website'}</label>
              <textarea
                className="textarea"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={isAr ? 'مثال: أريد إنشاء متجر إلكتروني احترافي باللغة العربية لبيع الأجهزة الذكية...' : 'e.g. Build a modern Arabic e-commerce store for tech gadgets...'}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              <Sparkles size={17} /> {loading ? (isAr ? 'جارٍ التوليد...' : 'Generating...') : (isAr ? 'إنشاء الموقع الآن' : 'Generate Website')}
            </button>
          </form>

          {generatedSite && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <strong>{generatedSite.name}</strong>
                  <span className="badge badge-violet">{source === 'local' ? (isAr ? 'المحرك المحلي' : 'Local Engine') : source.toUpperCase()}</span>
                </div>
                <button className="btn btn-primary" onClick={handleSaveAsProject}>
                  <FolderPlus size={16} /> {isAr ? 'اعتماد وحفظ كمشروع قابل للتعديل والنشر' : 'Save as Editable Project'}
                </button>
              </div>
              <iframe
                title="AI Generated Preview"
                sandbox="allow-scripts allow-modals"
                srcDoc={previewHtml}
                style={{ width: '100%', height: 500, border: '1px solid var(--border)', borderRadius: 12, background: '#fff' }}
              />
            </div>
          )}
        </div>
      )}

      {tab === 'chat' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', minHeight: 460 }}>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
            {messages.length === 0 && (
              <p style={{ color: 'var(--text-soft)', textAlign: 'center', margin: 'auto' }}>
                {isAr ? 'ابدأ محادثة برمجية أو اطلب شرح كود أو تحسين أداء.' : 'Start a coding conversation or ask for code help.'}
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-start' : 'flex-end',
                  maxWidth: '85%',
                  padding: '0.75rem 1rem',
                  borderRadius: 12,
                  background: m.role === 'user' ? 'var(--primary-soft)' : 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  whiteSpace: 'pre-wrap'
                }}
              >
                {m.source && <div className="badge badge-violet" style={{ marginBottom: '0.4rem' }}>{m.source}</div>}
                <div>{m.text}</div>
              </div>
            ))}
          </div>
          <form onSubmit={handleChat} style={{ display: 'flex', gap: '0.5rem' }}>
            <input className="input" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={isAr ? 'اكتب سؤالك البرمجي هنا...' : 'Ask a coding question...'} />
            <button type="submit" className="btn btn-primary" disabled={loading}><Send size={16} /></button>
          </form>
        </div>
      )}

      {tab === 'sql' && (
        <div className="card">
          <form onSubmit={handleSql} style={{ marginBottom: '1rem' }}>
            <div className="field">
              <label>{isAr ? 'صف الجداول والعلاقات المطلوبة' : 'Describe your database schema'}</label>
              <textarea className="textarea" value={sqlPrompt} onChange={(e) => setSqlPrompt(e.target.value)} placeholder={isAr ? 'مثال: قاعدة بيانات لمتجر منتجات مع جدول طلبات وعملاء...' : 'e.g. E-commerce schema with users, products, and orders...'} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}><Database size={16} /> {isAr ? 'توليد SQL' : 'Generate SQL'}</button>
          </form>
          {sqlReply && <pre className="mono" style={{ background: '#090d16', color: '#e2e8f0', padding: '1rem', borderRadius: 10, overflowX: 'auto', direction: 'ltr', textAlign: 'left', fontSize: '0.84rem' }}>{sqlReply}</pre>}
        </div>
      )}
    </div>
  );
}
