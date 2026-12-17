"use client";

import { type ReactNode, useRef } from "react";
import s from "./tilt.module.scss";

/**
 * Tilts its child towards the pointer in 3D (owner request, 2026-12-17). Pointer position goes into
 * CSS variables; the stylesheet does the transform, and drops it under reduced motion.
 * Children marked [data-depth] lift towards the viewer for a layered look.
 */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const set = (x: number, y: number) => {
    ref.current?.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    ref.current?.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
  };
  return (
    <div
      ref={ref}
      className={[s.tilt, className].filter(Boolean).join(" ")}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => set(0, 0)}
    >
      {children}
    </div>
  );
}
