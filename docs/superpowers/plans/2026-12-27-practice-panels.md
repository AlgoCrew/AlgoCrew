# Practice panels: build plan

Spec: `docs/superpowers/specs/2026-12-27-practice-panels-design.md`. Built inline in one session, no new dependency.

1. `src/components/diagrams/PracticePanel.tsx` + `practicePanel.module.scss`: `PracticePanel({ slug })`, server-rendered,
   `aria-hidden`, one frame and five drawings. Unknown slug: the cloud-consulting panel.
2. `PracticeRows`: numbered copy on the left, all panels in one sticky cell on the right (1024px up); panel under its
   copy below that and without JavaScript. `MotionScope` marks the row at the middle of the screen with `data-active`.
3. `PageHero` `art` renders the same panel. Delete the five model images, their three.js code and CSS.
4. Verify: text at least 12px, no sideways scroll at 360px, the active panel follows the scroll in both directions,
   reduced motion, `#practice` links on /services, every page that used a model, all repo checks, headline paint.

Changed from the spec: the Control map shows controls against frameworks. The homepage already has a
requirement > control > check > evidence strip further down, and the same drawing twice would repeat itself.
