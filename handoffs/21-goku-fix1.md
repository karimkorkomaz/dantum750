# 21 · Goku · Fix round 1 (motion side)

Status: **done, build passes**. Nothing is committed. Bulma's layout work is untouched; I only moved her hard-coded timings into `motion/curves.ts` and changed when things move.

## Done

### Bulma's hand-offs (20, "For Goku")
1. **Phone laid-out loupe delay.** `LAID.phoneLoupeDelay` = 0.3 s (was a literal in `Scene.tsx`). It is 0 under reduced motion. Phone labels now also wait until every part has landed (see S8).
2. **Phone copy cross-fades.** `PHONE.copyOut` 0.25 s (linear) and `PHONE.copyIn` 0.4 s (glide).
   - New `CSS_DUR` export; `main.tsx` sets them as `--copy-out` / `--copy-in` beside the curves.
   - `styles.css` reads the variables, with the old values as fallbacks.
3. **Phone closing line.** `PHONE.closingLine` is now [0.9, 1.0] closing screens (was 0.72–0.94).
   - At 0.72 the line faded in over the loop while the bottle was still arriving. Now it comes in once the bottle's top is clear.
4. **CTA progress fill.** Already reads `CLOSING.panelAt` (6.2 s) and `--carry`. The reduced 0.3 s now comes from `ENTRANCE.reducedFade` instead of a literal (two places in App.tsx). The timing is unchanged.
5. **Phone closing pose timing.**
   - Problem: blending into Bulma's live band from closing s = 0 sank the bottle off the bottom while the band was still below the screen, and across the picker text.
   - Fix: new `POSE_WINDOWS.closingPhone` [0.7, 1.0]. At rest the band (~174–531 of 664) is close to the finishes framing (196–524). So the bottle holds while the finishes copy fades out and the CTA scrolls in, dips about 50 px, then rides into its band. The closing line arrives last, clear of the loop.
   - Because the camera window now runs late, the closing becomes the active section on phones by scroll (`PHONE.closingActiveAt` 0.5, its top past mid-screen), so the finishes picker fades out before the bottle moves.
6. **S4, phone turn control.** It now fades with the camera's first move: opacity is `1 − smoothstep(PHONE.controlFade = [0.02, 0.12], poseT)`, written as `--turn-fade` on the control, only when it changes. Bulma's `cap-ok` threshold still sets visibility and pointer events. Under reduced motion it switches at the cut.

### Phone LCP
- **Fix:** the lede is on screen at first paint on phones (`.lede.now`, `PHONE.ledeAtFirstPaint`). The kicker and the h1 still rise with the entrance, so the arrival keeps its beat: the quiet caption is there and the headline lands with the bottle. Desktop is unchanged.
- **Measured:** production preview (:5181), 412×915 mobile, 4× CPU, cache off, three runs each.

| | FCP | LCP | LCP element |
|---|---|---|---|
| Before (Bulma's build) | 0.44–0.60 s | **3.26–4.54 s** | `P.lede` (one run: "LOADING" first) |
| After | 0.48–0.50 s | **0.48–0.50 s** | `P.lede.now`, at first paint |
| After (final build, re-run under load) | 0.75–0.88 s | = FCP | same |

### Vegeta (19)
- **S7, desktop finishes h2 in transit.**
  - The h2 stays at 0 while any of it is over the stone. It fades in (glide) over the next 70 px of travel once its bottom is 10 px above the stone line (75% of the height in these framings).
  - The position comes from the section's scroll plus the h2's offset, which is cached on resize and after the fonts load. No per-frame layout read.
  - Measured at 1440: opacity 0 at box bottom 751 and 706 (the stone starts at about 676–688), 0.32 at 661, 1.0 by 616.
  - Under reduced motion it switches on once it is clear.
- **S8, laid-out flights leave the frame.**
  - **Fix:** the laid-out camera now also holds the standing bottle, plus the arc headroom (`LAID_HEADROOM` 70 mm), while parts are still leaving it. `laidHold()` carries it in to the layout-only fit as the body flies, and back out when the parts start home (from `KEEPS.partsStart`, as the labels leave; starting earlier bunched two labels).
  - **Code:** the blend is in `poses.ts` case 2: two fits, lerp and slerp.
  - **Result:** at 1440 every flight now starts and ends in frame.
  - **Reduced motion:** all the parts are placed at the camera's cut (`cutAt`, the window's midpoint) and go home at the next cut, so there is never a cropped half-built layout.
  - **Phones:** labels wait until every part has landed, so none draws over a part in flight.
