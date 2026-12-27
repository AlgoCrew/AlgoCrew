/**
 * three.js model for the Insights card: a software supply chain. Same rules as the hero scene
 * (layeredPlatformScene.ts): plain three.js with named imports, mounted by HeroScene only on wide
 * screens with motion allowed, colours from the CSS tokens, nothing rendered while off screen.
 */
import {
  ACESFilmicToneMapping, Color, CylinderGeometry, DirectionalLight, EdgesGeometry, ExtrudeGeometry, GridHelper,
  Group, HemisphereLight, Line, LineBasicMaterial, LineSegments, Mesh, MeshPhysicalMaterial, PCFSoftShadowMap,
  PerspectiveCamera, PlaneGeometry, Scene, Shape, ShadowMaterial, Vector3, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { SceneHandle } from "./layeredPlatformScene";

const token = (name: string, fallback: string) =>
  new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);

type Frame = (s: number, pointer: { x: number; y: number }) => void;

/** Renderer, camera, resize, pointer and visibility handling. */
function stage(canvas: HTMLCanvasElement, host: HTMLElement, opts: { fov: number; cam: Vector3; look: Vector3 }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // Filmic tone mapping and soft shadows give the models real depth.
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  const camera = new PerspectiveCamera(opts.fov, 1, 0.1, 100);
  camera.position.copy(opts.cam);
  camera.lookAt(opts.look);
  const rig = new Group();
  scene.add(rig);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const pointer = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    pointer.x = (e.clientX - r.left) / r.width - 0.5;
    pointer.y = (e.clientY - r.top) / r.height - 0.5;
  };
  const onLeave = () => {
    pointer.x = 0;
    pointer.y = 0;
  };
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  io.observe(host);

  const run = (frame: Frame): SceneHandle => {
    renderer.setAnimationLoop((t: number) => {
      if (!visible) return;
      frame(t / 1000, pointer);
      renderer.render(scene, camera);
    });
    return {
      dispose() {
        renderer.setAnimationLoop(null);
        ro.disconnect();
        io.disconnect();
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
      },
    };
  };
  return { scene, rig, track, run };
}

/** Eases the rig towards a slow idle sway plus the pointer. */
const steer = (rig: Group, s: number, p: { x: number; y: number }, amount: number) => {
  // Frame-rate independent easing, so the motion is equally smooth at 60 and 120 Hz. Per rig: several scenes share a clock.
  const dt = Math.min(Math.max(s - ((rig.userData.last as number) ?? s), 0), 0.05);
  rig.userData.last = s;
  const k = 1 - Math.exp(-dt * 3.5);
  rig.rotation.y += (Math.sin(s * 0.3) * 0.12 + p.x * amount - rig.rotation.y) * k;
  rig.rotation.x += (p.y * amount * 0.5 - rig.rotation.x) * k;
};
/** Smooth 0→1 ramp. */
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/* ---------- Hand-built models ---------- */

