# DevSecOps section: click only, plain words first

Status: approach B chosen by the owner on 2026-12-28. Design approved by the owner the same day and built.

## Why

The section changes by itself every 6 seconds while the practices above it follow the scroll, so the two feel out of
sync. It has no link, and a reader who is not an engineer cannot tell what a check protects them from. It should lead
both kinds of reader to a call.

## Approaches

- A. Stages follow the scroll: in sync, but a second long pinned section right after the practices (4,424px).
- **B. Stages change only on click (chosen):** nothing moves by itself, the section gets shorter, room for plain words.
- C. All seven stages at once, one line each: fastest to read, no depth for a technical reader.

## Design

- Heading stays. Lead: "Pick a stage to see what can go wrong, and what we check."
- Desktop (1024px and up): seven tabs, one sheet. Left: "What can go wrong", the risk in large type, then the result.
  Right: "What we check", the four existing checks, unchanged.
- Removed: timer, Pause, arrows, the counter, "Stage 01 of 07", "Monitoring feeds back into planning".
- The tab line marks the chosen stage only. The sheet has one height for all stages, so nothing below it moves.
- Below 1024px and without JavaScript: the list that opens on tap stays, with the same new words.
- Under both: button "Book a 30-minute call" (`site.bookingUrl`, else /contact) and link "See how we do DevSecOps"
  to /services/devsecops.
- Motion: the new stage fades in on click. Nothing moves with reduced motion.
- Keyboard: arrow keys, Home and End move between tabs, as now.
- On a 1366 x 650 screen the tabs and the whole sheet fit below the header once the tabs are at the top.
- The component is also on a service page, which gets the same change.

| Stage | What can go wrong | What you get |
|---|---|---|
| Plan | Security comes up after the design is fixed, when changes cost the most. | Risks are agreed before work starts. |
| Develop | A password or key slips into the code. | Caught before the code is shared. |
| Build | A library you rely on has a known security hole. | Found before release, and traceable afterwards. |
| Test | One wrong setting leaves private data open to the internet. | Stopped by an automatic check. |
| Deploy | A bad version goes live and nobody can undo it. | Only approved versions go live, with a way back. |
| Operate | Old access and missed updates pile up. | Access expires and systems stay patched. |
| Monitor | An alert fires and nobody acts on it. | Every alert has an owner and written steps. |

## Not included

No numbers, client names or new claims. No change to the section's colours or to the other homepage sections.
