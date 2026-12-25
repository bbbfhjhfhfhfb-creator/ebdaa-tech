import { useState, useMemo } from 'react';
import { Monitor, Tablet, Smartphone, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { buildPreviewHtml } from '../lib/formatAndPreview';

export function PreviewTestView({ project, files, lang, onToast }) {
  const isAr = lang === 'ar';
  const [device, setDevice] = useState('desktop');
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);

  const previewHtml = useMemo(() => buildPreviewHtml(files), [files]);
  const widthMap = { desktop: '100%', tablet: '768px', mobile: '390px' };

  const runScan = async () => {
    if (!project) return;
    setScanning(true);
    try {
      const res = await api(`/api/projects/${project.id}/scan`, { method: 'POST' });
      setScanResult(res);
      onToast(isAr ? 'تم فحص الأمان والأداء والروابط بنجاح' : 'Project scan completed');
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setScanning(false);
    }
  };

  if (!project) {
    return (
      <div className="content-wrap">
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>{isAr ? 'افتح مشروعاً أولاً لمعاينته واختبار تجاوبه وأمانه.' : 'Open a project first to preview and scan it.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? `معاينة واختبار: ${project.name}` : `Preview & Diagnostics: ${project.name}`}</h1>
          <p>{isAr ? 'اختبار تجاوب الشاشات، سرعة التحميل التقديرية، الروابط المعطلة، النماذج، والأمان الأساسي.' : 'Test responsive breakpoints, estimated speed, broken links, forms, and basic security.'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button className={`btn btn-sm ${device === 'desktop' ? 'btn-primary' : ''}`} onClick={() => setDevice('desktop')}><Monitor size={15} /> Desktop</button>
          <button className={`btn btn-sm ${device === 'tablet' ? 'btn-primary' : ''}`} onClick={() => setDevice('tablet')}><Tablet size={15} /> Tablet</button>
          <button className={`btn btn-sm ${device === 'mobile' ? 'btn-primary' : ''}`} onClick={() => setDevice('mobile')}><Smartphone size={15} /> Mobile</button>
          <button className="btn btn-primary btn-sm" onClick={runScan} disabled={scanning}>
            <RefreshCw size={14} /> {scanning ? (isAr ? 'جارٍ الفحص...' : 'Scanning...') : (isAr ? 'تشغيل الفحص الشامل' : 'Run Full Scan')}
          </button>
        </div>
      </div>

      {scanResult && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="grid-4" style={{ marginBottom: scanResult.findings.length || scanResult.brokenLinks.length ? '1rem' : 0 }}>
            <div><strong style={{ fontSize: '1.3rem' }}>{scanResult.fileCount}</strong><div className="stat-label">{isAr ? 'ملفات مفحوصة' : 'Files'}</div></div>
            <div><strong style={{ fontSize: '1.3rem' }}>{(scanResult.totalBytes / 1024).toFixed(1)} KB</strong><div className="stat-label">{isAr ? 'حجم المشروع' : 'Bundle Size'}</div></div>
            <div><strong style={{ fontSize: '1.3rem' }}>{scanResult.estimatedLoadMs} ms</strong><div className="stat-label">{isAr ? 'سرعة تقديرية' : 'Est. Load'}</div></div>
            <div><strong style={{ fontSize: '1.3rem' }}>{scanResult.formCount}</strong><div className="stat-label">{isAr ? 'نماذج مكتشفة' : 'Forms'}</div></div>
          </div>

          {scanResult.findings.length === 0 && scanResult.brokenLinks.length === 0 ? (
            <div className="alert alert-success" style={{ marginBottom: 0 }}>
              <CheckCircle2 size={18} /> {isAr ? 'ممتاز! لم يتم العثور على ثغرات واضحة أو روابط معطلة.' : 'No obvious security issues or broken links found.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {scanResult.findings.map((f, i) => (
                <div key={i} className={`alert ${f.severity === 'high' ? 'alert-error' : 'alert-warn'}`} style={{ marginBottom: 0 }}>
                  <ShieldAlert size={16} />
                  <span><strong>[{f.severity.toUpperCase()}] {f.file}:</strong> {f.message}</span>
                </div>
              ))}
              {scanResult.brokenLinks.map((b, i) => (
                <div key={`l${i}`} className="alert alert-warn" style={{ marginBottom: 0 }}>
                  <span><strong>{isAr ? 'رابط غير موجود' : 'Broken link'}:</strong> {b.file} → <code>{b.link}</code></span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="card" style={{ display: 'flex', justifyContent: 'center', padding: '1rem', background: '#090d16' }}>
        <iframe
          title="Responsive Preview"
          sandbox="allow-scripts allow-modals allow-forms"
          srcDoc={previewHtml}
          style={{ width: widthMap[device], maxWidth: '100%', height: '620px', border: '1px solid #334155', borderRadius: 12, background: '#fff', transition: 'width 0.25s ease' }}
        />
      </div>
    </div>
  );
}
