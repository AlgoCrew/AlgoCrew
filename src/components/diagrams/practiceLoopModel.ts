/**
 * three.js object behind the practice documents: one closed, polished dark ribbon that takes a new shape for each
 * practice as the page scrolls (hub ring, delivery loop, shield, control frame, monitoring wave). Same rules as the
 * other scenes: plain three.js, mounted by HeroScene only on wide screens with motion allowed, colours from the CSS
 * tokens, nothing rendered while off screen.
 */
import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, DirectionalLight, DynamicDrawUsage,
  Mesh, MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, Scene, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { SceneHandle } from "./layeredPlatformScene";

/** Rings along the ribbon, and points around each ring. */
const RINGS = 280;
const AROUND = 28;
const SAMPLES = 240;
export const FOV = 24;
const TAU = Math.PI * 2;

export const token = (name: string) => new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());

/** Each shape by angle, clockwise from the top; `x` and `y` are its half width and half height. */
const pow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
const SHAPES: ((t: number, x: number, y: number) => [number, number, number])[] = [
  (t, x, y) => [x * Math.sin(t), y * Math.cos(t), 0.5 * Math.sin(t)],
  (t, x, y) => [x * Math.sin(t), y * Math.sin(2 * t), 0.6 * Math.cos(t)],
  (t, x, y) => {
    const c = Math.cos(t);
    // Broad shoulders above the middle, tapering to a point below it.
    return [x * pow(Math.sin(t), 0.6) * (c > 0 ? 1 : 1 - 0.45 * c * c), y * (c > 0 ? pow(c, 0.4) : c), 0.35 * Math.cos(2 * t)];
  },
  (t, x, y) => [x * pow(Math.sin(t), 0.45), y * pow(Math.cos(t), 0.45), 0.3 * Math.sin(2 * t)],
  (t, x, y) => {
    const r = 0.93 + 0.07 * Math.cos(3 * t);
    return [x * r * Math.sin(t), y * r * Math.cos(t), 0.6 * Math.sin(3 * t)];
  },
];
/** Half turns of the ribbon around the loop, per shape. */
const TWIST = [2, 4, 2, 2, 4];

/** Renderer, camera and the lit room a dark polished object reflects. Shared with capabilityRingModel.ts. */
export function studio(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);

  // A studio to reflect: this is what makes dark plates read as polished rather than flat.
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.5;
  const rim = new DirectionalLight(token("--sky-strong"), 3.2);
  rim.position.set(-6, -2, 2);
  const key = new DirectionalLight(token("--brand"), 6);
  key.position.set(5, 5, 3);
  scene.add(rim, key);
  return {
    renderer,
    scene,
    camera,
    dispose() {
      renderer.setAnimationLoop(null);
      env.dispose();
      renderer.dispose();
    },
  };
}

/** Reading position: 0 at the middle of the first step, 1 at the second, and so on. */
export function readingAt(steps: Element[]) {
  const middle = window.innerHeight / 2;
  let before = 0;
  for (let i = 0; i < steps.length; i++) {
    const r = steps[i].getBoundingClientRect();
    const centre = r.top + r.height / 2;
    if (centre > middle) return i === 0 ? 0 : i - 1 + (middle - before) / (centre - before);
    before = centre;
  }
  return Math.max(steps.length - 1, 0);
}