/** Colours, materials and shape helpers for the model. */
function kit(rig: Group, track: <T extends { dispose: () => void }>(x: T) => T) {
  const c = {
    BRAND: token("--brand", "#1d4ed8"),
    DEEP: token("--brand-strong", "#173fae"),
    SKY: token("--sky-strong", "#38bdf8"),
    SKY_SOFT: token("--sky", "#7dd3fc"),
    TINT: token("--bg-tint", "#eef3ff"),
    // Cloud-provider accents (same tokens as the DevSecOps glows): AWS and Azure.
    AWS: token("--glow-aws", "#ff9900"),
    AZURE: token("--glow-azure", "#0078d4"),
    MINT: token("--mint-strong", "#10b981"),
    WHITE: new Color(0xffffff),
  };
  /** Glossy plastic-and-glass look: clearcoat for highlights, optional glow. */
  const solid = (color: Color, extra: Partial<{ opacity: number; glow: number; rough: number }> = {}) =>
    track(
      new MeshPhysicalMaterial({
        color,
        roughness: extra.rough ?? 0.28,
        metalness: 0.05,
        clearcoat: 0.8,
        clearcoatRoughness: 0.15,
        transparent: extra.opacity !== undefined,
        opacity: extra.opacity ?? 1,
        emissive: extra.glow ? color : new Color(0x000000),
        emissiveIntensity: extra.glow ?? 0,
      }),
    );
  const rimMat = track(new LineBasicMaterial({ color: c.SKY, transparent: true, opacity: 0.9 }));
  const mats = {
    white: solid(c.WHITE),
    tint: solid(c.TINT, { rough: 0.4 }),
    glass: solid(c.SKY_SOFT, { opacity: 0.45, rough: 0.1 }),
    glow: solid(c.BRAND, { glow: 0.55 }),
    deep: solid(c.DEEP, { glow: 0.25 }),
    light: solid(c.SKY, { glow: 1.2 }),
  };
  const add = <T extends Mesh | Line | LineSegments | Group>(o: T, parent: Group = rig) => (parent.add(o), o);
  const shade = (m: Mesh) => ((m.castShadow = true), (m.receiveShadow = true), m);
  /**
   * A rounded box that casts and receives shadows; returns a group so it can be moved or scaled
   * as one. `edges` adds a brand outline (used on the flat panels, where it reads as detail).
   */
  const box = (w: number, h: number, d: number, mat: MeshPhysicalMaterial, at: Vector3, parent: Group = rig) => {
    // Generous radius and many segments: soft, toy-like edges instead of hard corners.
    const r = Math.min(w, h, d) * 0.36;
    const g = new Group();
    g.add(shade(new Mesh(track(new RoundedBoxGeometry(w, h, d, 8, r)), mat)));
    g.position.copy(at);
    return add(g, parent);
  };
  /** Glass platform: frosted base, glowing rim, corner studs, grid, and a soft shadow under it all. */
  const base = (w = 5, d = 3.6) => {
    const ground = new Mesh(track(new PlaneGeometry(w * 3, d * 3)), track(new ShadowMaterial({ opacity: 0.16 })));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.27;
    ground.receiveShadow = true;
    rig.add(ground);
    box(w + 0.4, 0.12, d + 0.4, mats.glass, new Vector3(0, -0.2, 0));
    box(w, 0.28, d, mats.tint, new Vector3(0, 0, 0));
    // Glowing rim along the top edge.
    const rim = new LineSegments(track(new EdgesGeometry(track(new PlaneGeometry(w - 0.06, d - 0.06)))), rimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = 0.145;
    rig.add(rim);
    const studGeo = track(new CylinderGeometry(0.06, 0.06, 0.05, 16));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const stud = shade(new Mesh(studGeo, mats.light));
      stud.position.set(sx * (w / 2 - 0.22), 0.16, sz * (d / 2 - 0.22));
      rig.add(stud);
    }
    const grid = new GridHelper(w - 0.4, 14, c.BRAND, c.BRAND);
    const gridMat = grid.material as LineBasicMaterial;
    gridMat.transparent = true;
    gridMat.opacity = 0.14;
    grid.scale.z = (d - 0.4) / (w - 0.4);
    grid.position.y = 0.146;
    track(grid.geometry);
    track(gridMat);
    rig.add(grid);
  };
  /** A traditional shield outline, extruded and bevelled. */
  const shield = (size: number, mat: MeshPhysicalMaterial) => {
    const sh = new Shape();
    sh.moveTo(0, size);
    sh.quadraticCurveTo(size * 0.55, size * 0.95, size * 0.8, size * 0.8);
    sh.quadraticCurveTo(size * 0.8, -size * 0.3, 0, -size);
    sh.quadraticCurveTo(-size * 0.8, -size * 0.3, -size * 0.8, size * 0.8);
    sh.quadraticCurveTo(-size * 0.55, size * 0.95, 0, size);
    const geo = track(new ExtrudeGeometry(sh, { depth: size * 0.25, bevelEnabled: true, bevelSize: size * 0.07, bevelThickness: size * 0.07, bevelSegments: 10, curveSegments: 48 }));
    geo.center();
    const g = new Group();
    g.add(shade(new Mesh(geo, mat)));
    return g;
  };
  return { c, mats, solid, add, box, base, shield, shade, track };
}
type Kit = ReturnType<typeof kit>;

