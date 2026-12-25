import { useState, useEffect, useCallback } from 'react';
import { Database, Plus, Play, Trash2, Download, Table2 } from 'lucide-react';
import { api } from '../lib/api';

export function DatabasesView({ user, lang, onToast, onRequireAuth }) {
  const isAr = lang === 'ar';
  const [dbs, setDbs] = useState([]);
  const [activeDb, setActiveDb] = useState(null);
  const [tables, setTables] = useState([]);
  const [newName, setNewName] = useState('');
  const [engine, setEngine] = useState('sqlite');
  const [sql, setSql] = useState('SELECT * FROM users;');
  const [queryOut, setQueryOut] = useState(null);

  const loadDbs = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api('/api/databases');
      setDbs(res.databases);
      if (!activeDb && res.databases.length) setActiveDb(res.databases[0]);
    } catch (err) {
      onToast(err.message, 'error');
    }
  }, [user, activeDb, onToast]);

  const loadTables = useCallback(async (id) => {
    try {
      const res = await api(`/api/databases/${id}/tables`);
      setTables(res.tables || []);
      if (res.note) onToast(res.note);
    } catch (err) {
      onToast(err.message, 'error');
    }
  }, [onToast]);

  useEffect(() => { loadDbs(); }, [loadDbs]);
  useEffect(() => { if (activeDb) loadTables(activeDb.id); }, [activeDb, loadTables]);

  if (!user) {
    return (
      <div className="content-wrap">
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <Database size={40} style={{ color: 'var(--primary-hover)', marginBottom: '0.7rem' }} />
          <h2>{isAr ? 'سجّل دخولك لإدارة قواعد البيانات' : 'Sign in to manage databases'}</h2>
          <button className="btn btn-primary" onClick={onRequireAuth}>{isAr ? 'تسجيل الدخول' : 'Sign In'}</button>
        </div>
      </div>
    );
  }

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const res = await api('/api/databases', { method: 'POST', body: { name: newName, engine } });
      setNewName('');
      setDbs((prev) => [res.database, ...prev]);
      setActiveDb(res.database);
      onToast(isAr ? 'تم إنشاء قاعدة البيانات' : 'Database created');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleRunSql = async () => {
    if (!activeDb) return;
    try {
      const res = await api(`/api/databases/${activeDb.id}/query`, { method: 'POST', body: { sql } });
      setQueryOut(res.results);
      loadTables(activeDb.id);
      onToast(isAr ? 'تم تنفيذ الاستعلام بنجاح' : 'Query executed');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleExport = async (dbItem) => {
    try {
      const res = await api(`/api/databases/${dbItem.id}/export`);
      const blob = new Blob([res.sql], { type: 'text/sql' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = res.filename;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(isAr ? 'حذف قاعدة البيانات نهائياً؟' : 'Delete database permanently?')) return;
    await api(`/api/databases/${id}`, { method: 'DELETE' });
    setDbs((prev) => prev.filter((x) => x.id !== id));
    if (activeDb?.id === id) { setActiveDb(null); setTables([]); }
    onToast(isAr ? 'تم حذف قاعدة البيانات' : 'Database deleted');
  };

  return (
    <div className="content-wrap">
      <div className="page-head">
        <div>
          <h1>{isAr ? 'إدارة قواعد البيانات' : 'Database Studio'}</h1>
          <p>{isAr ? 'دعم فعلي لـ SQLite (إنشاء جداول، تعديل، حذف، نسخ احتياطي SQL) مع تهيئة اتصال MySQL وPostgreSQL.' : 'Real SQLite workbench with visual table browser, SQL runner, and backup export.'}</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'end' }}>
          <div className="field" style={{ marginBottom: 0, flex: '1 1 220px' }}>
            <label>{isAr ? 'اسم قاعدة البيانات' : 'Database Name'}</label>
            <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="store_db" dir="ltr" required />
          </div>
          <div className="field" style={{ marginBottom: 0, width: 170 }}>
            <label>{isAr ? 'المحرك' : 'Engine'}</label>
            <select className="select" value={engine} onChange={(e) => setEngine(e.target.value)}>
              <option value="sqlite">SQLite (محلي فعلي)</option>
              <option value="postgresql">PostgreSQL (تهيئة)</option>
              <option value="mysql">MySQL (تهيئة)</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary"><Plus size={16} /> {isAr ? 'إنشاء' : 'Create'}</button>
        </form>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(240px, 0.9fr) 2.1fr' }}>
        <div className="card">
          <h3 style={{ margin: '0 0 0.75rem' }}>{isAr ? 'قواعد بياناتك' : 'Your Databases'}</h3>
          {dbs.length === 0 ? <p style={{ color: 'var(--text-soft)' }}>{isAr ? 'لا توجد قواعد بيانات بعد.' : 'No databases yet.'}</p> : dbs.map((d) => (
            <div key={d.id} className={`ide-file-row ${activeDb?.id === d.id ? 'active' : ''}`} style={{ padding: '0.6rem', marginBottom: 6, border: '1px solid var(--border)' }} onClick={() => setActiveDb(d)}>
              <div>
                <div style={{ fontWeight: 700 }}>{d.name}</div>
                <span className="badge badge-blue">{d.engine.toUpperCase()}</span>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {d.engine === 'sqlite' && <button className="btn btn-ghost btn-icon" onClick={(e) => { e.stopPropagation(); handleExport(d); }}><Download size={14} /></button>}
                <button className="btn btn-ghost btn-icon" style={{ color: '#f87171' }} onClick={(e) => { e.stopPropagation(); handleDelete(d.id); }}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          {!activeDb ? (
            <p style={{ color: 'var(--text-soft)' }}>{isAr ? 'اختر قاعدة بيانات من القائمة.' : 'Select a database.'}</p>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0 }}>{activeDb.name} <span className="badge badge-violet">{activeDb.engine.toUpperCase()}</span></h3>
                <button className="btn btn-primary btn-sm" onClick={handleRunSql}><Play size={14} /> {isAr ? 'تنفيذ SQL' : 'Run SQL'}</button>
              </div>
              <textarea className="textarea mono" dir="ltr" value={sql} onChange={(e) => setSql(e.target.value)} style={{ minHeight: 110, marginBottom: '1rem', fontSize: '0.84rem' }} />

              {queryOut && (
                <div style={{ marginBottom: '1rem' }}>
                  {queryOut.map((r, i) => (
                    <div key={i} className="alert alert-info" style={{ flexDirection: 'column', overflowX: 'auto' }}>
                      <code className="mono" style={{ fontSize: '0.8rem' }}>{r.sql}</code>
                      {r.type === 'exec' ? (
                        <span>{isAr ? `تم التنفيذ. الصفوف المتأثرة: ${r.changes}` : `Executed. Rows affected: ${r.changes}`}</span>
                      ) : (
                        <div className="table-wrap" style={{ width: '100%' }}>
                          <table>
                            <thead><tr>{r.rows[0] ? Object.keys(r.rows[0]).map((k) => <th key={k}>{k}</th>) : <th>Empty</th>}</tr></thead>
                            <tbody>{r.rows.map((row, ri) => <tr key={ri}>{Object.values(row).map((v, vi) => <td key={vi}>{String(v ?? 'NULL')}</td>)}</tr>)}</tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: '0.75rem 0' }}><Table2 size={16} /> {isAr ? 'الجداول الحالية' : 'Tables'} ({tables.length})</h4>
              {tables.map((t) => (
                <div key={t.name} style={{ marginBottom: '0.75rem', border: '1px solid var(--border)', borderRadius: 10, padding: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <strong className="mono">{t.name}</strong>
                    <span className="badge badge-green">{t.rows.length} {isAr ? 'سجل' : 'rows'}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }} className="mono">
                    {t.columns.map((c) => `${c.name} (${c.type})`).join(' · ')}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
