# Saif Eldeen Ali — portfolio

A single-page portfolio built with Angular 19 (standalone components, no extra UI libraries).
Dark interface with a light theme, lime accent, a signature loader that writes the name letter
by letter, a terminal that types itself, a bilingual Arabic/English switch, a click motion on
every control, and a mechanical gear tick as you scroll.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+

## Run it locally

```bash
npm install
npm start
```

Then open http://localhost:4200

## Production build

```bash
npm run build
```

The ready-to-open build lands in `dist/portfolio/browser`.
Because it is a static site, serve that folder rather than opening `index.html` from disk
(ES modules do not load over `file://`):

```bash
npx http-server dist/portfolio/browser -p 8080
# or
python3 -m http.server 8080 --directory dist/portfolio/browser
```

A prebuilt copy is already inside `dist/portfolio/browser` in this zip.

## Project layout

```
src/
  index.html                 shell page, <base href="./">
  styles.css                 design tokens, fonts, buttons, motion, shared rules
  assets/fonts/              Allura, Inter, JetBrains Mono, IBM Plex Sans Arabic (all OFL)
  assets/audio/              greeting.m4a + greeting.mp3 (the spoken greeting, decoded in JS)
  app/
    app.component.*          page shell: progress bar, loader, sections, footer
    core/
      i18n.data.ts           every string (EN/AR), the 7 projects, the social links, terminal lines
      i18n.service.ts        language signal, RTL switching, <html lang/dir>, page title
      sound.service.ts       Web Audio: mechanical gear tick (filtered noise, no pitch, no audio files)
      motion.directive.ts    the loader's ignition sweep, applied on pointerdown
      reveal.directive.ts    fade-in on scroll
      app-state.service.ts   "loader finished" signal
    components/
      loader/                canvas signature reveal + progress bar
      header/                brand, nav, sound toggle, language toggle
      hero/                  name, positioning line, typing terminal
      about/                 photo frame with hover glow + details list
      work/                  expandable project rows
      contact/               email + icon links (WhatsApp, Facebook, LinkedIn, GitHub)
      footer/                credits + back to top
      stars/                 one canvas starfield for the whole page
public/                      favicon and the portrait (served at the site root)
```

## What to edit

| Change | File |
| --- | --- |
| Any English/Arabic text | `src/app/core/i18n.data.ts` (`DICT`) |
| Projects in the work table | `src/app/core/i18n.data.ts` (`WORK`) |
| Contact links | `src/app/core/i18n.data.ts` (`SOCIALS`) |
| Terminal lines | `src/app/core/i18n.data.ts` (`TERMINAL_LINES`) |
| Colours, spacing tokens | `src/styles.css` (`:root`) |
| Photo | `public/saif.jpg` (3:4, 1080x1440 or larger) |
| Greeting clip | `src/assets/audio/greeting.m4a` (and `.mp3` fallback, same clip) |
| Greeting timing / mute rules | `src/app/core/sound.service.ts` (`greet()`) |
| Gear-tick behaviour | `src/app/core/sound.service.ts` |
| Click motion | `src/app/core/motion.directive.ts` + `.motion` rules in `src/styles.css` |

## Behaviour notes

- The loader writes "Saif Ali" in Allura one letter at a time. The reveal is driven by elapsed
  time (2.4s), not by frame count, so it plays the same on a slow machine; the progress bar and
  percentage follow the same clock.
- Theme: dark by default, light theme from the sun/moon button in the header, remembered in
  `localStorage` (`saif-theme`). The terminal keeps a dark surface in both themes so its text
  stays readable.
- Interface sound is mechanical only: a soft low thump with a short rustle on clicks, and one
  band-passed noise tick per ~26px of scroll. No oscillators anywhere, so there is no pitch,
  melody or musical interval. The mute button silences it all.
- Greeting: the spoken clip in `src/assets/audio/` plays once, the moment the loader passes
  99.5%. Browsers block audio until the visitor interacts, so if nothing has been clicked yet
  it is held and played on the first click, touch or keypress instead. It never replays in the
  same tab session (`sessionStorage` key `saif-greeting`) and it is muted with the rest.
- Sound starts only after the first click or keypress (browser autoplay rules) and the mute
  choice is remembered in `localStorage`.
- Language choice is remembered in `localStorage` (`saif-lang`) and flips the document to RTL.
- `prefers-reduced-motion` is respected: typing, star drift, reveal animations, the loader
  write-on and the tick sounds are switched off.
- The starfield pauses when the tab is hidden.

## Deploying

Any static host works. For a GitHub Pages project site, build with the repository path:

```bash
npm run build -- --base-href /your-repo-name/
```
