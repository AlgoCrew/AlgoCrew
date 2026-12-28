# Inner pages: shorter on phones, easier to follow

Status: approved by the owner on 2026-12-28 and built.

**Goal:** a first-time visitor on a phone finds what a page offers and how to get in touch without scrolling through
ten or more screens.

**Audit (2026-12-28, 37 sitemap pages at 390x844 and 1440x900):** no sideways scroll, no script errors, one h1 per
page. What is wrong is length, repetition and orientation. Phone heights in px:

| Page | Now | Main cause |
|---|---|---|
| /services/devsecops | 10,160 | five sample documents, 2,859 |
| /our-approach | 9,342 | sample documents, 2,597 |
| /blog | 9,248 | nineteen article cards in one column, 6,083 |
| /compliance | 8,988 | sample documents, 2,486 |
| /services/cloud-migration | 8,790 | sample documents, 2,364 |
| /about | 7,688 | the homepage's five practices again, 3,855 (4,303 on desktop) |
| /contact | 3,648 | the call booking sits under a 1,900 form |

Articles (6,700 to 8,600), legal pages, /careers and /cloud-platforms are a sensible length and stay as they are.

## Approaches for the sample documents

1. **First document shown, the rest as a short list (chosen).** The headings carry the deliverables; the drawings are
   decorative. No gesture to learn, no script.
2. Tap to open each one, like the DevSecOps stages. More motion, but five taps to see decoration.
3. Swipe sideways. Shortest, but visitors miss cards they cannot see.

## Constraints

- Tokens only (`npm run check:tokens`), breakpoints from `src/styles/_breakpoints.scss`, no new dependency.
- Desktop layouts change only in tasks 3, 4 and 5.
- No invented claims; samples keep their "Sample" label. All 20 article links stay in the HTML for search engines.
- Reduced motion and no JavaScript must show all content.

## Tasks

### 1. Sample documents on phones
`src/components/diagrams/deliverableDocs.module.scss`, below `md`: hide `.doc` in every card but the first, give those
cards bottom padding (18px) and a 10px gap. Covers /compliance, /our-approach and both capability pages.
Titles in plain words: "Artifacts you can maintain." and "Specific outputs, not slideware." become "What you receive."
**Done when** each `#deliverables` / `#outputs` section is under 1,300px at 390px, and unchanged at 1440px.

### 2. Article list on phones
`InsightsList.tsx`, `insights.module.scss`: below `md`, without a filter, show six cards and a "Show all 19 articles" button
(number from `rest.length`). The button sets state; hiding is CSS on `li:nth-child(n + 7)` under `@media (scripting: enabled)`.
Focus moves to the seventh card's link. With a topic or a search, all matches show.
**Done when** /blog is under 5,500px at 390px; all 20 links are in the HTML; button, filter and search work by keyboard.

### 3. /about without the repeated section
`src/app/about/page.tsx`: replace `PracticeRows` with one linked line per practice (title, `tagline`, arrow), using the
existing `Ledger` / `LedgerRow`. The full version stays on / and /services.
**Done when** /about is under 5,000px at 390px and every practice link works.

### 4. "You are here" in the section menu
`JumpLinks.tsx`, `layout.module.scss`: mark the section being read with `aria-current="true"` and the brand underline; on
phones scroll the menu sideways (never the page) to keep it in view, and fade the right edge so it is clear there is more.
**Done when** the mark follows the scroll in both directions, the menu never moves the page, and links work without JavaScript.

### 5. A quicker way in on /contact
`src/app/contact/page.tsx`: hero action "Book a 30-minute call" as a quiet link when `site.bookingUrl` is set, above the
form. Raise the email and phone links to a 44px touch height.
**Done when** the link is on the first phone screen and the form still starts within it or just below.

### 6. Tighter heading gaps on phones
`ui.module.scss`: in a one-column `.split`, the heading's own margin and the grid gap add up. Keep one of them below `lg`.
**Done when** heading to text is 24 to 32px on /about, /careers and /services/* at 390px.

### 7. Verify
All repo checks; the 37-page audit at 390 and 1440; photos of the pages above at 304, 390, 768 and 1440; reduced motion;
no JavaScript; keyboard through tasks 2 and 4.

## Review focus

- A shared link such as `/services/devsecops#risks` still lands with its heading visible below the menu.
- A visitor who filters articles, then clears the filter, does not lose the "Show all" state.
- Fewer than seven articles: no button.
- The section menu on a page whose last section is shorter than the screen still marks that section at the end.
