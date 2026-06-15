import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../i18n.js';

gsap.registerPlugin(ScrollTrigger);

export default function BigMarquee({ words }) {
  const { lang } = useLang();
  const outerRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dir = document.documentElement.dir === 'rtl' ? 1 : -1;

    const ctx = gsap.context(() => {
      const loop = gsap.to(track, {
        xPercent: dir * 33.333,
        repeat: -1,
        duration: 30,
        ease: 'none',
      });

      // Scroll velocity boosts playback speed, then it settles back (Lusion-style)
      let settle;
      ScrollTrigger.create({
        trigger: outerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 900, 4);
          if (boost > loop.timeScale()) loop.timeScale(boost);
          settle?.kill();
          settle = gsap.to(loop, { timeScale: 1, duration: 1.4, ease: 'power2.out' });
        },
      });
    }, outerRef);

    return () => ctx.revert();
  }, [lang]);

  const items = [...words, ...words, ...words];

  return (
    <div className="big-marquee" aria-hidden="true" ref={outerRef}>
      <div className="big-marquee-track" ref={trackRef}>
        {items.map((w, i) => (
          <span key={i} className={i % 2 === 0 ? 'solid' : 'outline'}>
            {w[lang] ?? w}
            <span className="big-marquee-dot">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
