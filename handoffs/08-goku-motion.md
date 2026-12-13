# Motion tuning: Datum 750 — Goku

## Done
I tuned the whole file against Piccolo's clock. All six jobs are done:
- The headline is readable at first paint.
- The rise reads solid.
- Glide and snap both work, behind one flag.
- Reduced motion is confirmed with the real browser setting.
- Phones are checked at 390×664.
- `npm run build` passes.

### The `__datum.go(1633)` mixed state (Whis's question)
This was the dev helper, not a bug. `go()` takes **screens**, not pixels, so 1633 screens clamped to the very bottom of the page. There the footer is in view and the sticky stage has scrolled up by the footer's height, which is why the header was cut off. The blue/paper mix was the two-sheet catch-up turn caught mid-way. I watched it finish cleanly into sheet 3 about 2.3 s later.

Fast jumps never skip or tear a state; they queue. Indexed steps are atomic, and turns reverse mid-way. Use `go(3.2)` for sheet 3 and `go(2.4)` for the exploded drawing.

One real side note for Bulma: at the true page bottom, a real reader also sees the stage pushed up by the footer, so the brand/nav row leaves the top. That is layout, not motion, and I left it alone.

### The motion system (final)
Everything comes from `site/src/motion/clock.ts`. **1 tick = 100 ms = one chart hour.**

| Name | Value | Kind | Used for |
|---|---|---|---|
| `TICK` | 100 ms | | the one clock |
| `PEN_MS` | 24 ticks = 2.4 s | continuous, linear | pen draw |
| `TURN_MS` | 24 ticks = 2.4 s | continuous, linear | each sheet turn (24 columns on desktop, 12 two-hour columns on phones; same duration) |
| `STEP_MS` + `HOLD_MS` | 200 + 100 ms | indexed, `cubic-bezier(.2,0,0,1)` hard stop, then hold | scale step, 3 cap quarter-turns, 5 lifts, finish change, gasket ink |
| `REWIND` | ×2 (100 + 50 ms) | indexed | reverse steps when the reader is leaving the drawing (target is sheet 1 or 3); labels leave at the same rate |
| `TURN_CATCHUP` | ×2.5 | continuous | turns during a two-sheet jump (nav click, fling) |
| `FADE_MS` | 4 ticks = 400 ms | linear | callout labels in, cap step label in, phone body copy |
| cap label out | 1 tick | linear | the step label is *replaced* by the cap shell callout, not crossfaded |
| `RISE_MS` | 10 ticks = 1.0 s | continuous, linear | the mercury rise |
| `ENTRANCE_DELAY_MS` | 2 ticks | | pen touch-down after fonts are ready |

**Easings:** two. Linear for anything continuous, and `STEP_EASE (.2,0,0,1)` for anything indexed. I checked the solver: it is monotonic and never exceeds 1. I logged every rAF frame of a full teardown at real speed: zero frames where `sc > 1` or `n > 8`.

**Measured at real speed (1440×900, rAF log, no capture running):**
- turn 0→2.40 s
- scale step done at +0.20 s
- the eight steps land every 305 ms: 2.94, 3.24, 3.55, 3.85, 4.16, 4.47, 4.77, 5.08 s
- the finish step completes in 208 ms

**Sequence:**
1. **First paint:** eyebrow, h1, lede, footnote, title block and axis are all visible. The chart is blank paper and the readings show 00:00.
2. **Entrance:** fonts ready + 200 ms, then the ink blot and the pen draws 24 h (2.4 s) with the readings ticking. When the pen reaches the bottle's column (15:00) and the model is in, the mercury rise runs (1.0 s). Then the readings settle on the day's contrast. **Idle is still.**
3. **0.45 screens:** blue laid at pen speed (2.4 s), then the 3 : 4 scale step.
4. **0.90 → 2.16 screens:** one teardown step per 0.18 screen: CAP · TURN 1/2/3, then CAP · FREE, then the loop, cap shell, plug, gasket and body (section A–A) lift. Each callout fades in as its part starts to move.
5. **2.16 → 2.60:** exploded hold with all six callouts up.
6. **2.60:** rewind (8 reverse steps at ×2, about 1.2 s), scale back, then paper laid at pen speed. The whole way out takes about 3.75 s, down from 6.1 s.
7. **Sheet 3:** the finish change is one indexed step. "Run the test again" cuts to sheet 1 (copy stays), then the pen and the rise replay. The chosen finish is kept.