export function mountPracticeLoop(canvas: HTMLCanvasElement, host: HTMLElement): SceneHandle {
  const steps = [...(host.closest("[data-steps]")?.querySelectorAll("[data-step]") ?? [])];
  const { renderer, scene, camera, dispose } = studio(canvas);

  const geometry = new BufferGeometry();
  const position = new BufferAttribute(new Float32Array(RINGS * AROUND * 3), 3).setUsage(DynamicDrawUsage);
  geometry.setAttribute("position", position);
  const index: number[] = [];
  for (let n = 0; n < RINGS; n++) {
    for (let k = 0; k < AROUND; k++) {
      const n1 = ((n + 1) % RINGS) * AROUND;
      const k1 = (k + 1) % AROUND;
      index.push(n * AROUND + k, n * AROUND + k1, n1 + k, n * AROUND + k1, n1 + k1, n1 + k);
    }
  }
  geometry.setIndex(index);
  const material = new MeshPhysicalMaterial({
    color: token("--dark-2").lerp(token("--brand"), 0.12), roughness: 0.26, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.12,
  });
  const ribbon = new Mesh(geometry, material);
  ribbon.frustumCulled = false; // the points move, its bounds do not
  scene.add(ribbon);

  /** Half width of the ribbon where it is widest. */
  let wide = 0;
  let loops: Vector3[][] = [];
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // One unit is 100 px at the loop's depth, so its size follows the documents in front of it.
    camera.position.z = h / 200 / Math.tan((FOV * Math.PI) / 360);
    camera.updateProjectionMatrix();
    // Widest on the right, so it may use the page margin there; thin on the left, next to the copy.
    wide = Math.min(w / 200 - 2.1, 1) * 0.72;
    const x = w / 200 - wide - 0.1;
    const y = h / 200 - wide - 0.2;
    loops = SHAPES.map((shape) => {
      const points = Array.from({ length: 96 }, (_, i) => new Vector3(...shape((i / 96) * TAU, x, y)));
      const curve = new CatmullRomCurve3(points, true);
      curve.arcLengthDivisions = 600;
      return curve.getSpacedPoints(SAMPLES);
    });
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  io.observe(host);

  const a = new Vector3();
  const b = new Vector3();
  /** Point at `u` (0 to 1) on the loop between shapes `from` and `to`. */
  const at = (out: Vector3, u: number, from: Vector3[], to: Vector3[], mix: number) => {
    const f = (((u % 1) + 1) % 1) * SAMPLES;
    const i = Math.floor(f);
    out.lerpVectors(from[i], from[i + 1], f - i);
    return out.lerp(b.lerpVectors(to[i], to[i + 1], f - i), mix);
  };
  const pos = new Vector3();
  const along = new Vector3();
  const side = new Vector3();
  const face = new Vector3();

  let progress = readingAt(steps);
  let last = 0;
  renderer.setAnimationLoop((ms: number) => {
    const s = ms / 1000;
    const dt = Math.min(s - last, 0.05);
    last = s;
    if (!visible || !loops.length) return;
    progress += (readingAt(steps) - progress) * (1 - Math.exp(-dt * 5));
    const p = Math.min(Math.max(progress, 0), SHAPES.length - 1);
    const i = Math.min(Math.floor(p), SHAPES.length - 2);
    const f = p - i;
    const mix = f * f * (3 - 2 * f); // each shape settles while its practice is read
    const twist = TWIST[i] + (TWIST[i + 1] - TWIST[i]) * mix;
    const roll = p * 1.1 + s * 0.12;
    for (let n = 0; n < RINGS; n++) {
      const u = n / RINGS;
      at(pos, u, loops[i], loops[i + 1], mix);
      along.copy(at(a, u + 0.004, loops[i], loops[i + 1], mix)).sub(pos).normalize();
      side.set(0, 0, 1).addScaledVector(along, -along.z).normalize();
      face.crossVectors(side, along);
      // Widest at the upper right (u = 0.2), a third of that opposite.
      const w = wide * (0.66 + 0.34 * Math.cos((u - 0.2) * TAU));
      const turn = u * twist * Math.PI + roll;
      const c = Math.cos(turn);
      const d = Math.sin(turn);
      for (let k = 0; k < AROUND; k++) {
        const g = (k / AROUND) * TAU;
        const e = w * Math.cos(g);
        const h = w * 0.34 * Math.sin(g);
        const q = e * c - h * d;
        const r = e * d + h * c;
        position.setXYZ(
          n * AROUND + k,
          pos.x + face.x * q + side.x * r,
          pos.y + face.y * q + side.y * r,
          pos.z + face.z * q + side.z * r,
        );
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    renderer.render(scene, camera);
  });

  return {
    dispose() {
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      dispose();
    },
  };
}
