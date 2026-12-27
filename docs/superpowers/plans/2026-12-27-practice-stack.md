# Practice stack and big points: build plan

Spec: `docs/superpowers/specs/2026-12-27-practice-stack-design.md`. Built inline in one session, no new dependency.

1. `practice-rows.ts`: `points: [word, deliverable][]` per practice replaces `outcomes`. `PracticeRows` renders them as a
   list that arrives with the existing `data-reveal`; a brand line sweeps over each while its practice is read.
2. `MotionScope` also writes the active index to the list as `--at`; each row has `--i`. CSS derives every card's place
   in the stack from `--i - --at` (front, waiting behind, or lifted away). The panel's coloured field becomes a dot grid.
3. Each document plays once: on wide screens when its practice is read, below that when the card scrolls into view.
4. Verify: active card at every step in both directions, at 360 to 1920px and at 640px height, reduced motion, no
   JavaScript, `#practice` links, page heroes, all repo checks, headline paint and frame times.
