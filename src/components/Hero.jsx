import { useState, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../i18n.js';
import { useData } from '../lib/DataContext.jsx';
import { heroStats } from '../data.js';
import { Search, Lock, CheckCircle, Star } from 'lucide-react';
import useInView from '../hooks/useInView.js';
import useScrambleNumber from '../hooks/useScrambleNumber.js';
import useMagnetic from '../hooks/useMagnetic.js';
import useLineReveal from '../hooks/useLineReveal.js';
import { usePinExit } from '../hooks/useSectionTransition.js';
import HeroCanvas from './HeroCanvas.jsx';

gsap.registerPlugin(ScrollTrigger);

function StatItem({ num, suffix, label, isActive }) {
  const display = useScrambleNumber(num, 1400, isActive);

  return (
    <div className="stat">
      <div className="num">
        {display}
        {suffix}
      </div>
      <div className="lbl">{label}</div>
    </div>
  );
}

export default function Hero({ onSearch, onRequest, introDone, sceneActive }) {
  const { lang, t } = useLang();
  const { categories, wilayas } = useData();
  const [cat, setCat] = useState('all');
  const [wilaya, setWilaya] = useState('all');
  const [statsRef, statsInView] = useInView();
  const magnetBtnRef = useMagnetic();
  const magnetSecondaryRef = useMagnetic();
  const titleRef = useLineReveal({ immediate: true, delay: 0.15, enabled: introDone, deps: [lang] });
  const subRef = useLineReveal({ immediate: true, delay: 0.4, enabled: introDone, deps: [lang] });
  const pinRef = usePinExit('.hero-inner');

  // GSAP entrance timeline — waits for the preloader curtain (introDone)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && !introDone) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      if (reduced) {
        // Skip entrance animation but still set visible
        tl.set(['.hero-eyebrow', '.search-card', '.btn-secondary', '.hero-wilaya-chip', '.trust-strip',
                '.hv-main', '.hv-rating', '.hv-done'], { opacity: 1, clearProps: 'all' });
      } else {
        tl.set('.hero-eyebrow', { opacity: 0, rotateX: 90, transformOrigin: '50% 100%', transformPerspective: 600 })
          .set('.search-card', { opacity: 0, y: 50, scale: 0.94 })
          .set('.hero-wilaya-chip', { opacity: 0, y: 20 })
          .set('.trust-strip', { opacity: 0, y: 20 })
          .set('.btn-secondary', { opacity: 0, y: 20 })
          .set('.hv-main',   { opacity: 0, x: 100, rotateY: 30, transformPerspective: 1000 })
          .set('.hv-rating', { opacity: 0, x: 60, y: -40 })
          .set('.hv-done',   { opacity: 0, y: 60 })

          .to('.hero-eyebrow', { opacity: 1, rotateX: 0, duration: 0.7, ease: 'back.out(2)' }, 0.1)
          .to('.search-card',  { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.4)' }, 0.75)
          .to('.btn-secondary', { opacity: 1, y: 0, duration: 0.5 }, 1.0)
          .to('.hero-wilaya-chip', { opacity: 1, y: 0, duration: 0.4, stagger: 0.06 }, 1.05)
          .to('.trust-strip',  { opacity: 1, y: 0, duration: 0.5 }, 1.1)
          .to('.hv-main',   { opacity: 1, x: 0, rotateY: 0, duration: 1.0, ease: 'power3.out' }, 0.85)
          .to('.hv-rating', { opacity: 1, x: 0, y: 0, duration: 0.8, ease: 'power3.out' }, 1.0)
          .to('.hv-done',   { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 1.15);

        // GSAP float (replaces CSS float animation which was removed)
        gsap.to('.hv-main',   { y: '-=10', duration: 3.5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });
        gsap.to('.hv-rating', { y: '-=8',  duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.2 });
        gsap.to('.hv-done',   { y: '-=12', duration: 5.0, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.6 });

        // Scroll parallax on hero cards — CSS 'translate' property, independent of GSAP's transform
        if (window.innerWidth >= 1024) {
          const mainEl   = document.querySelector('.hv-main');
          const ratingEl = document.querySelector('.hv-rating');
          const doneEl   = document.querySelector('.hv-done');

          ScrollTrigger.create({
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
            onUpdate: (self) => {
              const p = self.progress;
              if (mainEl)   mainEl.style.translate   = `0px ${p * -70}px`;
              if (ratingEl) ratingEl.style.translate = `0px ${p * 90}px`;
              if (doneEl)   doneEl.style.translate   = `0px ${p * -50}px`;
            },
          });
        }
      }
    });

    return () => ctx.revert();
  }, [introDone]);

  return (
    <section className="hero" id="top" ref={pinRef}>
      <HeroCanvas />
      <div className="aurora-orb aurora-orb-1" aria-hidden="true" />
      <div className="aurora-orb aurora-orb-2" aria-hidden="true" />
      <div className="aurora-orb aurora-orb-3" aria-hidden="true" />

      <div className="hero-inner container hero-grid">
        <div>
          <span className="hero-eyebrow eyebrow">{t('hero_eyebrow')}</span>
          {/* key={lang} re-mounts so SplitText splits the new language's text */}
          <h1 ref={titleRef} key={lang}>
            {t('hero_title_1')} <span className="accent">{t('hero_title_accent')}</span>
          </h1>
          <p className="sub" ref={subRef} key={`sub-${lang}`}>{t('hero_sub')}</p>

          <form
            className="search-card"
            role="search"
            aria-label={t('search_service')}
            onSubmit={(e) => {
              e.preventDefault();
              onSearch(cat, wilaya);
            }}
          >
            <div className="field">
              <label htmlFor="hero-cat">{t('search_service')}</label>
              <select id="hero-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
                <option value="all">{t('search_service_ph')}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c[lang]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="hero-wilaya">{t('search_wilaya')}</label>
              <select id="hero-wilaya" value={wilaya} onChange={(e) => setWilaya(e.target.value)}>
                <option value="all">{t('search_wilaya_ph')}</option>
                {wilayas.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w[lang]}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-amber" ref={magnetBtnRef}>
              <Search size={16} />
              {t('search_btn')}
            </button>
          </form>

          <button className="btn btn-ghost btn-secondary" onClick={() => onRequest()} ref={magnetSecondaryRef}>
            {t('btn_request')}
          </button>

          <div className="hero-wilayas">
            <span>{t('popular_in')}</span>
            {['alger', 'oran', 'constantine', 'blida'].map((id) => {
              const wilayaObj = wilayas.find((w) => w.id === id);
              return (
                <button
                  key={id}
                  type="button"
                  className="hero-wilaya-chip"
                  onClick={() => {
                    setCat('all');
                    setWilaya(id);
                    onSearch('all', id);
                  }}
                >
                  {wilayaObj?.[lang]}
                </button>
              );
            })}
          </div>

          <div className="hero-stats" ref={statsRef}>
            {heroStats.map((stat, i) => (
              <StatItem
                key={stat.key}
                num={parseInt(stat.num.replace(/\s/g, ''))}
                suffix={stat.suffix}
                label={t(stat.key)}
                isActive={statsInView}
              />
            ))}
          </div>

          <div className="trust-strip">
            <div className="trust-item">
              <Lock size={18} className="trust-icon" />
              <span>{t('trust_payment')}</span>
            </div>
            <span className="trust-dot">·</span>
            <div className="trust-item">
              <CheckCircle size={18} className="trust-icon" />
              <span>{t('trust_verified')}</span>
            </div>
            <span className="trust-dot">·</span>
            <div className="trust-item">
              <Star size={18} className="trust-icon" />
              <span>{t('trust_guarantee')}</span>
            </div>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hv-card hv-main">
            <div className="hv-avatar-group">
              <span className="avatar hv-avatar-green">KB</span>
              <div>
                <div className="hv-name">Karim B.</div>
                <div className="hv-meta">{t('hv_job')}</div>
              </div>
            </div>
            <div className="stars">★★★★★ <span className="hv-rating-num">4.9</span></div>
            <span className="badge-verified">
              <span className="check-ico">✓</span> {t('hv_verified')} · {t('hv_available')}
            </span>
          </div>
          <div className="hv-card hv-rating">
            <div>
              <div className="stars">★★★★★</div>
              <div className="hv-meta">{t('hv_review')}</div>
            </div>
          </div>
          <div className="hv-card hv-done">
            <span className="avatar hv-avatar-amber">✓</span>
            <div>
              <div className="hv-name">{t('hv_done_t')}</div>
              <div className="hv-meta">{t('hv_done_s')}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
