import { useState } from 'react';
import { Trash2, ArrowUp, ArrowDown, Save, LayoutPanelTop, Type, Grid3x3, CreditCard, Mail, PanelBottom } from 'lucide-react';
import { api } from '../lib/api';

const BLOCK_LIBRARY = [
  { type: 'navbar', ar: 'شريط تنقل', en: 'Navbar', icon: LayoutPanelTop, defaultData: { title: 'إبداع تك', links: 'الرئيسية, المميزات, الأسعار, تواصل' } },
  { type: 'hero', ar: 'قسم رئيسي Hero', en: 'Hero Section', icon: Type, defaultData: { title: 'اصنع موقعك الاحترافي بسرعة', subtitle: 'أداة بناء مرئية عربية مع تصدير مباشر لكود نظيف.', cta: 'ابدأ الآن' } },
  { type: 'features', ar: 'شبكة مميزات', en: 'Features Grid', icon: Grid3x3, defaultData: { title: 'لماذا تختارنا؟', item1: 'سرعة عالية', item2: 'تصميم متجاوب', item3: 'حماية متكاملة' } },
  { type: 'pricing', ar: 'بطاقات أسعار', en: 'Pricing Cards', icon: CreditCard, defaultData: { title: 'خطط الاشتراك', p1: 'مجاني - $0', p2: 'احترافي - $19', p3: 'مؤسسات - $49' } },
  { type: 'contact', ar: 'نموذج تواصل', en: 'Contact Form', icon: Mail, defaultData: { title: 'تواصل معنا', cta: 'إرسال الرسالة' } },
  { type: 'footer', ar: 'تذييل الصفحة', en: 'Footer', icon: PanelBottom, defaultData: { title: 'جميع الحقوق محفوظة © إبداع تك | EBDaa Tech' } }
];

function generateHtmlFromBlocks(blocks, title = 'موقعي الجديد') {
  const sections = blocks.map((b) => {
    const d = b.data;
    switch (b.type) {
      case 'navbar':
        return `<header class="vb-nav"><strong>${d.title}</strong><nav>${(d.links || '').split(',').map((l) => `<a href="#">${l.trim()}</a>`).join('')}</nav></header>`;
      case 'hero':
        return `<section class="vb-hero"><h1>${d.title}</h1><p>${d.subtitle}</p><a class="vb-btn" href="#features">${d.cta}</a></section>`;
      case 'features':
        return `<section id="features" class="vb-sec"><h2>${d.title}</h2><div class="vb-grid"><div class="vb-card"><h3>${d.item1}</h3></div><div class="vb-card"><h3>${d.item2}</h3></div><div class="vb-card"><h3>${d.item3}</h3></div></div></section>`;
      case 'pricing':
        return `<section class="vb-sec"><h2>${d.title}</h2><div class="vb-grid"><div class="vb-card"><h3>${d.p1}</h3></div><div class="vb-card vb-hi"><h3>${d.p2}</h3></div><div class="vb-card"><h3>${d.p3}</h3></div></div></section>`;
      case 'contact':
        return `<section class="vb-sec"><h2>${d.title}</h2><form class="vb-form" onsubmit="event.preventDefault();alert('تم إرسال الرسالة!');"><input placeholder="الاسم" required /><input type="email" placeholder="البريد الإلكتروني" required /><textarea placeholder="رسالتك"></textarea><button class="vb-btn" type="submit">${d.cta}</button></form></section>`;
      case 'footer':
        return `<footer class="vb-foot">${d.title}</footer>`;
      default: return '';
    }
  }).join('\n  ');

  const html = `<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${title}</title>\n  <link rel="stylesheet" href="style.css" />\n</head>\n<body>\n  ${sections}\n</body>\n</html>`;
  const css = `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Cairo', system-ui, sans-serif; background: #090d16; color: #f8fafc; line-height: 1.6; }
.vb-nav { display: flex; justify-content: space-between; align-items: center; padding: 1rem 6%; border-bottom: 1px solid #1e293b; }
.vb-nav nav { display: flex; gap: 1rem; flex-wrap: wrap; }
.vb-nav a { color: #cbd5e1; text-decoration: none; }
.vb-hero { text-align: center; padding: 4.5rem 6%; background: radial-gradient(circle at top, rgba(37,99,235,0.25), transparent 55%); }
.vb-hero h1 { font-size: clamp(2rem, 5vw, 3.2rem); margin-bottom: 0.75rem; }
.vb-hero p { color: #94a3b8; margin-bottom: 1.6rem; }
.vb-btn { display: inline-block; background: linear-gradient(135deg, #2563eb, #7c3aed); color: #fff; padding: 0.75rem 1.6rem; border-radius: 9px; text-decoration: none; border: none; font-weight: 700; cursor: pointer; }
.vb-sec { max-width: 1040px; margin: 0 auto; padding: 3rem 6%; text-align: center; }
.vb-sec h2 { margin-bottom: 1.5rem; }
.vb-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
.vb-card { background: #111827; border: 1px solid #1f2937; border-radius: 14px; padding: 1.75rem; }
.vb-hi { border-color: #6366f1; }
.vb-form { max-width: 480px; margin: 0 auto; display: grid; gap: 0.75rem; }
.vb-form input, .vb-form textarea { background: #0f172a; border: 1px solid #334155; color: #f8fafc; padding: 0.7rem; border-radius: 8px; }
.vb-foot { text-align: center; padding: 2rem; border-top: 1px solid #1e293b; color: #94a3b8; margin-top: 2rem; }`;
  return { html, css };
}

