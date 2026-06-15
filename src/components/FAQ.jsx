import { useState } from 'react';
import { useLang } from '../i18n.js';
import useGsapReveal from '../hooks/useGsapReveal.js';
import SectionHeader from './ui/SectionHeader.jsx';
import { ChevronDown } from 'lucide-react';

const faqItems = [
  { q: 'faq_q1', a: 'faq_a1' },
  { q: 'faq_q2', a: 'faq_a2' },
  { q: 'faq_q3', a: 'faq_a3' },
  { q: 'faq_q4', a: 'faq_a4' },
  { q: 'faq_q5', a: 'faq_a5' },
];

export default function FAQ() {
  const { t } = useLang();
  const [activeIndex, setActiveIndex] = useState(0);
  const revealRef = useGsapReveal('.faq-item', { stagger: 0.07 });

  return (
    <section className="faq">
      <div className="container">
        <SectionHeader
          kicker={t('faq_kicker')}
          title={t('faq_title')}
        />
        <div className="faq-list" ref={revealRef}>
          {faqItems.map((item, i) => (
            <div
              key={i}
              className={`faq-item ${activeIndex === i ? 'open' : ''}`}
            >
              <button
                className="faq-q"
                onClick={() => setActiveIndex(activeIndex === i ? -1 : i)}
              >
                <span>{t(item.q)}</span>
                <ChevronDown size={20} className="faq-chevron" />
              </button>
              <div className="faq-a">{t(item.a)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
