"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Keeps --at on a [data-steps] list level with the scroll. Returns the clean-up. */
function followScroll(list: HTMLElement, reduced: boolean) {
  const items = [...list.querySelectorAll("[data-step]")];
  let at = -1; // -1: not drawn yet, so the first draw jumps
  let frame = 0;
  let before = 0;

  /** The change from one item to the next runs while the line between them crosses the middle 60% of the screen. */
  const target = () => {
    const h = window.innerHeight;
    return items.slice(1).reduce((sum, el) => {
      const f = Math.min(Math.max((0.8 - el.getBoundingClientRect().top / h) / 0.6, 0), 1);
      return sum + (reduced ? Math.round(f) : f * f * (3 - 2 * f));
    }, 0);
  };
  const step = (now: number) => {
    const to = target();
    // Eased, so a jump (Page Down, a link) is still a movement. `now` can be earlier than `before` on a busy page.
    const dt = Math.min(Math.max(now - before, 0), 50);
    at = at < 0 || reduced ? to : at + (to - at) * (1 - Math.exp(-dt / 140));
    if (Math.abs(to - at) < 0.001) at = to;
    before = now;
    list.style.setProperty("--at", at.toFixed(4));
    frame = at === to ? 0 : requestAnimationFrame(step);
  };
  const start = () => {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(step);
  };
  start();
  window.addEventListener("scroll", start, { passive: true });
  window.addEventListener("resize", start);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", start);
    window.removeEventListener("resize", start);
  };
}

/**
 * Site-wide motion (docs/website-transformation/08 §8, roadmap T9.03 and T9.04). One observer
 * for the whole page instead of a client wrapper around every block:
 * - [data-reveal] blocks below the fold fade and rise once as they enter the viewport;
 *   siblings stagger by 60 ms, capped at four. Nothing already on screen is hidden.
 * - [data-ambient] loops (pipeline dash, security rings, hero float) pause while off screen.
 * - [data-steps] lists mark the item whose [data-step] copy is at the middle of the screen with
 *   data-active. The list carries --at, its place between two items (1.5 is halfway from the second to the
 *   third), which follows the scroll: the practice rows' document stack moves only as fast as the reader.
 * With reduced motion nothing is hidden and CSS stops the loops. Without JavaScript all
 * content is simply visible, because the hidden state is only ever added here.
 */
export function MotionScope() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window)) return;

    const ambient = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
    });
    document.querySelectorAll("[data-ambient]").forEach((el) => ambient.observe(el));

    const steps = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const item = e.target.closest("li");
          const list = item?.parentElement;
          if (!list) continue;
          for (const other of list.children) other.toggleAttribute("data-active", other === item);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-steps] [data-step]").forEach((el) => steps.observe(el));

    const stopFollowing = [...document.querySelectorAll<HTMLElement>("[data-steps]")].map((list) => followScroll(list, reduced));

    let reveal: IntersectionObserver | undefined;
    if (!reduced) {
      reveal = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            e.target.setAttribute("data-reveal", "in");
            reveal?.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px" },
      );
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.getAttribute("data-reveal") !== "" || el.getBoundingClientRect().top < window.innerHeight) return;
        const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.hasAttribute("data-reveal")) : [];
        el.style.setProperty("--reveal-delay", `${Math.min(siblings.indexOf(el), 4) * 60}ms`);
        el.setAttribute("data-reveal", "wait");
        reveal?.observe(el);
      });
    }

    return () => {
      ambient.disconnect();
      steps.disconnect();
      for (const stop of stopFollowing) stop();
      reveal?.disconnect();
      // On navigation, never leave a block hidden.
      document.querySelectorAll('[data-reveal="wait"]').forEach((el) => el.setAttribute("data-reveal", ""));
    };
  }, [pathname]);

  return null;
}
