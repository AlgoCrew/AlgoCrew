"use client";

import { HeroScene, type SceneLoader } from "./HeroScene";

const load: SceneLoader = () => import("./practiceLoopModel").then((m) => m.mountPracticeLoop);

/** Dark 3D loop behind the practice documents, where they form a stack (1024px and wider). */
export function PracticeLoop({ className }: { className: string }) {
  return <HeroScene className={className} load={load} fallback={null} minWidth={1024} />;
}
