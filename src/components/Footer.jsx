import { useState } from 'react';
import { useLang } from '../i18n.js';
import { useData } from '../lib/DataContext.jsx';
import { Share2, Mail, Phone } from 'lucide-react';

export default function Footer() {
  const { lang, t } = useLang();
  const { categories } = useData();
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo">
            <span className="logo-mark">K</span>
            <span>Khidmaty</span>
            <span className="ar-name">خدمتي</span>
          </div>
          <p>{t('footer_about')}</p>
          <div className="footer-social">
            <a href="#" aria-label="Facebook">
              <Share2 size={20} />
            </a>
            <a href="#" aria-label="Instagram">
              <Mail size={20} />
            </a>
            <a href="#" aria-label="WhatsApp">
              <Phone size={20} />
            </a>
          </div>
        </div>

        <div>
          <h4>{t('footer_services')}</h4>
          <ul>
            {categories.slice(0, 5).map((c) => (
              <li key={c.id}>
                <a href="#services">{c[lang]}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>{t('footer_company')}</h4>
          <ul>
            <li><a href="#top">{t('footer_company_about')}</a></li>
            <li><a href="#join">{t('footer_company_join')}</a></li>
            <li><a href="#top">{t('footer_company_press')}</a></li>
            <li><a href="#top">{t('footer_company_careers')}</a></li>
          </ul>
        </div>
        <div>
          <h4>{t('footer_help')}</h4>
          <ul>
            <li><a href="#top">{t('footer_help_contact')}</a></li>
            <li><a href="#testimonials">{t('footer_help_faq')}</a></li>
            <li><a href="#top">{t('footer_help_terms')}</a></li>
            <li><a href="#top">{t('footer_help_privacy')}</a></li>
          </ul>
        </div>

        <div className="footer-newsletter">
          <span>{t('footer_newsletter')}</span>
          <form onSubmit={handleNewsletterSubmit}>
            <input
              type="email"
              placeholder={t('footer_newsletter_ph')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-amber btn-sm">
              {t('footer_newsletter_btn')}
            </button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <span>© {new Date().getFullYear()} Khidmaty. {t('footer_rights_suffix')}</span>
          <span>{t('footer_made')}</span>
        </div>
      </div>
    </footer>
  );
}
