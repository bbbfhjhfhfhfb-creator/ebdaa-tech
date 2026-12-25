# إبداع تك | EBDaa Tech

منصة عربية متكاملة لتطوير المواقع والتطبيقات تجمع بين محرر الأكواد (CodeMirror 6)، تشغيل متعدد اللغات، المحرر المرئي بالسحب والإفلات، مساعد الذكاء الاصطناعي، إدارة قواعد البيانات (SQLite)، وربط GitHub Pages وFirebase Firestore.

## المزايا الرئيسية
- **محرر أكواد احترافي**: تلوين وإكمال تلقائي لـ 12 لغة وتنسيقاً (HTML, CSS, JS, TS, Python, PHP, Java, C, C++, SQL, JSON, XML) مع تبويبات متعددة، تقسيم شاشة للمعاينة المباشرة، بحث/استبدال، وتنسيق تلقائي.
- **تشغيل فعلي على الخادم**: `node`, `python3`, `php`, `javac/java`, `gcc`, `g++`, `sqlite3` (in-memory), وفحص `JSON`/`XML`.
- **المحرر المرئي بالسحب والإفلات**: إنشاء أقسام الصفحة وتصديرها مباشرة إلى `index.html` و`style.css`.
- **صانع المواقع الذكي (AI)**: يدعم Gemini أو OpenAI بمفتاح API من صفحة الإعدادات، مع محرك محلي شفاف عند عدم توفر مفتاح.
- **إدارة قواعد البيانات**: إنشاء قواعد بيانات SQLite فعلية واستعراض الجداول وتنفيذ استعلامات SQL وتصدير نسخ `.sql`.
- **إدارة المشاريع والاستضافة**: CRUD كامل، استيراد/تصدير ZIP، سجل الإصدارات، فحص أمني وروابط، نشر معاينة محلية أو GitHub Pages حقيقي، ومزامنة Firebase Firestore.

## التشغيل المحلي (مع الخادم الكامل)
```bash
npm install
npm run build
npm run server
```
ثم افتح: `http://localhost:3001`

## ربط Firebase (Firestore + Hosting)
1. أنشئ مشروعاً في [Firebase Console](https://console.firebase.google.com/) وفعّل **Firestore Database**.
2. انسخ إعدادات `firebaseConfig` بصيغة JSON والصقها داخل صفحة **الإعدادات والربط** في المنصة (أو أضفها إلى ملف `.env` اعتماداً على `.env.example`).
3. لنشر الواجهة على Firebase Hosting:
```bash
npm run build
firebase deploy
```
