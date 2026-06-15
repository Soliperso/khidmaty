import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../i18n.js';
import useMagnetic from '../hooks/useMagnetic.js';

gsap.registerPlugin(ScrollTrigger);

export default function FooterCta({ onRequest }) {
  const { lang, t } = useLang();
  const sectionRef = useRef(null);
  const magnetRef = useMagnetic(0.18);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section, start: 'top 75%', once: true },
        defaults: { ease: 'expo.out' },
      });
      tl.from('.footer-cta-kicker', { opacity: 0, y: 24, duration: 0.7 })
        .from('.footer-cta-title', { yPercent: 110, duration: 1.1 }, 0.15)
        .from('.footer-cta-hint', { opacity: 0, y: 18, duration: 0.7 }, 0.55);
    }, section);

    return () => ctx.revert();
  }, [lang]);

  return (
    <section className="footer-cta" ref={sectionRef}>
      <div className="container">
        <span className="footer-cta-kicker kicker">{t('footer_cta_kicker')}</span>
        <button className="footer-cta-btn" onClick={onRequest} ref={magnetRef}>
          <span className="footer-cta-mask">
            <span className="footer-cta-title" data-text={t('footer_cta_title')}>
              {t('footer_cta_title')}
              <span className="footer-cta-arrow" aria-hidden="true">↗</span>
            </span>
          </span>
        </button>
        <p className="footer-cta-hint">{t('footer_cta_hint')}</p>
      </div>
    </section>
  );
}
