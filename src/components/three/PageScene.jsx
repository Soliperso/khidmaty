import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import sceneBus from '../../lib/sceneBus.js';

gsap.registerPlugin(ScrollTrigger);

const BLOB_COLORS = ['#e8a33d', '#148257', '#f0b554', '#0e553d', '#e8a33d'];
const BALL_COUNT = 5;
const REPEL_RADIUS = 2.2;

// Where the bubbles live per section (x mirrored at render time for RTL)
const WAYPOINTS = [
  { sel: '.hero',         x: 2.2,  y: 0,    scale: 1 },
  { sel: '#services',     x: 4.2,  y: 0.5,  scale: 0.45 },
  { sel: '#how',          x: -4.2, y: 0,    scale: 0.4 },
  { sel: '#pros',         x: 4.2,  y: -0.5, scale: 0.4 },
  { sel: '#testimonials', x: -4.2, y: 0.3,  scale: 0.45 },
  { sel: '.faq',          x: -4.0, y: -0.2, scale: 0.45 },
  // footer CTA sits in the bottom-sticky reveal group, so its rect is pinned
  // at the viewport bottom from load — trigger it by absolute scroll instead.
  // Bubbles regroup beside the giant line, not on top of it.
  { atEnd: true,          x: 2.6,  y: 0.7,  scale: 0.6 },
];

export default function PageScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.set(0, 0, 9);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const amberLight = new THREE.PointLight(0xe8a33d, 30);
    amberLight.position.set(4, 3, 4);
    const greenLight = new THREE.PointLight(0x148257, 25);
    greenLight.position.set(-4, -2, 3);
    scene.add(amberLight, greenLight);

    const group = new THREE.Group();
    // start at the preloader "gather" pose so there's no visible jump
    group.position.set(sceneBus.targets.x, sceneBus.targets.y, 0);
    group.scale.setScalar(sceneBus.targets.scale);
    scene.add(group);

    // ---- balls: physics state (group-local coords)
    const balls = [];
    for (let i = 0; i < BALL_COUNT; i++) {
      const r = 0.45 + Math.random() * 0.6;
      const home = new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 3.2,
        -0.2 - Math.random() * 1
      );
      balls.push({
        r,
        home,
        pos: home.clone(),
        vel: new THREE.Vector3(),
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.5,
      });
    }

    const glassMat = (color) =>
      new THREE.MeshPhysicalMaterial({
        transmission: 1,
        thickness: 1.5,
        roughness: 0.12,
        ior: 1.4,
        attenuationColor: new THREE.Color(color),
        attenuationDistance: 2,
      });

    const meshes = balls.map((b, i) => {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(b.r, 24),
        glassMat(BLOB_COLORS[i % BLOB_COLORS.length])
      );
      mesh.position.copy(b.pos);
      group.add(mesh);
      return mesh;
    });

    // ---- pointer: lerped rotation + repulsor + click impulse
    const pointer = new THREE.Vector2(-10, -10);
    const target = new THREE.Vector2(-10, -10);
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const raycaster = new THREE.Raycaster();
    const pointerWorld = new THREE.Vector3(99, 99, 0);
    const pointerLocal = new THREE.Vector3(99, 99, 0);
    const tmpIdeal = new THREE.Vector3();
    const tmpPush = new THREE.Vector3();

    const onPointerMove = (e) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onPointerDown = (e) => {
      const px = (e.clientX / window.innerWidth) * 2 - 1;
      const py = -((e.clientY / window.innerHeight) * 2 - 1);
      raycaster.setFromCamera({ x: px, y: py }, camera);
      if (!raycaster.ray.intersectPlane(plane, pointerWorld)) return;
      pointerLocal.copy(pointerWorld);
      group.worldToLocal(pointerLocal);
      for (const b of balls) {
        const d = b.pos.distanceTo(pointerLocal);
        tmpPush
          .copy(b.pos)
          .sub(pointerLocal)
          .normalize()
          .multiplyScalar(Math.min(0.4 / (1 + d * d), 0.35));
        b.vel.add(tmpPush);
      }
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);

    // ---- scroll journey: section waypoints write sceneBus.targets
    let currentWp = WAYPOINTS[0];
    const commit = () => {
      if (sceneBus.phase !== 'page') return;
      sceneBus.targets.x = currentWp.x;
      sceneBus.targets.y = currentWp.y;
      sceneBus.targets.scale = currentWp.scale;
    };
    const triggers = WAYPOINTS.flatMap((wp) => {
      const onToggle = (self) => {
        if (self.isActive) {
          currentWp = wp;
          commit();
        }
      };
      if (wp.atEnd) {
        return ScrollTrigger.create({
          start: () => ScrollTrigger.maxScroll(window) - window.innerHeight * 0.7,
          end: () => ScrollTrigger.maxScroll(window) + 1,
          onToggle,
        });
      }
      const el = document.querySelector(wp.sel);
      if (!el) return [];
      return ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom center',
        onToggle,
      });
    });
    const offPhase = sceneBus.onPhase(commit);

    // ---- render loop
    const clock = new THREE.Clock();
    let running = !document.hidden;
    let raf = 0;
    const onVisibility = () => {
      running = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!running) return;
      const t = clock.getElapsedTime();
      const dirSign = document.documentElement.dir === 'rtl' ? -1 : 1;

      // group drifts toward the section waypoint
      group.position.x += (sceneBus.targets.x * dirSign - group.position.x) * 0.04;
      group.position.y += (sceneBus.targets.y - group.position.y) * 0.04;
      const s = group.scale.x + (sceneBus.targets.scale - group.scale.x) * 0.04;
      group.scale.setScalar(s);

      pointer.lerp(target, 0.06);
      group.rotation.y = pointer.x * 0.15;
      group.rotation.x = -pointer.y * 0.1;

      raycaster.setFromCamera(pointer, camera);
      raycaster.ray.intersectPlane(plane, pointerWorld);
      pointerLocal.copy(pointerWorld);
      group.worldToLocal(pointerLocal);

      for (const b of balls) {
        tmpIdeal.set(
          b.home.x,
          b.home.y + Math.sin(t * b.speed + b.phase) * 0.35,
          b.home.z
        );
        const d = b.pos.distanceTo(pointerLocal);
        if (d < REPEL_RADIUS) {
          tmpPush
            .copy(b.pos)
            .sub(pointerLocal)
            .normalize()
            .multiplyScalar((REPEL_RADIUS - d) * 0.06);
          b.vel.add(tmpPush);
        }
        tmpPush.copy(tmpIdeal).sub(b.pos).multiplyScalar(0.02);
        b.vel.add(tmpPush).multiplyScalar(0.92);
        b.pos.add(b.vel);
      }

      meshes.forEach((mesh, i) => {
        const b = balls[i];
        mesh.position.copy(b.pos);
        mesh.rotation.x = t * 0.1 * b.speed;
        mesh.rotation.y = t * 0.14 * b.speed;
        mesh.scale.setScalar(1 + Math.sin(t * b.speed * 1.7 + b.phase) * 0.04);
      });

      renderer.render(scene, camera);
    };
    tick();

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    window.__kScene = { targets: sceneBus.targets, group };
    sceneBus.ready();

    return () => {
      cancelAnimationFrame(raf);
      delete window.__kScene;
      offPhase();
      triggers.forEach((st) => st.kill());
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      meshes.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="page-scene-canvas" ref={mountRef} aria-hidden="true" />;
}
