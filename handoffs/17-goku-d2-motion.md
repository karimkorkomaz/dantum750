# 17 · Goku · D2 "In hand" motion

## Done

I tuned the D2 motion against spec 14. I judged it from real-speed recordings on the real GPU (headless Chrome, D3D11, CDP screencast, real wheel and pointer input) at 1440×900 and 390×664, with traces of the state alongside. The phone keeps overlap is fixed. `npm run build` passes.

### The motion system (everything lives in `site/src/motion/curves.ts`)

| Name | Value | Used for |
|---|---|---|
| glide | cubic (0.16, 1, 0.3, 1) | arrivals: type, labels, cap lift, loupe |
| carry | cubic (0.65, 0, 0.35, 1) | the camera, part flights, the CTA push-in |
| thread | cubic (0.5, 0, 0.25, 1) | scrubbed and button quarter-turns, the keeps screw |
| swap | cubic (0.7, 0, 0.2, 1), 0.9 s | the finish turn; retargets via `planTurn` |
| sine | 0.5 − 0.5·cos πt | idle drift and breath |
| grip spring | k 6400, ζ 1 (new) | the cap under the finger |
| detent spring | k 420, ζ 0.78 (was 260 / 0.7) | the click home on release |
| set spring | k 140, ζ 0.55 | a part landing on the stone, one rock ≤ 0.8° |
| detentShape | pull 0.55 (new) | the thread's staircase under the finger |

### What I tuned and why

**1. The scroll map: new windows, which fixes the phone keeps overlap.**

Problem:
- All the windows were in pinned-section progress.
- The crane happened in about 0.3 screens, right after a full screen of dead hold, so it whipped.
- The keeps reassembly and camera move were squeezed into 0.5 screens.
- The 24 h / 12 h figures slid in over the moving parts. This happened on desktop too, not only on phones.

Fix:
- Every window is now measured in screens travelled since the section's top entered (`S.sec[id].sD`, damped).
- The big camera moves ride each section's entry while the type changes over.
- The pinned runs carry the object's own moves.
- The keeps h2, figures and footnote are now a triggered reveal (`.keeps-in`). They rise at `KEEPS.figsAt` 1.04 screens, once the camera has landed and the bottle stands alone, and drop away below 0.95 when scrolling back.
- Verified at 390×664: the figures appear only after the bottle is upright and clear (scroll-laid-to-keeps-phone.gif).

New windows (in screens):

