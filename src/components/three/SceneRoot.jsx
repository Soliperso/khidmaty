import { useEffect, useState } from 'react';
import sceneBus from '../../lib/sceneBus.js';

export function canRun3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.innerWidth < 768) return false;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return false;
  const probe = document.createElement('canvas');
  return !!(probe.getContext('webgl2') || probe.getContext('webgl'));
}

/**
 * Persistent full-viewport WebGL layer. Loads eagerly (the preloader covers
 * the load), floats above the page but below header/modals; during the
 * preloader phase it jumps above the preloader background so the bubbles
 * are visible behind the counter.
 */
export default function SceneRoot() {
  const [Scene, setScene] = useState(null);
  const [intro, setIntro] = useState(sceneBus.phase !== 'page');

  useEffect(() => {
    if (!canRun3D()) return;
    let cancelled = false;
    import('./PageScene.jsx')
      .then((m) => {
        if (!cancelled) setScene(() => m.default);
      })
      .catch(() => {});
    const off = sceneBus.onPhase((p) => setIntro(p !== 'page'));
    return () => {
      cancelled = true;
      off();
    };
  }, []);

  if (!Scene) return null;
  return (
    <div className={`page-scene${intro ? ' page-scene--intro' : ''}`}>
      <Scene />
    </div>
  );
}
