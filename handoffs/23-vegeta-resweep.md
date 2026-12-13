# Re-sweep after fix round 1 — Vegeta

## Verdict: **FAIL**

Fix round 1 closed most of report 19. Fix round 1 also broke two things, and one must-fix from 19 is only partly done:
- **New:** a mouse drag on the cap stops as soon as the pointer crosses the turn control, which now sits to the cap's left.
- **New:** the finish radio group drops out of the Tab order.
- **Still open:** on phones, the closing line is gone from the last screen.

Below I list only what still fails or is newly broken. Screenshots are in `handoffs/qa-d2-r2/`.

---

## Must-fix

### R1 · A cap drag stops at the turn control (new; bulma)
- **Where:** hero, 1440×900. The same layout applies at 1280.
- **Steps:**
  1. Press on the cap (`__s.capScreen`, at 883, 189).
  2. Drag 150 px to the left, straight across. That's one quarter-turn at 0.6°/px.
- **Expected:** raw 90°, and the count reads 1/3. In report 19, this same script gave exactly 90°.
- **Actual:**
  - The drag reads **raw 57°**, which is 96 px. Movement stops counting once the pointer is over `.turn-btn` (512–787 × 183–232).
  - Three 150–170 px drags only reach **134°**, never Free.
  - The pointermove targets during the drag are `"" → track → turn-btn`, so the moves land on the button and the stage's pointer capture doesn't hold them.
- **Control test:** with `pointer-events:none` on `.turn`, the same drag gives exactly 90°. Dragging above the control (y = cap − 45) still reaches Free.
- **Why it matters:** the drag-left signature gesture now runs straight into the control Bulma moved to the cap's left.
- **Evidence:** `1440-hero.png` shows the control's position. The trace is from script `drag2.mjs`.
- **Fix, either of:**
  - put the control back on the right, or below the cap;
  - give `.turn` `pointer-events:none` while `.site.dragging`, and make the stage's pointer capture actually hold.

### R2 · The finish picker can't be reached by Tab (new; bulma)
- **Where:** 1440 and 390.
- **Steps:** load the page and press Tab repeatedly.
- **Expected (as in 19):** … turn button → Raw Steel disc → Open it again.
- **Actual:**
  - **1440:** word → chip → pill → turn button → **Open it again** → body.
  - **390:** word → pill → turn button → Open it again.
  - The discs are skipped. `.picker` is `visibility:hidden` unless `data-active='finishes'` (`styles.css` 126–127 on desktop, 256–258 on phones), so it can't take focus from anywhere else.
- **What still works:** the radio group is reachable only through "Choose a finish". Enter, wait, then Tab lands on the Raw Steel disc.
- **Evidence:** headless Tab logs; crops `1440-focus-0*.png` and `390-focus-0*.png`.
- **Fix:** hide with opacity only and keep the picker focusable. Or reveal it on `:focus-within` and scroll to Finishes when a disc takes focus.

### R3 · The closing line is missing from the phone's last screen (M2 partly fixed; bulma/goku)
- **Where:** 390×664 and 360×640.
- **Steps:** scroll to the very bottom.
- **Fixed since 19:** the bottle sits clear above the CTA, and the note is on its footer-coloured strip.
- **Expected (19, M2):** the resting end frame shows the closing line, the bottle, and the CTA.
- **Actual:**
  - At the scroll end, "Still hot at dusk.\*" sits at y −48…7, off the top. The bottle starts at 56.
  - The full frame (line, bottle, CTA) only exists at closing s = 1.0, about 190 px before the end (`390-closing-top.png`), and the visitor can't stop there.
- **Evidence:** `390-closing-bottom.png`, `360-closing-bottom.png`, against `390-closing-top.png`.

## Should-fix (still open or new)
- **S1, open (bulma).** Mobile TBT is still about **2.3–2.6 s** at 4× CPU. The long tasks after first paint are 1.25 s and 0.79 s (three.js parse and compile). FCP and phone LCP are fixed; see the numbers below.
- **S7, open at 1280 (bulma).** At the page end, the closing note "Datum 750 is a concept bottle…" still straddles the stone edge at **3.89:1** (p10, cream 13 px). Handoff 20 says 7.7:1; this frame doesn't match (`1280-closing-bottom.png`). 1440 is fine.
- **New, Keeps footnote in transit (bulma).**
  - Where: 1440 and 1280, scrolling from Keeps into Finishes.
  - Now that the footnote is stone ink, it rides up onto the terracotta wall at **2.0:1** (`1440-finishes-enter.png`, `1280-finishes-enter.png`).
  - Fix: fade it out as it leaves the stone, the way Goku's S7 h2 fade works.
