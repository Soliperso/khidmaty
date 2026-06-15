import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Pins a section while the next one slides over it; the pinned content
 * recedes (scale/fade/blur). Desktop-only, reduced-motion safe.
 * Attach the returned ref to the section; `innerSelector` is what recedes.
 */
export function usePinExit(innerSelector) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const inner = el.querySelector(innerSelector);
      if (!inner) return;
      gsap.to(inner, {
        scale: 0.92,
        opacity: 0.35,
        filter: 'blur(4px)',
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '+=60%',
          pin: true,
          pinSpacing: false,
          scrub: 1,
        },
      });
    });

    return () => mm.revert();
  }, [innerSelector]);

  return ref;
}

/**
 * Scroll-scrubbed stagger entrance for a group of cards on desktop,
 * one-shot reveal elsewhere (mirrors useGsapReveal's fallback feel).
 */
export function useScrubStagger(selector) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
      },
      (ctx) => {
        const cards = el.querySelectorAll(selector);
        if (!cards.length) return;

        if (ctx.conditions.desktop) {
          // keep y below the section's 76px bottom padding so cards never
          // bleed onto the section below while the scrub catches up
          gsap.from(cards, {
            y: 56,
            opacity: 0,
            scale: 0.94,
            stagger: 0.15,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              end: 'top 50%',
              scrub: 0.8,
            },
          });
        } else {
          gsap.from(cards, {
            opacity: 0,
            y: 60,
            duration: 0.75,
            ease: 'power3.out',
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: 'top 82%', once: true },
          });
        }
      }
    );

    return () => mm.revert();
  }, [selector]);

  return ref;
}