| Section | Windows |
|---|---|
| Camera | seal 0–1.0; laid 0.3–1.0; keeps 0.32–1.0; finishes 0–1.0; closing 0–0.85 (the page ends before closing fully enters, so 1.0 never landed) |
| Seal | turns 0.82–1.22, slot 0.11 + rest 0.035; lift 1.22–1.40; gasket label at 1.38. The label now leaves as the crane starts instead of hanging over the move. |
| Laid | parts start at 0.80 (overlapping the crane's settle, so the plinth is never empty); stagger 0.12; each flight 0.34; loupe at 1.78 |
| Keeps | parts home 0.20 + 0.06 stagger, 0.22 each; screw 0.72–0.85; camera follows the parts home (overlapping); figures at 1.04 |

**2. The twist.** Measured before: the cap trailed the finger by 8–12°, jumped 15° when the ±15° magnet grabbed it, and overshot 1.8° on release.
- While held, the target is now `detentShape(raw)`, a smooth staircase. The cap moves at 0.45× the hand near a detent (it resists) and 1.55× between detents (it falls into the next). There are no jumps.
- While held, the grip spring follows the hand. On release, the stiffer detent spring clicks it home.
- Measured on the final build: every settle overshoots by 0.73° or less (spec ≤ 1.5°). Released between detents, it falls back home with 0.55° of overshoot.
- The free lift (18 mm, glide 0.6 s), screw-back and spin inertia (friction 3.2/s) all work. All are visible in the twist GIF.

**3. Entrance.**
- The type no longer waits for the model. The h1 and UI rise at `ENTRANCE.typeLatest` = 1.8 s after navigation at the latest. On a cold dev load the model arrives at about 3 s, and the bottle's own drop-and-screw still plays when it lands.
- Fix: the turn control read "Free · Screw the cap back on" during the entrance, because the entrance starts the cap at 270°. Free state is now blocked while `S.entrance` is set.
- On portrait screens the cap hovers 22 mm instead of 40 mm (`hoverMmPortrait`), so it doesn't cross the headline on phones.

**4. Finish swap: retargeting with the turn's speed carried over (the coordinator asked for this if feasible; it is done).**
- The angle mask only holds two finishes, so a pick made mid-turn adds a half-turn rather than swapping the far side in place. `planTurn` re-plans the turn from its current angle and angular velocity, with a bezier whose first handle matches that speed, to the next half-turn.
- At each half-turn boundary the hidden half becomes the next finish.
- A second pick while a leg is still hidden just replaces that leg's finish, so it never adds more than one extra half-turn.
- Traced: Graphite, then Moss, then Frost picked 0.4 s in. The turn keeps going at about 10 rad/s peak with no stop, Moss comes round, then Frost, and it settles at 3π.
- Reduced motion still queues a 0.2 s fade.

**5. CTA "Open it again".** Checked; no change needed. It pushes in 12% (carry), turns three quarters, lifts the cap 40 mm showing the cobalt gasket, screws it back on, and the panel lands at about 6.6 s.

**6. Idle.** The finishes idle (±8° over 9 s) and the breath are sine. Not changed.

**7. Light, afternoon to dusk.** The sun keyframes are on poseT, so they follow the new windows. The handover to dusk is smooth in the 1440 run.

### Reduced motion
Checked with the real setting (Chrome `--force-prefers-reduced-motion`; `matchMedia` reports true).
- Poses step and cross-fade with no camera travel.
- Laid parts appear in place one by one. There are no flights.
- The keeps reveal is a 0.3 s fade with no translate (added to the reduced CSS rule).
- The cap turns are still scrubbed by the visitor's own scroll. Nothing autoplays.

## Files

- `site/src/motion/curves.ts`, mine. Contains:
  - `POSE_WINDOWS`; the new SEAL, LAID and KEEPS windows plus `KEEPS.figsAt` / `figsOutBelow`
  - `ENTRANCE.typeLatest` and `hoverMmPortrait`; `TWIST.detentPull`
  - `SPRING.grip`, and the retuned `SPRING.detent`
  - `FINISH.retargetPerPi`
  - `detentShape`, `planTurn`, `entranceHover`

Minimal changes outside curves.ts (for Bulma):
- `site/src/state/store.ts`
  - `SecState.s` / `sD`, screens since entry.
  - `S.swap` reshaped to `{t0, far, base, seq, leg, th, v, plan}`.
- `site/src/state/scroll.ts`
  - computes `s` / `sD`.
  - poseT is now built from `POSE_WINDOWS` (carry). REDUCED rounding is kept.
- `site/src/scene/Scene.tsx`
  - section progress now reads `sD`.
  - twist target `detentShape` plus the grip/detent spring choice.
  - free state blocked during the entrance.
  - entrance hover via `entranceHover()`.
  - finish turn: `startSwap` / `retarget` / `endSwap` plus the leg handover.
  - gasket label leaves at the crane; laid labels leave when the parts start home.
  - fix: `capScreen` radius now measured along the camera's right. It used the cap's own x axis, which turns with the cap, so the radius was 22 px instead of 72 when free and the control slid while twisting.
- `site/src/App.tsx`
  - `late` type fallback.
  - `.keeps-in` toggle.
  - `entranceHover()` on "Start again".
- `site/src/styles.css`
  - keeps reveal: h2, figures and footnote hidden until `.site.keeps-in`; glide 1 s, 80 ms stagger.
  - reduced-motion rule extended to cover them.

GIFs (real speed, resampled on the true capture timeline), all in `handoffs/motion-d2/`:
- `datum-d2-entrance-desktop.gif`, `datum-d2-entrance-phone.gif`
- `datum-d2-twist.gif` (three quarters, free lift, screw back, a let-go between detents, the spin flick)
- `datum-d2-scroll-seal-to-laid.gif`
- `datum-d2-scroll-laid-to-keeps.gif`, `datum-d2-scroll-laid-to-keeps-phone.gif` (the fixed overlap)
- `datum-d2-finish-swap.gif` (one clean turn, then a mid-turn retarget)
- `datum-d2-cta.gif`

## How I checked it

- Real-time CDP recordings, 42–66 fps, on the AMD D3D11 GPU, with real wheel scroll at about 0.6–0.9 screens/s and real pointer drags and clicks.
- State traced alongside every recording: poseT, `sD`, cap angle, raw, free, lift, spin, swap leg.
- Timed contact sheets for every transition.
- Reduced motion run with the Chrome flag.
- `npx tsc --noEmit` is clean. `npm run build` passes (only the existing chunk-size warning).

## Not verified / risks

- Haptics (`navigator.vibrate`) were not felt on a real Android phone. Touch gestures were not tested on a real phone; the phone runs used a mouse at 390×664.
- The entrance was timed on the dev server. In the production build the model should land sooner, so `typeLatest` will rarely fire.
- The twist GIF is large (about 25 MB, 720 px, 25 fps). If it's too heavy for review I can re-cut it smaller.
- A third pick made mid-turn replaces the hidden leg's finish, so the visitor never sees a finish they skipped past. I judged that right, but it's a choice.
- Layout issue for Bulma: at 390×664 the finishes h2 ("Four finishes, all steel underneath") sits over the bottle. I left layout alone.

## Questions for Karim

- Should the scrubbed cap turns in the seal section still turn under reduced motion? They only move as the visitor scrolls, which I think is acceptable. The stricter reading would show the cap already off.

## Next

- Bulma: phone layout for laid-out (already planned) and the finishes h2 overlap at 390×664.
- Whis: review the GIFs; git is yours. Nothing was committed.
