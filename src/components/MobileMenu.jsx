import { useEffect } from 'react';
import { useLang } from '../i18n.js';
import { useAuth } from '../lib/AuthContext.jsx';

export default function MobileMenu({ isOpen, onClose, onLogin, onAccount }) {
  const { lang, setLang, t } = useLang();
  const { user, role, signOut } = useAuth();

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const handleNavClick = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="mobile-menu-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="mobile-menu-drawer">
        <div className="mobile-menu-header">
          <button className="mobile-menu-close" onClick={onClose} aria-label={t('qm_close')}>
            ✕
          </button>
        </div>
        <nav className="mobile-nav">
          <a href="#services" onClick={handleNavClick}>
            {t('nav_services')}
          </a>
          <a href="#how" onClick={handleNavClick}>
            {t('nav_how')}
          </a>
          <a href="#pros" onClick={handleNavClick}>
            {t('nav_pros')}
          </a>
          <a href="#join" onClick={handleNavClick}>
            {t('nav_join')}
          </a>

          {user ? (
            <>
              {role === 'customer' && (
                <a onClick={() => { onClose(); onAccount(); }}>{t('menu_my_requests')}</a>
              )}
              {role === 'provider' && <a href="/pro">{t('menu_pro_space')}</a>}
              {role === 'admin' && <a href="/admin">{t('menu_admin')}</a>}
              <a onClick={() => { onClose(); signOut(); }}>{t('menu_logout')}</a>
            </>
          ) : (
            <a onClick={() => { onClose(); onLogin(); }}>{t('menu_login')}</a>
          )}
        </nav>

        <div className="mobile-menu-bottom">
          <div className="lang-toggle" role="group" aria-label="Langue">
            <button
              className={lang === 'fr' ? 'active' : ''}
              onClick={() => setLang('fr')}
            >
              FR
            </button>
            <button
              className={lang === 'ar' ? 'active' : ''}
              onClick={() => setLang('ar')}
            >
              عربية
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
