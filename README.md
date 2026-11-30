# Deans Group of Companies — website

The production rebuild of the Deans Group site, in Next.js. It starts from the home page
and carries over the approved v2 design (`Deliverables/mockups/deans-group-design-v2/`).

## Run it

```bash
npm install          # also copies the map worker into public/vendor (postinstall)
npm run dev          # http://localhost:3000
npm run build && npm start   # production build
```

Node 20.9 or later.

## What's on the home page

| Section | Component | Notes |
|---|---|---|
| Hero | `components/home/HeroCards.tsx` | Timed card slider: the active project fills the screen while the queue waits as cards. Autoplays every 4.5 s (`DWELL` in the component), pauses off-screen and in background tabs. Has a pause button, ←/→ keys, swipe, and click-a-card to jump. Reduced motion: no autoplay, instant changes. Slides are in `HERO_SLIDES` in `lib/projects.ts`. |
| Stat band | `app/page.tsx` | Counters (1971 · 2.0 M sq ft · 663 homes · 06 SBUs). |
| 01 Latest developments, Universe teaser, 02 News | `app/page.tsx` | |
| 03 The story starts on Railway Road | `components/home/StoryFlythrough.tsx` + `lib/flythrough.ts` | The motion-lab fly-through as a pinned section about 5½ screens long, with a "Skip the story" link. three.js loads only when the visitor gets near. The server sends the v2 heritage timeline, which stays for reduced-motion and no-WebGL visitors. |
| 04 Brands, 06 Values, 08 Socials, Newsletter, Contact strip | `app/page.tsx` | |
| 05 The Deans Landscape | `components/home/LocationsMap.tsx` | MapLibre and OpenFreeMap tiles, in v2 colours. Falls back to the stylised 3D map if the tiles can't load. |
| 07 Take hold of the building | `components/home/ProjectViewer.tsx` + `BuildingScene.tsx` | WebGL building explorer (React Three Fiber), ported from `Deans-development`. Models are in `lib/buildingModels.ts` and the painted façades in `lib/buildingTextures.ts`. Auto-rotates until dragged, and you can scroll or pinch to zoom. It only loads near the section and only renders while on screen. Without WebGL it shows the project photo. |

Project data (names, statuses, locations, viewer specs) lives in one file: `lib/projects.ts`.
The navigation is in `lib/nav.ts`. Pages not yet rebuilt are served by the placeholder at
`app/[slug]/page.tsx`. Give each one its own route folder as it gets built.

## Before launch

- **Project pages.** "View project" links point to `/developments#prj-<slug>`; build that page next.
- **Social links.** URLs are still pending from the client (marked `aria-disabled` for now).
- **Newsletter form.** It is a mock; connect it to the email/SMS provider.
- **Map coordinates.** These are locality-level. Replace them with surveyed pins when the client supplies them.
- **Urdu.** The toggle switches the layout direction and the translated nav and headings. Full native Urdu copy is still to come.
- **Brands section.** The tiles are placeholders until the logos are approved.
- **Placeholder route.** While `app/[slug]` exists, the first visit to an unknown one-segment
  URL (for example `/xyz`) is answered with status 200. It still shows the branded 404 page with
  `noindex`, and later visits get a real 404. This comes from Cache Components streaming the page
  before `notFound()` runs, and it disappears once every page has its own route folder.

## Notes for developers

- Next.js 16 (Turbopack, Cache Components on). Read `AGENTS.md` and the bundled docs in
  `node_modules/next/dist/docs/` before relying on older Next.js habits.
- Inside `clamp()`, write `1rem + 2vw` with spaces. `1rem+2vw` is invalid CSS and the
  browser silently drops the rule. This was in the v2 stylesheet and is fixed here.
- MapLibre v6 finds its web worker via `import.meta.url`, which the bundler rewrites. So
  `scripts/copy-vendor.mjs` copies the worker to `public/vendor/` and the map calls
  `setWorkerUrl()`.