/** Mounts a model built with the kit: lit, transparent canvas, isometric camera, pointer steering. */
const mountModel =
  (build: (k: Kit) => (s: number) => void, look = new Vector3(0, 0.8, 0), distance = 6.6) =>
  (canvas: HTMLCanvasElement, host: HTMLElement): SceneHandle => {
    const cam = new Vector3(1, 0.82, 1).normalize().multiplyScalar(distance * 1.5);
    const { scene, rig, track, run } = stage(canvas, host, { fov: 30, cam, look });
    const k = kit(rig, track);
    scene.add(new HemisphereLight(k.c.WHITE, k.c.SKY_SOFT, 1.3));
    // Key light with soft shadows, and a blue rim light from behind for colour and separation.
    const sun = new DirectionalLight(k.c.WHITE, 2.2);
    sun.position.set(4, 9, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = sun.shadow.camera.bottom = -5;
    sun.shadow.camera.right = sun.shadow.camera.top = 5;
    sun.shadow.bias = -0.0004;
    sun.shadow.radius = 5;
    scene.add(sun);
    const rim = new DirectionalLight(k.c.SKY, 1.4);
    rim.position.set(-6, 4, -6);
    scene.add(rim);
    const frame = build(k);
    return run((s, p) => {
      steer(rig, s, p, 0.4);
      // One time scale for every model: calmer, slower motion.
      frame(s * 0.7);
    });
  };

/** Insights: a software supply chain. Packages ride a conveyor through a shield gate and come out signed. */
export const mountSupplyChain = mountModel((k) => {
  k.base(4.4, 2.2);
  k.box(4, 0.12, 0.6, k.mats.deep, new Vector3(0, 0.22, 0));
  // Gate with a shield on top.
  k.box(0.14, 1.1, 0.14, k.mats.white, new Vector3(0, 0.8, -0.42));
  k.box(0.14, 1.1, 0.14, k.mats.white, new Vector3(0, 0.8, 0.42));
  k.box(0.14, 0.14, 1, k.mats.white, new Vector3(0, 1.36, 0));
  const gate = k.shield(0.3, k.mats.glow);
  gate.position.set(0, 1.78, 0);
  k.add(gate);
  const pkgGeo = k.track(new RoundedBoxGeometry(0.34, 0.3, 0.34, 8, 0.1));
  const pkgs = Array.from({ length: 6 }, (_, i) => {
    const from = [k.c.AWS, k.c.AZURE, k.c.SKY][i % 3];
    const mat = k.solid(k.c.WHITE);
    mat.emissiveIntensity = 1; // emissive colour is driven per frame
    return { m: k.add(k.shade(new Mesh(pkgGeo, mat))), mat, from, offset: i / 6 };
  });
  const signed = new Color();
  return (s) => {
    for (const p of pkgs) {
      const u = (s * 0.1 + p.offset) % 1;
      p.m.position.set(-1.9 + u * 3.8, 0.45, 0);
      p.m.scale.setScalar(ease(Math.min(u, 1 - u) * 12));
      // Passing the gate, each package eases from its source colour to signed green.
      const t = ease((p.m.position.x + 0.3) / 0.6);
      p.mat.color.copy(signed.copy(p.from).lerp(k.c.MINT, t));
      p.mat.emissive.copy(p.mat.color).multiplyScalar(0.35);
    }
    gate.rotation.y = s * 0.8;
  };
}, new Vector3(0, 0.75, 0), 7.6);
