# Portfolio site

Astro static portfolio for Hans, a product designer. Read `docs/PRD.md` for what to build and `docs/DESIGN_SYSTEM.md` for how it looks before changing any UI.

## Setup from an empty folder

```bash
npm init -y
npm pkg set type=module scripts.dev="astro dev" scripts.build="astro build" scripts.preview="astro preview" scripts.check="astro check"
npm pkg delete main scripts.test
npm i astro @astrojs/mdx @astrojs/sitemap tailwindcss @tailwindcss/vite @fontsource-variable/newsreader @fontsource-variable/hanken-grotesk
npm i -D @astrojs/check typescript@6 @playwright/test @axe-core/playwright @lhci/cli
npx playwright install chromium
```

`astro.config.mjs`:

```js
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://example.com', // replace before launch
  output: 'static',
  integrations: [mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
```

`tsconfig.json`:

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}
```

Keep TypeScript on version 6 until `@astrojs/check` supports 7.

## Structure

```text
src/
  components/   one component per file, names match DESIGN_SYSTEM section 7
  content/      work/*.mdx, playground/*, objects/*
  layouts/      Base.astro, CaseStudy.astro
  pages/        index, about, work/[slug], 404
  scripts/      one file per behaviour: video, filter, preview, overlay, clock, sound
  styles/       global.css (tokens live here only)
tests/          Playwright, one file per PRD phase
```

## Rules

- Work on one PRD phase at a time. Say which requirement IDs a change covers.
- Use tokens. Never write a raw hex value, duration or font name in a component.
- No radius, no shadow, no cards.
- Interaction is vanilla TypeScript. Ask before adding any dependency or UI framework.
- Content must be readable with JavaScript off.
- Every media box reserves its aspect ratio.
- Never nest a button inside a link.
- Never copy code, copy, images, video or fonts from the reference site.
- Do not invent project facts, metrics, quotes or employers. Use `TODO:` and tell Hans.
- Missing asset: use `Placeholder` with the asset's name and size.
- Check current Astro and Tailwind docs when unsure of an API. Both change quickly.

## Before saying a phase is done

1. `npm run check` and `npm run build` pass.
2. Playwright and axe tests for the phase pass.
3. Look at screenshots at 390, 900 and 1440px wide.
4. Walk through the new UI with the keyboard only.
5. Report what failed or was skipped.
