import { useEffect, useState } from 'react';
import { useLang } from '../i18n.js';
import { useData, submitQuote } from '../lib/DataContext.jsx';
import { useAuth } from '../lib/AuthContext.jsx';
import Icon from './ui/Icon.jsx';

const URGENCIES = ['qm_urg1', 'qm_urg2', 'qm_urg3', 'qm_urg4'];

// Algerian mobile/landline: 9-10 digits starting with 0 (e.g. 05/06/07 mobiles)
const PHONE_RE = /^0[0-9]([\s.-]?[0-9]{2}){4}$/;

export default function QuoteModal({ initialCat, onClose }) {
  const { lang, t } = useLang();
  const { categories, wilayas } = useData();
  const { user, profile } = useAuth();
  const [step, setStep] = useState(initialCat ? 2 : 1);
  const [cat, setCat] = useState(initialCat || '');
  const [desc, setDesc] = useState('');
  const [urgency, setUrgency] = useState('qm_urg2');
  const [wilaya, setWilaya] = useState('');
  const [name, setName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const getIcon = (iconName) => <Icon name={iconName} size={20} strokeWidth={1.8} />;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const next = async () => {
    setError('');
    if (step === 1) {
      if (!cat) return setError(t('qm_err_cat'));
      setStep(2);
    } else if (step === 2) {
      if (desc.trim().length < 10) return setError(t('qm_err_desc'));
      setStep(3);
    } else if (step === 3) {
      if (!wilaya || !name.trim() || !phone.trim()) return setError(t('qm_err_contact'));
      if (!PHONE_RE.test(phone.trim())) return setError(t('qm_err_phone'));
      setSubmitting(true);
      try {
        await submitQuote({
          cat,
          wilaya,
          urgency,
          name: name.trim(),
          phone: phone.trim(),
          desc: desc.trim(),
          customerId: user?.id ?? null,
        });
        setDone(true);
      } catch (err) {
        console.error('[khidmaty] quote submit failed:', err);
        setError(t('qm_err_submit'));
      } finally {
        setSubmitting(false);
      }
    }
  };

  const back = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={t('qm_title')} data-lenis-prevent>
        <div className="modal-head">
          <h3>{t('qm_title')}</h3>
          <button className="modal-close" onClick={onClose} aria-label={t('qm_close')}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          {done ? (
            <div className="success-wrap">
              <div className="success-ico">✓</div>
              <h3>{t('qm_success_t')}</h3>
              <p>{t('qm_success_p')}</p>
              <button className="btn btn-primary" onClick={onClose}>
                {t('qm_close')}
              </button>
            </div>
          ) : (
            <>
              <div className="steps-bar" aria-hidden="true">
                {[1, 2, 3].map((s) => (
                  <span key={s} className={`seg ${step > s ? 'done' : step === s ? 'active' : ''}`} />
                ))}
              </div>

              {step === 1 && (
                <div className="form-group">
                  <label>{t('qm_step1')}</label>
                  <div className="opt-grid">
                    {categories.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        className={`opt-card ${cat === c.id ? 'selected' : ''}`}
                        onClick={() => setCat(c.id)}
                      >
                        <span>{getIcon(c.icon)}</span> {c[lang]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <>
                  <div className="form-group">
                    <label htmlFor="qm-desc">{t('qm_desc_label')}</label>
                    <textarea
                      id="qm-desc"
                      className="form-control"
                      placeholder={t('qm_desc_ph')}
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('qm_urgency')}</label>
                    <div className="opt-grid">
                      {URGENCIES.map((u) => (
                        <button
                          key={u}
                          type="button"
                          className={`opt-card ${urgency === u ? 'selected' : ''}`}
                          onClick={() => setUrgency(u)}
                        >
                          {t(u)}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div className="form-group">
                    <label htmlFor="qm-wilaya">{t('qm_wilaya')}</label>
                    <select
                      id="qm-wilaya"
                      className="form-control"
                      value={wilaya}
                      onChange={(e) => setWilaya(e.target.value)}
                    >
                      <option value="">—</option>
                      {wilayas.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="qm-name">{t('qm_name')}</label>
                    <input
                      id="qm-name"
                      className="form-control"
                      placeholder={t('qm_name_ph')}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="qm-phone">{t('qm_phone')}</label>
                    <input
                      id="qm-phone"
                      className="form-control"
                      placeholder={t('qm_phone_ph')}
                      inputMode="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              {error && (
                <p className="error-msg">
                  {error}
                </p>
              )}

              <div className="modal-foot">
                {step > 1 ? (
                  <button className="btn btn-ghost" onClick={back}>
                    {t('qm_back')}
                  </button>
                ) : (
                  <span />
                )}
                <button className="btn btn-primary" onClick={next} disabled={submitting}>
                  {submitting ? t('qm_submitting') : step === 3 ? t('qm_submit') : t('qm_next')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
