/** What the three.js scenes of the practices share: renderer, lighting, colour tokens and the reading position. */
import {
  ACESFilmicToneMapping, Color, DirectionalLight, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const FOV = 24;

/** Lets the browser draw a frame before the next piece of work. */
export const breathe = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));

export const token = (name: string) => new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());

/** Renderer, camera and the lit room a dark polished object reflects. */
export function studio(canvas: HTMLCanvasElement, light = 1) {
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
  scene.environmentIntensity = 0.5 * light;
  const rim = new DirectionalLight(token("--sky-strong"), 3.2 * light);
  rim.position.set(-6, -2, 2);
  const key = new DirectionalLight(token("--brand"), 6 * light);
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
