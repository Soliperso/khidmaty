import { useEffect } from 'react';
import { useLang } from '../i18n.js';
import { useData } from '../lib/DataContext.jsx';
import { avatarColor, initials } from '../data.js';

export default function ProfileModal({ pro, onClose, onQuote }) {
  const { lang, t } = useLang();
  const { wilayas } = useData();

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const wilayaName = wilayas.find((w) => w.id === pro.wilaya)?.[lang] ?? pro.wilaya;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={pro.name} data-lenis-prevent>
        <div className="modal-head">
          <h3>{pro.name}</h3>
          <button className="modal-close" onClick={onClose} aria-label="✕">
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="profile-head">
            {pro.avatar ? (
              <img className="avatar avatar-img" src={pro.avatar} alt={pro.name} />
            ) : (
              <span className="avatar" style={{ background: avatarColor(pro.id) }}>
                {initials(pro.name)}
              </span>
            )}
            <div>
              <div className="pro-name">{pro.name}</div>
              <div className="pro-job">
                {pro.job[lang]} · {wilayaName}
              </div>
              {pro.verified && (
                <span className="badge-verified mt-sm">
                  <span className="check-ico">✓</span> {t('verified')}
                </span>
              )}
            </div>
          </div>

          <div className="profile-stats">
            <div className="pstat">
              <div className="v">★ {pro.rating.toFixed(1)}</div>
              <div className="k">{t('pm_rating')}</div>
            </div>
            <div className="pstat">
              <div className="v">{pro.jobs}</div>
              <div className="k">{t('pm_missions')}</div>
            </div>
            <div className="pstat">
              <div className="v">
                {pro.years} {t('pm_years')}
              </div>
              <div className="k">{t('pm_exp')}</div>
            </div>
          </div>

          <div className="profile-section">
            <h4>{t('pm_about')}</h4>
            <p className="pro-detail-text">{pro.about[lang]}</p>

            <h4>{t('pm_reviews')}</h4>
            {pro.reviews.map((r, i) => (
              <div className="review" key={i}>
                <div className="r-head">
                  <span className="r-name">{r.name}</span>
                  <span className="stars">{'★'.repeat(r.rating)}</span>
                </div>
                <p>{r[lang]}</p>
              </div>
            ))}
          </div>

          <button className="btn btn-primary btn-full mt-md" onClick={onQuote}>
            {t('pm_contact')}
          </button>
        </div>
      </div>
    </div>
  );
}
