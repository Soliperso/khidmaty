import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { lenis } from '../lib/scroll.js';
import sceneBus from '../lib/sceneBus.js';

export default function Preloader({ onIntroStart, sceneActive }) {
  const bgRef = useRef(null);
  const innerRef = useRef(null);
  const countRef = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setGone(true);
      sceneBus.setPhase('page');
      onIntroStart();
      return;
    }

    lenis?.stop();
    document.body.style.overflow = 'hidden';
    const unlock = () => {
      lenis?.start();
      document.body.style.overflow = '';
    };

    const countEl = countRef.current;
    const progress = { p: 0 };
    let started = false;

    // Hold the curtain until fonts AND (when 3D is on) the scene are ready,
    // with a hard timeout so nothing can stall the intro.
    const waits = [document.fonts.ready];
    if (sceneActive) waits.push(sceneBus.whenReady);
    const ready = Promise.race([
      Promise.all(waits),
      new Promise((r) => setTimeout(r, 3000)),
    ]);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          unlock();
          setGone(true);
        },
      });

      tl.to(progress, {
        p: 90,
        duration: 1.1,
        ease: 'expo.inOut',
        onUpdate: () => {
          countEl.textContent = Math.round(progress.p);
        },
      });

      tl.addPause('+=0', () => {
        ready.then(() => tl.play());
      });

      tl.to(progress, {
        p: 100,
        duration: 0.35,
        ease: 'power2.out',
        onUpdate: () => {
          countEl.textContent = Math.round(progress.p);
        },
      });

      // Counter slides out, curtain lifts; bubbles disperse + hero entrance overlap
      tl.to(innerRef.current, { yPercent: -40, opacity: 0, duration: 0.5, ease: 'expo.in' }, '+=0.15');
      tl.to(bgRef.current, {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.9,
        ease: 'expo.inOut',
        onStart: () => {
          if (!started) {
            started = true;
            sceneBus.setPhase('page');
            onIntroStart();
          }
        },
      }, '-=0.15');
    });

    return () => {
      ctx.revert();
      unlock();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;

  return (
    <>
      <div className="preloader" ref={bgRef} aria-hidden="true" />
      <div className="preloader-inner-layer" aria-hidden="true">
        <div className="preloader-inner" ref={innerRef}>
          <span className="logo-mark">K</span>
          <span className="preloader-count" ref={countRef}>0</span>
          <span className="preloader-brand">Khidmaty — خدمتي</span>
        </div>
      </div>
    </>
  );
}
