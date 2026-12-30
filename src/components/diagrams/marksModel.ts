/**
 * Logos as solid objects: each `svg[data-mark]` is extruded from its own outline and stands where the svg is laid out,
 * so the page's CSS decides size and place. A mark turns in when its block becomes current (data-active, MotionScope)
 * or has arrived on screen (data-reveal), and out again; at rest it only sways. Each takes its svg's own
 * colour; `data-mark="plate"` also closes the cut-outs with a white plate.
 */
import { DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, Shape } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import type { SceneHandle } from "./layeredPlatformScene";
import { breathe, FOV, studio, token } from "./studio";

/** The icons' drawing size, and how thick a mark is in the same units. */
const BOX = 24;
const DEPTH = 3.2;

const solid = (shapes: Shape[], depth: number) =>
  new ExtrudeGeometry(shapes, { depth, bevelSize: 0.1, bevelThickness: 0.16, bevelSegments: 2, curveSegments: 8 })
    .translate(-BOX / 2, -BOX / 2, -depth / 2)
    .rotateX(Math.PI); // svg y points down

export async function mountMarks(canvas: HTMLCanvasElement, host: HTMLElement): Promise<SceneHandle> {
  await breathe();
  const { renderer, scene, camera, dispose } = studio(canvas, 0.35);
  const key = new DirectionalLight(token("--on-brand"), 2.4);
  key.position.set(-3, 5, 6);
  scene.add(key);

  const white = new MeshPhysicalMaterial({ color: token("--on-brand"), roughness: 0.5 });

  const loader = new SVGLoader();
  const isOn = (svg: Element) => !!svg.closest('[data-active], [data-reveal="in"], [data-reveal=""]');
  const build = (svg: SVGElement) => {
    const paths = [...svg.querySelectorAll("path")].map((p) => `<path d="${p.getAttribute("d")}"/>`).join("");
    const shapes = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg">${paths}</svg>`).paths.flatMap((p) => SVGLoader.createShapes(p));
    const plate = svg.dataset.mark === "plate";
    const group = new Group();
    const own = new MeshPhysicalMaterial({ color: getComputedStyle(svg).color, roughness: 0.42, metalness: 0.1, clearcoat: 0.4 });
    group.add(new Mesh(solid(shapes, DEPTH), own));
    if (plate) {
      const back = new Mesh(solid(shapes.map((shape) => new Shape(shape.getPoints(8))), DEPTH * 0.5), white);
      back.scale.set(0.96, 0.96, 1);
      group.add(back);
    }
    scene.add(group);
    // Place in its own row of marks: they follow each other in, and leave together.
    const row = [...(svg.closest("ul")?.querySelectorAll("svg[data-mark]") ?? [])].indexOf(svg);
    return { svg, group, own, size: 0, row, wait: 0, k: isOn(svg) ? 1 : 0 };
  };
  const marks: ReturnType<typeof build>[] = [];
  for (const svg of host.closest("[data-marks]")?.querySelectorAll<SVGElement>("svg[data-mark]") ?? []) {
    await breathe(); // one mark at a time, so scrolling never waits for all of them
    marks.push(build(svg));
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // One unit is 100 px, so a mark can stand exactly on its svg.
    camera.position.z = h / 200 / Math.tan((FOV * Math.PI) / 360);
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
  let last = 0;
  renderer.setAnimationLoop((ms: number) => {
    const s = ms / 1000;
    const dt = Math.min(s - last, 0.05);
    last = s;
    if (!visible) return;
    const at = host.getBoundingClientRect();
    for (const mark of marks) {
      const on = isOn(mark.svg);
      if (on) {
        // Every frame, because the card a mark sits in may still be moving into place.
        const r = mark.svg.getBoundingClientRect();
        mark.size = r.width / BOX / 100;
        mark.group.position.set((r.left + r.width / 2 - at.left - at.width / 2) / 100, (at.top + at.height / 2 - r.top - r.height / 2) / 100, 0);
      }
      mark.wait = on ? mark.wait + dt : 0;
      if (!on) mark.k += (0 - mark.k) * (1 - Math.exp(-dt * 8));
      else if (mark.wait > mark.row * 0.09) mark.k += (1 - mark.k) * (1 - Math.exp(-dt * 3.5));
      mark.group.visible = mark.k > 0.02;
      mark.group.scale.setScalar(mark.size * Math.max(mark.k, 0.001));
      mark.group.rotation.set(
        0.1 + 0.05 * Math.sin(s * 0.5 + mark.row),
        0.42 * Math.sin(s * 0.55 + mark.row * 0.8) - (1 - mark.k) * 2.2,
        0,
      );
    }
    renderer.render(scene, camera);
  });

  return {
    dispose() {
      ro.disconnect();
      io.disconnect();
      for (const { group } of marks) for (const mesh of group.children) (mesh as Mesh).geometry.dispose();
      for (const material of [...marks.map((mark) => mark.own), white]) material.dispose();
      dispose();
    },
  };
}
