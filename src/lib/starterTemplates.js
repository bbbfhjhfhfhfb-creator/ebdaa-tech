export const STARTER_TEMPLATES = [
  {
    id: 'tpl-blank',
    title_ar: 'مشروع ويب فارغ',
    title_en: 'Blank Web Project',
    files: [
      {
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>إبداع تك | مشروعي</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="box">
    <span class="tag">&lt;/&gt; EBDaa Tech</span>
    <h1>مرحباً بك في محرر إبداع تك</h1>
    <p>عدّل ملفات HTML وCSS وJavaScript وستظهر التغييرات فوراً.</p>
    <button id="btn">اضغط للتجربة</button>
  </main>
  <script src="script.js"></script>
</body>
</html>`
      },
      {
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: 'Cairo', system-ui, sans-serif;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #070a12;
  color: #f8fafc;
}
.box {
  text-align: center;
  padding: 2.5rem;
  border-radius: 16px;
  background: #111827;
  border: 1px solid #1f293d;
  max-width: 480px;
}
.tag { color: #60a5fa; font-family: monospace; font-weight: 700; }
h1 { margin: 0.75rem 0; font-size: 1.8rem; }
p { color: #94a3b8; margin-bottom: 1.5rem; }
button {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
}`
      },
      {
        path: 'script.js',
        language: 'javascript',
        content: `const btn = document.getElementById('btn');
let count = 0;

btn?.addEventListener('click', () => {
  count++;
  btn.textContent = \`تم الضغط \${count} مرة\`;
  console.log('Button clicked:', count);
});`
      }
    ]
  },
  {
    id: 'tpl-ecommerce',
    title_ar: 'متجر إلكتروني فاخر',
    title_en: 'Luxury Tech Store',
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
    <button id="cart-btn" class="cart-btn">السلة (<span id="cart-count">0</span>)</button>
  </header>
  <section class="hero">
    <h1>تقنية صوت وأداء بلا حدود</h1>
    <p>اكتشف مجموعة الأجهزة الذكية بتصميم عصري متجاوب.</p>
  </section>
  <main id="product-grid" class="grid"></main>
  <aside id="cart-drawer" class="drawer hidden">
    <div class="drawer-head"><h3>سلة التسوق</h3><button id="close-cart">✕</button></div>
    <div id="cart-items" class="drawer-body"></div>
    <div class="drawer-foot">الإجمالي: <strong id="cart-total">$0</strong></div>
  </aside>
  <script src="script.js"></script>
</body>
</html>`
      },
      {
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Cairo', system-ui, sans-serif; background: #0a0d14; color: #f1f5f9; }
.navbar { display: flex; justify-content: space-between; align-items: center; padding: 1rem 5%; border-bottom: 1px solid #1e293b; }
.brand { font-size: 1.25rem; font-weight: 800; color: #60a5fa; }
.cart-btn { background: #2563eb; color: #fff; border: none; padding: 0.45rem 1rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
.hero { text-align: center; padding: 3rem 5%; }
.hero p { color: #94a3b8; margin-top: 0.5rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; padding: 1rem 5% 3rem; max-width: 1000px; margin: 0 auto; }
.card { background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 1.2rem; display: grid; gap: 0.5rem; }
.card button { background: linear-gradient(135deg, #2563eb, #7c3aed); color: #fff; border: none; padding: 0.55rem; border-radius: 8px; cursor: pointer; font-weight: 700; }
.drawer { position: fixed; top: 0; left: 0; width: min(320px, 100%); height: 100%; background: #0f172a; border-right: 1px solid #1e293b; padding: 1.2rem; display: flex; flex-direction: column; }
.drawer.hidden { display: none; }
.drawer-head { display: flex; justify-content: space-between; border-bottom: 1px solid #1e293b; padding-bottom: 0.75rem; }
.drawer-head button { background: none; border: none; color: #fff; cursor: pointer; font-size: 1.1rem; }
.drawer-body { flex: 1; overflow-y: auto; padding: 1rem 0; display: grid; gap: 0.5rem; align-content: start; }
.drawer-foot { border-top: 1px solid #1e293b; padding-top: 0.75rem; }`
      },
      {
        path: 'script.js',
        language: 'javascript',
        content: `const products = [
  { id: 1, name: 'سماعة أيرو برو', price: 229 },
  { id: 2, name: 'ساعة كرونو الذكية', price: 389 },
  { id: 3, name: 'مكبر صوت أوربيت', price: 499 }
];
const cart = [];
const grid = document.getElementById('product-grid');
grid.innerHTML = products.map(p => \`<article class="card"><h3>\${p.name}</h3><strong>$\${p.price}</strong><button onclick="add(\${p.id})">أضف للسلة</button></article>\`).join('');
window.add = (id) => {
  const item = products.find(p => p.id === id);
  cart.push(item);
  document.getElementById('cart-count').textContent = cart.length;
  document.getElementById('cart-total').textContent = '$' + cart.reduce((s, i) => s + i.price, 0);
  document.getElementById('cart-items').innerHTML = cart.map(i => \`<div>\${i.name} - $\${i.price}</div>\`).join('');
  console.log('Added to cart:', item.name);
};
document.getElementById('cart-btn').onclick = () => document.getElementById('cart-drawer').classList.remove('hidden');
document.getElementById('close-cart').onclick = () => document.getElementById('cart-drawer').classList.add('hidden');`
      }
    ]
  },
  {
    id: 'tpl-portfolio',
    title_ar: 'معرض أعمال مطور',
    title_en: 'Developer Portfolio',
    files: [
      {
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>معرض الأعمال</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="wrap">
    <span class="badge">&lt;/&gt; متاح للمشاريع</span>
    <h1>أبني تطبيقات ويب سريعة وتجارب رقمية مميزة</h1>
    <div class="projects">
      <article class="proj"><h3>01 / نظام إدارة مهام</h3><p>واجهة عربية كاملة وتصميم متجاوب.</p></article>
      <article class="proj"><h3>02 / متجر رقمي سريع</h3><p>أداء عالٍ وتجربة مستخدم سلسة.</p></article>
      <article class="proj"><h3>03 / لوحة تحليلات</h3><p>رسوم بيانية تفاعلية.</p></article>
    </div>
  </main>
</body>
</html>`
      },
      {
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Cairo', system-ui, sans-serif; background: #0c0f16; color: #f8fafc; padding: 3rem 6%; }
.wrap { max-width: 900px; margin: 0 auto; }
.badge { color: #60a5fa; font-family: monospace; }
h1 { font-size: clamp(1.8rem, 4vw, 2.8rem); margin: 0.75rem 0 1.8rem; border-bottom: 2px solid #2563eb; padding-bottom: 1.2rem; }
.projects { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
.proj { background: #141923; border: 1px solid #1f2937; padding: 1.4rem; border-radius: 12px; }
.proj p { color: #94a3b8; margin-top: 0.4rem; }`
      }
    ]
  }
];
