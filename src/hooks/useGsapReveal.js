import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function useGsapReveal(selector, vars = {}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        selector,
        {
          opacity: 0,
          y: 60,
          rotateX: 14,
          scale: 0.96,
          filter: 'blur(5px)',
          transformPerspective: 700,
          transformOrigin: 'bottom center',
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.75,
          ease: 'power3.out',
          stagger: vars.stagger ?? 0.09,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 82%',
            once: true,
          },
          ...vars,
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [selector, vars]);

  return containerRef;
}
