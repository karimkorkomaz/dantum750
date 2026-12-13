# Site build: Datum 750, the test file (Bulma)

## Done
The full first build is in `site/` and it works end to end. It has three sheets, both turns, the teardown with callouts, finishes, the CTA replay, the phone layout and reduced motion. The stack is Vite 8, React 19, TypeScript, R3F 9, drei, three 0.187, GSAP ScrollTrigger and Lenis.

- **Dev URL: http://localhost:5180/**. The server is running in the background (`npm run dev`, strict port 5180).
- **Model:** this is Dende's latest GLB (274.6 mm tall, 80 mm wide, with the `Mark` material). It is copied to `site/public/models/datum-750.glb` (361,500 bytes). Heights, radii, the exploded stack height and the label anchors all come from bounding boxes at load, and the layout re-runs with the real proportions. No dimensions are hard-coded except fallbacks used until the model arrives.
  - Only `Finish` is tinted. `Mark`, `Steel_Raw` and the other materials keep their own colours, and no normals are recomputed.
  - `Cut` is swapped for an unlit ink material (`#F2EEE4`) for the blue sheet. The gasket steps from recorder red to lifted red while the bottle is on the blue.
- **Camera:** orthographic and square-on, with 1 world unit = 1 CSS px measured from the stage's top-left.
  - An elevation drawing has no perspective, so the 3 : 4 step reads as a change of scale rather than a dolly.
  - The bottle's base point uses the same number as the SVG red line's y, so it sits on the line at every viewport without projection maths. Projecting the labels is just (x, -y).
- **Sheet 1 · Proof:**
  - Chart paper with 24 hour columns (12 two-hour columns on phones).
  - The dotted outside-temperature day (14 °C at 05:00, 31 °C at 14:00) and the seeded red pen line. The tremor calms under the foot, so the base visibly stands on the line.
  - The readings tick hour by hour during the pen draw, then settle on the deck's values.
  - The title block, hour axis with its title, footnote, and the chart `aria-label`.
- **The turn:** scroll-triggered, not scrubbed. When the reader crosses the mark, the carriage (hairline plus pen dot on the line) lays the blue at pen speed, one column per tick, 2.88 s.
  - The bottle, red line, header, title block and text column stay put. Each sheet carries its own header and title block, so "1 of 3 · Proof" becomes "2 of 3 · Drawing" and the nav underline moves as the edge passes.
  - The red line changes ink under the carriage. The bottle switches to Raw Steel and the lifted gasket red when the edge crosses its axis.
  - The turn back to paper is the same move, and a turn reverses mid-way if the reader scrolls back.
- **Sheet 2 · Drawing:**
  - Mottled layout blue (a pre-rendered canvas, not a live SVG filter), sheet border, dash-dot centre line, and DATUM A in lifted red.
  - One indexed scale step to 0.75, then three cap quarter-turns with the copy's step labels ("CAP · TURN n OF 3 · 90°…", then "CAP · FREE").
  - Then five lifts scrubbed from the `Explode` action using Dende's step table. Body_Section replaces Body as the body lifts. Section A–A reads as two ink walls with a dark gap.
  - A dimension line under the body, plus "SECTION A–A" on desktop.
