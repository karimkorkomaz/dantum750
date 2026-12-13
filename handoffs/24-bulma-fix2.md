# 24 · Bulma · Fix round 2 (re-sweep 23)

Status: **done, build passes**. I didn't touch `motion/curves.ts`, and nothing is committed.
Shots are in `handoffs/build-fix2/`: `d-*` is 1440×900, `d1280-*` is 1280×720, then `p390-*` and `p360-*`, plus `d-focus-disc` and `p390-focus-disc`.

## Must

**R1: a cap drag stops at the turn control.**
- Cause: the drag math ran only in the stage's React `onPointerMove`, so once the pointer crossed the control the moves stopped counting.
- Fix, two layers:
  - The drag now tracks on native `window` `pointermove`/`pointerup`/`pointercancel` listeners, so nothing the pointer crosses can take its moves. Pointer capture stays on the stage element. The stage's own handler now does hover only.
  - `.site.dragging main, .site.dragging main * { pointer-events: none !important }`. The control's children set `pointer-events` themselves, so the parent-only rule wasn't enough. This also stops a drag that ends over the button from firing a click.
- The control stays where Piccolo put it.
- **Acceptance (Vegeta's script: press on the cap, drag 150 px left in 15 steps, three times).** Dev server, because the script needs `__s`.

  | Viewport | Drag 1 | Drag 2 | Drag 3 | Announced |
  |---|---|---|---|---|
  | 1440×900 | 90° (1/3) | 180° (2/3) | 270°, Free | "Cap free. The gasket ring is showing." |
  | 1280×800 | 90° (1/3) | 180° (2/3) | 270°, Free | yes |
  | 1280×720 | 90° (1/3) | 180° (2/3) | 270°, Free | yes |

  With the CSS layer in, `elementFromPoint` along the drag path no longer finds the button.

**R2: the finish discs can't be reached by Tab.**
- `.picker` is now hidden by opacity only, with `pointer-events: none` and no `visibility`, so the discs stay in the Tab order.
- `.picker:focus-within` shows it.
- Focusing a disc while Finishes isn't the active section scrolls to Finishes (`scrollToId`).
- On phones, the picker is out of the `visibility` cross-fade group but keeps the same opacity hiding. Its timing against the camera is Goku's.
- **Acceptance (headless Tab, production build):**
  - **1440:** word → chip → pill → turn button → **Raw Steel disc** (on screen, opacity 1, page now on Finishes) → Open it again.
  - **390:** word → pill → turn button → **Raw Steel disc** (on screen, opacity 1) → Open it again.
  - Shots: `d-focus-disc.png`, `p390-focus-disc.png`.

**R3: the phone end of page.**
- The section stays one screen tall. That matters because section `s` is capped at height/vh, so a shorter section would starve Goku's `closingPhone` window and the line fade.
- The closing column now sits in the section's bottom (screen minus footer): `.closing-in` padding-top = `var(--foot-h) + 40px`.
- **Acceptance:** at the true scroll end, the closing line, the bottle, the CTA and the note are all on screen above the footer at 390 and 360 (`p390-7-footer`, `p360-7-footer`).
- The bottle is smaller at the end (about 210 px at 390), because the band has to share the screen with the footer.
- **No window needs to move for Goku.** The section geometry, and so `closing.s`/`sD`, is unchanged.
- At closing s = 1 (before the footer), the wall shows empty above the line (`p390-6-closing`). If Piccolo wants that tightened, it's a layout call, not a timing one.

## Should

- **1280 closing note (3.89:1, straddling the stone edge).**
  - The desktop line and the CTA block were hung from a fixed 66svh, while the stone follows the bottle's base, which sits on the footer.
  - Both are now anchored to the section's foot: `.act` bottom = `9svh + 10px`, line bottom = `9svh + 100px`. The note always ends on the wall.
  - Note: 1280×720 7.70:1, 1280×800 7.66, 1440 7.60 (p10, at the closing top and the page end).
- **Keeps footnote in transit (2.0:1 on the wall).**
  - On desktop it now fades out before it crosses the stone line. Its live top on screen is compared against Goku's `FINISH.h2Clear` (stoneFrac 0.75, margin 10, fade 70 px), written to `--edge`, which multiplies its `.keeps-in` opacity.
  - Worst p10 while it's at opacity > 0.5, scrolling Keeps → Finishes in 40 px steps: **1440: 5.36, 1280×800: 5.37, 1280×720: 5.34**. At rest: 5.40–5.44.
- **Nit, the turn control before the bottle on a cold load:** `.site:not(.lit) .turn` is hidden, so the control waits for the room to light (model ready). The type still arrives at `typeLatest`.
- **Nit, the `THREE.Clock` warning: not fixed.**
  - It comes from inside `@react-three/fiber` 9.8.2's own store (`new THREE.Clock()` in `events-*.esm.js`), not our code, so swapping in `THREE.Timer` would mean patching the library.
  - It's harmless. It goes away when R3F switches to `Timer` upstream; a dependency bump is a call I'd ask about first.

## Verified
- `npm run build` passes. Tests ran on the production preview (:5181, restarted), except the R1 drag, which needs the dev server.
- **Not verified:**
  - R1 with a real mouse; Vegeta's CDP method only, as he used.
  - Real phones.
  - A reduced-motion pass of the new gates. Under reduced motion, `lit` is set at start, so the control shows before the model.

## For Goku
- The phone picker timing against the camera landing is yours, as Whis said. `.picker` is now opacity-only on phones (`styles.css`, phone block).
- Keep `:focus-within` showing it, so a keyboard focus is never invisible.

## Files touched
- `site/src/App.tsx`: window drag listeners, disc `onFocus`, Keeps footnote edge fade.
- `site/src/styles.css`.
