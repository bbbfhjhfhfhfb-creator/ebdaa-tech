import { useState } from 'react';
import { X, LogIn, UserPlus } from 'lucide-react';
import { api, setToken } from '../lib/api';

export function AuthModal({ initialMode = 'login', lang = 'ar', onClose, onSuccess }) {
  const isAr = lang === 'ar';
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const data = await api(endpoint, {
        method: 'POST',
        body: mode === 'login' ? { email, password } : { name, email, password }
      });
      setToken(data.token);
      onSuccess(data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{mode === 'login' ? (isAr ? 'تسجيل الدخول إلى إبداع تك' : 'Sign in to EBDaa Tech') : (isAr ? 'إنشاء حساب جديد' : 'Create Account')}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <button type="button" className={`btn ${mode === 'login' ? 'btn-primary' : ''}`} style={{ flex: 1 }} onClick={() => { setMode('login'); setError(''); }}>
            <LogIn size={16} /> {isAr ? 'دخول' : 'Sign In'}
          </button>
          <button type="button" className={`btn ${mode === 'register' ? 'btn-primary' : ''}`} style={{ flex: 1 }} onClick={() => { setMode('register'); setError(''); }}>
            <UserPlus size={16} /> {isAr ? 'حساب جديد' : 'Register'}
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="field">
              <label>{isAr ? 'الاسم الكامل' : 'Full Name'}</label>
              <input className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder={isAr ? 'مثال: أحمد علي' : 'e.g. Ahmed Ali'} />
            </div>
          )}
          <div className="field">
            <label>{isAr ? 'البريد الإلكتروني' : 'Email Address'}</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" dir="ltr" />
          </div>
          <div className="field">
            <label>{isAr ? 'كلمة المرور' : 'Password'}</label>
            <input className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" dir="ltr" />
          </div>
          {mode === 'register' && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-soft)', margin: '0 0 1rem' }}>
              {isAr ? 'أول حساب يتم إنشاؤه يحصل تلقائياً على صلاحية مشرف النظام لإدارة المنصة.' : 'The first registered account automatically receives admin privileges.'}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? (isAr ? 'جارٍ المعالجة...' : 'Please wait...') : mode === 'login' ? (isAr ? 'دخول' : 'Sign In') : (isAr ? 'إنشاء الحساب' : 'Create Account')}
          </button>
        </form>
      </div>
    </div>
  );
}
