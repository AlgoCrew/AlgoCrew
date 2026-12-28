"use client";

import { HeroScene, type SceneLoader } from "./HeroScene";

const load: SceneLoader = () => import("./marksModel").then((m) => m.mountMarks);

/**
 * One canvas that draws every `svg[data-mark]` inside the nearest [data-marks] as a solid 3D object, in the svg's own
 * place. The flat svgs stay as they are without WebGL or motion, and hide themselves once [data-scene-ready] is set.
 */
export function Marks({ className, minWidth }: { className: string; minWidth: number }) {
  return <HeroScene className={className} load={load} fallback={null} minWidth={minWidth} />;
}
