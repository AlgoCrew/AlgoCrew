/**
 * three.js object beside a practice's capabilities: one polished dark ring cut into a part per capability. It turns
 * with the scroll so the capability being read faces the list, lifts out and lights up. Same rules as the other
 * scenes: mounted by HeroScene, colours from the CSS tokens, nothing rendered while off screen.
 */
import { ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, Shape, Vector2 } from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import type { SceneHandle } from "./layeredPlatformScene";
import { breathe, FOV, readingAt, studio, token } from "./studio";

const TAU = Math.PI * 2;
/** Slim, with a small round edge: a machined ring, neither slices of a chart nor beads. */
const INNER = 0.68;
const DEPTH = 0.13;
const BEVEL = 0.05;
/** Half the space between two parts. */
const GAP = 0.016;

/** Corner radius of the flat top. */
const CORNER = 0.015;

/** One part, centred on angle 0: the flat top's outline, which the bevel then rounds outwards on every side. */
function part(count: number) {
  const half = Math.PI / count;
  const outer = 1 - BEVEL;
  const inner = INNER + BEVEL;
  const points: Vector2[] = [];
  const arc = (cx: number, cy: number, radius: number, from: number, to: number, steps: number) => {
    for (let i = 0; i < steps; i++) {
      const a = from + ((to - from) * i) / steps;
      points.push(new Vector2(cx + radius * Math.cos(a), cy + radius * Math.sin(a)));
    }
  };
  /** Angle of a corner's centre, so the end faces keep the same gap at every radius. */
  const at = (radius: number) => half - Math.asin((GAP + BEVEL + CORNER) / radius);
  const ro = outer - CORNER;
  const ri = inner + CORNER;
  const ao = at(ro);
  const ai = at(ri);
  const quarter = Math.PI / 2;
  arc(0, 0, outer, -ao, ao, 40);
  arc(ro * Math.cos(ao), ro * Math.sin(ao), CORNER, ao, half + quarter, 8);
  arc(ri * Math.cos(ai), ri * Math.sin(ai), CORNER, half + quarter, ai + Math.PI, 8);
  arc(0, 0, inner, ai, -ai, 28);
  arc(ri * Math.cos(ai), -ri * Math.sin(ai), CORNER, Math.PI - ai, 3 * quarter - half, 8);
  arc(ro * Math.cos(ao), -ro * Math.sin(ao), CORNER, -quarter - half, -ao, 8);
  const flat = new ExtrudeGeometry(new Shape(points), {
    depth: DEPTH, bevelSize: BEVEL, bevelThickness: BEVEL, bevelSegments: 14,
  }).translate(0, 0, -DEPTH / 2);
  // Shared points give one smooth, polished surface instead of facets.
  flat.deleteAttribute("uv");
  flat.deleteAttribute("normal");
  const smooth = mergeVertices(flat, 1e-4);
  flat.dispose();
  smooth.computeVertexNormals();
  return smooth;
}

export async function mountCapabilityRing(canvas: HTMLCanvasElement, host: HTMLElement): Promise<SceneHandle> {
  const steps = [...(host.closest("[data-capabilities]")?.querySelectorAll("[data-step]") ?? [])];
  const count = Math.max(steps.length, 3);
  const { renderer, scene, camera, dispose } = studio(canvas);

  const dark = token("--dark-2").lerp(token("--brand"), 0.12);
  const lit = token("--brand").lerp(token("--sky-strong"), 0.22);
  await breathe();
  const geometry = part(count);
  const ring = new Group();
  const parts = Array.from({ length: count }, (_, i) => {
    const material = new MeshPhysicalMaterial({
      color: dark, emissive: lit, emissiveIntensity: 0, roughness: 0.22, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.12,
    });
    const mesh = new Mesh(geometry, material);
    mesh.rotation.z = (-i / count) * TAU;
    ring.add(mesh);
    return mesh;
  });
  const tilt = new Group();
  tilt.add(ring);
  scene.add(tilt);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Room for the ring and the lifted part, across and (foreshortened by the tilt) up.
    camera.position.z = Math.max(1.2 / camera.aspect, 1.02) / Math.tan((FOV * Math.PI) / 360);
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  io.observe(host);

  await renderer.compileAsync(scene, camera); // the graphics chip prepares off the main thread
  let progress = readingAt(steps);
  let last = 0;
  renderer.setAnimationLoop((ms: number) => {
    const s = ms / 1000;
    const dt = Math.min(s - last, 0.05);
    last = s;
    if (!visible) return;
    progress += (readingAt(steps) - progress) * (1 - Math.exp(-dt * 6));
    // Rest on each capability, then turn quickly to the next.
    const i = Math.floor(progress);
    const f = Math.min(Math.max((progress - i - 0.3) / 0.4, 0), 1);
    const p = i + f * f * (3 - 2 * f);
    ring.rotation.z = (p / count) * TAU - 0.35; // the part being read sits at the right, towards the list
    tilt.rotation.set(-0.8 + Math.sin(s * 0.5) * 0.03, Math.sin(s * 0.37) * 0.06, 0);
    parts.forEach((mesh, n) => {
      const on = Math.max(0, 1 - Math.abs(p - n));
      const angle = mesh.rotation.z;
      mesh.position.set(Math.cos(angle) * 0.13 * on, Math.sin(angle) * 0.13 * on, 0.2 * on);
      mesh.material.color.lerpColors(dark, lit, on);
      mesh.material.emissiveIntensity = 0.3 * on;
    });
    renderer.render(scene, camera);
  });

  return {
    dispose() {
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      for (const mesh of parts) mesh.material.dispose();
      dispose();
    },
  };
}
