# Design system

The rules behind the reference site, turned into tokens and components we can build.

**How values were obtained.** Reference colours and sizes were measured from screenshots on 28 Dec 2026, not read from its code. Treat colours as accurate to within a few steps and sizes to within 1px. Fonts and animation timings could not be read, so those are our own choices.

## 1. Principles

1. **The grid is the brand.** Everything aligns to 15 columns, and users can switch the grid on to see it.
2. **The interface is quiet, the work is loud.** UI is grey, white and one accent. Colour comes from project media.
3. **Lines, not boxes.** Hairlines separate areas. No cards, shadows or rounded corners.
4. **Two voices.** Serif for titles and every number. Sans for everything else.
5. **Lowercase for navigation, sentence case for content.** Labels whisper, headings speak.
6. **Motion explains.** Something moves because state changed.

## 2. Colour

| Token | Value | Use | Contrast on paper |
|---|---|---|---|
| `paper` | `#fdfdfd` | Page background | n/a |
| `ink` | `#1a1a1a` | Titles, lead sentences, active text | 17.1 |
| `ink-2` | `#5c5c5c` | Body text | over 6 |
| `ink-3` | `#6b6b6b` | Resting nav, tags, captions | 5.2 |
| `rule` | `#d2d2d2` | Hairlines | decorative |
| `dot` | `#e2e2e2` | Dot field | decorative |
| `tile` | `#f0f0f0` | Media placeholder, object tiles | n/a |
| `panel` | `#cfe8fe` | Object panel and active tile | n/a |
| `chip` | `#373737` | Dark chip, white text | 11.7 for its text |
| `accent` | `#144870` | Active, hover, links, focus | 9.4 |

**Changed from the reference:** its resting nav measures about `#929292`, only 3.1:1. We use `#6b6b6b`. Active items stay distinct through colour and weight.

**Accent rules**

- One accent per page. Never two.
- A case study may override it through frontmatter. The reference's Cypher page uses a rust near `#9e2c00` (7.3:1).
- Use accent for state and links, never as a large fill.
- `#144870` is the reference's blue and a stand-in. Replace this one token before launch.

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Serif | Newsreader Variable | Titles, and all digits everywhere |
| Sans | Hanken Grotesk Variable | UI and body |

Both are open source and stand in for the reference's fonts, which are unidentified.

**Signature detail: serif numerals.** In the reference, digits inside sans text appear in a serif ("150+ survey responses", "2026"). We do it with one `@font-face` limited to digits, so no extra markup is needed. This was tested and works.

| Style | Desktop | Mobile | Weight | Line height | Font |
|---|---|---|---|---|---|
| `display` | 40px | 30px | 300 | 1.1 | Serif |
| `heading` | 28px | 28px | 300 | 1.15 | Serif |
| `stat` | 40px | 28px | 300 | 1 | Serif |
| `title` | 20px | 20px | 300 | 1.25 | Serif |
| `lede` | 20px | 18px | 300 | 1.25 | Serif |
| `body` | 13px | 14px | 400 | 1.5 | Sans |
| `nav` | 13px | 16px in menu | 400, 600 active | 24px row | Sans |
| `small` | 12px | 12px | 400 | 1.4 | Sans |

- Sizes above apply up to 1512px wide. On wider windows all text grows with the window, up to 1.4 times at 2117px, like the reference. Every size is a multiple of `--u`; margins and the top bar do not grow.
- `body` in case studies goes up to 15px. 13px suits labels but is tiring for long reading.
- Maximum text width: 6 columns.
- First sentence of each case study section is `ink`, the rest `ink-2`.
- `text-wrap: balance` on headings, `pretty` on body.

## 4. Grid

| | Mobile | Tablet | Desktop |
|---|---|---|---|
| From width | 0 | 768px | 1152px |
| Columns | 4 | 11 | 15 |
| Sidebar + main | none + 4 | 3 + 8 | 3 + 12 |
| Outer margin | 16px | 32px | 32px |
| Gutter | 12px | 12px | 12px |
| Top bar | 37px | 52px | 52px |

Desktop is confirmed: at a 1425px wide page, each column is 79.5px and main is 1086px. The breakpoint widths are our choice. The reference switches somewhere between 500 and 900px, and again between 900 and 1440px.

Main-area spans on desktop:

| Element | Columns of 12 |
|---|---|
| Project media, full | 12 |
| Project media, pair | 6 + 6, or 4 + 8 |
| Caption: title, description, tags | 3 + 5 + 4 |
| Playground tile | 4 |
| Case study heading, body | 6 + 6, body text uses 5 |
| Stat | 2 each, starting at column 7 |

**Dot field:** 2px dots in `dot`, one per column, every 40px vertically. Fixed behind content. Hidden on mobile.

## 5. Spacing and shape

Base unit 4px: `4, 8, 12, 16, 24, 32, 48, 64, 96`.

| Use | Value |
|---|---|
| Top bar to first content | 32px |
| Media to caption | 8px |
| Between project rows | 64px |
| Between case study sections | 96px |
| Chip and button inset from media edge | 10px |

- Radius: 0 everywhere.
- Shadows: none.
- Borders: 1px `rule` only.
- Ratios: 21:9 project, 16:9 case hero, 1:1 playground, 4:5 portrait.

## 6. Motion

