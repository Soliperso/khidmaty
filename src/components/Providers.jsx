import { useLang } from '../i18n.js';
import { useData } from '../lib/DataContext.jsx';
import useGsapReveal from '../hooks/useGsapReveal.js';
import useTilt from '../hooks/useTilt.js';
import SectionHeader from './ui/SectionHeader.jsx';
import Avatar from './ui/Avatar.jsx';
import StarRating from './ui/StarRating.jsx';
import Badge from './ui/Badge.jsx';

function ProviderCard({ pro, lang, t, wilayaName, onProfile, onQuote }) {
  const tiltRef = useTilt();

  return (
    <article ref={tiltRef} className="pro-card tilt-card">
      <div className="tilt-sheen" aria-hidden="true" />
      <div className="pro-top">
        <Avatar id={pro.id} name={pro.name} src={pro.avatar} size="md" />
        <div>
          <div className="pro-name">{pro.name}</div>
          <div className="pro-job">
            {pro.job[lang]} · {wilayaName(pro.wilaya)}
          </div>
        </div>
      </div>
      <div className="pro-meta">
        <StarRating rating={pro.rating} />
        <span className="rating-num">{pro.rating.toFixed(1)}</span>
        <span className="dot" />
        <span>
          {pro.jobs} {t('missions')}
        </span>
        {pro.verified && (
          <>
            <span className="dot" />
            <Badge variant="verified">
              <span className="check-ico">✓</span> {t('verified')}
            </Badge>
          </>
        )}
      </div>
      <div className="pro-tags">
        {pro.tags[lang].map((tag) => (
          <span className="tag" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <div className="pro-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => onProfile(pro)}>
          {t('btn_profile')}
        </button>
        <button className="btn btn-primary btn-sm" onClick={() => onQuote(pro)}>
          {t('btn_quote')}
        </button>
      </div>
    </article>
  );
}

export default function Providers({ catFilter, wilayaFilter, setCatFilter, setWilayaFilter, onProfile, onQuote }) {
  const { lang, t } = useLang();
  const { providers, categories, wilayas } = useData();
  const gridRef = useGsapReveal('.pro-card');

  const usedCats = [...new Set(providers.map((p) => p.cat))];
  const filtered = providers.filter(
    (p) =>
      (catFilter === 'all' || p.cat === catFilter) &&
      (wilayaFilter === 'all' || p.wilaya === wilayaFilter)
  );

  const wilayaName = (id) => wilayas.find((w) => w.id === id)?.[lang] ?? id;
  const catName = (id) => categories.find((c) => c.id === id)?.[lang] ?? id;

  return (
    <section id="pros">
      <div className="container">
        <SectionHeader
          kicker={t('pros_kicker')}
          title={t('pros_title')}
          subtitle={t('pros_sub')}
        />

        <div className="filters">
          <button
            className={`chip ${catFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCatFilter('all')}
          >
            {t('filter_all')}
          </button>
          {usedCats.map((id) => (
            <button
              key={id}
              className={`chip ${catFilter === id ? 'active' : ''}`}
              onClick={() => setCatFilter(id)}
            >
              {catName(id)}
            </button>
          ))}
          <select
            className="chip"
            value={wilayaFilter}
            onChange={(e) => setWilayaFilter(e.target.value)}
            aria-label={t('search_wilaya')}
          >
            <option value="all">📍 {t('search_wilaya_ph')}</option>
            {wilayas.map((w) => (
              <option key={w.id} value={w.id}>
                {w[lang]}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="empty-note">{t('no_pros')}</p>
        ) : (
          <div className="pro-grid" ref={gridRef}>
            {filtered.map((p) => (
              <ProviderCard
                key={p.id}
                pro={p}
                lang={lang}
                t={t}
                wilayaName={wilayaName}
                onProfile={onProfile}
                onQuote={onQuote}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
