# DevSecOps Stages Implementation Plan

**Goal:** Stages change only on click, each says in plain words what can go wrong, and the section leads to a call.

**Spec:** `docs/superpowers/specs/2026-12-28-devsecops-stages-design.md` (approved by the owner on 2026-12-28)

- [x] **1. `Lifecycle.tsx`, `lifecycle.module.scss`:** `purpose` becomes `risk` and `result` (texts from the spec's table).
  Seven tab panels share one grid cell, so the sheet has one height. Timer, Pause, arrows and counter removed.
- [x] **2. `sections/LifecycleSection.tsx`:** heading, stages, call button and DevSecOps link, used by the homepage and
  `PillarTemplate`, which each had their own copy.
- [x] **3. Verify:** nothing changes in 8 s without a click; click and arrow keys select; sheet height equal for all seven;
  tabs and sheet fit 1366 x 650; phone list, no JavaScript, reduced motion; repo checks; every page at 390 and 1440.

**Review focus:** Tab reaches only the open panel's tab; text of hidden panels is not read out; the call button opens Cal.com.
