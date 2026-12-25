import { Code2, Sparkles, FolderKanban, Globe, Database, Cpu, ShieldCheck, Rocket } from 'lucide-react';
import { BrandLogo } from '../components/Logo';

export function HomeView({ lang, projects, sites, templates, onNavigate, onUseTemplate }) {
  const isAr = lang === 'ar';
  const totalVisits = sites.reduce((s, x) => s + Number(x.visits || 0), 0);

  const features = [
    { icon: Code2, ar: 'محرر أكواد احترافي', en: 'Pro Code Editor', desc_ar: 'تلوين وإكمال تلقائي لـ 10+ لغات برمجة مع تقسيم الشاشة وبحث واستبدال.', desc_en: 'Syntax highlighting, autocomplete, split view, and search for 10+ languages.' },
    { icon: Cpu, ar: 'تشغيل فعلي للغات', en: 'Real Code Runner', desc_ar: 'تشغيل HTML/CSS/JS مباشرة، وNode/TypeScript/Python/PHP/Java/C/C++/SQL فعلياً.', desc_en: 'Live browser preview plus real backend runtimes for Python, C++, Java, SQL & more.' },
    { icon: Sparkles, ar: 'صانع المواقع الذكي', en: 'Smart AI Builder', desc_ar: 'حوّل وصفك العربي إلى موقع متجاوب كامل جاهز للتعديل والنشر.', desc_en: 'Turn prompts into responsive multi-file websites ready to edit and publish.' },
    { icon: Database, ar: 'إدارة قواعد البيانات', en: 'Database Studio', desc_ar: 'إنشاء جداول SQLite وتنفيذ استعلامات SQL وتصدير النسخ الاحتياطية.', desc_en: 'Create SQLite databases, run SQL queries, and export full SQL backups.' },
    { icon: Globe, ar: 'نشر واستضافة', en: 'Publishing & Hosting', desc_ar: 'معاينة منشورة فورية وربط حقيقي مع GitHub Pages وFirebase Hosting.', desc_en: 'Instant preview deploys plus real GitHub Pages and Firebase Hosting integration.' },
    { icon: ShieldCheck, ar: 'أمان وحماية متقدمة', en: 'Security First', desc_ar: 'تشفير كلمات المرور بـ bcrypt، استعلامات محمية، وفحص أمني للمشاريع.', desc_en: 'bcrypt hashing, parameterized queries, sessions, and project security scanner.' }
  ];

  return (
    <div className="content-wrap">
      <section className="hero-banner">
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <BrandLogo />
          </div>
          <h1>{isAr ? 'ابنِ، اختبر، وانشر مشاريعك البرمجية من مكان واحد' : 'Build, Run, and Ship Modern Apps in One Workspace'}</h1>
          <p>
            {isAr
              ? 'إبداع تك | EBDaa Tech منصة عربية متكاملة تجمع بين محرر الأكواد الاحترافي، الذكاء الاصطناعي، المحرر المرئي، إدارة قواعد البيانات، والاستضافة الحقيقية.'
              : 'EBDaa Tech combines a professional IDE, AI website builder, visual canvas, real SQLite database studio, and cloud publishing integrations.'}
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={() => onNavigate('editor')}>
              <Code2 size={18} /> {isAr ? 'ابدأ البرمجة' : 'Start Coding'}
            </button>
            <button className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }} onClick={() => onNavigate('ai')}>
              <Sparkles size={18} /> {isAr ? 'أنشئ موقعك بالذكاء الاصطناعي' : 'Build with AI'}
            </button>
            <button className="btn btn-lg" style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.25)', color: '#e2e8f0' }} onClick={() => onNavigate('projects')}>
              <FolderKanban size={18} /> {isAr ? 'مشاريعي' : 'My Projects'}
            </button>
          </div>
        </div>
        <div className="hero-media">
          <img src="./images/hero-showcase.jpg" alt="EBDaa Tech Workspace" />
        </div>
      </section>

      <section className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div><div className="stat-value">{projects.length}</div><div className="stat-label">{isAr ? 'مشاريعك المحفوظة' : 'Saved Projects'}</div></div>
          <div className="stat-icon"><FolderKanban size={20} /></div>
        </div>
        <div className="card stat-card">
          <div><div className="stat-value">{sites.length}</div><div className="stat-label">{isAr ? 'مواقعك المنشورة' : 'Published Sites'}</div></div>
          <div className="stat-icon" style={{ background: 'var(--accent-soft)', color: '#a78bfa' }}><Globe size={20} /></div>
        </div>
        <div className="card stat-card">
          <div><div className="stat-value">{totalVisits}</div><div className="stat-label">{isAr ? 'إجمالي الزيارات الفعلية' : 'Total Real Visits'}</div></div>
          <div className="stat-icon" style={{ background: 'var(--success-soft)', color: '#34d399' }}><Rocket size={20} /></div>
        </div>
        <div className="card stat-card">
          <div><div className="stat-value">{templates.length}</div><div className="stat-label">{isAr ? 'قوالب جاهزة' : 'Ready Templates'}</div></div>
          <div className="stat-icon" style={{ background: 'var(--warning-soft)', color: '#fbbf24' }}><Sparkles size={20} /></div>
        </div>
      </section>

      <section style={{ marginBottom: '1.75rem' }}>
        <div className="page-head">
          <div>
            <h1 style={{ fontSize: '1.25rem' }}>{isAr ? 'مميزات إبداع تك المتكاملة' : 'Platform Capabilities'}</h1>
            <p>{isAr ? 'أدوات عملية متصلة بخادم حقيقي وقاعدة بيانات فعلية' : 'Practical tools backed by a real server and database'}</p>
          </div>
        </div>
        <div className="grid-3">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div className="card card-hover" key={i}>
                <div className="stat-icon" style={{ marginBottom: '0.85rem' }}><Icon size={20} /></div>
                <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.02rem' }}>{isAr ? f.ar : f.en}</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>{isAr ? f.desc_ar : f.desc_en}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="page-head">
          <div>
            <h1 style={{ fontSize: '1.25rem' }}>{isAr ? 'قوالب جاهزة للبدء الفوري' : 'Starter Templates'}</h1>
            <p>{isAr ? 'اختر قالباً وأنشئ مشروعك القابل للتعديل والنشر مباشرة' : 'Pick a template to create an editable project instantly'}</p>
          </div>
          <button className="btn btn-sm" onClick={() => onNavigate('templates')}>{isAr ? 'عرض الكل' : 'View All'}</button>
        </div>
        <div className="grid-3">
          {templates.slice(0, 3).map((tpl) => (
            <div className="card card-hover" key={tpl.id}>
              <img src={tpl.thumbnail} alt={tpl.title_ar} className="tpl-thumb" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <h3 style={{ margin: 0, fontSize: '1rem' }}>{isAr ? tpl.title_ar : tpl.title_en}</h3>
                <span className="badge badge-blue">{tpl.fileCount} {isAr ? 'ملفات' : 'files'}</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0 0 0.9rem' }}>{isAr ? tpl.description_ar : tpl.description_en}</p>
              <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => onUseTemplate(tpl)}>
                {isAr ? 'استخدام القالب' : 'Use Template'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
