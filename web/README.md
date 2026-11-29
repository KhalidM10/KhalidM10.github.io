# Khalid Rabe: portfolio source

The idea: **the site is built for bad signal, and lets you feel it.** Four bars in the header (and huge ones in the hero) set the signal level. Every level is a complete, designed version of the portfolio:

| Level | What you get | What it downloads |
| --- | --- | --- |
| **4G** | Web fonts, full-colour screenshots, motion | everything |
| **3G** | Same layout, condensed type, 1-bit dithered screenshots of a few KB, no motion | fonts + dithers |
| **EDGE** | System fonts, no images, browser-default styling on purpose | HTML, CSS, one small script |
| **No data** | The portfolio as a `*254#` USSD session on a feature phone, 182 characters a screen | nothing new: the menus ship inside the page |

Visitors whose browser reports a slow connection or Data Saver (Network Information API) start on a lighter level automatically, and never download what that level leaves out. Changing level repaints the page in interlaced passes, like an image arriving over a slow line.

## How it's built

There is no client-side framework. React renders every page to static HTML **at build time only**; the browser gets about 5 KB (gzipped) of plain TypeScript for the interactive parts.

```
src/
  content/       site.ts (you), work.ts (projects + case studies), ussd.ts (the USSD menus)
  components/    page sections, rendered to HTML at build time
  client/        the only JS shipped: signal bars, readout, USSD phone, seat model, contact form
  lib/           signal.ts (levels + the pre-paint script), media.ts (real file sizes), ussd-core.ts
  styles/        site.css: one design per tier (rich, plain, ussd)
  build/         render.tsx: turns everything into HTML files
scripts/
  build.mjs      esbuild + render -> out/
  deploy.mjs     copies out/ to the repository root for GitHub Pages
  make-media.py  real screenshots (media-src/) -> full-colour webp + 1-bit dither per image
  make-og.mjs    public/og.png, the social preview
public/          fonts (OFL), media/work, icon.svg, og.png
media-src/       the original screenshots
e2e/             Playwright tests
```

## Scripts

```bash
npm install
npm run dev        # build, watch and serve on http://localhost:3000
npm run build      # build into out/
npm run preview    # build into out-preview/ with relative links, for hosting from any folder
npm run deploy     # build + publish to the repository root (what GitHub Pages serves)
npm run typecheck
npm run media      # rebuild screenshots for every level (needs Python 3 with Pillow + NumPy)
npm run test:e2e   # Playwright on desktop, Pixel 7 and reduced motion (system Chrome); run after build
```

## Common edits

- **Your photo:** put it in `public/media/` and set `photo` in `src/content/site.ts`. Until then the About section shows a SIM card.
- **A new project:** add it to `src/content/work.ts`. The USSD menus, sitemap and case-study page follow automatically. `hidden: true` keeps a project off the site.
- **A new screenshot:** drop it in `media-src/`, add it to `JOBS` in `scripts/make-media.py`, run `npm run media`.

## Type

- **Anybody** (variable width 50–150): display. Its width follows the signal: wide on 4G, condensed on 3G.
- **Atkinson Hyperlegible Next + Mono**: text and data, designed by the Braille Institute for legibility.
- **Tiny5**: the feature-phone screen.

All are SIL Open Font License; see `public/fonts/LICENSE.txt`. On EDGE none of them load.

## Accessibility

- The signal control is a radio group: Tab to it, arrow keys to change level. Changes are announced.
- Reduced motion: no transitions, no first-load animation; every level still works.
- Without JavaScript the full 4G page renders, and the contact form falls back to `mailto:`.
- Lighthouse (mobile): 99 performance, 100 accessibility, 100 best practices, 100 SEO.
