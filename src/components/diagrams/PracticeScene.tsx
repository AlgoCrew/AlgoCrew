"use client";

import type { ReactNode } from "react";
import { HeroScene, type SceneLoader } from "./HeroScene";
import s from "./heroScene.module.scss";

/** Loaders are cached per key so HeroScene's effect sees a stable function. */
const loaders = new Map<string, SceneLoader>();
const cached = (key: string, make: () => SceneLoader): SceneLoader => {
  if (!loaders.has(key)) loaders.set(key, make());
  return loaders.get(key)!;
};

/**
 * Practice art: the static image (fallback on phones, with reduced motion and until loaded),
 * swapped for the practice's three.js model on wide screens.
 */
export function PracticeScene({ slug, src, fallback }: { slug: string; src: string; fallback: ReactNode }) {
  const load = cached(`practice:${slug}`, () => () => import("./practiceScenes").then((m) => m.mountPractice(slug, src)));
  return <HeroScene className={s.fill} load={load} fallback={fallback} />;
}

const loadSupplyChain: SceneLoader = () => import("./practiceScenes").then((m) => m.mountSupplyChain);

/** Insights card art: the supply-chain model on wide screens, nothing on phones. */
export function SupplyChainScene({ className }: { className?: string }) {
  return <HeroScene className={className ?? s.fill} load={loadSupplyChain} fallback={null} />;
}
