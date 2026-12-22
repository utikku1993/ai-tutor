# AI Tutor (phone)

A small offline phone app (PWA) for reading slide decks in three categories:
Finance & Economics, Strategy and Management Consulting, and Executive Leadership.
It is a static site: no server, no login, no tracking. Reading progress stays on the phone.

## Layout
- `src/pages/`: home (grouped by category), specialisation (courses and decks), player.
- `src/components/`, `src/lib/math.ts`, `src/theme/`, `src/api/types.ts`: the slide renderer, copied
  from the main app by `npm run pull-renderer` so slides look identical (including LaTeX).
  Don't edit these copies here.
- `public/content/`: the decks. `catalog.json` lists categories, specs, courses and decks; each deck
  is `decks/<id>.<hash>.json`.
- Content is exported and checked on the publishing machine before it is committed here;
  `npm run check` also refuses any category outside the three above.
- `sw.template.js`: the service worker (app shell precached; decks cached when opened or downloaded,
  and removable per specialisation).

## Commands
    npm run dev       # local dev server (no offline support)
    npm test          # unit tests
    npm run check     # content gate: files, slide types, LaTeX, privacy
    npm run build     # production build into dist/

## Installing on Android
Open the GitHub Pages URL in Chrome, then menu → **Install app**. Open a specialisation and tap
**Download** (or **Download everything** on the home screen) to read offline; **Remove from phone**
frees the space once you are done with a specialisation.