| Token | Value | Use |
|---|---|---|
| `--t-fast` | 120ms | Colour change |
| `--t-base` | 200ms | Chips, hover |
| `--t-slow` | 300ms | Preview, object cross-fade |
| `--t-panel` | 450ms | Mobile menu, page changes |
| `--t-enter` | 900ms | Content rising into place |
| `--t-delay` | 120ms | Pause before content or menu items enter |
| `--ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | Everything entering |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Everything leaving |

- Animate only `opacity` and `transform` (including `translate` and `scale`). Exceptions: text colour, and `clip-path` for the mobile menu.
- Entrance movement: 14px at most.
- Content fades in while rising, after `--t-delay`, all at the same time: a project's media, title, description and tags move as one. Below the fold it enters once, when first reached.
- Pages change with cross-document view transitions. Browsers without support just change page.
- Exits run at two thirds of the entrance time.
- No scroll-linked animation, parallax or bounce.

## 7. Components

| Component | Anatomy | States |
|---|---|---|
| `NavLink` | Text, optional icon | rest `ink-3`, hover `accent`, active `accent` 600, focus ring |
| `SectionIndex` | Links nested under "work", with a 1px left line | rest, hover, active. Follows scroll, click scrolls smoothly |
| `FilterLink` | Label + serif count | rest, hover, active |
| `Clock` | Serif time + city | server placeholder, live |
| `SoundToggle` | "sound" + on/off | off by default, on |
| `ProjectRow` | Media, title, description, tags, chip | rest, hover/focus, loading |
| `Media` | Box, poster, image or video, label, pause button | loading, playing, paused, error |
| `PauseButton` | 24px square, icon only | playing, paused, focus. Name includes the project |
| `Chip` | 24px high, `small` text | dark (action), light (label) |
| `PlaygroundTile` | Square media, title, tags, chip | rest, hover/focus, open |
| `Preview` | Breadcrumb, arrows, close, two-column body | opening, open, closing |
| `Lightbox` | `<dialog>`, media, close | open, closed |
| `Facts` | Definition list, 2 columns | n/a |
| `Stats` | 1–3 numbers with text | row on desktop, list on mobile |
| `Decision` | Small label + paragraph | n/a |
| `ObjectBoard` | 12 tiles + panel | idle, active object |
| `GridOverlay` | Column bands | hidden, entering, visible, leaving |
| `MobileMenu` | Full-screen panel | closed, open. Focus stays inside while open |
| `Placeholder` | `tile` box + asset name and size | development only, build warns |

### Focus

```css
:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; }
```

On media, add a 2px `paper` ring inside the outline so it shows on any image.

### Object board layout, desktop

12 columns, 4 rows. Panel sits bottom left.

| Tile | Column start / span | Row start / span |
|---|---|---|
| 1 | 1 / 2 | 1 / 1 |
| 2 | 3 / 2 | 1 / 1 |
| 3 | 5 / 2 | 1 / 2 |
| 4 | 7 / 2 | 1 / 1 |
| 5 | 9 / 2 | 1 / 2 |
| 6 | 11 / 2 | 1 / 2 |
| 7 | 1 / 4 | 2 / 1 |
| 8 | 7 / 2 | 2 / 1 |
| Panel | 1 / 4 | 3 / 2 |
| 9 | 5 / 2 | 3 / 2 |
| 10 | 7 / 4 | 3 / 2 |
| 11 | 11 / 2 | 3 / 1 |
| 12 | 11 / 2 | 4 / 1 |

Rows are 187px with a 12px gap. Tablet: panel on top, then 4 square tiles per row. Mobile: panel on top, then 3 per row.

## 8. Voice

- Navigation and labels are lowercase: "read case study", "quick look", "see grid".
- Case study headings state the finding: "Show designers only what they need", not "Lists".
- Descriptions are one sentence with a concrete noun.
- Alt text describes what happens on screen.

## 9. Starter CSS

`src/styles/global.css`. The font, colour and grid parts were built and measured.

```css
@import 'tailwindcss';

/* Digits render in the serif, everywhere */
@font-face {
  font-family: 'Newsreader Numerals';
  src: url('@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2') format('woff2');
  font-weight: 200 800;
  font-display: swap;
  unicode-range: U+0030-0039;
}

@theme static {
  --color-paper: #fdfdfd;
  --color-ink: #1a1a1a;
  --color-ink-2: #5c5c5c;
  --color-ink-3: #6b6b6b;
  --color-rule: #d2d2d2;
  --color-dot: #e2e2e2;
  --color-tile: #f0f0f0;
  --color-panel: #cfe8fe;
  --color-chip: #373737;
  --color-accent: #144870;
  --radius-*: initial;
  --shadow-*: initial;
}

:root {
  --font-ui: 'Newsreader Numerals', 'Hanken Grotesk Variable', system-ui, sans-serif;
  --font-title: 'Newsreader Variable', Georgia, serif;

  --t-fast: 120ms;
  --t-base: 200ms;
  --t-slow: 300ms;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);

  --margin: 1rem;
  --gutter: 0.75rem;
  --cols: 4;
  --header-h: 2.3125rem;
}
@media (min-width: 48rem) {
  :root { --margin: 2rem; --cols: 11; --header-h: 3.25rem; }
}
@media (min-width: 72rem) {
  :root { --cols: 15; }
}
@media (prefers-reduced-motion: reduce) {
  :root { --t-fast: 0ms; --t-base: 0ms; --t-slow: 0ms; }
}

body {
  margin: 0;
  background: var(--color-paper);
  color: var(--color-ink-2);
  font: 400 0.8125rem/1.5 var(--font-ui);
}

.shell {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  column-gap: var(--gutter);
  padding-inline: var(--margin);
}
.shell > aside { display: none; }
.shell > main { grid-column: 1 / -1; }

@media (min-width: 48rem) {
  .shell > aside {
    display: block;
    grid-column: 1 / span 3;
    position: sticky;
    top: 0;
    height: 100dvh;
  }
  .shell > main { grid-column: 4 / -1; }
}
```

In the base layout:

```astro
---
import '@fontsource-variable/newsreader/wght.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '../styles/global.css';
---
```
