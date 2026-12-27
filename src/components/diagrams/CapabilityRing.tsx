"use client";

import { HeroScene, type SceneLoader } from "./HeroScene";

const load: SceneLoader = () => import("./capabilityRingModel").then((m) => m.mountCapabilityRing);

/** One dark ring in as many parts as the list beside it; the part being read lifts out (1024px and wider). */
export function CapabilityRing({ className }: { className: string }) {
  return <HeroScene className={className} load={load} fallback={null} minWidth={1024} />;
}
