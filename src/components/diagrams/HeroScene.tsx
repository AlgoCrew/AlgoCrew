"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { SceneHandle } from "./layeredPlatformScene";
import s from "./heroScene.module.scss";

/** Loads a scene's mount function; the import inside keeps three.js in its own chunk. */
export type SceneLoader = () => Promise<(canvas: HTMLCanvasElement, host: HTMLElement) => SceneHandle | Promise<SceneHandle>>;
const loadLayeredPlatform: SceneLoader = () => import("./layeredPlatformScene").then((m) => m.mountLayeredPlatform);

/**
 * Wraps the CSS layer stack and swaps in the WebGL scene when it is worth it
 * (roadmap T9.01, 08 §10.3). Gating kept from the original HeroCanvas wrapper:
 * - only at 860 px and wider (`minWidth`),
 * - never with reduced motion (the CSS stack is already static then),
 * - only when WebGL is available,
 * - the three.js code is a separate chunk, fetched when the scene is within a screen and a half of view.
 * Until the scene is ready, and whenever any check fails, the CSS stack stays.
 */
const MIN_WIDTH = 860;

function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function HeroScene({
  fallback,
  load = loadLayeredPlatform,
  className,
  minWidth = MIN_WIDTH,
}: {
  fallback: ReactNode;
  /** Which scene to mount; the hero's layered platform by default. */
  load?: SceneLoader;
  /** Overrides the host's fixed hero height. */
  className?: string;
  minWidth?: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia(`(min-width: ${minWidth}px)`);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let handle: { dispose: () => void } | undefined;
    let cancelled = false;
    let starting = false; // a second start during the import would mount the scene twice

    const stop = () => {
      handle?.dispose();
      handle = undefined;
      setReady(false);
    };
    const start = async () => {
      if (handle || starting || !wide.matches || reduced.matches || !webglAvailable()) return;
      starting = true;
      try {
        const mount = await load();
        if (cancelled || !canvas.current || !host.current || !wide.matches || reduced.matches) return;
        const scene = await mount(canvas.current, host.current);
        // The page, the width or the motion setting may have changed while the scene was being built.
        if (cancelled || !wide.matches || reduced.matches) return scene.dispose();
        handle = scene;
        setReady(true);
      } finally {
        starting = false;
      }
    };
    const sync = () => (wide.matches && !reduced.matches ? start() : stop());

    // Starting a scene blocks the page for a moment: never at page load, only once the reader is on the way to it.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      idle(() => void sync());
      wide.addEventListener("change", sync);
      reduced.addEventListener("change", sync);
    }, { rootMargin: "150% 0px" });
    if (host.current) near.observe(host.current);
    return () => {
      cancelled = true;
      near.disconnect();
      wide.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      stop();
    };
  }, [load, minWidth]);

  return (
    <div ref={host} className={className ?? s.host} aria-hidden="true" data-scene-ready={ready || undefined}>
      <div className={ready ? s.hidden : undefined}>{fallback}</div>
      <canvas ref={canvas} className={ready ? s.canvas : s.hidden} />
    </div>
  );
}
