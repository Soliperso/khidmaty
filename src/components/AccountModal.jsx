import { useEffect, useState } from 'react';
import { useLang } from '../i18n.js';
import { useData } from '../lib/DataContext.jsx';
import { supabase } from '../lib/supabase.js';

const STATUS_KEY = {
  new: 'acc_status_new',
  contacted: 'acc_status_contacted',
  closed: 'acc_status_closed',
};

export default function AccountModal({ onClose }) {
  const { lang, t } = useLang();
  const { categories, wilayas } = useData();
  const [rows, setRows] = useState(null); // null = loading

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  useEffect(() => {
    (async () => {
      // RLS restricts this to the signed-in customer's own requests.
      const { data } = await supabase
        .from('quote_requests')
        .select('*')
        .order('created_at', { ascending: false });
      setRows(data ?? []);
    })();
  }, []);

  const catName = (id) => categories.find((c) => c.id === id)?.[lang] ?? id ?? '—';
  const wilName = (id) => wilayas.find((w) => w.id === id)?.[lang] ?? id ?? '—';

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={t('acc_title')} data-lenis-prevent>
        <div className="modal-head">
          <h3>{t('acc_title')}</h3>
          <button className="modal-close" onClick={onClose} aria-label={t('qm_close')}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          {rows === null ? (
            <p className="empty-note">…</p>
          ) : rows.length === 0 ? (
            <p className="empty-note">{t('acc_empty')}</p>
          ) : (
            <ul className="acc-list">
              {rows.map((r) => (
                <li key={r.id} className="acc-item">
                  <div className="acc-item-top">
                    <span className="acc-cat">{catName(r.category_id)}</span>
                    <span className={`acc-badge acc-${r.status}`}>{t(STATUS_KEY[r.status])}</span>
                  </div>
                  <p className="acc-desc">{r.description}</p>
                  <div className="acc-meta">
                    {wilName(r.wilaya_id)} ·{' '}
                    {new Date(r.created_at).toLocaleDateString(lang === 'ar' ? 'ar' : 'fr-FR')}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