- **S9, the swap.**
  - A turn from rest is now exactly `swap` (0.7, 0, 0.2, 1) over `FINISH.swapDur` 0.9 s.
  - Measured: 0.895 s, 0.1 rad at 170 ms, half the turn at about 370 ms. The slow "picking it up" start is back.
  - A retarget still carries speed: the first handle flattens towards 0.25 as the carried speed rises (`FINISH.retargetFullSpeed` 3 rad/s), at 0.9 s per half-turn. `retargetPerPi` was removed.
- **S10, reduced CTA.** No push-in under reduced motion (`S.dolly` stays at 1, measured). The cap and the panel still play as cuts.

### Piccolo (18) W3
On phones the parts no longer fly through the h2. The held fit puts the standing bottle and its arcs inside Bulma's 176–600 rect, so the cap and plug arc on the stone, below the heading (`goku-390-laid-flights*`).

## Files

`site/src/motion/curves.ts` is mine. New or changed:
- `POSE_WINDOWS.closingPhone`
- `LAID.phoneLoupeDelay`, `LAID_HEADROOM`, `laidHold()`, `cutAt()`
- `PHONE` {copyOut, copyIn, closingActiveAt, closingLine, controlFade, ledeAtFirstPaint}, `CSS_DUR`
- `FINISH.h2Clear`, `FINISH.retargetFullSpeed` (`retargetPerPi` removed)
- `planTurn` from rest is exactly `swap`

Minimal edits outside it, for Bulma:
- `scene/poses.ts`: `Ctx.laidHold`; case 2 blends the fit with and without the standing bottle.
- `scene/Scene.tsx`:
  - Rig passes `laidHold`.
  - Reduced parts placed at `cutAt`.
  - Phone labels wait for all landed.
  - `LAID.phoneLoupeDelay`.
  - No reduced dolly.
- `state/scroll.ts`:
  - Phone closing window.
  - Phone closing active by scroll.
- `App.tsx`:
  - `PHONE.closingLine`.
  - The `--turn-fade` write.
  - Desktop finishes h2 fade (ref plus offset cached in `measure`, re-measured on `document.fonts.ready`).
  - `ENTRANCE.reducedFade` for the CTA.
  - `lede now` class.
- `main.tsx`: also sets `CSS_DUR`.
- `styles.css` (phone block):
  - copy fades read `--copy-out` / `--copy-in`;
  - `.site.cap-ok .turn` opacity from `--turn-fade`;
  - `.lede.now`.

Shots, in `handoffs/build-fix1/` (`goku-*`; GIFs at real speed):
- `goku-1440-laid-flights.gif` and `-sheet.png` (S8)
- `goku-390-laid-flights.gif` and `-sheet.png` (S8, W3)
- `goku-reduced-1440-laid.png`, `goku-reduced-390-laid.png` (S8 reduced; at the cut, mid-section, loupe)
- `goku-1440-finishes-h2-fade.png` (S7, at finishes s 0.6 / 0.7 / 0.8)
- `goku-1440-finish-swap.gif` (S9: one pick from rest, then a mid-turn retarget)
- `goku-390-closing.gif` (phone closing pose and line)
- `goku-390-hero-control-fade.gif` (S4)

## How I checked it

- Real-speed CDP recordings on the real GPU at 1440×900 and 390×664, real wheel and pointer input, state traced alongside. Covered: the laid flights in and out, the finishes h2, the swap, the phone hero, and the phone closing.
- Reduced motion run with Chrome `--force-prefers-reduced-motion` (`matchMedia` true) at both sizes: laid placement at the cut, and CTA dolly 1.000 throughout.
- LCP on the production preview, as in the table.
- `npx tsc --noEmit` is clean. `npm run build` passes (only the existing chunk-size note).