**Scroll map** (`scrollMap.ts`, in screens; the track went from 5.2 to **4.4**):

| Mark | Was | Now |
|---|---|---|
| `TURN_TO_DRAWING_AT` | 0.45 | 0.45 |
| `STEPS_FROM` | 0.95 | 0.90 |
| `STEP_EVERY` | 0.20 | 0.18 |
| exploded hold | 0.65 | 0.44 |
| `TURN_TO_FINISHES_AT` | 3.0 | 2.6 |
| sheet 3 pinned | 1.2 | 0.8 (the footer follows, so sheet 3 stays in view) |
| `NAV_AT` | derived | [0, 0.8, 3.2] |

## What I changed and why
1. **Tick 120 → 100 ms (job 1, "calm or slow?").**
   - **Why:** I watched 2.88 s at real speed. A single turn read calm. The cost was in the sequence: turn + scale + 8 steps took 6.1 s, and the motion visibly trailed a reader scrolling at a normal pace. I didn't want one-off numbers, so I shortened the tick itself. "One tick = one chart hour" and every ratio stay intact: the 2 : 1 step-to-hold, the 24-column turn, and the pen and turn at the same speed. The whole file is 17 % quicker. A turn at 2.4 s still reads as the recorder laying a sheet, not a wipe transition.
   - **If Karim wants Piccolo's exact 120 ms back**, change one constant. Everything else follows.
2. **Rewind on the way out.**
   - **Why:** reassembly repeats what the reader has just watched. The reverse steps are still counted and hard-stopped, but run on a ×2 clock when the target is another sheet. Scrolling back up *within* sheet 2 still runs at full speed, because then the reader is re-reading.
3. **Label fades follow the rewind, and the cap step label exits in one tick.**
   - **Why:** the GIFs showed fading labels trailing the parts, and "CAP · FREE" crossfading over the CAP SHELL callout on phones.
4. **Headline at first paint (job 3).**
   - **Why:** the copy is no longer faded in, so the h1 is the LCP element and is painted with the first frame. Readable-first is also the better story: the headline makes the claim ("measured twice") and the pen then proves it.
   - **Fixes that came with it:** to stop the finished chart from flashing and then being "un-drawn", the chart now starts blank (pen clip width 0, readings at 00:00) from the very first commit. Before, the full chart was visible until fonts loaded, then wiped.
   - **Fallback:** the entrance starts on `fonts.ready` or at 1.2 s (existing). If the model never arrives, the pen and readings still finish and the page is complete without the bottle.
5. **The rise (job 4): a screen-space reveal instead of a 3D clip plane.**
   - **Why:** the camera is orthographic and square-on, so clipping the **canvas layer** (`.gl`, `clip-path: inset(top 0 0 0)`) from the red line upward looks exactly like a horizontal clip plane from outside. It never cuts the hollow body open, so there is no pale inner wall. It costs nothing on the GPU (a composited clip; no stencil, no extra pass), and it also fixes the loop and cap. The mercury edge is a hard, flat line rising linearly.
   - The 3D plane in `Bottle.tsx` is now held open.
