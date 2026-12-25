import JSZip from 'jszip';

export function detectLanguage(filename = '') {
  const ext = filename.split('.').pop()?.toLowerCase();
  const map = {
    html: 'html', htm: 'html',
    css: 'css',
    js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
    ts: 'typescript', tsx: 'typescript',
    py: 'python',
    php: 'php',
    java: 'java',
    c: 'c', h: 'c',
    cpp: 'cpp', cc: 'cpp', cxx: 'cpp', hpp: 'cpp',
    sql: 'sql',
    json: 'json',
    xml: 'xml', svg: 'xml'
  };
  return map[ext] || 'text';
}

export function buildPreviewHtml(files = []) {
  const htmlFile = files.find((f) => f.path === 'index.html') || files.find((f) => f.language === 'html');
  if (!htmlFile) {
    return `<!DOCTYPE html><html lang="ar" dir="rtl"><body style="font-family:system-ui;background:#0f172a;color:#e2e8f0;padding:2rem;text-align:center"><h2>لا يوجد ملف index.html في هذا المشروع</h2><p>أنشئ ملف HTML لمعاينة الموقع مباشرة، أو اضغط "تشغيل الكود" لتشغيل ملفات Python / JS / C++ / SQL.</p></body></html>`;
  }
  let html = htmlFile.content || '';
  const cssContent = files.filter((f) => f.language === 'css').map((f) => f.content).join('\n');
  const jsContent = files.filter((f) => f.language === 'javascript').map((f) => f.content).join('\n');

  const consoleBridge = `<script>
  (function(){
    const send = (level, args) => {
      try {
        parent.postMessage({ type: 'ebdaa-console', level, text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }, '*');
      } catch(e) {}
    };
    ['log','info','warn','error'].forEach(l => {
      const orig = console[l];
      console[l] = function(...args){ send(l, args); orig && orig.apply(console, args); };
    });
    window.addEventListener('error', (e) => send('error', [e.message + ' (line ' + e.lineno + ')']));
  })();
  </script>`;

  // Strip local stylesheet/script tags that we inline directly so sandboxed srcDoc works seamlessly
  html = html.replace(/<link[^>]+href=["'](?!https?:)[^"']+\.css["'][^>]*>/gi, '');
  html = html.replace(/<script[^>]+src=["'](?!https?:)[^"']+\.js["'][^>]*><\/script>/gi, '');

  const styleTag = cssContent ? `<style>\n${cssContent}\n</style>` : '';
  const scriptTag = jsContent ? `<script>\n${jsContent}\n</script>` : '';

  if (/<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, `${styleTag}\n${consoleBridge}\n</head>`);
  } else {
    html = `${styleTag}\n${consoleBridge}\n${html}`;
  }
  if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, `${scriptTag}\n</body>`);
  } else {
    html = `${html}\n${scriptTag}`;
  }
  return html;
}

export function formatCodeBasic(code = '', language = '') {
  if (language === 'json') {
    try {
      return JSON.stringify(JSON.parse(code), null, 2);
    } catch {
      return code;
    }
  }
  if (language === 'html' || language === 'xml') {
    let indent = 0;
    return code
      .replace(/>\s*</g, '>\n<')
      .split('\n')
      .map((raw) => {
        const line = raw.trim();
        if (!line) return '';
        if (/^<\//.test(line)) indent = Math.max(0, indent - 1);
        const out = '  '.repeat(indent) + line;
        if (/^<[a-zA-Z][^>]*[^/]>$/.test(line) && !/^<(meta|link|img|br|hr|input|!doctype)/i.test(line) && !/<\/[^>]+>$/.test(line)) {
          indent++;
        }
        return out;
      })
      .join('\n');
  }
  // Basic brace-based indentation for CSS/JS/TS/PHP/Java/C/C++
  let indent = 0;
  return code
    .split('\n')
    .map((raw) => {
      const line = raw.trim();
      if (!line) return '';
      if (/^[}\])]/.test(line)) indent = Math.max(0, indent - 1);
      const out = '  '.repeat(indent) + line;
      if (/[{([]$/.test(line) && !/[}\])]$/.test(line)) indent++;
      return out;
    })
    .join('\n');
}

export async function exportProjectZip(projectName, files) {
  const zip = new JSZip();
  for (const f of files) {
    zip.file(f.path, f.content || '');
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(projectName || 'ebdaa-project').replace(/\s+/g, '-')}.zip`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export async function importProjectZip(file) {
  const zip = await JSZip.loadAsync(file);
  const extracted = [];
  for (const [relativePath, entry] of Object.entries(zip.files)) {
    if (entry.dir || relativePath.startsWith('__MACOSX') || relativePath.includes('node_modules/')) continue;
    const content = await entry.async('string');
    extracted.push({
      path: relativePath.replace(/^[^/]+\//, (m) => (Object.keys(zip.files).every((k) => k.startsWith(m)) ? '' : m)),
      language: detectLanguage(relativePath),
      content
    });
  }
  return extracted;
}
