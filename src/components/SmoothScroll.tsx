"use client";

import { useEffect } from "react";

/**
 * Calmer mouse-wheel and trackpad scrolling for the whole site: each notch travels less and glides to a stop.
 * Touch, keyboard and the scrollbar stay native. Off with reduced motion.
 * A box that scrolls by itself needs `data-lenis-prevent`.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis: import("lenis").default | undefined;
    let gone = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (!gone) lenis = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.7, stopInertiaOnNavigate: true });
    });
    // A glide still running would drag the page back from where a link, a key or a script has just sent it.
    const settle = () => {
      lenis?.stop();
      lenis?.start();
    };
    window.addEventListener("click", settle, true);
    window.addEventListener("keydown", settle, true);
    return () => {
      gone = true;
      window.removeEventListener("click", settle, true);
      window.removeEventListener("keydown", settle, true);
      lenis?.destroy();
    };
  }, []);

  return null;
}
