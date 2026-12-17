/**
 * three.js scenes for the practice rows (owner request, 2026-12-17). Same rules as the hero scene
 * (layeredPlatformScene.ts): plain three.js with named imports, mounted by HeroScene only on wide
 * screens with motion allowed, colours from the CSS tokens, nothing rendered while off screen.
 *
 * - mountImageScene: the practice's WebP on a plane in real 3D space, over a fogged floor grid,
 *   with data particles drifting in depth and a mouse parallax. The canvas is multiplied into the
 *   page (like the static image), so the art's off-white backdrop disappears.
 * - Hand-built models, one per practice (mountPractice), and a supply-chain model for the Insights
 *   card (mountSupplyChain). All share one kit: glass base, brand-edged boxes, shield, pulses.
 */
import {
  ACESFilmicToneMapping, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight,
  EdgesGeometry, ExtrudeGeometry, Fog, GridHelper, Group, HemisphereLight, Line, LineBasicMaterial, LineSegments, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry,
  Scene, Shape, ShadowMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, TubeGeometry, Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { SceneHandle } from "./layeredPlatformScene";

const token = (name: string, fallback: string) =>
  new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);

type Frame = (s: number, pointer: { x: number; y: number }) => void;

/** Renderer, camera, resize, pointer and visibility handling shared by both scenes. */
function stage(canvas: HTMLCanvasElement, host: HTMLElement, opts: { opaqueWhite: boolean; fov: number; cam: Vector3; look: Vector3 }) {
  const renderer = new WebGLRenderer({ canvas, alpha: !opts.opaqueWhite, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  if (opts.opaqueWhite) renderer.setClearColor(0xffffff, 1);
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
/** Smooth 0→1 ramp, and a bell that fades things in and out along a loop. */
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const bell = (u: number) => Math.sin(Math.PI * u);

export const mountImageScene = (url: string) => (canvas: HTMLCanvasElement, host: HTMLElement): SceneHandle => {
  const BRAND = token("--brand", "#1d4ed8");
  const SKY = token("--sky-strong", "#38bdf8");
  // Multiplied into the page like the static image; white clears to nothing.
  canvas.style.mixBlendMode = "multiply";

  const { scene, rig, track, run } = stage(canvas, host, {
    opaqueWhite: true,
    fov: 30,
    cam: new Vector3(0, 1.4, 9.5),
    look: new Vector3(0, 0, 0),
  });
  scene.fog = new Fog(0xffffff, 9, 17);

  const texture = track(new TextureLoader().load(url));
  texture.colorSpace = SRGBColorSpace;
  const art = new Mesh(track(new PlaneGeometry(6.6, 4.95)), track(new MeshBasicMaterial({ map: texture, fog: false, toneMapped: false })));
  rig.add(art);

  // Floor grid in perspective, fading into the fog.
  const grid = new GridHelper(22, 44, BRAND, BRAND);
  const gridMat = grid.material as LineBasicMaterial;
  gridMat.transparent = true;
  gridMat.opacity = 0.28;
  grid.position.y = -1.75;
  track(grid.geometry);
  track(gridMat);
  rig.add(grid);

  // Particles at different depths, so they move against each other with the parallax.
  const dotGeo = track(new SphereGeometry(0.045, 10, 10));
  const dotMats = [BRAND, SKY].map((c) => track(new MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 })));
  const dots = Array.from({ length: 26 }, (_, i) => {
    const dot = new Mesh(dotGeo, dotMats[i % 2]);
    const base = new Vector3((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 3.6, (Math.random() - 0.5) * 3.2);
    dot.scale.setScalar(0.6 + Math.random());
    rig.add(dot);
    return { dot, base, speed: 0.15 + Math.random() * 0.25, phase: Math.random() * 10 };
  });

  return run((s, p) => {
    steer(rig, s, p, 0.45);
    art.position.y = Math.sin(s * 0.9) * 0.08;
    for (const d of dots) {
      d.dot.position.set(
        d.base.x + Math.sin(s * d.speed + d.phase) * 0.25,
        ((d.base.y + s * d.speed * 0.6 + 1.8) % 3.6) - 1.8,
        d.base.z,
      );
    }
  });
};

/* ---------- Hand-built models ---------- */

/** Colours, materials and shape helpers shared by every model. */
function kit(rig: Group, track: <T extends { dispose: () => void }>(x: T) => T) {
  const c = {
    BRAND: token("--brand", "#1d4ed8"),
    DEEP: token("--brand-strong", "#173fae"),
    SKY: token("--sky-strong", "#38bdf8"),
    SKY_SOFT: token("--sky", "#7dd3fc"),
    CYAN: token("--cyan", "#0891b2"),
    TINT: token("--bg-tint", "#eef3ff"),
    // Cloud-provider accents (same tokens as the DevSecOps glows): AWS, Azure, Google Cloud.
    AWS: token("--glow-aws", "#ff9900"),
    AZURE: token("--glow-azure", "#0078d4"),
    GCP: token("--glow-gcp", "#34a853"),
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
    cyan: solid(c.CYAN, { glow: 0.5 }),
    cloud: solid(c.SKY_SOFT, { opacity: 0.85, glow: 0.3, rough: 0.5 }),
    // Little glow: emissive plus filmic tone mapping washes saturated colours out to pastel.
    aws: solid(c.AWS, { glow: 0.12 }),
    azure: solid(c.AZURE, { glow: 0.15 }),
    gcp: solid(c.GCP, { glow: 0.12 }),
    mint: solid(c.MINT, { glow: 0.15 }),
  };
  /** Provider accents in turn: AWS, Azure, Google Cloud, then the brand sky. */
  const accent = (i: number) => [mats.aws, mats.azure, mats.gcp][i % 3];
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
  const line = (pts: Vector3[], opacity = 0.6, parent: Group = rig) =>
    add(new Line(track(new BufferGeometry().setFromPoints(pts)), track(new LineBasicMaterial({ color: c.SKY, transparent: true, opacity }))), parent);
  const dotGeo = track(new SphereGeometry(0.065, 16, 16));
  const dotMats = [c.AWS, c.AZURE, c.GCP, c.SKY].map((color) => track(new MeshBasicMaterial({ color, toneMapped: false })));
  /** A glowing pulse; `i` picks its provider colour. */
  const dot = (i = 3, parent: Group = rig) => add(new Mesh(dotGeo, dotMats[i % 4]), parent);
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
  return { c, mats, accent, solid, add, box, line, dot, base, shield, shade, track };
}
type Kit = ReturnType<typeof kit>;

/** Mounts a model built with the kit: lit, transparent canvas, isometric camera, pointer steering. */
const mountModel =
  (build: (k: Kit) => (s: number) => void, look = new Vector3(0, 0.8, 0), distance = 6.6) =>
  (canvas: HTMLCanvasElement, host: HTMLElement): SceneHandle => {
    const cam = new Vector3(1, 0.82, 1).normalize().multiplyScalar(distance * 1.5);
    const { scene, rig, track, run } = stage(canvas, host, { opaqueWhite: false, fov: 30, cam, look });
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

/** 01 Cloud Consulting & Engineering: nodes, rack, blueprint panel, and a cloud feeding the nodes. */
const cloudModel = mountModel((k) => {
  k.base();
  const nodes = [new Vector3(-0.9, 0.33, 0.7), new Vector3(0.3, 0.33, 1.1), new Vector3(0.9, 0.33, 0.1)];
  for (const at of nodes) {
    k.box(0.62, 0.36, 0.62, k.accent(nodes.indexOf(at)), at);
    k.box(0.4, 0.05, 0.4, k.mats.white, at.clone().add(new Vector3(0, 0.2, 0)));
  }
  for (let i = 0; i < 4; i++) {
    const at = new Vector3(1.75, 0.27 + i * 0.25, -0.95);
    k.box(0.75, 0.22, 0.75, k.mats.white, at);
    k.box(0.4, 0.07, 0.03, k.accent(i), new Vector3(at.x - 0.05, at.y, at.z + 0.38));
  }
  const panel = k.box(1.3, 0.9, 0.04, k.mats.tint, new Vector3(-1.85, 0.75, -0.7));
  panel.rotation.y = 0.5;
  [[[-0.45, 0.25], [0.1, 0.25], [0.1, -0.2]], [[-0.3, -0.25], [0.4, -0.25]], [[0.25, 0.3], [0.25, 0], [0.45, 0]]].forEach((pts) =>
    k.line(pts.map(([x, y]) => new Vector3(x, y, 0.03)), 0.9, panel),
  );

  const cloud = new Group();
  ([[0, 0, 0, 0.62], [0.55, -0.12, 0.05, 0.48], [-0.55, -0.15, 0, 0.45], [0.2, 0.32, -0.1, 0.45], [-0.25, 0.25, 0.1, 0.38]] as const).forEach(
    ([x, y, z, r]) => {
      const puff = k.shade(new Mesh(k.track(new SphereGeometry(r, 40, 28)), k.mats.cloud));
      puff.position.set(x, y, z);
      cloud.add(puff);
    },
  );
  cloud.position.set(-0.1, 2.15, 0.1);
  k.add(cloud);

  const links = nodes.map((node, i) => {
    const from = new Vector3(-0.1 + (i - 1) * 0.3, 1.7, 0.1);
    const to = node.clone().add(new Vector3(0, 0.25, 0));
    k.line([from, to]);
    return { d: k.dot(i), from, to, offset: i / 3 };
  });
  const pipe = new CatmullRomCurve3([new Vector3(1.75, 1.3, -0.95), new Vector3(1.8, 2.3, -0.6), new Vector3(1.2, 2.75, -0.1), new Vector3(0.55, 2.35, 0.1)]);
  k.add(new Mesh(k.track(new TubeGeometry(pipe, 48, 0.07, 10, false)), k.solid(k.c.SKY_SOFT, { opacity: 0.45 })));
  const blockGeo = k.track(new RoundedBoxGeometry(0.15, 0.15, 0.15, 6, 0.05));
  const blocks = [0, 0.33, 0.66].map((offset, i) => ({ b: k.add(k.shade(new Mesh(blockGeo, k.accent(i)))), offset }));

  return (s) => {
    cloud.position.y = 2.15 + Math.sin(s * 1.1) * 0.06;
    for (const l of links) {
      const u = (s * 0.4 + l.offset) % 1;
      l.d.position.lerpVectors(l.from, l.to, ease(u));
      l.d.scale.setScalar(bell(u));
    }
    for (const { b, offset } of blocks) {
      const u = (s * 0.18 + offset) % 1;
      b.position.copy(pipe.getPointAt(u));
      b.scale.setScalar(bell(u));
      b.rotation.set(s, s * 0.7, 0);
    }
  };
}, new Vector3(0, 0.95, 0), 7.3);

/** 02 DevOps & DevSecOps: an infinity-loop pipeline with builds riding it, stage gates and a gear. */
const devopsModel = mountModel((k) => {
  k.base();
  // Lemniscate: the build-and-operate loop.
  const loop = new CatmullRomCurve3(
    Array.from({ length: 48 }, (_, i) => {
      const t = (i / 48) * Math.PI * 2;
      const d = 1 + Math.sin(t) ** 2;
      return new Vector3((1.9 * Math.cos(t)) / d, 0.55 + Math.sin(t * 2) * 0.12, (1.9 * Math.sin(t) * Math.cos(t)) / d + 0.1);
    }),
    true,
  );
  k.add(k.shade(new Mesh(k.track(new TubeGeometry(loop, 220, 0.13, 16, true)), k.mats.deep)));
  k.add(new Mesh(k.track(new TubeGeometry(loop, 220, 0.21, 16, true)), k.solid(k.c.SKY_SOFT, { opacity: 0.22, rough: 0.1 })));
  // Stage gates around the loop, the security gate in the middle.
  [0.08, 0.3, 0.58, 0.8].forEach((u, i) => {
    const at = loop.getPointAt(u);
    k.box(0.32, 0.5, 0.32, k.accent(i), new Vector3(at.x, 0.4, at.z - 0.55));
    k.box(0.22, 0.05, 0.22, k.mats.white, new Vector3(at.x, 0.68, at.z - 0.55));
  });
  const gate = k.shield(0.32, k.mats.glow);
  gate.position.set(0, 1.25, 0.1);
  k.add(gate);
  // Container stack: built artefacts waiting to ship.
  for (let x = 0; x < 3; x++) for (let z = 0; z < 2; z++) for (let y = 0; y < 2; y++)
    k.box(0.26, 0.22, 0.26, y ? k.accent(x + z * 3) : k.mats.white, new Vector3(-1.9 + x * 0.3, 0.27 + y * 0.24, -1.15 + z * 0.3));
  const gear = k.shade(new Mesh(k.track(new TorusGeometry(0.3, 0.1, 24, 48)), k.mats.white));
  gear.position.set(1.85, 0.4, 1.15);
  gear.rotation.x = -Math.PI / 2;
  k.add(gear);
  const blockGeo = k.track(new RoundedBoxGeometry(0.24, 0.24, 0.24, 6, 0.08));
  const builds = Array.from({ length: 8 }, (_, i) => ({ b: k.add(k.shade(new Mesh(blockGeo, k.accent(i)))), offset: i / 8 }));
  return (s) => {
    for (const { b, offset } of builds) {
      b.position.copy(loop.getPointAt((s * 0.08 + offset) % 1)).add(new Vector3(0, 0.22, 0));
      b.rotation.y = s;
    }
    gear.rotation.z = s * 0.8;
    gate.rotation.y = Math.sin(s * 0.8) * 0.4;
  };
});

/** 03 Cloud Security: a shield and lock over the platform, guarded nodes and a scanning ring. */
const securityModel = mountModel((k) => {
  k.base();
  const guard = new Group();
  const sh = k.shield(0.75, k.solid(k.c.SKY_SOFT, { opacity: 0.85, glow: 0.2 }));
  guard.add(sh);
  k.box(0.5, 0.4, 0.16, k.mats.deep, new Vector3(0, -0.12, 0.2), guard);
  k.box(0.08, 0.14, 0.04, k.mats.light, new Vector3(0, -0.12, 0.29), guard);
  const shackle = k.shade(new Mesh(k.track(new TorusGeometry(0.17, 0.045, 16, 32, Math.PI)), k.mats.white));
  shackle.position.set(0, 0.08, 0.2);
  guard.add(shackle);
  guard.position.set(0, 1.55, 0);
  k.add(guard);
  // Guarded workloads in a ring, each linked to the shield.
  const ring = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    const at = new Vector3(Math.cos(a) * 1.7, 0.3, Math.sin(a) * 1.2);
    k.box(0.42, 0.32, 0.42, k.accent(i), at);
    k.box(0.26, 0.04, 0.26, k.mats.white, at.clone().add(new Vector3(0, 0.18, 0)));
    const from = at.clone().add(new Vector3(0, 0.2, 0));
    const to = new Vector3(0, 1.1, 0);
    k.line([from, to], 0.4);
    return { d: k.dot(i), from, to, offset: i / 6 };
  });
  const scan = new Mesh(k.track(new TorusGeometry(1, 0.02, 6, 64)), k.solid(k.c.SKY, { opacity: 0.8, glow: 1 }));
  scan.rotation.x = -Math.PI / 2;
  scan.position.y = 0.17;
  k.add(scan);
  return (s) => {
    guard.position.y = 1.55 + Math.sin(s * 1.2) * 0.07;
    guard.rotation.y = Math.sin(s * 0.6) * 0.5;
    const r = (s * 0.5) % 1;
    scan.scale.set(0.4 + r * 1.8, 0.4 + r * 1.3, 1);
    (scan.material as MeshStandardMaterial).opacity = 0.9 * (1 - r);
    for (const l of ring) {
      const u = (s * 0.35 + l.offset) % 1;
      l.d.position.lerpVectors(l.from, l.to, ease(u));
      l.d.scale.setScalar(bell(u));
    }
  };
});

/** 04 Compliance & Governance: control documents with checks ticking on, a magnifier and evidence blocks. */
const complianceModel = mountModel((k) => {
  k.base();
  const docs = [-1.1, 0, 1.1].map((x, i) => {
    const doc = k.box(0.95, 1.25, 0.06, k.mats.white, new Vector3(x, 0.85 + i * 0.08, -0.6 + i * 0.25));
    doc.rotation.y = 0.35;
    const checks = [0.35, 0.05, -0.25].map((y) => {
      k.box(0.45, 0.05, 0.02, k.mats.tint, new Vector3(0.12, y, 0.04), doc);
      return k.box(0.16, 0.16, 0.04, k.mats.mint, new Vector3(-0.28, y, 0.04), doc);
    });
    return { doc, checks };
  });
  const lens = new Group();
  lens.add(k.shade(new Mesh(k.track(new TorusGeometry(0.32, 0.06, 16, 48)), k.mats.glow)));
  const glass = new Mesh(k.track(new SphereGeometry(0.3, 24, 16)), k.solid(k.c.SKY_SOFT, { opacity: 0.35 }));
  glass.scale.z = 0.15;
  lens.add(glass);
  const handle = k.shade(new Mesh(k.track(new CylinderGeometry(0.05, 0.06, 0.6, 20)), k.mats.deep));
  handle.position.set(0.32, -0.32, 0);
  handle.rotation.z = Math.PI / 4;
  lens.add(handle);
  k.add(lens);
  for (let i = 0; i < 4; i++) k.box(0.5, 0.16, 0.36, k.accent(i), new Vector3(1.6, 0.24 + i * 0.18, 1.0));
  return (s) => {
    // Checks ease on one by one across the documents, then all fade out together and start again.
    const phase = (s * 0.12) % 1;
    const out = 1 - ease((phase - 0.9) * 10);
    docs.forEach(({ checks }, di) =>
      checks.forEach((c, ci) => c.scale.setScalar(Math.max(0.001, ease((phase - (di * 3 + ci) * 0.085) * 10) * out))),
    );
    lens.position.set(Math.sin(s * 0.5) * 1.1, 1.15 + Math.sin(s * 1.1) * 0.08, 0.6);
    lens.rotation.set(-0.3, 0.35, 0);
  };
});

/** 05 Managed Cloud Services: a live dashboard (bars, trend line, gauge) next to the servers it watches. */
const managedModel = mountModel((k) => {
  k.base();
  const screen = k.box(2.4, 1.5, 0.08, k.mats.white, new Vector3(-0.3, 1.15, -0.7));
  screen.rotation.y = 0.2;
  k.box(0.12, 0.5, 0.12, k.mats.white, new Vector3(-0.3, 0.4, -0.75));
  const bars = Array.from({ length: 6 }, (_, i) => {
    const bar = k.box(0.18, 1, 0.04, k.accent(i), new Vector3(-0.95 + i * 0.26, -0.55, 0.06), screen);
    return bar;
  });
  const trendPts = Array.from({ length: 12 }, (_, i) => new Vector3(-0.95 + i * 0.17, 0.35, 0.07));
  const trend = k.line(trendPts, 0.9, screen);
  const gauge = k.shade(new Mesh(k.track(new TorusGeometry(0.28, 0.05, 16, 48, Math.PI * 1.5)), k.mats.mint));
  gauge.position.set(1.6, 0.75, 0.5);
  k.add(gauge);
  const needle = k.box(0.04, 0.24, 0.04, k.mats.white, new Vector3(1.6, 0.75, 0.55));
  for (let i = 0; i < 3; i++) {
    k.box(0.7, 0.24, 0.6, k.accent(i), new Vector3(1.5, 0.28 + i * 0.27, -0.9));
    k.box(0.3, 0.06, 0.02, k.mats.white, new Vector3(1.4, 0.28 + i * 0.27, -0.59));
  }
  const alerts = [0, 0.5].map((offset, i) => ({ d: k.dot(i * 2), offset }));
  return (s) => {
    bars.forEach((b, i) => {
      const h = 0.35 + (Math.sin(s * 1.3 + i * 0.9) + 1) * 0.3;
      b.scale.y = h;
      b.position.y = -0.62 + h / 2;
    });
    const pos = (trend.geometry as BufferGeometry).attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, 0.35 + Math.sin(s * 1.5 + i * 0.6) * 0.12);
    pos.needsUpdate = true;
    needle.rotation.z = Math.sin(s * 0.9) * 1.1;
    for (const a of alerts) {
      const u = (s * 0.4 + a.offset) % 1;
      a.d.position.lerpVectors(new Vector3(1.5, 1.05, -0.9), new Vector3(0.3, 1.2, -0.5), ease(u));
      a.d.scale.setScalar(bell(u));
    }
  };
});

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

const MODELS: Record<string, (canvas: HTMLCanvasElement, host: HTMLElement) => SceneHandle> = {
  "cloud-consulting": cloudModel,
  devops: devopsModel,
  "cloud-security": securityModel,
  compliance: complianceModel,
  "managed-cloud-services": managedModel,
};

/** The practice's hand-built model, or its image in 3D space when it has none. */
export const mountPractice = (slug: string, src: string) => MODELS[slug] ?? mountImageScene(src);
