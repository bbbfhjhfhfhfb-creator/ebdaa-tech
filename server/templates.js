export const STARTER_TEMPLATES = [
  {
    id: 'tpl-ecommerce',
    title_ar: 'متجر إلكتروني فاخر',
    title_en: 'Luxury Tech E-Commerce',
    category: 'ecommerce',
    description_ar: 'متجر تقني عربي متكامل بسلة تسوق تفاعلية، تصفية المنتجات، وتصميم متجاوب.',
    description_en: 'Arabic tech store with interactive shopping cart, filters, and responsive grid.',
    price: 0,
    thumbnail: './images/template-ecommerce.jpg',
    author_name: 'إبداع تك | EBDaa Tech',
    files: [
      {
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>نكسس تك | متجر الأجهزة الذكية</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="navbar">
    <div class="brand">نكسس تك</div>
    <nav class="nav-links">
      <a href="#products">المنتجات</a>
      <a href="#features">المميزات</a>
      <button id="cart-btn" class="cart-btn">السلة (<span id="cart-count">0</span>)</button>
    </nav>
  </header>

  <section class="hero">
    <span class="tag">إصدار 2026</span>
    <h1>تقنية صوت وأداء بلا حدود</h1>
    <p>اكتشف مجموعة الأجهزة الذكية المصممة بعناية لتمنحك تجربة استثنائية يومياً.</p>
    <a href="#products" class="cta">تصفح المنتجات</a>
  </section>

  <section id="products" class="section">
    <div class="filters">
      <button class="filter active" data-cat="all">الكل</button>
      <button class="filter" data-cat="audio">الصوتيات</button>
      <button class="filter" data-cat="wearables">الأجهزة القابلة للارتداء</button>
      <button class="filter" data-cat="accessories">الإكسسوارات</button>
    </div>
    <div id="product-grid" class="grid"></div>
  </section>

  <aside id="cart-drawer" class="drawer hidden">
    <div class="drawer-head">
      <h3>سلة التسوق</h3>
      <button id="close-cart">✕</button>
    </div>
    <div id="cart-items" class="drawer-body"></div>
    <div class="drawer-foot">
      <div class="total-row">الإجمالي: <strong id="cart-total">$0</strong></div>
      <button id="checkout-btn" class="cta full">إتمام الطلب</button>
    </div>
  </aside>

  <script src="script.js"></script>
</body>
</html>`
      },
      {
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Cairo', 'Tajawal', system-ui, sans-serif; background: #0a0d14; color: #f1f5f9; line-height: 1.6; }
.navbar { display: flex; justify-content: space-between; align-items: center; padding: 1rem 5%; background: rgba(10,13,20,0.9); border-bottom: 1px solid #1e293b; position: sticky; top: 0; backdrop-filter: blur(12px); z-index: 20; }
.brand { font-size: 1.35rem; font-weight: 800; color: #60a5fa; }
.nav-links { display: flex; align-items: center; gap: 1.25rem; }
.nav-links a { color: #cbd5e1; text-decoration: none; font-size: 0.95rem; }
.cart-btn { background: #2563eb; color: #fff; border: none; padding: 0.5rem 1rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
.hero { text-align: center; padding: 4.5rem 5% 3.5rem; background: radial-gradient(circle at top, rgba(37,99,235,0.22), transparent 55%); }
.tag { display: inline-block; padding: 0.25rem 0.8rem; border-radius: 99px; border: 1px solid #3b82f6; color: #93c5fd; font-size: 0.8rem; margin-bottom: 1rem; }
.hero h1 { font-size: clamp(2rem, 5vw, 3.3rem); margin-bottom: 0.9rem; }
.hero p { color: #94a3b8; max-width: 580px; margin: 0 auto 1.8rem; }
.cta { display: inline-block; background: linear-gradient(135deg, #2563eb, #7c3aed); color: #fff; padding: 0.8rem 1.8rem; border-radius: 10px; text-decoration: none; border: none; font-weight: 700; cursor: pointer; }
.cta.full { width: 100%; margin-top: 0.8rem; }
.section { max-width: 1120px; margin: 0 auto; padding: 2rem 5% 4rem; }
.filters { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-bottom: 1.5rem; }
.filter { background: #111827; color: #cbd5e1; border: 1px solid #1f2937; padding: 0.45rem 1rem; border-radius: 99px; cursor: pointer; }
.filter.active { background: #2563eb; color: #fff; border-color: #2563eb; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1.25rem; }
.card { background: #111827; border: 1px solid #1f2937; border-radius: 14px; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.6rem; transition: transform 0.2s, border-color 0.2s; }
.card:hover { transform: translateY(-4px); border-color: #3b82f6; }
.card-badge { font-size: 0.72rem; color: #93c5fd; }
.card-price { font-size: 1.2rem; font-weight: 800; color: #f8fafc; margin-top: auto; }
.card button { margin-top: 0.5rem; background: #1d4ed8; color: #fff; border: none; padding: 0.6rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
.drawer { position: fixed; top: 0; left: 0; width: min(360px, 100%); height: 100%; background: #0f172a; border-right: 1px solid #1e293b; display: flex; flex-direction: column; padding: 1.25rem; z-index: 50; }
.drawer.hidden { display: none; }
.drawer-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 1rem; border-bottom: 1px solid #1e293b; }
.drawer-head button { background: transparent; border: none; color: #f8fafc; font-size: 1.2rem; cursor: pointer; }
.drawer-body { flex: 1; overflow-y: auto; padding: 1rem 0; display: flex; flex-direction: column; gap: 0.75rem; }
.cart-item { display: flex; justify-content: space-between; align-items: center; background: #1e293b; padding: 0.75rem; border-radius: 8px; }
.drawer-foot { border-top: 1px solid #1e293b; padding-top: 1rem; }
.total-row { display: flex; justify-content: space-between; font-size: 1.1rem; }`
      },
      {
        path: 'script.js',
        language: 'javascript',
        content: `const products = [
  { id: 1, name: 'سماعة أيرو برو اللاسلكية', cat: 'audio', price: 229, desc: 'عزل ضوضاء ذكي وبطارية 40 ساعة.' },
  { id: 2, name: 'ساعة كرونو الذكية', cat: 'wearables', price: 389, desc: 'هيكل تيتانيوم وشاشة AMOLED مشرقة.' },
  { id: 3, name: 'مكبر صوت أوربيت ون', cat: 'audio', price: 499, desc: 'صوت محيطي 360 درجة بتصميم فاخر.' },
  { id: 4, name: 'موزع شحن ماتريكس هب', cat: 'accessories', price: 149, desc: 'شحن سريع 140 واط مع 8 منافذ.' }
];

let cart = [];
const grid = document.getElementById('product-grid');
const cartCount = document.getElementById('cart-count');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const drawer = document.getElementById('cart-drawer');

function renderProducts(filter = 'all') {
  const list = filter === 'all' ? products : products.filter(p => p.cat === filter);
  grid.innerHTML = list.map(p => \`
    <article class="card">
      <span class="card-badge">\${p.cat === 'audio' ? 'صوتيات' : p.cat === 'wearables' ? 'قابلة للارتداء' : 'إكسسوارات'}</span>
      <h3>\${p.name}</h3>
      <p style="color:#94a3b8;font-size:0.9rem">\${p.desc}</p>
      <div class="card-price">$\${p.price}</div>
      <button onclick="addToCart(\${p.id})">أضف إلى السلة</button>
    </article>
  \`).join('');
}

window.addToCart = (id) => {
  const item = products.find(p => p.id === id);
  if (!item) return;
  cart.push(item);
  updateCart();
};

function updateCart() {
  cartCount.textContent = cart.length;
  cartTotal.textContent = '$' + cart.reduce((s, i) => s + i.price, 0);
  cartItems.innerHTML = cart.length === 0
    ? '<p style="color:#94a3b8">السلة فارغة حالياً.</p>'
    : cart.map((i, idx) => \`<div class="cart-item"><span>\${i.name}</span><span>$\${i.price} <button onclick="removeItem(\${idx})" style="background:none;border:none;color:#f87171;cursor:pointer">✕</button></span></div>\`).join('');
}

window.removeItem = (idx) => { cart.splice(idx, 1); updateCart(); };

document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProducts(btn.dataset.cat);
  });
});

document.getElementById('cart-btn').onclick = () => drawer.classList.remove('hidden');
document.getElementById('close-cart').onclick = () => drawer.classList.add('hidden');
document.getElementById('checkout-btn').onclick = () => {
  if (!cart.length) return alert('أضف منتجات للسلة أولاً');
  alert('تم تسجيل الطلب التجريبي بنجاح بإجمالي ' + cartTotal.textContent);
  cart = []; updateCart(); drawer.classList.add('hidden');
};

renderProducts();
updateCart();`
      }
    ]
  },
  {
    id: 'tpl-saas',
    title_ar: 'منصة SaaS وتحليلات',
    title_en: 'SaaS Analytics Platform',
    category: 'saas',
    description_ar: 'صفحة هبوط احترافية لمنصة سحابية مع إحصائيات وبطاقات خطط التسعير.',
    description_en: 'Professional cloud SaaS landing page with KPI cards and pricing tiers.',
    price: 0,
    thumbnail: './images/template-saas.jpg',
    author_name: 'إبداع تك | EBDaa Tech',
    files: [
      {
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>أورا ميتريكس | تحليلات الأعمال السحابية</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="nav">
    <strong>أورا ميتريكس</strong>
    <div class="links">
      <a href="#pricing">الأسعار</a>
      <button class="btn-sm" onclick="alert('مرحباً بك في أورا ميتريكس!')">ابدأ مجاناً</button>
    </div>
  </header>
  <main class="container">
    <section class="hero">
      <div>
        <h1>تحليلات موحدة لنمو فريقك بسرعة</h1>
        <p>تابع الإيرادات والمستخدمين النشطين ومعدل التحويل في لوحة واحدة فورية.</p>
        <div class="actions">
          <button class="btn-primary">تجربة مجانية 14 يوماً</button>
          <button class="btn-ghost">عرض توضيحي</button>
        </div>
      </div>
      <div class="kpi-panel">
        <div class="kpi"><span>الإيرادات الشهرية</span><strong>$248,450</strong><small>+28.4%</small></div>
        <div class="kpi"><span>العملاء النشطون</span><strong>42,810</strong><small>+14.2%</small></div>
        <div class="kpi"><span>معدل التحويل</span><strong>3.84%</strong><small>+1.1%</small></div>
      </div>
    </section>
    <section id="pricing" class="pricing">
      <h2>خطط مرنة تنمو معك</h2>
      <div class="plans">
        <div class="plan"><h3>البداية</h3><div class="price">$29<span>/شهر</span></div><ul><li>50 ألف حدث شهرياً</li><li>3 مقاعد للفريق</li><li>تقارير قياسية</li></ul><button class="btn-ghost full">اختر الخطة</button></div>
        <div class="plan featured"><h3>الاحترافية</h3><div class="price">$89<span>/شهر</span></div><ul><li>مليون حدث شهرياً</li><li>مقاعد غير محدودة</li><li>لوحات مخصصة وAPI</li></ul><button class="btn-primary full">ابدأ الآن</button></div>
        <div class="plan"><h3>المؤسسات</h3><div class="price">$249<span>/شهر</span></div><ul><li>أحداث غير محدودة</li><li>مدير حساب مخصص</li><li>SLA وأمان متقدم</li></ul><button class="btn-ghost full">تواصل معنا</button></div>
      </div>
    </section>
  </main>
</body>
</html>`
      },
      {
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Cairo', system-ui, sans-serif; background: #090b12; color: #f8fafc; }
.nav { display: flex; justify-content: space-between; align-items: center; padding: 1.2rem 6%; border-bottom: 1px solid #1e293b; }
.links { display: flex; gap: 1rem; align-items: center; }
.links a { color: #cbd5e1; text-decoration: none; }
.btn-sm, .btn-primary { background: linear-gradient(135deg, #2563eb, #7c3aed); color: #fff; border: none; padding: 0.65rem 1.3rem; border-radius: 9px; font-weight: 700; cursor: pointer; }
.btn-ghost { background: transparent; color: #e2e8f0; border: 1px solid #334155; padding: 0.65rem 1.3rem; border-radius: 9px; cursor: pointer; }
.full { width: 100%; margin-top: 1.2rem; }
.container { max-width: 1120px; margin: 0 auto; padding: 3rem 6%; }
.hero { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; align-items: center; margin-bottom: 4rem; }
.hero h1 { font-size: clamp(2rem, 4vw, 3rem); line-height: 1.25; margin-bottom: 1rem; }
.hero p { color: #94a3b8; margin-bottom: 1.6rem; }
.actions { display: flex; gap: 0.8rem; flex-wrap: wrap; }
.kpi-panel { background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 1.5rem; display: grid; gap: 1rem; }
.kpi { background: #0f172a; padding: 1rem; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; }
.kpi span { color: #94a3b8; }
.kpi strong { font-size: 1.35rem; }
.kpi small { color: #34d399; font-weight: 700; }
.pricing h2 { text-align: center; margin-bottom: 2rem; font-size: 1.9rem; }
.plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.25rem; }
.plan { background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 1.75rem; }
.plan.featured { border-color: #6366f1; box-shadow: 0 0 32px rgba(99,102,241,0.18); }
.price { font-size: 2.2rem; font-weight: 800; margin: 0.8rem 0; }
.price span { font-size: 0.9rem; color: #94a3b8; font-weight: 400; }
.plan ul { list-style: none; color: #cbd5e1; display: grid; gap: 0.5rem; }`
      }
    ]
  },
  {
    id: 'tpl-portfolio',
    title_ar: 'معرض أعمال مطور',
    title_en: 'Developer Portfolio',
    category: 'portfolio',
    description_ar: 'موقع شخصي أنيق للمبرمجين والمصممين لعرض المشاريع والمهارات والتواصل.',
    description_en: 'Sleek developer portfolio featuring projects, skills, and contact section.',
    price: 0,
    thumbnail: './images/template-portfolio.jpg',
    author_name: 'إبداع تك | EBDaa Tech',
    files: [
      {
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>مطور برمجيات | معرض الأعمال</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="wrap">
    <header class="head">
      <span class="badge">&lt;/&gt; متاح للمشاريع</span>
      <h1>أبني تطبيقات ويب سريعة وتجارب رقمية لا تُنسى</h1>
      <p>مهندس برمجيات متخصص في React وNode.js وقواعد البيانات السحابية.</p>
    </header>
    <section class="projects">
      <article class="proj"><h3>01 / نظام إدارة مهام ذكي</h3><p>واجهة عربية كاملة مع مزامنة فورية وتنبيهات.</p></article>
      <article class="proj"><h3>02 / متجر رقمي فائق السرعة</h3><p>أداء 99/100 وتكامل بوابات الدفع الإلكتروني.</p></article>
      <article class="proj"><h3>03 / لوحة تحليلات بيانات</h3><p>رسوم بيانية تفاعلية ومعالجة ملايين السجلات.</p></article>
    </section>
  </main>
</body>
</html>`
      },
      {
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Cairo', system-ui, sans-serif; background: #0c0f16; color: #f8fafc; padding: 3rem 6%; }
.wrap { max-width: 960px; margin: 0 auto; }
.badge { color: #60a5fa; font-family: monospace; font-size: 0.9rem; }
.head h1 { font-size: clamp(2rem, 4.5vw, 3.2rem); margin: 0.8rem 0; line-height: 1.3; }
.head p { color: #94a3b8; font-size: 1.1rem; padding-bottom: 2rem; border-bottom: 2px solid #2563eb; margin-bottom: 2rem; }
.projects { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.2rem; }
.proj { background: #141923; border: 1px solid #1f2937; padding: 1.5rem; border-radius: 14px; }
.proj h3 { margin-bottom: 0.5rem; color: #e2e8f0; }
.proj p { color: #94a3b8; font-size: 0.92rem; }`
      }
    ]
  },
  {
    id: 'tpl-python-starter',
    title_ar: 'مشروع Python وSQL',
    title_en: 'Python & SQL Starter',
    category: 'backend',
    description_ar: 'مشروع جاهز لتعلم وتشغيل أكواد Python وSQL وJavaScript وJSON داخل المحرر.',
    description_en: 'Multi-language sandbox starter with Python, SQL, JavaScript, and JSON.',
    price: 0,
    thumbnail: './images/hero-showcase.jpg',
    author_name: 'إبداع تك | EBDaa Tech',
    files: [
      {
        path: 'main.py',
        language: 'python',
        content: `def analyze_projects(projects):
    total = len(projects)
    completed = sum(1 for p in projects if p["status"] == "done")
    return {"total": total, "completed": completed, "progress": f"{(completed/total)*100:.1f}%"}

data = [
    {"name": "متجر إبداع", "status": "done"},
    {"name": "منصة التعليم", "status": "done"},
    {"name": "تطبيق المهام", "status": "active"},
]

print("مرحباً بك في إبداع تك | EBDaa Tech")
print("نتيجة التحليل:", analyze_projects(data))`
      },
      {
        path: 'schema.sql',
        language: 'sql',
        content: `CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL
);

INSERT INTO users (name, email) VALUES ('أحمد علي', 'ahmed@example.com');
INSERT INTO users (name, email) VALUES ('سارة محمد', 'sara@example.com');

SELECT * FROM users;`
      },
      {
        path: 'config.json',
        language: 'json',
        content: `{
  "platform": "EBDaa Tech",
  "arabicName": "إبداع تك",
  "version": "1.0.0",
  "features": ["editor", "ai-builder", "database", "hosting"]
}`
      }
    ]
  }
];
