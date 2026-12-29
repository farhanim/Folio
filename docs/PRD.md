# PRD: Portfolio site

Owner: Farhan Ikhsan Maulidan (Hans)
Reference: https://www.christina-lu.com/, studied 28 Dec 2026
Companion files: `CLAUDE.md` (working rules), `docs/DESIGN_SYSTEM.md` (tokens, components, motion)

## 1. Goal

Build a portfolio that matches the reference in layout system, interaction behaviour and performance, filled with Hans's own work and identity.

A hiring manager should be able to do three things without instructions:

1. Understand who Hans is within 5 seconds.
2. Judge the quality of the work from the home page alone.
3. Open a case study, or contact him, in one click.

### What "1:1" means here

| Match closely | Make our own |
|---|---|
| 15-column grid, fixed sidebar, hairlines, dot field | Name, logo mark, loader drawing, favicon |
| Every interaction in section 6 | All videos, images, illustrations and object photos |
| Page structure and case study anatomy | All copy, including button labels with personality |
| Accessibility behaviour | Accent colour, before launch |
| Lighthouse scores | Typefaces, unless the originals are licensed |

Do not download, trace or hotlink files from the reference. Hiring managers in design may know that site, so a visible copy would count against the portfolio.

### Success measures

| Measure | Target | Reference |
|---|---|---|
| Lighthouse Performance | 97 or higher, mobile and desktop | 97 |
| Lighthouse Accessibility | 100 | 94 |
| Lighthouse Best Practices | 100 | 100 |
| Lighthouse SEO | 100 | 100 |

The reference scores come from Hans's own Lighthouse screenshot. It does not show whether the run was mobile or desktop.

### Out of scope for v1

CMS, blog, contact form, dark mode, multi-language, WebGL.

## 2. Technology

### What the reference uses