export function VisualBuilderView({ project, lang, onToast, onFilesUpdated, onOpenEditor }) {
  const isAr = lang === 'ar';
  const [blocks, setBlocks] = useState([
    { id: 'b1', type: 'navbar', data: { ...BLOCK_LIBRARY[0].defaultData } },
    { id: 'b2', type: 'hero', data: { ...BLOCK_LIBRARY[1].defaultData } },
    { id: 'b3', type: 'features', data: { ...BLOCK_LIBRARY[2].defaultData } },
    { id: 'b4', type: 'footer', data: { ...BLOCK_LIBRARY[5].defaultData } }
  ]);
  const [selectedId, setSelectedId] = useState('b2');
  const [saving, setSaving] = useState(false);

  const selected = blocks.find((b) => b.id === selectedId);

  const addBlock = (tpl) => {
    const id = `b_${Date.now()}_${Math.random().toString(16).slice(2, 5)}`;
    setBlocks((prev) => [...prev, { id, type: tpl.type, data: { ...tpl.defaultData } }]);
    setSelectedId(id);
  };

  const moveBlock = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setBlocks(copy);
  };

  const updateField = (key, val) => {
    setBlocks((prev) => prev.map((b) => (b.id === selectedId ? { ...b, data: { ...b.data, [key]: val } } : b)));
  };

  const exportToProject = async () => {
    if (!project) return onToast(isAr ? 'اختر أو أنشئ مشروعاً أولاً لتصدير التصميم إليه.' : 'Select a project first.', 'error');
    setSaving(true);
    try {
      const { html, css } = generateHtmlFromBlocks(blocks, project.name);
      await api(`/api/projects/${project.id}/files`, { method: 'PUT', body: { path: 'index.html', language: 'html', content: html } });
      await api(`/api/projects/${project.id}/files`, { method: 'PUT', body: { path: 'style.css', language: 'css', content: css } });
      await onFilesUpdated();
      onToast(isAr ? 'تم تصدير التصميم المرئي إلى index.html وstyle.css بنجاح!' : 'Exported visual layout to project files!');
      onOpenEditor();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? 'المحرر المرئي بالسحب والإفلات' : 'Visual Drag & Drop Builder'}</h1>
          <p>{isAr ? 'اسحب العناصر أو اضغط لإضافتها، عدّل خصائصها، ثم صدّرها مباشرة إلى كود HTML/CSS.' : 'Add or drag components, tweak properties, and export clean HTML/CSS into your project.'}</p>
        </div>
        <button className="btn btn-primary" onClick={exportToProject} disabled={saving}>
          <Save size={16} /> {saving ? (isAr ? 'جارٍ التصدير...' : 'Exporting...') : (isAr ? 'تصدير إلى المشروع وفتح المحرر' : 'Export to Project & Edit')}
        </button>
      </div>

      <div className="builder-layout">
        <div className="card">
          <h3 style={{ margin: '0 0 0.85rem', fontSize: '0.95rem' }}>{isAr ? 'مكتبة المكونات' : 'Components'}</h3>
          {BLOCK_LIBRARY.map((tpl) => {
            const Icon = tpl.icon;
            return (
              <div
                key={tpl.type}
                className="block-item"
                draggable
                onDragStart={(e) => e.dataTransfer.setData('blockType', tpl.type)}
                onClick={() => addBlock(tpl)}
              >
                <Icon size={16} style={{ color: '#60a5fa' }} />
                <span>{isAr ? tpl.ar : tpl.en}</span>
              </div>
            );
          })}
        </div>

        <div
          className="canvas-drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData('blockType');
            const tpl = BLOCK_LIBRARY.find((x) => x.type === type);
            if (tpl) addBlock(tpl);
          }}
        >
          {blocks.length === 0 ? (
            <div style={{ margin: 'auto', color: 'var(--text-soft)' }}>{isAr ? 'اسحب مكوناً إلى هنا للبدء' : 'Drop components here'}</div>
          ) : (
            blocks.map((b, i) => (
              <div key={b.id} className={`canvas-block ${b.id === selectedId ? 'selected' : ''}`} onClick={() => setSelectedId(b.id)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                  <span className="badge badge-blue">{b.type}</span>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button className="btn btn-ghost btn-icon" style={{ width: 26, height: 26 }} onClick={(e) => { e.stopPropagation(); moveBlock(i, -1); }}><ArrowUp size={13} /></button>
                    <button className="btn btn-ghost btn-icon" style={{ width: 26, height: 26 }} onClick={(e) => { e.stopPropagation(); moveBlock(i, 1); }}><ArrowDown size={13} /></button>
                    <button className="btn btn-ghost btn-icon" style={{ width: 26, height: 26, color: '#f87171' }} onClick={(e) => { e.stopPropagation(); setBlocks((prev) => prev.filter((x) => x.id !== b.id)); }}><Trash2 size={13} /></button>
                  </div>
                </div>
                <strong style={{ display: 'block', fontSize: '1.05rem' }}>{b.data.title}</strong>
                {b.data.subtitle && <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.88rem' }}>{b.data.subtitle}</p>}
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h3 style={{ margin: '0 0 0.85rem', fontSize: '0.95rem' }}>{isAr ? 'خصائص العنصر المحدد' : 'Properties'}</h3>
          {selected ? (
            Object.entries(selected.data).map(([k, v]) => (
              <div className="field" key={k}>
                <label>{k}</label>
                <input className="input" value={v} onChange={(e) => updateField(k, e.target.value)} />
              </div>
            ))
          ) : (
            <p style={{ color: 'var(--text-soft)', fontSize: '0.88rem' }}>{isAr ? 'اختر عنصراً من اللوحة لتعديله.' : 'Select a block to edit.'}</p>
          )}
        </div>
      </div>
    </div>
  );
}
