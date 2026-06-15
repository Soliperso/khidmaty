import { useState, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../i18n.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { Menu } from 'lucide-react';
import MobileMenu from './MobileMenu.jsx';
import useMagnetic from '../hooks/useMagnetic.js';

gsap.registerPlugin(ScrollTrigger);

export default function Header({ onRequest, onLogin, onAccount }) {
  const { lang, setLang, t } = useLang();
  const { user, role, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const magnetRef = useMagnetic();

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e) => {
      if (!e.target.closest('.user-menu')) setMenuOpen(false);
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, [menuOpen]);

  useEffect(() => {
    ScrollTrigger.create({
      trigger: 'body',
      start: '80px top',
      onEnter: () =>
        gsap.to('.header', {
          background: 'rgba(6,46,34,.97)',
          boxShadow: '0 4px 40px rgba(0,0,0,.3)',
          duration: 0.4,
        }),
      onLeaveBack: () =>
        gsap.to('.header', {
          background: 'rgba(6,46,34,.85)',
          boxShadow: 'none',
          duration: 0.4,
        }),
    });
    return () => ScrollTrigger.killAll();
  }, []);

  return (
    <header className="header">
      <div className="container header-inner">
        <a href="#" className="logo" aria-label="Khidmaty">
          <span className="logo-mark">K</span>
          <span>
            Khidmaty <span className="ar-name">خدمتي</span>
          </span>
        </a>
        <nav className="nav" aria-label="Navigation principale">
          <a href="#services">{t('nav_services')}</a>
          <a href="#how">{t('nav_how')}</a>
          <a href="#pros">{t('nav_pros')}</a>
          <a href="#join">{t('nav_join')}</a>
        </nav>
        <div className="header-actions">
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
          <button ref={magnetRef} className="btn btn-primary btn-sm" onClick={onRequest}>
            {t('btn_request')}
          </button>
          {user ? (
            <div className="user-menu">
              <button
                className="user-menu-btn"
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="true"
                aria-expanded={menuOpen}
                aria-label={t('menu_account')}
              >
                <span className="user-avatar">{(user.email || '?')[0].toUpperCase()}</span>
              </button>
              {menuOpen && (
                <div className="user-menu-dropdown">
                  <div className="user-menu-email">{user.email}</div>
                  {role === 'customer' && (
                    <button onClick={() => { setMenuOpen(false); onAccount(); }}>
                      {t('menu_my_requests')}
                    </button>
                  )}
                  {role === 'provider' && <a href="/pro">{t('menu_pro_space')}</a>}
                  {role === 'admin' && <a href="/admin">{t('menu_admin')}</a>}
                  <button className="user-menu-logout" onClick={() => { setMenuOpen(false); signOut(); }}>
                    {t('menu_logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn btn-ghost btn-sm header-login" onClick={onLogin}>
              {t('menu_login')}
            </button>
          )}
          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onLogin={onLogin}
        onAccount={onAccount}
      />
    </header>
  );
}
