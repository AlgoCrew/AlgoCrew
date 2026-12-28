"use client";

import { useEffect, useRef, useState } from "react";
import s from "./layout.module.scss";

/**
 * Sticky in-page navigation for long pages. Sits under the header and marks the section being read.
 * Target sections need `scroll-margin-top` (LedgerRow has it) so a focused or
 * linked heading is not hidden behind the header and this bar (WCAG 2.2, 2.4.11).
 */
export function JumpLinks({ items }: { items: readonly { id: string; label: string }[] }) {
  const [current, setCurrent] = useState<string>();
  const list = useRef<HTMLUListElement>(null);
  const ids = items.map((item) => item.id).join(" ");

  useEffect(() => {
    const targets = ids.split(" ").map((id) => document.getElementById(id)).filter((el) => el !== null);
    // The section being read is the last one that has passed a line 30% down the screen.
    const io = new IntersectionObserver(
      () => setCurrent(targets.filter((el) => el.getBoundingClientRect().top <= window.innerHeight * 0.3 + 1).at(-1)?.id),
      // Open-ended upwards, so a jump from the end of the page to the top is noticed too.
      { rootMargin: "1000000px 0px -70% 0px" },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);

  useEffect(() => {
    // Moves the bar only; scrollIntoView would move the page as well.
    const link = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (!list.current || !link) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.current.scrollTo({ left: link.offsetLeft - 24, behavior: still ? "auto" : "smooth" });
  }, [current]);

  if (items.length < 2) return null;
  return (
    <nav className={s.jump} aria-label="On this page">
      <ul ref={list} className={s.jumpList}>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={item.id === current ? "true" : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
