# Khalid Rabe — portfolio source

A cinematic one-page portfolio built with Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, GSAP + ScrollTrigger and Lenis.

## Scripts

```bash
npm install
npm run dev        # http://localhost:3000
npm run deploy     # next build (static export to out/) + copy to the repository root for GitHub Pages
npm run serve      # serve the deployed repo root like GitHub Pages does (http://localhost:3219)
npm run test:e2e   # Playwright: desktop, Pixel 7 and reduced-motion projects, using the system Chrome
```

Run the end-to-end tests after `npm run deploy`, because they test the built files at the repository root. The tests never send real email: EmailJS is mocked.

## Where things live

```
src/
  config/site.ts        name, role, location, email, socials, résumé, EmailJS keys, nav
  content/work.ts       the five case studies (verbatim copy) + experience log
  content/projects.ts   the Concept lab: three AI-generated concept demonstrations
  app/                  layout (fonts, metadata), page (section order), globals.css, not-found (404.html)
  lib/                  gsap.ts (useGsap, intro signal), heroFrames.ts (hero frame-sequence loader), rich.tsx
  components/
    sections/           Hero, Intro, About, Marquee, Capabilities, Work (+CaseDialog, WorkPreview),
                        Projects = Concept lab (+ProjectDialog), Process, Experience, Closer, Contact (+ContactForm)
    dialog/             shared dialog transitions, focus trap, content swap
    motion/             Reveals (data-reveal*), Interactions (data-magnetic, data-scramble)
    providers/          SmoothScroll (Lenis ↔ ScrollTrigger, scrollToTarget, lockScroll)
    ui/, visuals/       Lines, RollText, SectionLabel, LocalTime, LazyVideo, NeuralField
scripts/deploy.mjs      publishes out/ to the repository root (and writes .nojekyll)
scripts/serve.mjs       local static server with GitHub Pages behaviour (clean URLs, 404.html, byte ranges)
e2e/site.spec.ts        end-to-end tests
```

To change the display name, edit `site.name` in `src/config/site.ts`. The hero, nav, footer wordmark and metadata all read from it.

## Type

- **Archivo** (variable width axis) for display. Hero lines widen as you scroll (`--wdth`), and the footer wordmark letters expand on hover.
- **Instrument Serif** italic for accent words.
- **Geist** for body text and **Geist Mono** for labels.

All fonts are self-hosted at build time via `next/font`.

## Media

All imagery and video are AI-generated renders from the Canva design "Hero The Orbit". The About portrait is captioned as an AI render. The three Concept lab projects are AI-generated concept demonstrations and are labelled that way everywhere they appear. The Continental case-study preview is a screenshot of the live client site.

## Motion and accessibility

- Under `prefers-reduced-motion` there is no Lenis, no preloader count, a still hero image and no pinning, and the Concept lab becomes a vertical list.
- Scroll reveals animate **opacity only**, never `visibility`, so content that hasn't been revealed yet can still be reached by keyboard and screen readers.
- Dialogs trap focus, close on Escape and return focus to the button that opened them. The mobile menu does the same.
- Magnetic and scramble hover effects only run on fine pointers.