6. **Snap mode done properly (job 2).** Each column is now a miniature indexed step: 2/3 of the column's time moving with the hard-stop ease, then 1/3 holding. It uses the same grammar as the teardown, so the snap reads as a stepper advancing rather than dropped frames. Measured: 60 px columns every 100 ms on desktop (12 columns of 2 ticks on phones). Being a function of the turn's progress, a snap turn that reverses mid-way steps back the same way.
7. **Dev-only QA hooks** (stripped from the production bundle; checked):
   - `#turn=glide|snap` picks the turn style without editing code.
   - `#slow=4` runs the motion clock at quarter speed for dense GIF capture.
   - `window.__clock` exposes the motion time.
   - Use them through `qa/frame.html?w=1440&h=900&hash=%23turn%3Dsnap%26slow%3D4`.

## Glide or snap: my recommendation is glide
- **Glide** keeps the turn in the *continuous* layer, where it belongs. The carriage is the pen's carriage, and in the entrance the reader has just watched it travel smoothly. With the same motion, the same speed and the same hairline-and-dot, it says "the recorder advanced."
- **Snap** at 10 columns a second sits right at the speed where a full-screen edge stepping reads as jank on a slower phone. You can't tell a designed step from a dropped frame when the whole sheet is the thing moving. It also borrows the *indexed* grammar for something that isn't a counted event, which blurs Piccolo's "continuous marks time, indexed marks things happening."
- **The case for snap:** it is closer to the sketch, the 24 columns become visible events, and it feels more mechanical. If Karim likes that, it is ready and clean. Set `DEFAULT_TURN = 'snap'` in `clock.ts`.

## Files (created / changed)
In my lane (`site/src/motion/`):
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/motion/clock.ts`: tick 100, `TURN_STYLE`, `REWIND`, rise, motion-clock object; `COPY_FALLBACK_MS` removed
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/motion/director.ts`: rewind steps, snap micro-steps, rewind-rate label fades, cap label 1-tick exit
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/motion/entrance.ts`: rewritten: readable first paint, blank chart until the pen, screen-space rise, null-safe readings (StrictMode)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/motion/scrollMap.ts`: new marks, track 4.4
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/motion/scroll.ts`: motion clock (dev slow-mo), dev `__clock`

**Outside `src/motion/`** (minimal, as briefed):
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/App.tsx`: one line. Removed `style={{ opacity: … 0 }}` from the sheet 1 `.copy`, so the copy is visible at first paint.
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/scene/Bottle.tsx`: the rise block now holds the clip plane open (`S.plane.constant = 1e6`). The rise is done by `entrance.ts` on the `.gl` layer.
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/styles.css`: phone body-copy fade 480 → 400 ms (= `FADE_MS`), plus a `prefers-reduced-motion` rule so that fade is instant.
- No layout, labels or scene structure changed.

**Review material** in `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/motion/`. GIFs are captured in dev slow motion and re-timed to real speed, cropped to the exact viewport:
- `datum-entrance.gif`: 1440×900, first paint, pen, rise, settle
- `datum-turn-glide.gif`: 1440×900, turn to the drawing, glide
- `datum-turn-snap.gif`: 1440×900, the same turn, snap
- `datum-teardown.gif`: 1440×900, cap ×3 then 5 lifts with callouts
- `datum-reassembly-finishes.gif`: 1440×900, rewind, scale back, paper turn, sheet 3
- `datum-phone-turn-teardown.gif`: 390×664, 12-column turn, cap turns, lifts with edge labels
- Key frames: `kf-1-first-paint-pen`, `kf-2-mid-rise`, `kf-3-mid-turn`, `kf-4-cap-turn`, `kf-5-exploded`, `kf-6-mid-turn-back`, each as `-1440.png` and `-390.png`
- Reduced motion: `reduced-sheet1`, `reduced-sheet2`, `reduced-sheet2-mid`, `reduced-sheet3`, `reduced-back-to-1`, each as `-1440.png` and `-390.png`
- The raw gif_creator exports (800 ms/frame, uncropped) are in `C:/Users/ASUS/Downloads/`: `datum-entrance.gif` (the first real-time attempt), `datum-entrance-raw.gif`, `datum-turn-glide-raw.gif`, `datum-turn-snap-raw.gif`, `datum-teardown-raw.gif`, `datum-teardown-raw2.gif`, `datum-reassembly-raw.gif`, `datum-phone-raw.gif`. They can be deleted; the handoff copies are the ones to review.