- **New, phone picker before the bottle lands (goku).**
  - **390:** halfway from Keeps to Finishes (`finishes-enter`, poseT 3.5), the discs are already shown and sit over the bottle's foot. The Moss and Frost discs cover "DATUM 750" (`390-finishes-enter.png`).
  - **360:** at the same point, the loop touches "12 h" (`360-finishes-enter.png`).
  - It's transient but holdable: tie the copy cross-fade to the camera landing, not to `data-active`.
- **Nit, still open (bulma):**
  - `THREE.Clock` deprecation warning in dev and preview. There are no errors.
  - On a cold dev load in a real tab, the turn control showed for about 5 s in the dark room before the bottle appeared, because `ui-in` fires via `typeLatest` before the model is ready.

## Re-checked and now OK
- **Laid-out labels** at 1440, 1280, 390 and 360: no small text under 4.5:1 at rest.
- **Desktop Keeps footnote** at rest: passes.
- **Phone laid-out:** no overlaps.
- **Finishes h2 vs the loop** at 390 and 360: clear.
- **Concept kicker** is visible on phones.
- **Lede** shows on phones.
- **Turn button:**
  - it's in the Tab order;
  - the hint no longer overlaps the ring;
  - the control is hidden while scroll turns the cap;
  - the phone control fades with the first camera move.
- **Laid-out flights stay in frame** at 1440 (`1440-laid-flights.png`).
- **Swap:**
  - from rest: 0.92 s, 0.09 rad at 173 ms, half the turn at about 375 ms;
  - mid-turn retarget: fine.
- **Reduced motion** (real flag, 1440 and 390): the CTA has no push-in (dolly 1.000).
- **Free is announced after a drag** (when the drag doesn't cross the control).
- **New favicon and apple-touch-icon.**
- **N1:** no canvas strip under the footer.
- **N4:** focus goes to the h1 as soon as "Start again" is pressed.
- **N5:** the CTA comes back after the panel.
- **N7:** `dist` holds `index.html` only.
- **Regressions: none found in:**
  - keyboard twist (Enter and Space, Free, screw back);
  - spin inertia;
  - finish picks, the arrow keys and the announcement;
  - the nav pill and the chip mirror;
  - the CTA run (busy state, panel `role=status` takes focus, Tab to "Start again", entrance replays, focus on the h1) at 1440 and 390;
  - fast wheel scroll down, up and reversed (no stuck labels, loupe, cap, CTA or nav);
  - touch at 390 (vertical swipes scroll, a horizontal swipe on the cap twists, a horizontal swipe on the body spins, a tap turns);
  - horizontal scroll (none, 64 states).
- **Reduced motion from load** (`--force-prefers-reduced-motion`):
  - no entrance and no Lenis;
  - poseT steps 0, 1, 2;
  - the seal shows the cap already off (270°, 60 mm) with the gasket label, and the control is hidden;
  - the laid-out parts are placed at the cut, with no cropped half-layout;
  - the swap is a 0.22 s fade.

## Performance (production preview, fresh profile, cache off)

| Run | FCP | LCP (element) | CLS | TBT (approx.) | Longest task |
|---|---|---|---|---|---|
| 412×823 mobile, 4× CPU (run 1) | 0.83 s | **0.83 s** (`.lede.now`) | 0 | 2.31 s | 1.25 s |
| 412×823 mobile, 4× CPU (run 2) | 0.80 s | **0.80 s** | 0 | 2.58 s | 1.26 s |
| Mobile, 4× CPU + slow 4G | 1.79 s | 1.79 s | 0 | 3.16 s | 1.91 s |
| 1440 desktop, unthrottled | 0.95 s | 2.78 s (lede) | 0 | ~1.0 s | 683 ms |

- Report 19, phone at 4× CPU: FCP 1.01 s, TBT about 2.8 s.
- Transfer: 918 KB in 18 requests. Main 84 KB gz, Stage 279 KB gz, model 363 KB, textures 72 KB, fonts 112 KB.
- **Third-party requests: none.** A full run (every section, a finish pick, the CTA, "Start again") made 18 requests, all on localhost.
- Real GPU (my Chrome tab, 1536×730): 104 fps, p95 13 ms, 2 frames over 50 ms.
- Lighthouse expectation (mobile, Incognito): FCP and LCP are now good (about 1–2 s). TBT stays red. Score roughly **50–65**.

## Not verified
- Real phones (touch, toolbar, haptics, GPU).
- Lighthouse itself.
- Screen readers.
- Safari and Firefox.
- I reproduced R1 only with CDP mouse events; the stuck tab made a real-mouse check impossible. The pointermove targets show the button intercepting, and `pointer-events:none` on the control cures it.

## Next
- **Bulma:** R1, R2, R3, the S7 note at 1280, and the Keeps footnote fade.
- **Goku:** the phone picker's timing against the camera landing; R3's pose if the layout needs it.
- **Vegeta:** re-check R1–R3 after that. The rest has passed.
