/**
 * Tiny singleton connecting the Preloader, SceneRoot, and PageScene without
 * prop drilling. The scene lerps toward `targets` every frame; ScrollTriggers
 * and the preloader write to it.
 */
let resolveReady;

const sceneBus = {
  // 'loading' → preloader visible, scene gathering; 'page' → journey active
  phase: 'loading',
  // group position/scale the scene lerps toward (world units)
  targets: { x: 0, y: -0.6, scale: 0.55 },
  // resolves when the PageScene module is loaded and mounted
  whenReady: null,
  ready: () => {},
  // listeners for phase changes (SceneRoot toggles the z-index class)
  _phaseListeners: new Set(),
  setPhase(phase) {
    this.phase = phase;
    this._phaseListeners.forEach((fn) => fn(phase));
  },
  onPhase(fn) {
    this._phaseListeners.add(fn);
    return () => this._phaseListeners.delete(fn);
  },
};

sceneBus.whenReady = new Promise((res) => {
  resolveReady = res;
});
sceneBus.ready = () => resolveReady();

export default sceneBus;