## How I checked it
- **Build:** `npm run build` passes (tsc clean, Vite build OK). The `#slow`/`#turn` hash parsing is not in the production bundle.
- **Watching:** my own Chrome tab on the existing dev server (5180, not restarted). I watched the entrance, both turns, teardown, rewind, finish click and CTA replay through `qa/frame.html` at 1440×900 and 390×664. I made contact sheets of every GIF and looked at every frame.
- **Timing:** rAF logs at real speed for the full sheet 1 → exploded sequence (timings above, no overshoot frames), the snap-turn edge positions, the finish step and the CTA state.
- **CTA:** after the click: scroll 0, sheets cut to 1, pen 0, rise 0, `.gl` clipped, copy opacity 1. 4.5 s later the pen and rise are 1, the clip is gone and the finish is kept.
- **Reduced motion, with the real setting:** headless Chrome with `--force-prefers-reduced-motion`, driven over CDP at 1440×900 and 390×664. The media query matched and `store.reduced` was true. Sampling every frame for 3.5 s from load: pen always 1 (no draw), copy opacity always 1, no `.gl` clip, Lenis never attached (no `lenis` class on `<html>`). Real `window.scrollTo` across each mark showed every frame in only the before or after state: 0.6 → `1/0/1/8` (parts in place, all callouts), 2.8 → `1/1/0/0`, back to 0.2 → `0/0/0/0`. No stepping, no in-between frames: single cuts.
- **Phones (390×664):** 12 two-hour columns in the turn (also the snap step unit). The body copy fades as the cap starts. The edge labels and their leader dots are re-projected every frame and stay on their parts through every lift; I checked frame by frame in the contact sheet. I fixed the one transitional overlap I saw (cap label vs CAP SHELL).

## Not verified / risks
- **Real-time feel on a real phone.** All my viewing was through screenshots in a desktop Chrome and headless captures. I measured the real-speed timing, but I could only watch the motion through re-timed captures. Vegeta or Karim should scroll it once on a real phone, especially the snap option, where my jank concern is the main argument.
- **Lighthouse not run.** The h1 is now painted at first render. The LCP should be the h1 or lede, after the preloaded fonts. Vegeta to confirm.
- **Focus after the CTA:** `activeElement` came back empty in my iframe test, probably because the QA iframe itself didn't have focus. Worth a keyboard check in a real tab.
- **Headless WebGL** (SwiftShader) loads the model late, so the headless key frames show the rise starting after 15:00. In the real browser it starts at the bottle's column, as the entrance GIF shows.
- The GIFs were captured at about 75–150 ms of motion per frame, so they show the shape of each move, not every frame. The snap GIF in particular samples close to its own 100 ms step rate.

## Questions for Karim
1. **Glide (recommended) or snap** for the sheet edge? Compare `datum-turn-glide.gif` and `datum-turn-snap.gif`.
2. **Tick at 100 ms** (my tune: pen and turns 2.4 s) or Piccolo's original 120 ms (2.88 s)? It's one constant either way.

## Next
- **Vegeta:**
  - Lighthouse on the production preview: LCP should now be early.
  - Real-phone scroll through both turns and the teardown.
  - Keyboard: focus after "Run the test again".
  - Reduced motion is already verified with the real flag; recheck only if something changes.
- **Bulma:**
  - Optional cleanup: the 3D clip plane and `gl.localClippingEnabled` are now unused and can be removed from `Bottle.tsx` and `Scene.tsx` for a slightly cheaper shader.
  - Layout note: at the very bottom of the page the footer pushes the sticky stage up and the brand/nav row leaves view.
- **Whis:** take the two questions to Karim. The dev server on 5180 is still Bulma's and still running.
