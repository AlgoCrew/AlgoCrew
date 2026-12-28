# Practice section: document stack and big points

Status: approved and built. Builds on `2026-12-27-practice-panels-design.md`; the documents
themselves (Landing zone, Pipeline run, Findings register, Control map, Operations report) keep their content.

## Why

The owner likes the documents but not the box behind them, and wants life in them. The copy on the left needs energy,
with large points like the hero's.

- Not a goal: new claims, new documents, or a second section that locks the scroll.
- Failure would be: motion that never stops, or big words that promise something the deliverables do not.

## Approaches considered

1. **Stack of documents (chosen by the owner).** No box; the next documents peek out behind the current one.
2. Photo behind the card, like the hero. Dark again, and needs more AI photos.
3. Brand blue panel to the screen edge. Bold, but the same blue box five times.

## Design

**Stack, 1024px and up.** The coloured field goes. The current document sits in front; up to three coming documents
show only their title and number above it, each a little narrower, over a faint dot grid that fades out. When the next
practice is reached, the front document lifts away and the next one comes forward. Scrolling back reverses it. At 05
the last document stands alone.

**Phones and tablets.** One card under each practice's copy, no stack. The dot grid stays.

**Page heroes** (/cloud-platforms, /compliance, /our-approach). One card on the dot grid, no box.

**Motion inside each document.** Once per visit to a practice, about 1.5 seconds, then still:

| Document | What happens |
|---|---|
| Landing zone | Lines draw from the hub out to the accounts |
| Pipeline run | Stages fill and checks pass one by one, ending on "Waiting" |
| Findings register | Rows arrive, most serious first |
| Control map | Ticks fill framework by framework |
| Operations report | The four parts open in turn |

**Big points on the left.** They replace the "What you get" checklist: a large word, a thin line, and the deliverable
in two lines beside it. All three words share the ink colour; dividers are 1px.
Every line is a deliverable already listed in `pillars.ts`; only the large word is new.

| Practice | Points |
|---|---|
| Cloud Consulting | **Code** Target architecture as diagrams and code · **VPC** Landing zone: network, identity and guardrails · **Waves** Roadmap ordered by value and risk |
| DevOps & DevSecOps | **CI/CD** Pipeline templates every service can adopt · **IaC** Infrastructure modules with tests and documentation · **SLO** Platform runbooks and service-level objectives |
| Cloud Security | **RBAC** Identity model: roles, groups, privileged access · **SIEM** Detection coverage map with alert routes · **P1** Findings register with owners and due dates |
| Compliance | **GRC** Control map from each requirement to its check · **PaC** Policy-as-code library matched to your guardrails · **Audit** Evidence index: what each record proves |
| Managed Services | **Ops** Report on incidents, changes, cost and posture · **RTO** Restore test records · **FinOps** Cost review with actions and owners |

**Number and heading** (added at the owner's request). "02 / 05" with one bar per practice, the current one filling when its
practice is read, and a larger heading in the hero's tight style.

**Heading levels** (after the owner's review). Section heading 56px, practice 32px, point word 24px, text 18/16px, so no
two levels compete. This replaces the larger practice heading and hero-size words above.

**One change, both sides** (after the owner's review). On wide screens the whole copy block, number to button, comes to
full strength when its document comes forward; the other practices are dimmed. Points no longer arrive one by one.

**Dark stage behind the stack** (2026-12-28, replaces the 3D ribbon after a motion review: the ribbon said nothing
about the practice, competed with the document, and moved on a different beat). A dark panel runs from the right column
to the edge of the screen. Beside the document stand four tools of the practice being read, as solid steel logos
(`marksModel.ts`, list in `PracticeTools.tsx`); they turn in one after another when the practice changes. A first version
with a field of moving blocks was dropped: too eye-catching. Waiting documents are dark tabs, the current one is white,
and the one just read drops towards the reader so it never crosses the waiting titles. 1024px and wider; without motion
or WebGL the logos are flat.

**Reduced motion and no JavaScript.** Everything is simply there, finished; without JavaScript each document sits under
its own copy.

## Constraints

Colour tokens only, no new dependency, nothing hidden from screen readers on the left, no sideways scroll from 360px,
headline paint no slower than now.

## Left to the builder

Exact offsets, timings and dot spacing.
