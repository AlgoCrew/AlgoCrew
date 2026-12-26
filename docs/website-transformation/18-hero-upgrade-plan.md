# 18. Hero upgrade plan (founder-led hero)

Status: built 27 Dec 2026, not deployed. The first version below (cut-out portrait, 3D layers, tabs) was rejected by the owner as cluttered and removed.

**What shipped instead:** one full-screen close-up of the founder, AI-edited with Gemini from their real photo (new smile, light, framing and background; needs the founder's OK), one large headline, one button, three facts (2024, 5 practices, 1 business day), a clear header over the photo that turns white, like every other page, once the hero scrolls away, and plain columns in place of the three cards. The hero is exactly one screen high and stays pinned while two more screens of scroll move through three photos (founder, data centre, towers; the last two are generated places, never people) with parallax, a headline, text and three facts per slide, a large word (DevSecOps / Zero Trust / Kubernetes) and thumbnails. With reduced motion nothing is pinned and the thumbnails switch the photo. The founder's name and the About section appear once `founder.name` in `site.ts` is set.

The rest of this file is the original plan, kept for the record.

## Goal

A first screen that feels as premium and human as Atmosera's, while staying clearer and more specific about what we do.

| Atmosera does | We answer with |
|---|---|
| Stock-style people photos | Our real founder, named |
| Dark, cinematic first screen | Dark navy hero with brand-blue light |
| 3 slides that hold the scroll | 3 tabs (Build, Secure, Run); the page always scrolls normally |
| "30+ years", "125+ certifications" | Only facts we can prove |
| Generic headline | Keep our specific headline |

## Approaches considered

- **A. Founder-led hero (recommended).** Founder in front of the 3D layers, three tabs below the copy. Human and specific to us. Depends on one good portrait.
- **B. Diagram-led hero, founder further down.** Least work, but the first screen still has no person in it.
- **C. Full-screen photo slider like Atmosera's.** Looks like a copy, needs three strong photos, and is the slowest to load.

## Layout

Desktop:

    +--------------------------------------------------------------+
    | logo   Services  Platforms  Compliance ...      [Discuss...] |  header stays white
    +--------------------------------------------------------------+
    | CLOUD . DEVSECOPS . SECURITY             3D layers, glowing  |
    |                                            +-----------+     |
    | Engineering Secure,                        |  founder  |     |
    | Scalable Cloud                             |  portrait |     |
    | Infrastructure.                            |           |     |
    |                                          +----------------+  |
    | One line that follows the active tab     | Name, title    |  |
    | [Discuss Your Cloud Strategy ->]         +----------------+  |
    |                                                              |
    | [ 01 Build ]  [ 02 Secure ]  [ 03 Run ]                      |
    | Since 2024 . Brampton, Ontario . Reply in one business day   |
    +--------------------------------------------------------------+

Mobile: copy, button, tabs, then portrait with the name card. No 3D (already the rule below 860 px).

## Content

The H1 never changes, so search engines and screen readers get one stable headline.

| Tab | Line | Layer lit in the 3D scene | Link |
|---|---|---|---|
| Build | Landing zones, networks and pipelines, delivered as code. | 01 Cloud foundation | Cloud consulting |
| Secure | Controls and compliance evidence, built into every release. | Security outline on all layers | Cloud security |
| Run | Monitoring, patching and cost reviews within an agreed scope. | 03 Workloads | Managed cloud |

Proof line uses facts already confirmed in `site.ts`: founding year, city, reply time.
AWS, Azure and Google Cloud are added only after the owner confirms delivery experience (V-03 in `gating.ts`, currently off).

## Founder portrait

- Preview: `docs/founder-portrait-preview.png` (original, dark, light). The dark version is used.
- Changed: background, resolution (800 to 1040 px, resampled), slight brightness and sharpness. The face is not altered.
- Output: transparent WebP, 59 KB, alt text with name and title.
- The name is not guessed: `founder.name` in `site.ts` is empty until the owner gives it.

## Build steps

1. **Header fix.** Desktop menu links sit about 8 px above the logo and button. Find the cause and centre them. `layout.module.scss`
2. **Founder data.** Add `founder` (name, title, photo) to `site.ts`, optional like the other facts.
3. **Dark hero.** Restyle the hero in `home.module.scss` with the existing `--dark*`, `--brand` and `--sky` tokens. Keep text contrast at 4.5:1 or better.
4. **Tabs.** New small client component using the same tab pattern as `Lifecycle.tsx`. Keyboard arrows work, all text is in the server HTML, no autoplay.
5. **3D scene.** `layeredPlatformScene.ts` gets dark colours and one method to light a layer. The CSS fallback gets the same states.
6. **Portrait.** Placed over the scene with a blue rim glow and the name card.
7. **Scope cards.** Adjust the three cards that overlap the hero so they sit well on dark.
8. **About page.** Short founder section with the same photo.
9. **Speed.** Measure algocrew.io on a good connection before and after. It took 24 to 35 s on 26 Dec while the local connection was also slow, so the cause is not known.

Design rule change: `tokens.css` allows one dark section per page plus the closing CTA. The homepage would have the hero and the DevSecOps section. Update that comment.

## Done means

- Checked at 375, 768, 1024 and 1440 px, with reduced motion, and by keyboard only.
- Main button visible without scrolling at 1440 x 812 and 375 x 812.
- Largest Contentful Paint under 2.5 s and layout shift under 0.1 in a production build.
- Typecheck, lint, `test:checks` and `check:tokens` pass..
- Side-by-side screenshot against Atmosera for the owner before any deploy.

## Not included

Fake numbers, badges or client logos. Stock photos. Autoplay. Video. A second language. Redesign of other pages.

## Needed from the owner

1. Founder's name and title exactly as they should appear, and their OK to publish the photo.
2. Which of AWS, Azure and Google Cloud we have delivered client work on.
3. Optional: a photo of 2000 px or more, ideally with a slight smile, for sharper large screens.
