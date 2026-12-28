"use client";

import Image from "next/image";
import { type CSSProperties, Fragment, useEffect, useRef, useState } from "react";
import s from "./home.module.scss";

export type HeroSlide = { src: string; alt: string; word: string; caption?: string };

/** Slide position for a scroll progress of 0–1: each slide rests a little, then eases to the next. */
function slideAt(progress: number, last: number) {
  const x = progress * last;
  const from = Math.min(Math.floor(x), last);
  const f = Math.min(Math.max((x - from - 0.15) / 0.7, 0), 1);
  return from + f * f * (3 - 2 * f);
}

/**
 * Homepage hero photos, driven by scroll. The hero stays pinned inside its track (HomeHero.tsx) while
 * `--q` (scroll progress, 0–1) and `--p` (slide position) move the photos, the large word and the
 * progress rail at different speeds in CSS. Thumbnails scroll to their slide. With reduced motion the
 * track adds no extra scroll, so nothing is pinned and thumbnails switch the photo directly.
 */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const photo = useRef<HTMLDivElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const last = slides.length - 1;
  const at = (i: number) => ({ "--i": i }) as CSSProperties;

  useEffect(() => {
    const hero = photo.current?.parentElement;
    const track = hero?.parentElement;
    if (!hero || !track) return;
    let q = -1; // -1: not drawn yet, so the first draw jumps instead of easing
    let frame = 0;
    let before = 0;

    // A hero taller than the screen pins by its bottom edge, so all of it can be read.
    const pinAt = () => Math.min(0, window.innerHeight - hero.offsetHeight);
    const range = () => track.offsetHeight - hero.offsetHeight;
    const draw = (p: number) => {
      hero.style.setProperty("--p", p.toFixed(4));
      setActive(Math.round(p));
    };
    const step = (now: number) => {
      const room = range();
      const pin = pinAt();
      // Tells the site header it has left the photos (layout.module.scss).
      hero.toggleAttribute("data-past", hero.getBoundingClientRect().top < pin - 24);
      if (room <= 0) { frame = 0; return; }
      const target = Math.min(Math.max((pin - track.getBoundingClientRect().top) / room, 0), 1);
      // Ease towards the scroll position so mouse-wheel notches look smooth.
      // On a busy page `now` (the frame's start) can be earlier than `before`; a negative step would overshoot the last slide.
      const dt = Math.min(Math.max(now - before, 0), 50);
      q = q < 0 ? target : q + (target - q) * (1 - Math.exp(-dt / 90));
      if (Math.abs(target - q) < 0.0005) q = target;
      before = now;
      hero.style.setProperty("--q", q.toFixed(4));
      draw(slideAt(q, last));
      frame = q === target ? 0 : requestAnimationFrame(step);
    };
    const start = () => {
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(step);
    };
    const measure = () => {
      hero.style.setProperty("--pin", `${pinAt()}px`);
      start();
    };
    goTo.current = (i) => {
      const room = range();
      if (room <= 0) return draw(i);
      window.scrollTo({ top: window.scrollY + track.getBoundingClientRect().top - pinAt() + (room * i) / last, behavior: "smooth" });
    };

    measure();
    window.addEventListener("scroll", start, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", start);
      window.removeEventListener("resize", measure);
    };
  }, [last]);

  return (
    <Fragment>
      <div className={s.heroPhoto} ref={photo}>
        {slides.map((slide, i) => (
          <div key={slide.src} className={s.heroSlide} style={at(i)} aria-hidden={i !== active}>
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(max-width: 1023px) 840px, 100vw"
              {...(i === 0 ? { priority: true } : { fetchPriority: "low" as const })}
            />
          </div>
        ))}
        {slides.map((slide, i) => slide.caption && <p key={slide.src} style={at(i)} aria-hidden={i !== active}>{slide.caption}</p>)}
      </div>
      {slides.map((slide, i) => (
        <span key={slide.word} className={s.heroWord} style={at(i)} aria-hidden="true">
          {slide.word}
        </span>
      ))}
      <div className={s.heroThumbs} role="group" aria-label="Hero photos">
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            style={at(i)}
            aria-label={`Show photo ${i + 1} of ${slides.length}: ${slide.word}`}
            aria-pressed={i === active}
            onClick={() => goTo.current(i)}
          >
            <Image src={slide.src} alt="" fill sizes="360px" /> {/* a wide photo cropped to a square needs almost twice the square's width */}
            <i />
          </button>
        ))}
      </div>
    </Fragment>
  );
}
