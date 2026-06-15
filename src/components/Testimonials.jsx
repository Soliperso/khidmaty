import { useLang } from '../i18n.js';
import { testimonials } from '../data.js';
import useGsapReveal from '../hooks/useGsapReveal.js';
import useTilt from '../hooks/useTilt.js';
import SectionHeader from './ui/SectionHeader.jsx';
import Avatar from './ui/Avatar.jsx';
import StarRating from './ui/StarRating.jsx';

function TestiCard({ item, index, lang }) {
  const tiltRef = useTilt();

  return (
    <div ref={tiltRef} className="testi-card tilt-card">
      <div className="tilt-sheen" aria-hidden="true" />
      <StarRating rating={item.rating || 5} />
      <p className="quote">« {item.quote[lang]} »</p>
      <div className="testi-who">
        <Avatar id={index + 3} name={item.name} size="sm" />
        <div>
          <div className="name">{item.name}</div>
          <div className="city">{item.city[lang]}</div>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const { lang, t } = useLang();
  const gridRef = useGsapReveal('.testi-card', { stagger: 0.1 });

  return (
    <section id="testimonials">
      <div className="container">
        <SectionHeader
          kicker={t('testi_kicker')}
          title={t('testi_title')}
          subtitle={t('testi_sub')}
        />
        <div className="testi-grid" ref={gridRef}>
          {testimonials.map((item, i) => (
            <TestiCard key={i} item={item} index={i} lang={lang} />
          ))}
        </div>
      </div>
    </section>
  );
}
