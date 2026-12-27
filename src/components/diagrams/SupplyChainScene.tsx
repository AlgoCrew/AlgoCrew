"use client";

import { HeroScene, type SceneLoader } from "./HeroScene";
import s from "./heroScene.module.scss";

const loadSupplyChain: SceneLoader = () => import("./supplyChainModel").then((m) => m.mountSupplyChain);

/** Insights card art: the supply-chain model on wide screens, nothing on phones. */
export function SupplyChainScene({ className }: { className?: string }) {
  return <HeroScene className={className ?? s.fill} load={loadSupplyChain} fallback={null} />;
}
