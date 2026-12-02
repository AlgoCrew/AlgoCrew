"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { HeroCrystal } from "./HeroCrystal";

/* Below this width the crystal is not mounted at all. A transmission pass
   costs an extra scene render per frame, which phones spend on scrolling
   instead — the CSS aurora already carries the hero there. */
const MIN_WIDTH = 860;

export function HeroCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const wide = window.matchMedia(`(min-width: ${MIN_WIDTH}px)`);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setEnabled(wide.matches);
      setStill(reduced.matches);
    };
    sync();

    wide.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      wide.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  // Stop rendering once the hero has scrolled past — nothing below it pays
  // for a canvas it cannot see.
  useEffect(() => {
    const el = wrap.current;
    if (!el || !enabled) return;

    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);

  return (
    <div ref={wrap} style={{ position: "absolute", inset: 0 }}>
      {enabled && (
        <Canvas
          /* Reduced motion renders a single frame and stops. */
          frameloop={still ? "demand" : visible ? "always" : "never"}
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 6.2], fov: 38 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
          style={{ pointerEvents: "none" }}
        >
          <HeroCrystal still={still} />
        </Canvas>
      )}
    </div>
  );
}
