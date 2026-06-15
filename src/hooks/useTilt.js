import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function useTilt(maxTilt = 12) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const sheen = el.querySelector('.tilt-sheen');

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      // Cursor position vars for CSS hover-reveal effects (clip-path origin)
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);

      gsap.to(el, {
        rotateY: x * maxTilt,
        rotateX: -y * maxTilt,
        scale: 1.04,
        transformPerspective: 800,
        duration: 0.1,
        ease: 'none',
        overwrite: 'auto',
      });

      if (sheen) {
        const sx = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
        const sy = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
        sheen.style.background = `radial-gradient(circle at ${sx}% ${sy}%, rgba(255,255,255,0.14) 0%, transparent 60%)`;
        gsap.to(sheen, { opacity: 1, duration: 0.2 });
      }
    };

    const onLeave = () => {
      gsap.to(el, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      if (sheen) {
        gsap.to(sheen, { opacity: 0, duration: 0.4 });
      }
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);

    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return ref;
}
