// Real AI provider adapter (Gemini / OpenAI) + honest Local Rule Engine fallback.
// Never pretends a local heuristic response came from an external LLM.

function detectIntent(prompt = '') {
  const p = prompt.toLowerCase();
  if (/متجر|ecommerce|shop|store|منتج|سلة/.test(p)) return 'ecommerce';
  if (/مطعم|كافيه|restaurant|cafe|menu|قائمة/.test(p)) return 'restaurant';
  if (/معرض|أعمال|سيرة|portfolio|cv|resume/.test(p)) return 'portfolio';
  if (/مدونة|مقال|blog|news|أخبار/.test(p)) return 'blog';
  if (/تحليل|saas|لوحة|dashboard|إحصائيات/.test(p)) return 'saas';
  return 'landing';
}

function buildLocalWebsite(prompt) {
  const intent = detectIntent(prompt);
  const titleMap = {
    ecommerce: 'متجر إبداع الذكي',
    restaurant: 'مطعم ومقهى أصالة',
    portfolio: 'معرض الأعمال الاحترافي',
    blog: 'مدونة التقنية العربية',
    saas: 'منصة سحابة للأعمال',
    landing: 'موقع ويب عصري'
  };
  const title = titleMap[intent];
  const primaryColor = intent === 'restaurant' ? '#d97706' : intent === 'blog' ? '#0ea5e9' : '#2563eb';
  const secondaryColor = intent === 'restaurant' ? '#92400e' : '#7c3aed';

  const sectionHtml =
    intent === 'ecommerce'
      ? `<section class="grid">
          <article class="card"><h3>منتج مميز 1</h3><p>جودة عالية وتصميم عصري يناسب احتياجاتك.</p><strong>$49</strong><button onclick="addCart('منتج مميز 1', 49)">أضف للسلة</button></article>
          <article class="card"><h3>منتج مميز 2</h3><p>أداء متقدم مع ضمان لمدة عامين.</p><strong>$89</strong><button onclick="addCart('منتج مميز 2', 89)">أضف للسلة</button></article>
          <article class="card"><h3>منتج مميز 3</h3><p>إصدار محدود بأفضل سعر.</p><strong>$129</strong><button onclick="addCart('منتج مميز 3', 129)">أضف للسلة</button></article>
        </section>
        <div class="bar">عناصر السلة: <span id="count">0</span> | الإجمالي: $<span id="total">0</span></div>`
      : intent === 'restaurant'
      ? `<section class="grid">
          <article class="card"><h3>مشاوي مشكلة فاخرة</h3><p>متبلة على الطريقة الشرقية الأصيلة.</p><strong>$24</strong></article>
          <article class="card"><h3>مقبلات شامية</h3><p>حمص، متبل، فتوش طازج يومياً.</p><strong>$11</strong></article>
          <article class="card"><h3>حلويات عربية</h3><p>كنافة ساخنة بالفستق الحلبي.</p><strong>$9</strong></article>
        </section>`
      : `<section class="grid">
          <article class="card"><h3>أداء فائق</h3><p>سرعة تحميل ممتازة وتجربة سلسة على جميع الأجهزة.</p></article>
          <article class="card"><h3>تصميم متجاوب</h3><p>يعمل بكفاءة على الكمبيوتر والتابلت والهاتف.</p></article>
          <article class="card"><h3>جاهز للنشر</h3><p>كود نظيف قابل للتعديل والتطوير والنشر المباشر.</p></article>
        </section>`;

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="top">
    <div class="logo">&lt;/&gt; ${title}</div>
    <nav><a href="#features">المميزات</a><a href="#contact">تواصل معنا</a></nav>
  </header>
  <section class="hero">
    <h1>${title}</h1>
    <p>${prompt.replace(/[<>]/g, '').slice(0, 180)}</p>
    <a href="#features" class="cta">استكشف الآن</a>
  </section>
  <main id="features" class="wrap">${sectionHtml}</main>
  <footer id="contact" class="foot">تم الإنشاء بواسطة صانع المواقع الذكي في إبداع تك | EBDaa Tech</footer>
  <script src="script.js"></script>
</body>
</html>`;

  const css = `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Cairo', system-ui, sans-serif; background: #090c14; color: #f8fafc; line-height: 1.7; }
.top { display: flex; justify-content: space-between; align-items: center; padding: 1.1rem 6%; border-bottom: 1px solid #1e293b; }
.logo { font-weight: 800; color: #60a5fa; }
nav { display: flex; gap: 1.2rem; }
nav a { color: #cbd5e1; text-decoration: none; }
.hero { text-align: center; padding: 4.5rem 6%; background: radial-gradient(circle at top, ${primaryColor}33, transparent 58%); }
.hero h1 { font-size: clamp(2rem, 5vw, 3.2rem); margin-bottom: 0.8rem; }
.hero p { color: #94a3b8; max-width: 640px; margin: 0 auto 1.8rem; }
.cta { display: inline-block; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); color: #fff; padding: 0.85rem 2rem; border-radius: 10px; text-decoration: none; font-weight: 700; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 2.5rem 6%; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; }
.card { background: #111827; border: 1px solid #1f2937; border-radius: 14px; padding: 1.5rem; display: grid; gap: 0.65rem; }
.card button { background: ${primaryColor}; color: #fff; border: none; padding: 0.6rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
.bar { margin-top: 1.5rem; background: #0f172a; border: 1px solid #1e293b; padding: 1rem; border-radius: 12px; text-align: center; font-weight: 700; }
.foot { text-align: center; padding: 2rem; border-top: 1px solid #1e293b; color: #64748b; margin-top: 3rem; }`;

  const js =
    intent === 'ecommerce'
      ? `let count = 0; let total = 0;
function addCart(name, price) {
  count++; total += price;
  document.getElementById('count').textContent = count;
  document.getElementById('total').textContent = total;
  console.log('Added:', name, price);
}`
      : `console.log('تم تحميل ${title} بنجاح');`;

  return {
    name: title,
    files: [
      { path: 'index.html', language: 'html', content: html },
      { path: 'style.css', language: 'css', content: css },
      { path: 'script.js', language: 'javascript', content: js }
    ]
  };
}

function analyzeCodeLocally(code = '', language = '', prompt = '') {
  const issues = [];
  if (!code.trim()) {
    return 'أضف كوداً في المحرر أو صف ما تريد بناءه وسأساعدك فوراً.';
  }
  const lines = code.split('\n');
  if (code.includes('eval(')) issues.push('- تحذير أمني: استخدام `eval()` قد يسبب ثغرات حقن كود.');
  if (code.includes('innerHTML')) issues.push('- ملاحظة أمنية: يفضّل استخدام `textContent` أو تعقيم المدخلات قبل استخدام `innerHTML`.');
  if (language === 'html' && !/viewport/i.test(code)) issues.push('- تجاوب الشاشات: يُنصح بإضافة وسم `<meta name="viewport">` لدعم الهواتف.');
  if (language === 'html' && !/<!doctype html>/i.test(code)) issues.push('- معيار HTML5: أضف `<!DOCTYPE html>` في أعلى الملف.');
  if (/\bvar\s+/.test(code) && (language === 'javascript' || language === 'typescript')) {
    issues.push('- تحسين JavaScript: استبدل `var` بـ `const` أو `let` لتفادي أخطاء النطاق.');
  }
  if (/SELECT\s+\*/i.test(code) && language === 'sql') {
    issues.push('- تحسين SQL: يُفضل تحديد أسماء الأعمدة بدلاً من `SELECT *` لرفع الأداء.');
  }
  if (/password\s*=\s*['"][^'"]+['"]/i.test(code)) {
    issues.push('- خطر أمني: توجد كلمة مرور مكتوبة مباشرة داخل الكود. انقلها إلى متغيرات البيئة `.env`.');
  }

  return [
    `تحليل الملف (${language || 'text'} - ${lines.length} سطر):`,
    issues.length ? '\nالملاحظات المكتشفة:\n' + issues.join('\n') : '\nلم يتم رصد مشاكل أمنية أو أخطاء واضحة بالقواعد المحلية.',
    prompt ? `\nطلبك: "${prompt}"` : '',
    '\nملاحظة شفافة: هذا التحليل يعمل حالياً عبر **المحرك المحلي** لعدم ربط مفتاح API خارجي (Gemini / OpenAI). اربط مفتاح API من صفحة الإعدادات لتفعيل الذكاء الاصطناعي التوليدي الكامل.'
  ].filter(Boolean).join('\n');
}

export async function callAI({ mode = 'chat', prompt, code = '', language = '', contextFiles = [], providerConfig = null }) {
  const apiKey = providerConfig?.apiKey || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || '';
  const provider = providerConfig?.provider || (process.env.GEMINI_API_KEY ? 'gemini' : process.env.OPENAI_API_KEY ? 'openai' : 'local');

  if (apiKey && provider === 'gemini') {
    const sys = mode === 'website'
      ? 'You are EBDaa Tech Smart Website Builder. Return ONLY valid JSON with keys: name (Arabic site title) and files (array of {path, language, content} containing index.html, style.css, script.js with Arabic RTL responsive modern dark design).'
      : 'You are EBDaa Tech Arabic coding assistant. Answer concisely in clear Arabic. When proposing code changes, include clean code blocks.';
    const userMsg = [
      prompt,
      code ? `\nCurrent file (${language}):\n${code.slice(0, 8000)}` : '',
      contextFiles?.length ? `\nContext files: ${contextFiles.map((f) => `${f.path}:\n${f.content.slice(0, 2000)}`).join('\n---\n')}` : ''
    ].join('\n');

    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${sys}\n\n${userMsg}` }] }]
      })
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Gemini API error (${resp.status}): ${text.slice(0, 200)}`);
    }
    const data = await resp.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (mode === 'website') {
      const clean = reply.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      const parsed = JSON.parse(clean);
      return { source: 'gemini', reply, website: parsed };
    }
    return { source: 'gemini', reply };
  }

  if (apiKey && provider === 'openai') {
    const sys = mode === 'website'
      ? 'Return ONLY valid JSON: { "name": "...", "files": [{ "path": "index.html", "language": "html", "content": "..." }, { "path": "style.css", "language": "css", "content": "..." }, { "path": "script.js", "language": "javascript", "content": "..." }] } for a modern responsive Arabic RTL site.'
      : 'You are EBDaa Tech Arabic AI coding assistant. Respond concisely in Arabic.';
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: providerConfig?.model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: sys },
          { role: 'user', content: `${prompt}\n\n${code ? `File (${language}):\n${code.slice(0, 8000)}` : ''}` }
        ]
      })
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`OpenAI API error (${resp.status}): ${text.slice(0, 200)}`);
    }
    const data = await resp.json();
    const reply = data?.choices?.[0]?.message?.content || '';
    if (mode === 'website') {
      const clean = reply.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      return { source: 'openai', reply, website: JSON.parse(clean) };
    }
    return { source: 'openai', reply };
  }

  // Honest Local Fallback Engine
  if (mode === 'website') {
    const website = buildLocalWebsite(prompt);
    return {
      source: 'local',
      website,
      reply: `تم إنشاء مشروع "${website.name}" (ملفات HTML وCSS وJavaScript متجاوبة بالعربية) عبر المحرك المحلي الذكي.\nللتوليد المتقدم بنماذج Gemini أو OpenAI، أضف مفتاح API في صفحة الإعدادات.`
    };
  }

  if (mode === 'sql') {
    const schema = `-- مخطط قاعدة بيانات مقترح بناءً على وصفك: ${prompt}
CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  quantity INTEGER DEFAULT 1,
  total_price REAL NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES items(id)
);`;
    return {
      source: 'local',
      reply: `إليك مخطط SQL جاهز للتنفيذ في إدارة قواعد البيانات:\n\`\`\`sql\n${schema}\n\`\`\`\n\n(مُولّد عبر المحرك المحلي لعدم ربط مفتاح AI خارجي).`
    };
  }

  return {
    source: 'local',
    reply: analyzeCodeLocally(code, language, prompt)
  };
}
