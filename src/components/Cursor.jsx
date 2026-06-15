import { useEffect, useRef } from 'react';

export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const mouse = useRef({ x: -200, y: -200 });
  const ringPos = useRef({ x: -200, y: -200 });
  const rafId = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    document.documentElement.style.cursor = 'none';

    // Position both off-screen initially — no opacity tricks needed
    const setDot = (x, y) => {
      dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    };
    const setRing = (x, y) => {
      ring.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    };

    setDot(-200, -200);
    setRing(-200, -200);

    const loop = () => {
      // Lerp ring toward actual mouse position
      ringPos.current.x += (mouse.current.x - ringPos.current.x) * 0.12;
      ringPos.current.y += (mouse.current.y - ringPos.current.y) * 0.12;
      setRing(ringPos.current.x, ringPos.current.y);
      rafId.current = requestAnimationFrame(loop);
    };

    const onMouseMove = (e) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      setDot(e.clientX, e.clientY);
    };

    const onMouseOver = (e) => {
      const isInteractive = e.target.closest(
        '.btn, .tilt-card, .cat-card, .chip, .pro-card, .how-card, .testi-card, .faq-q, .hero-wilaya-chip'
      );
      const isLink = e.target.closest('a');
      ring.classList.toggle('hovering', !!isInteractive);
      ring.classList.toggle('hovering-link', !isInteractive && !!isLink);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseover', onMouseOver);

    rafId.current = requestAnimationFrame(loop);

    return () => {
      document.documentElement.style.cursor = 'auto';
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onMouseOver);
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  );
}