| Layer | Finding | Confidence |
|---|---|---|
| Framework | Astro | High. Listed by [Foliobin](https://foliobin.com/portfolio/christina-lu) and consistent with the site's behaviour |
| Rendering | Real page per route, full HTML content on load | High, observed |
| Moving images | Looping videos with a pause button each | High, observed |
| 3D / WebGL | No interaction seen that needs it | Medium |
| Animation library | Unknown. Everything seen is possible with CSS and small scripts | Low |
| CSS approach, hosting, fonts, analytics | Not determined | Unknown |

To close the unknowns, open the reference in Chrome DevTools: Network tab (filter JS, Font, Media), Computed tab for `font-family`, and the `server` response header.

### What we will use

Versions below were installed and built together successfully on 28 Dec 2026.

| Purpose | Choice | Version |
|---|---|---|
| Runtime | Node | 22.23.4 or newer |
| Framework | Astro, static output | 7.5 |
| Case studies | `@astrojs/mdx` with content collections | 8.2 |
| Styling | Tailwind via `@tailwindcss/vite`, plus CSS variables | 4.3 |
| Types | TypeScript. Stay on 6: `@astrojs/check` 0.9 resolved to 6, not 7 | 6.0 |
| Fonts | Fontsource, self-hosted | 6.0 |
| Interaction | Vanilla TypeScript in Astro `<script>` tags | n/a |
| Tests | Playwright, axe, Lighthouse CI | 1.66 / 4.14 / 0.18 |
| Hosting | Netlify | n/a |

### Decision: no Three.js, GSAP or Lenis in v1

These were in the earlier webfolio plan. Leave them out of v1:

- The reference's appeal comes from grid discipline and well-made videos. Nothing observed needs these libraries.
- Total Blocking Time is 30% of the [Lighthouse Performance score](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring), and heavy JavaScript is what hurts it.
- Smooth-scroll libraries replace native scrolling, which complicates anchor links and reduced motion.

If a WebGL piece is wanted later, make it a playground item that loads only when opened.

## 3. Site map

| Route | Purpose |
|---|---|
| `/` | Work list, then playground |
| `/?focus=<discipline>` | Same page with the work list filtered |
| `/#pg-<slug>` | Same page with a playground item open |
| `/work/<slug>` | Case study |
| `/about` | Object board, bio, experience, education, recognition |
| `/404` | Not found, with links to work and about |

## 4. Global shell

### Desktop and tablet

- **Sidebar**, 3 columns, fixed: wordmark, two-paragraph bio, primary nav (work, playground, about), hairline, contact links (email, linkedin, instagram, resume), then a footer row with local time and sound toggle.
- **Top bar** in the main area, 52px, sticky, blurred background: page label or breadcrumb on the left, filters or actions on the right.
- **Rules**: one vertical line after the sidebar, one horizontal line under the top bar. They cross.
- On tablet the bio is hidden.

### Mobile

- Top bar, 37px: wordmark, current section in the centre, "menu" on the right.
- Menu opens as a full-screen panel with the sidebar content.

### Requirements

| ID | Requirement |
|---|---|
| G1 | Skip link is the first focusable element on every page |
| G2 | Active nav item uses the accent colour and heavier weight, without shifting its neighbours |
| G3 | On `/`, active nav follows the scroll position between work and playground |
| G4 | Clock shows `Asia/Jakarta` time as "9:58pm, indonesia", updates each minute, and keeps its width reserved |
| G5 | Email click copies the address and shows "copied" for 2 seconds. If copying fails, open `mailto:` |
| G6 | External links open in a new tab and announce "opens another site" to screen readers |
| G7 | Footer has copyright and a "see grid" button (Ctrl+G) |

## 5. Pages

### 5.1 Home: work

Each project row has media, then a caption line: title (3 columns), one-sentence description (5 columns), tags (4 columns).

Media layouts, chosen per project:

- `full`: one 21:9 item across 12 columns
- `pair`: two items, 6 + 6 columns, equal height
- `pair-wide`: 4 + 8 columns, equal height

| ID | Requirement |
|---|---|
| H1 | The full row is one link. Its accessible name is "<title>, case study" |
| H2 | Pause buttons sit outside the link, so no interactive element is nested in another |
| H3 | Filters show live counts, e.g. "all 7", "product 4" |
| H4 | Filters are real links and work when the URL is opened directly |
| H5 | With JavaScript off, every project is visible |
| H6 | An unknown `focus` value shows all projects |

### 5.2 Home: playground

Three-column grid of square tiles with a title below. Two columns on tablet, one on mobile. Items can be an image, a short set of images, or a video.

| ID | Requirement |
|---|---|
| P1 | Hover or focus shows type tags and a "quick look" chip |
| P2 | Click opens the preview over the main column. Sidebar stays visible |
| P3 | Preview has breadcrumb, previous, next, close, title, type, media, caption |
| P4 | Clicking preview media opens a full-screen lightbox |

### 5.3 Case study

Order: breadcrumb, title and one-line summary, 16:9 hero, facts table (type, team, role, timeline, tools, visit), sections, next project.

Each section: hairline, small accent label, statement heading on the left (the finding, not a topic name), body text on the right with its first sentence in darker ink, then media.

Blocks available in MDX: `Section`, `Media`, `MediaPair`, `Stats` (up to 3), `Quote`, `Decision`, `Layers` (numbered list), `Prose`.

| ID | Requirement |
|---|---|
| C1 | Sidebar replaces the bio and contact links with a section index, nested under "work", that follows scroll. The mobile menu keeps the contact links |
| C2 | Each project may set its own accent. It changes nav, labels, links and focus for that page |
| C3 | Every media item can be enlarged and has a caption or a corner label |
| C4 | On mobile, stats become rows: number left, text right |
| C5 | Clicking an index item moves focus to that section |
| C6 | Only `accent` values with 4.5:1 contrast or better on the page background pass the build |

### 5.4 About

**Object board:** 12 personal objects in a mixed-size grid plus one blue text panel. Objects rest as silver, colourless versions. Hover, focus or tap turns one to full colour on blue and puts its story in the panel.

| ID | Requirement |
|---|---|
| A1 | Panel counter reads "12 items" at rest and "07 / 12" when an object is active |
| A2 | The last active object stays active when the pointer leaves the board |
| A3 | Instruction says "Tap" on touch screens and "Hover" elsewhere. The reference shows "Hover" on both |
| A4 | Panel height is fixed, so text changes never move the grid |
| A5 | Panel text is a polite live region |

**Below the board:** bio with portrait, experience, education, recognition. Each list row is year, role, organisation link.

## 6. Interactions

Durations marked P are proposals. The reference's exact timings could not be measured, so compare side by side and tune.

| # | Trigger | Behaviour | Timing |
|---|---|---|---|
| I1 | First visit in a session | Logo mark draws on an empty page, then content fades in. Skipped on later pages | 900ms max (P) |
| I2 | Hover or focus a project | Title and text turn accent, media lightens, "read case study →" chip appears bottom right | 200ms (P) |
| I3 | Filter click | URL updates, list changes without reload, screen reader hears "4 projects" | 250ms (P) |
| I4 | Quick look | Preview fades over main column, URL gets `#pg-slug`, focus moves in | 250ms (P) |
| I5 | Preview: ← → Esc | Previous, next, close. Focus returns to the tile | instant |
| I6 | Lightbox | Native `<dialog>`, page behind hidden, Esc closes only the top layer | 200ms (P) |
| I7 | Ctrl+G or button | 15 translucent column bands wipe in one after another. Repeat to hide | 20ms stagger (P) |
| I8 | Video enters or leaves view | Plays at 25% visible, pauses off screen | n/a |
| I9 | Pause button | Pauses that video. Never auto-resumes it | n/a |
| I10 | About page load | Object tiles fade and settle in number order | 60ms stagger (P) |
| I11 | Object activated | Silver to colour cross-fade, tile turns blue, panel text swaps | 300ms (P) |
| I12 | Sound toggle | Short UI sounds on click and open. Choice is remembered | under 100ms each |
| I13 | Browser Back | Closes a preview or undoes a filter before leaving the page | n/a |

**Change from the reference:** its toggle reads "sound on" by default. Ours starts off, because unexpected sound in an office is a reason to close the tab.

**Reduced motion:** with `prefers-reduced-motion`, I1, I7 and I10 become instant, fades drop to 0ms, and videos show their poster with a play button.

## 7. States

| Situation | Behaviour |
|---|---|
| Media loading | Tile background with exact aspect ratio reserved. No spinner, no layout shift |
| Video fails or autoplay blocked | Poster stays, button shows "play" |
| Image fails | Tile background with alt text |
| Filter has no projects | That filter is not rendered |
| Bad `#pg-` hash | Ignored, page loads normally |
| Clipboard blocked | `mailto:` opens |
| JavaScript off | All content readable. Filters show everything, tiles link to their image |
| Storage blocked | Loader plays each time, sound starts off, no errors |
| Long titles | Wrap to 2 lines without pushing neighbours |

## 8. Performance requirements

[Lighthouse weights](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring): Total Blocking Time 30%, Largest Contentful Paint 25%, Cumulative Layout Shift 25%, First Contentful Paint 10%, Speed Index 10%.

| Budget (mobile, home page) | Limit |
|---|---|
| Largest Contentful Paint | 2.0s |
| Total Blocking Time | 100ms |
| Cumulative Layout Shift | 0.02 |
| JavaScript, compressed | 30 KB |
| CSS, compressed | 20 KB |
| Fonts on first load | 100 KB (two files, about 95 KB) |
| Transfer before scrolling, excluding video | 500 KB |
| Each home video | 1.5 MB, 12s max |

Rules that achieve this:

1. The first project's poster is the likely LCP element: `loading="eager"`, `fetchpriority="high"`, present in the HTML.
2. The loader sits on top of already rendered content. It must never delay it.
3. Videos have no `src` in the HTML. A script adds it within 300px of the viewport, after page load.
4. Every media box has a fixed `aspect-ratio`.
5. Animate only `opacity` and `transform`.
6. Preload two font files at most. Never load the 139 KB optical-size Newsreader file.
7. No third-party scripts in v1.

## 9. Accessibility requirements

- WCAG 2.2 AA.
- The reference's resting nav grey measures about 3:1 on its background, below the 4.5:1 minimum. This may be part of its 94. Our tokens fix it.
- Every interaction in section 6 works by keyboard, with a visible focus ring.
- Buttons are at least 24 × 24px. On touch screens the tap area is at least 44 × 44px.
- Video descriptions say what happens in the video, not "video of project".
- Heading order never skips a level.

## 10. SEO requirements

Unique title and description per page, canonical URL, Open Graph image per case study (1200 × 630), sitemap, `robots.txt`, and `Person` structured data on `/about`.

## 11. Content model

```ts
// src/content.config.ts
work: {
  title: string
  summary: string            // one sentence, 120 characters max
  disciplines: ('product' | 'brand' | 'communication')[]
  tags: string[]             // 3 max
  order: number
  accent?: string            // hex, contrast-checked at build
  mediaLayout: 'full' | 'pair' | 'pair-wide' // not "layout", MDX reserves it
  media: Media[]             // 1 or 2
  facts: { type, team, role, timeline, tools, visit?: Link[] }
  draft: boolean
}
playground: { title, types: string[], media: Media[], caption, order }
objects:    { number, name, story, silver: Image, color: Image, span: 'sm' | 'wide' | 'tall' | 'lg' }

Media = { kind: 'image' | 'video', src, poster?, alt, width, height, label?, caption? }
```

### Project candidates

Final list is Hans's decision. Confirm NDA status before publishing anything from an employer or client.

| Candidate | Discipline | Why it could lead |
|---|---|---|
| KlikA2C lender portal and backoffice | product | Complex financial flows |
| Renceng design system, Warung Pintar | product | Systems work, plus growing a team from zero to 12+ |
| SILMA, Kemdikbud | product | Led design, front end and 4 developers |
| OneFish design ops, eFishery | product | Work at scale |
| A Twonity client project | brand | Studio range |

Start with 4 strong case studies, not 7. A thin case study weakens the ones beside it.

## 12. Asset list

Everything here must be made by Hans or licensed to him. Until then, use the labelled placeholder component.

| Asset | Quantity | Spec |
|---|---|---|
| Logo mark | 1 | SVG, single path if possible, for the loader and favicon |
| Project hero video | 4 | 21:9 for `full`, 1920 × 822, 6–12s seamless loop, no audio |
| Case study hero | 4 | 16:9, 1920 × 1080 |
| Video posters | 1 per video | First frame, AVIF |
| Case study media | 6–10 per project | 1600px wide minimum |
| Playground items | 6–9 | Square, 1080 × 1080 |
| Objects, colour | 12 | Transparent, 1200px, same soft light and angle |
| Objects, silver | 12 | Same pixels as the colour version, restyled as chrome |
| Portrait | 1 | 4:5, 1000px wide |
| UI sounds | 3 | Under 100ms, under 5 KB each |
| Open Graph images | 6 | 1200 × 630 |

Home videos are the reference's strongest asset. Each tells a small story: a UI element appears, does something, then resolves back to its start. Budget most production time here. After Effects or Figma screen recordings both work.

Export:

```bash
# Main file
ffmpeg -i in.mov -an -vf "scale=1920:-2,fps=30" -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4
# Smaller file for browsers that support it
ffmpeg -i in.mov -an -vf "scale=1920:-2,fps=30" -c:v libsvtav1 -crf 38 -preset 5 -pix_fmt yuv420p10le out-av1.mp4
# Poster
ffmpeg -i in.mov -frames:v 1 poster.png
```

## 13. Build phases

Run one phase per Claude Code session. Do not start the next until the check passes.

| Phase | Build | Check |
|---|---|---|
| 0. Setup | Project, config, tokens, fonts, test tooling | `npm run check` and `npm run build` pass |
| 1. Shell | Sidebar, top bar, rules, dot field, mobile menu, grid overlay | At a 1425px wide page, main starts at 307px and is 1086px wide |
| 2. Home: work | Project rows, media component, video control, filters | H1–H6, I2, I3, I8, I9 |
| 3. Home: playground | Tiles, preview, lightbox, keyboard and history | P1–P4, I4–I6, I13 |
| 4. Case study | Template, MDX blocks, section index, accents | C1–C6 with one real case study |
| 5. About | Object board, bio, lists | A1–A5, I10, I11 |
| 6. Polish | Loader, sound, 404, SEO, reduced motion | Section 7 states all tested |
| 7. Real content | Replace every placeholder | No placeholder left in `dist` |
| 8. Launch | Lighthouse CI, cross-browser, Netlify | Section 1 targets met on the live URL |

### Prompt for each phase

```text
Read CLAUDE.md, docs/PRD.md and docs/DESIGN_SYSTEM.md.
Build phase N only. First list the files you will create or change and any
question that blocks you, then wait for my OK. When done, run the phase's
check and show me the result, including anything that failed.
```

## 14. Open questions

- [ ] Which 4 projects are cleared for publishing?
- [ ] Final accent colour? The build starts with the reference's measured blue as a stand-in.
- [ ] Domain name?
- [ ] English only, or Bahasa Indonesia later?
- [ ] Is there an existing logo mark?
