import { useLang } from '../i18n.js';
import { useData } from '../lib/DataContext.jsx';
import useGsapReveal from '../hooks/useGsapReveal.js';
import useTilt from '../hooks/useTilt.js';
import SectionHeader from './ui/SectionHeader.jsx';
import Icon from './ui/Icon.jsx';

function CategoryCard({ cat, onPick, lang, t }) {
  const tiltRef = useTilt();

  return (
    <button
      ref={tiltRef}
      className="cat-card tilt-card"
      onClick={() => onPick(cat.id)}
    >
      <div className="tilt-sheen" aria-hidden="true" />
      <span className="cat-arrow" aria-hidden="true">↗</span>
      <span className={`cat-ico ${cat.colorScheme === 'amber' ? 'cat-ico--amber' : ''}`}>
        <Icon name={cat.icon} size={24} strokeWidth={1.8} />
      </span>
      <h3>{cat[lang]}</h3>
      <span>
        {cat.count}+ {t('cat_pros')}
      </span>
    </button>
  );
}

export default function Categories({ onPick }) {
  const { lang, t } = useLang();
  const { categories } = useData();
  const gridRef = useGsapReveal('.cat-card');

  return (
    <section id="services">
      <div className="container">
        <SectionHeader
          kicker={t('cats_kicker')}
          title={t('cats_title')}
          subtitle={t('cats_sub')}
        />
        <div className="cat-grid" ref={gridRef}>
          {categories.map((c) => (
            <CategoryCard
              key={c.id}
              cat={c}
              onPick={onPick}
              lang={lang}
              t={t}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
