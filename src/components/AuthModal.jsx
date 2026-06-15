import { useEffect, useState } from 'react';
import { useLang } from '../i18n.js';
import { supabase } from '../lib/supabase.js';

export default function AuthModal({ onClose, initialMode = 'login' }) {
  const { t } = useLang();
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState('customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const switchMode = (m) => {
    setMode(m);
    setError('');
    setInfo('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setError(t('auth_err_login'));
        setBusy(false);
        return;
      }
      onClose(); // AuthContext picks up the session
    } else {
      if (fullName.trim().length < 2) {
        setError(t('auth_err_name'));
        setBusy(false);
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { role, full_name: fullName.trim() } },
      });
      if (error) {
        setError(error.message);
        setBusy(false);
        return;
      }
      if (data.session) {
        onClose();
      } else {
        setInfo(t('auth_confirm_email'));
        setMode('login');
        setBusy(false);
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-auth" role="dialog" aria-modal="true" aria-label={t('auth_title')} data-lenis-prevent>
        <div className="modal-head">
          <h3>{mode === 'login' ? t('auth_login_title') : t('auth_signup_title')}</h3>
          <button className="modal-close" onClick={onClose} aria-label={t('qm_close')}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="auth-tabs" role="tablist">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>
              {t('auth_tab_login')}
            </button>
            <button className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>
              {t('auth_tab_signup')}
            </button>
          </div>

          <form onSubmit={submit}>
            {mode === 'signup' && (
              <>
                <div className="form-group">
                  <label>{t('auth_role')}</label>
                  <div className="opt-grid auth-roles">
                    <button
                      type="button"
                      className={`opt-card ${role === 'customer' ? 'selected' : ''}`}
                      onClick={() => setRole('customer')}
                    >
                      {t('auth_role_customer')}
                    </button>
                    <button
                      type="button"
                      className={`opt-card ${role === 'provider' ? 'selected' : ''}`}
                      onClick={() => setRole('provider')}
                    >
                      {t('auth_role_provider')}
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="auth-name">{t('auth_name')}</label>
                  <input
                    id="auth-name"
                    className="form-control"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </>
            )}
            <div className="form-group">
              <label htmlFor="auth-email">{t('auth_email')}</label>
              <input
                id="auth-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="auth-password">{t('auth_password')}</label>
              <input
                id="auth-password"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={6}
                required
              />
            </div>

            {error && <p className="error-msg">{error}</p>}
            {info && <p className="info-msg">{info}</p>}

            <button className="btn btn-primary btn-full" disabled={busy}>
              {busy ? '…' : mode === 'login' ? t('auth_login_btn') : t('auth_signup_btn')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
