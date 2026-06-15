import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../../i18n.js';
import useLineReveal from '../../hooks/useLineReveal.js';

gsap.registerPlugin(ScrollTrigger);

export default function SectionHeader({ kicker, title, subtitle }) {
  const { lang, t } = useLang();
  const headRef = useRef(null);
  const titleRef = useLineReveal({ deps: [lang] });

  useEffect(() => {
    if (!headRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: headRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      const kickerEl = headRef.current.querySelector('.kicker');
      const pEl = headRef.current.querySelector('p');

      if (kickerEl) tl.fromTo(kickerEl,
        { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
        { clipPath: 'inset(0 0% 0 0)', opacity: 1, duration: 0.55, ease: 'power3.out' },
        0
      );
      if (pEl) tl.fromTo(pEl,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
        0.5
      );
    }, headRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="sec-head" ref={headRef}>
      {kicker && <span className="kicker">{typeof kicker === 'string' && kicker.startsWith('_') ? t(kicker.slice(1)) : kicker}</span>}
      {/* key={lang} re-mounts so SplitText splits the new language's text */}
      <h2 ref={titleRef} key={lang}>{typeof title === 'string' && title.startsWith('_') ? t(title.slice(1)) : title}</h2>
      {subtitle && <p>{typeof subtitle === 'string' && subtitle.startsWith('_') ? t(subtitle.slice(1)) : subtitle}</p>}
    </div>
  );
}
