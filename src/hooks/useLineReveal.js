import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Lusion-style line-mask reveal: lines slide up out of clipped containers.
 * Line-level splitting keeps Arabic ligatures intact, so FR and AR share one path.
 *
 * options:
 *  - immediate: play on mount (hero) instead of on scroll into view
 *  - delay, stagger, start: timing controls
 *  - deps: re-split when these change (pass [lang] for translated text)
 */
export default function useLineReveal(options = {}) {
  const { immediate = false, delay = 0, stagger = 0.09, start = 'top 85%', enabled = true, deps = [] } = options;
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let split;
    let cancelled = false;
    let played = false;

    // Hide until fonts are ready so the split happens on final line breaks.
    gsap.set(el, { autoAlpha: 0 });

    document.fonts.ready.then(() => {
      if (cancelled) return;
      gsap.set(el, { autoAlpha: 1 });
      split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        aria: 'auto',
        onSplit: (self) => {
          // autoSplit re-runs on resize; don't replay an already-shown reveal
          if (played) return;
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 1,
            delay,
            ease: 'expo.out',
            stagger,
            onStart: () => { played = true; },
            scrollTrigger: immediate ? undefined : { trigger: el, start, once: true },
          });
        },
      });
    });

    return () => {
      cancelled = true;
      split?.revert();
      gsap.set(el, { clearProps: 'visibility,opacity' });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  return ref;
}