## Not verified / risks

- Real phones and touch, as before.
- The stone line for S7 is assumed at 75% of the height (true for the keeps and finishes framings at 1440). At other desktop aspect ratios the fade could start slightly early or late. The margin is 10 px.
- At 390, for one frame mid-turn, the body's end swings just past the left edge as it flies into its slot (`goku-390-laid-flights-sheet`, 5.1 s in the earlier run). It is brief and in motion; I left it.
- On the phone hero, the kicker and h1 scroll under the fixed nav ("Datum 750") on the way to seal (`goku-390-hero-control-fade`). That's layout, for Bulma.
- Desktop LCP is still the lede rising with the entrance (2.7–3.1 s). Showing it at first paint on desktop too is a one-line CSS change if wanted. I kept the desktop entrance as choreographed.

## Questions for Karim

None new. The earlier one stands: should the seal's scroll-driven cap turns stay under reduced motion?

## Next

- **Vegeta:** re-run S7–S10 and the phone LCP.
- **Piccolo:** a re-look at the `goku-*` shots.
- **Bulma:** the phone nav overlap note above.

## Follow-up (Whis)

- **Reduced motion, seal (Whis's call):** from the seal's cut on, the cap is simply off: unscrewed, lifted 60 mm, the cobalt gasket and its label showing. There are no scroll-driven turns or lift. In `Scene.tsx` the seal branch sets the scripted angle to 270 and the lift to `SEAL.liftMm` when `REDUCED && poseT >= 1`, and the gasket label shows as soon as the seal is active. The turn control and counter are off in that state (`capEnabled` false), so there is no 0/3 over an open cap. The keeps return comes home already closed (no scrubbed screw). The hero's twist-to-open is unchanged: the visitor drives it.
- **Checked with the real setting at 1440 and 390:** a sweep through the seal in 0.2-screen steps. Hero: cap 0°, control visible. From the cut: cap 270° and lift 60 mm at once, never in between; control hidden; label on. Shots: `handoffs/build-fix1/goku-reduced-1440-seal.png`, `goku-reduced-390-seal.png`. `npm run build` passes.
- **Desktop LCP:** left as designed. The lede rises with the entrance on desktop and shows at first paint on phones only.

## Fix round 2 (review 23, phone picker timing)

- **Keyed to the camera, not `data-active` (phones):**
  - The Keeps copy (h2, figures, footnote) leaves once the camera starts off the Keeps pose (poseT > 3.04, back below 3.02).
  - The Finishes h2 and picker arrive only once the camera has nearly landed (poseT ≥ 3.90 while Finishes is active; out below 3.80 or when it isn't).
  - Between those points the bottle travels alone. Values are in `PHONE` in `motion/curves.ts`.
  - `App.tsx` (phone branch) toggles `keeps-out` / `fin-in`; `styles.css` (phone block) reads them.
- **Keyboard:** a disc with focus always shows its picker (`.site[data-active] .picker:focus-within`, which outranks the landing gate, with no transition). Bulma's opacity-only hiding and focus-scroll are kept.
- **Checked on dev, real speed, 390×664 and 360×640:**
  - The Keeps copy is fully out by poseT 3.053.
  - At the mid-hold (poseT 3.5) the picker, the Finishes h2 and the Keeps copy are all at opacity 0. No discs over the foot; nothing near "12 h".
  - The Finishes copy is in from poseT 3.90, at 0.96 by 3.92.
  - Focusing a disc from Keeps: picker opacity 1 at +80 ms, and the page lands on Finishes by +2.5 s.
- **Shots** in `handoffs/build-fix2/`:
  - `goku-{390,360}-keeps-to-finishes.gif` (real speed) and `-sheet.png`
  - `goku-{390,360}-keeps-to-finishes-mid.png`
  - `goku-{390,360}-focus-disc.png`
- `npm run build` passes. The preview on 5181 is stopped; dev stays on 5180.
