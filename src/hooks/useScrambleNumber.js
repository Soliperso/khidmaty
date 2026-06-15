import { useState, useEffect, useRef } from 'react';

const DIGITS = '0123456789';

export default function useScrambleNumber(target, duration = 1400, isActive = false) {
  const [display, setDisplay] = useState('0');
  const rafRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target.toLocaleString());
      return;
    }

    const targetStr = target.toLocaleString();
    const startTime = performance.now();
    const scramblePct = 0.6;

    const tick = (now) => {
      const elapsed = now - startTime;
      if (elapsed >= duration) {
        setDisplay(targetStr);
        return;
      }

      const phase = elapsed / duration;
      const settled =
        phase > scramblePct
          ? Math.floor(((phase - scramblePct) / (1 - scramblePct)) * targetStr.length)
          : 0;

      const result = targetStr
        .split('')
        .map((c, i) =>
          i < settled || !/\d/.test(c)
            ? c
            : DIGITS[Math.floor(Math.random() * 10)]
        )
        .join('');

      setDisplay(result);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isActive, target, duration]);

  return display;
}
