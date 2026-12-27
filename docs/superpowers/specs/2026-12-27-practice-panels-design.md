# Practice panels: show the deliverable, not a 3D model

Status: draft, waiting for the owner's approval.

## Why

The owner finds the five 3D models in the practice rows not premium, AI-looking and easy to scroll past. They
say nothing about the work, all share one tray and angle, and do not match the new dark photo hero.

## Goal

A visitor sees what they would be handed for each practice, in a look that continues the hero.

- Not a goal: new copy, new practices, or changing the "What you get" lists and links.
- Failure would be: panels that look like a fake product dashboard, or numbers that read as client results.

## Approaches considered

1. **Real deliverables drawn in code (chosen by the owner).** Specific to AlgoCrew and sharp at every size. Most design work.
2. Hero-style photos. Quick and consistent with the hero, but still AI images, and they do not show the work.

## Design

**Layout, wide screens (1024px up).** Copy on the left, scrolling normally, numbered 01 to 05. One large
panel on the right stays in view and changes as each practice reaches the middle of the screen. No second pinned
section: the page never stops scrolling here. The alternating left/right order goes away.

**Layout, phones and tablets.** Each practice is followed by its own panel, in the flow.

**Panels.** (Changed twice after the first build. Navy panels were too dark and rigid; a different gradient per practice
looked cheap.) Each document is a white card floating on one pale blue field. The hue is the same for every practice;
only the light in the field moves. Cards keep their own height, tilt slightly to the pointer, and carry a header line
with the document name and the word "Sample". Colour inside a card is brand blue, plus a small status mark that always
has its word beside it.

| Practice | Document | What it shows |
|---|---|---|
| Cloud Consulting | Landing zone | Identity and guardrails on top; network hub; production, staging and shared accounts below, joined by lines |
| DevOps & DevSecOps | Pipeline run | Plan, Build, Test, Deploy stages with their checks (secret scan, SBOM, image scan, signature); one check held for approval |
| Cloud Security | Findings register | Four rows: finding, severity, owner role, due in |
| Compliance | Control map | One requirement, to its control, to its check, to its dated evidence record |
| Managed Services | Operations report | Incidents, changes, cost and posture as four short sections with an action and an owner role each |

**Honesty.** Every panel says "Sample". No client names, no people's names, no percentages, savings or uptime
figures. Content comes from the deliverables already listed in `pillars.ts`.

**Motion.** The field cross-fades and the card slides with the reading direction; inside, lines draw or rows arrive once, under a second. Nothing loops. With reduced
motion the panel simply changes.

**Accessibility.** The panels are illustrations of the text beside them: hidden from screen readers, with nothing
clickable inside. Text in them is at least 12px and 4.5:1.

**Where.** The shared `PracticeRows` (homepage, /about, /services). The same panels also replace the 3D model in the
heroes of the practice pages, /cloud-platforms, /compliance and /our-approach, so the old style is gone everywhere.
The supply-chain model in the Insights section stays.

**Removed.** The five model images and their three.js code. three.js stays for the Insights model.

## Constraints

Colour tokens only (`check:tokens`), no new dependency, no sideways scroll from 360px, headline paint no slower than now.

## Left to the builder

Exact spacing, line drawing, and the wording of the sample rows within the honesty rule.