- **Callouts (Karim's change):**
  - Desktop: one column to the right of the stack. Each callout has a ruled shoulder, an angled leg and a filled arrowhead landing on the part's edge. They are re-projected every frame from part-anchored points, kept apart by a minimum gap, and fade in over 4 ticks as each part starts to lift.
  - Phones: Mallo-style edge labels on the left edge with long leaders to drafting dots. A dot is the drafting convention for pointing at a surface. The sheet 2 body copy fades out when the cap starts turning, and the labels clamp below the heading.
  - The gasket callout is in lifted red: "GASKET RING / THE ONLY WAY IN". "Silicone" is in the drawing's alt text. There are no balloons and no parts list.
- **Sheet 3 · Finishes:**
  - Back on paper, with the closing headline and its red italic.
  - Four finishes as log rows. Clicking one tints `Finish` as one indexed step and updates the row timestamp, the "LOGGED · hh:00 · FINISH SET · …" readings row, the title block's Finish cell and a polite live region.
  - The red line ends at 24:00 with an end tick and "24:00 · STILL 4.0 °C*".
  - "RUN THE TEST AGAIN" jumps to the top, cuts the file back to sheet 1 and replays the pen and the bottle's rise. The copy stays. The note under it is "Datum 750 is a concept. Nothing here is for sale." Then comes the footer line.
- **Entrance (first pass, working):** the ink blot appears, then the pen draws 24 h in 24 ticks with the carriage riding the tip. When the pen reaches the bottle's column and the model has compiled, the bottle rises from its base through a linear clipping-plane reveal over 10 ticks. Then the sheet 1 copy fades in over 4 ticks. If the model is late, the copy fades in 6 ticks after the pen lifts anyway.
- **Reduced motion:** no pen draw, no Lenis smoothing and no stepping. Every sheet change is a single cut at its scroll mark. On sheet 2 the parts jump straight to exploded, with all callouts shown. The cap callout gains the static line "CAP · OFF IN 3 QUARTER-TURNS".
- **Mobile:**
  - 12 columns, a phone pose (text column left, bottle standing at the right), and `svh` framing.
  - The stage is 100lvh tall and sticky, so the canvas never resizes with the toolbar. Layout uses svh probes, and `ScrollTrigger.config({ ignoreMobileResize: true })` is set.
  - DPR is capped at 1.5 on coarse pointers.
  - The title block is compact on phones (Sheet, Status, Scale/Finish).
- **SEO/share:** title, description, canonical, og:* and twitter:* tags from the copy deck, with absolute URLs from `VITE_SITE_URL` (placeholder `https://datum-750.example.com` in `site/.env`). Also `favicon.svg`, a 180 px `apple-touch-icon.png`, `robots.txt`, application-name and apple-mobile-web-app-title. **The OG image is not made yet:** the tags point at `/og.jpg`, which doesn't exist.
- **Fonts:** self-hosted with Fontsource, latin subsets only: Newsreader 300/400 with italics, and IBM Plex Mono 400/500. The three first-screen woff2 files (Newsreader 300, 300 italic and Plex Mono 400) are preloaded by a small Vite plugin. The GLB is not preloaded.
- **Deferred 3D:** the three.js chunk mounts after fonts are ready plus idle time (2.5 s hard fallback). The model downloads after that, shaders compile with `compileAsync`, and then the bottle is revealed. The canvas uses `frameloop="demand"`, so it renders only when the store changes and the idle page costs nothing.

## Architecture (where things live)
- `site/src/motion/` is **Goku's**. All timing and order live here, with no layout code:
  - `clock.ts`: the clock. TICK 120 ms; STEP 2 ticks plus HOLD 1 tick; `STEP_EASE` (.2,0,0,1); FADE 4 ticks; PEN 24 ticks; TURN_MS; `TURN_QUANTIZE` (false = continuous carriage, true = the sketch's column snaps); `TURN_CATCHUP` (speed when jumping two sheets); RISE_TICKS; COPY_FALLBACK_MS.
  - `scrollMap.ts`: where things happen, in screens. `TRACK_SCREENS` 5.2, `TURN_TO_DRAWING_AT` 0.45, `STEPS_FROM` 0.95, `STEP_EVERY` 0.2, `TURN_TO_FINISHES_AT` 3.0, and the nav targets. `targetFor()` converts scroll position into a target.
  - `director.ts`: the state machine. It walks toward the target one move at a time: turn, then scale step, then turns, then lifts, and the same in reverse. Indexed steps are atomic; continuous turns can reverse. It also runs the finish and gasket colour steps, label and cap-label fades, sheet clips, the carriage, the busy class, and `inert`/`aria-hidden` on hidden sheets. `cutTo()` jumps instantly.
  - `entrance.ts`: pen, readings, rise and copy fade, plus `replayEntrance()` for the CTA.
  - `ease.ts`: the cubic-bezier solver and a linear `approach()`.
  - `scroll.ts`: wiring only. Lenis, one ScrollTrigger over the track, and the single GSAP ticker that drives Lenis, the director and the entrance, then requests a 3D frame when `store.dirty` is set.
- `site/src/store.ts`: the one mutable store (layout, model proportions, w2/w3/sc/n, colours, pen/rise, label alphas, dirty flag).
- `site/src/layout.ts`: the single layout function used by both the SVG chart and the 3D: datumY, axisX, heroH, pxPerM, columns, copy width, label column, svh/lvh probes. Desktop and phone poses are both here.
- `site/src/chart.ts`: the seeded pen path and the concept day.
- `site/src/labels.ts`: callout placement and drawing (desktop arrowheads, phone edge labels with dots), the cap step label and the dimension.
- `site/src/scene/`: `Scene.tsx` (orthographic pixel camera, RoomEnvironment, lights, Neutral tone mapping), `Bottle.tsx` (GLB setup, Explode scrub, section swap, colours, clip-plane rise, anchor projection), `modelLoader.ts`.
- `site/src/sheets/parts.tsx`: header, title block, chart SVG per sheet, axis, blue mottle. `site/src/App.tsx`: page shell and sheets. `site/src/content/copy.ts`: every word from the copy deck, plus the callout table (node, name, material, lift step).
- `site/qa/frame.html`: a **dev-only** QA harness, not part of the build. It shows the site at an exact CSS viewport, scaled to fit, e.g. `/qa/frame.html?w=1440&h=900`. In dev, `window.__datum` exposes `{ store, go(screens, immediate) }` for jumping around.

## Files (created / changed)
- Created everything under `C:/Users/ASUS/karims-studio/projects/water-bottle/site/`:
  - Config: `.gitignore` (created first), `.env`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`.
  - `public/`: `models/datum-750.glb`, `favicon.svg`, `apple-touch-icon.png`, `robots.txt`.
  - `qa/frame.html`.
  - `src/`: `main.tsx`, `App.tsx`, `styles.css`, `store.ts`, `layout.ts`, `chart.ts`, `labels.ts`, `content/copy.ts`, `sheets/parts.tsx`.
  - `src/motion/`: `clock.ts`, `ease.ts`, `scrollMap.ts`, `director.ts`, `entrance.ts`, `scroll.ts`.
  - `src/scene/`: `Scene.tsx`, `Bottle.tsx`, `modelLoader.ts`.
- `handoffs/07-bulma-build.md` (this report). Nothing outside `site/` was edited.

## How I checked it
- `npm run build` passes: tsc clean, then a Vite build. The main chunk is 384 KB (130 KB gzip) and the deferred three chunk is 998 KB (267 KB gzip). In the built `index.html`, the preload links are there and the og:url is absolute.
- Chrome, my own tab, closed at the end. The browser window is fixed at 1536×730 (Windows scaling 1.25), so I checked exact viewports through `qa/frame.html`, which renders the site in an iframe at the exact CSS size, scaled to fit the screenshot. I looked at every screenshot.
  - **1440×900:** mid-entrance (pen half drawn, readings ticking, copy hidden), mid-rise (clip reveal from the base), sheet 1 settled, mid-turn (blue half laid, carriage at the edge, red turning pink, title block mid-swap), sheet 2 assembled at 3 : 4 with the cap step label, fully exploded with the section and all six callouts, mid-turn back, and sheet 3. Clicking Graphite tinted the bottle and updated the log row, readings and title block. "Run the test again" returned to sheet 1 and replayed the pen.
  - **390×664:** sheet 1, mid-turn, sheet 2 mid cap-turns (body copy faded), exploded with edge labels, and sheet 3.
  - **360×640:** sheet 1, exploded, and sheet 3. Measured: every heading's right edge is at x = 219 and the bottle's left edge is at 233. The sheet 3 footnote ends 30 px above Datum A.
- Fixed during the checks:
  - The footnote overlapped the axis title on short desktop heights.
  - The foot pad callout sat on the red line.
  - The centre line crossed the dimension text.
  - On phones, DATUM A collided with the dimension, the readings collided with the end label, and the title block truncated.
  - A dev-only StrictMode bug: a double memo created two clip planes, so the rise never clipped. The setup is now idempotent.
- Reduced motion: I simulated it at runtime by setting `store.reduced = true` and jumping to sheet 2. It cut straight to the exploded drawing with all callouts and the static cap line. I did **not** load the page with real `prefers-reduced-motion`, so the Lenis-off path and the no-entrance start are untested.
- Console: no errors. One warning comes from inside R3F/three: "THREE.Clock: This module has been deprecated". It isn't from our code.

## Not verified / risks
- **Not on a real phone:** toolbar behaviour, touch scrolling with Lenis, GPU cost of the 49k-triangle model at DPR 1.5, and the section material. Lighthouse not run either; that's Vegeta's job, on a production build in Incognito.
- **Diameter label:** the copy deck says "Ø 75", but Dende's fixed body is 80 mm. The dimension now reads the model's real width, so it shows **Ø 80**. Gohan or Karim should confirm, along with any other copy that assumed 75 mm.
- **LCP:** the h1 starts at opacity 0 and fades in after the pen and the rise (about 3.5–4.5 s), as Piccolo specified. Lighthouse will likely report a late LCP for this. If the score matters, Goku could show the h1 from the start and fade only the lede, or start the fade earlier.
- **The turn's feel:** the carriage is continuous and linear (`TURN_QUANTIZE = false`). Piccolo's sketch snapped to columns. Both work with one flag. 2.88 s per turn, plus 9 steps of 360 ms, makes leaving sheet 2 about 6 s if the reader jumps. `TURN_CATCHUP` speeds up only two-sheet jumps.
- **Rise cross-section:** mid-rise, the clip plane shows the inside of the hollow body as a pale cap face for a moment. It reads fine at speed, but Goku may want to cap it.
- **Short phones:** at 375×600 or shorter, sheet 3's text column (headline, four two-line rows, CTA, note, footnote) will likely touch Datum A. Not checked. Tablets in portrait use the phone layout (portrait and narrower than 1000 px). Not checked.
- **Not done:** the cutting-plane "A" arrow markers and the optional OUTER WALL / VACUUM / INNER WALL notes inside the section. Section A–A is carried by the body callout, the centre line and the "SECTION A–A" title.
- On sheet 3 on desktop, the dotted day line runs behind the right part of the finish rows (as in the sketch). On phones I left it off sheet 3, because the text column is full there.
- No OG image yet. `VITE_SITE_URL` is a placeholder.

## Questions for Karim
1. Ø 80 on the drawing (true to the fixed model), or keep the deck's "Ø 75" (which would mean the model goes back to 75 mm)?
2. Should the sheet edge glide (current) or snap column by column as in the sketch?

## Next
- **Goku (motion):** everything is in `site/src/motion/`. Tune `clock.ts` (rise ticks, copy fallback, catch-up, quantize) and `scrollMap.ts` (marks and track length). The entrance order is in `entrance.ts`, and the move order and reverse rules are in `director.ts`. For screenshots, use `/qa/frame.html?w=…&h=…` and `__datum.go(y)` in the iframe console. Things to look at:
  - the LCP fade (see risks)
  - the length of sheet 3's pinned hold
  - whether the gasket colour step and the finish step should wait until the carriage has fully passed the bottle (now they fire when the edge crosses the axis)
- **Vegeta (review):**
  - Run Lighthouse on `npm run build && npm run preview` (port 5181) in Incognito, mobile mode.
  - Check real `prefers-reduced-motion`, keyboard (the nav works on every sheet; the finishes and CTA are reachable only on sheet 3, because hidden sheets are `inert`) and contrast of the faded states.
  - Check a real phone via `npm run dev -- --host`.
  - Before ship: make the OG image, set the real `VITE_SITE_URL`, and add a sitemap.
- **Gohan:** confirm Ø 80 and any 75 mm wording.
- **Whis:** the dev server is still running on 5180. Model updates only need copying to `site/public/models/datum-750.glb`, because sizes are derived from the file.
