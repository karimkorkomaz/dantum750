# 20 · Bulma · Fix round 1 (reviews 18 + 19)

Status: **done, build passes**. `motion/curves.ts` is untouched. Nothing is committed.
Shots are in `handoffs/build-fix1/` (`d-*` = 1440×900, `p390-*`, `p360-*`; plus `*-swap-*` and `*-cta-*`).
Measured on the production preview (`vite preview`, :5181) unless noted.

## Must-fixes

| Item | What changed | Acceptance (measured) |
|---|---|---|
| V-M1: turn button in the DOM | `.turn` moved straight after the lede inside the hero; still fixed on screen | `lede.nextElementSibling === .turn`: true. Tab order: word, (chip), pill, turn-btn, discs |
| V-M7: concept label on phones | The kicker inside the h1 stays visible on phones (11 px caps, above the h1) | 28 px tall, visible at 390/360; 6.8:1 |
| S13 (Whis): phone lede | The lede shows at 390/360; section bodies stay hidden. The phone hero bottle is re-framed to 262–600 so the lede sits clear of it | lede 5.15:1 |
| P-M4: no pills | All scrims removed. **Turn control:** on the shaded wall left of the cap, right-aligned 24 px off the cap's edge, ring nearest the cap (`Scene.tsx`). **Seal label:** left of the ring, leader pointing right. **Desktop finishes selector:** left column under the h2 (y = 470/900), cream on the wall. **Phone finishes:** ink on the stone. **Keeps footnote:** stone ink. **Closing CTA block:** raised 24 px | 1440: count 6.5, label 6.6, hint 5.4, seal name 6.8 / mat 5.6, fin name/line 7.0, Keeps foot 5.4 (was 2.6), closing note 7.6. 1280 closing note 7.7 (was 3.92) |
| P-M1 / V-M5: phone laid out | Parts rect 176–600 × 20–(W−196). The labels show as each part lands. When the loupe is due, every label except BODY fades out (0.3 s), then the loupe opens 0.3 s later. The loupe sits in the right column (R = 80, 160 px), level with the shoulder. Its caption is 160 px wide under it, in stone ink, no bar. BODY sits above the loupe. Reverses on scroll-up (the same conditions run backwards) | 390/360: BODY 8.0, mat 8.0, caption 7.6–8.0. No overlap with the parts (`p390-3-laid`, `p360-3-laid`) |
| V-M3: laid label contrast | **Desktop BODY label:** under the neck end and below the body's shadow, which is a ~75 px ellipse under the whole body (`p.y + 84·H/900`). **Material lines:** 12 px in `--ink` (were 11 px `--ink2`); 11 px on phones. **Desktop loupe caption:** moved 30 px below the rim, clear of the shadow's tip | 1440 BODY 8.2, DOUBLE-WALL 8.2, every other label ≥ 7.9, loupe caption 8.25. 1280 likewise |
| P-M2 / V-M6: phone copy and finishes | **Phone section copy** (seal, laid, keeps, finishes h2, picker) is fixed and cross-fades on `data-active` (out 0.25 s, in 0.4 s glide), so it never moves across the bottle. **Finishes at 390:** h2 36 px at 64; bottle 196–524; discs 40 px at 548; name and line 13 px in ink, max 350 px | fin name 4.62, line 4.80 (p10, worst decile). Sweep: no text over the bottle |
| P-M3 / V-M2: phone closing | **Layout:** the closing section is a column: line, band, CTA, note, then the panel. **Framing:** the bottle is framed every frame in the band read from the DOM (`S.band`: top = max(56, line bottom + 16), bottom = CTA top − 16; `poses.ts` case 5). **Note:** a full-bleed strip in the footer colour, leading straight into the footer (no pill). **Closing line:** fades in on arrival (`closing.s` 0.72→0.94) instead of sliding over the bottle | Note cream on `#5A2616` = 11.0:1 (was 1.94). Bottle clear of the line, CTA and footer at 390 and 360 |
| P-M5: Frost and the coats | Frost material `#D2DBE1`, clearcoat 0.5, clearcoat roughness 0.2. Clearcoat roughness is now per finish (a `vec4` uniform). Orange peel is a procedural bump in the bottle's own frame (0.9 mm plus a finer octave, coats only), tuned until it no longer reads as hammered | `d-swap-graphite / moss / frost`: Graphite and Moss keep their look with a broken-up highlight; Frost no longer glares |
| P-M6: CTA busy state | **Busy:** stays cobalt with cream text (7.6:1); `aria-disabled` only while running. A 2 px cream line fills along the foot over `CLOSING.panelAt` (`--carry`). **After the panel:** back to idle (V-N5) | `d-cta-*`, `p390-cta-*` |
| P-M7: footer is the last pixel | html bg `#5A2616`; `.sr { margin: 0; padding: 0 }` (N1) | scrollHeight − footer bottom = 1 px at 1440 and 390 (sub-pixel) |

## Should-fixes and extras

- **S1 (deferred 3D):** `scene/Stage.tsx` is now its own chunk (1036 kB / 281 kB gz). It loads after `document.fonts.ready`, then one rAF, then `requestIdleCallback` (600 ms timeout; hard cap 2.5 s).
  - To keep three.js out of the shell:
    - `config.ts` no longer imports three (`finishParams` moved into `finish.ts`);
    - `loupeUI` moved to `shared/loupeUI.ts`;
    - `useProgress` was replaced by `THREE.DefaultLoadingManager` writing `S.progress`.
  - The main chunk is 268 kB / 84 kB gz.

  | Run (2 runs each, cache off) | FCP | LCP | TBT |
  |---|---|---|---|
  | 1440, before | 0.89–1.21 s | 2.75–3.33 s (lede) | 1011–1284 ms |
  | 1440, after | **0.40–0.66 s** | **2.66–2.71 s** | **547–902 ms** |
  | 412 @ 4× CPU, before | 1.08–1.13 s | 1.08–1.13 s (the pill; lede was hidden) | 2949–3038 ms |
  | 412 @ 4× CPU, after | **0.65–0.82 s** | 4.20–4.46 s (lede) | 2390–3072 ms |

  - **Phone LCP got worse only because S13 now shows the lede.** It becomes the LCP element and only paints when the entrance reveals `.ui`. This is a timing call, so it's for Goku: see below.
  - Mobile TBT is mostly three.js parse plus shader compile. Deferring moves it after first paint but doesn't remove it.
- **S4:** on phones the turn control shows only at rest in the hero (`poseT < 0.12`), so it never loses its stone in the hero→seal move.
- **S5:** the cap is the visitor's (control plus grab) only while scroll isn't turning it (`script <= cap.x + 1`), so the counter never reads 0/3 over a turned cap.
- **S6:** the hint no longer uses a negative margin. It sits right-aligned under the label, clear of the ring.
- **S7:** the 1280 note is 7.7, the phone Keeps footnote 5.6 (two lines, left of the shadow) and the finish line 4.8. The desktop finishes h2 in transit (2.9) was **not** addressed: it's a cross-fade timing question for Goku.
- **S11:** new D2 `favicon.svg` (terracotta, a stone edge, the steel bottle with its cobalt ring) and a 180 px `apple-touch-icon.png` rendered from it.
- **S12:** a Free or Sealed change is announced if the visitor caused it in the last 4 s (`S.lastInput`). That covers the lift after a drag release.
- **Nits:**
  - **N1:** done.
  - **N4:** focus moves to the h1 before the scroll on "Start again".
  - **N5:** done.
  - **N6:** the control is hero-only on phones.
  - **N7:** the build ships `index.html` only (`LOOKDEV=1` builds the look-dev page too; dev still serves `/lookdev.html`).
- **W1:** the stone diffuse is compressed 38% around its mean (`scripts/plinth-textures.py`, `CALM = 0.62`; textures regenerated) and the normal scale drops from 0.35 to 0.25.
- **W4:** Graphite after the swap shows no right-edge sliver (`d-swap-graphite`).
- **W5:** the desktop closing bottle is now framed at 70% of the height.

## Verified

- `npm run build` passes.
- Contrast is measured per element: hide the element, capture the background under its box, and take the 10th-percentile ratio against its computed colour, at 1440, 1280, 390 and 360. The script is in my scratchpad (`cdp/contrast.mjs`). Every small text is ≥ 4.5:1; the lowest is the phone finish name at 4.62.
  - One caveat: the phone note measures low in that script because hiding it also hides its own ground. It is computed directly: 11.0:1.
- No text over the product: a scroll sweep in half-screen steps at 390 (16 frames) and 1440 (15 frames).
- Scroll fps on the dev server at 1440: 142 fps, p95 8.6 ms.

Not verified: real touch, real-device performance, a reduced-motion re-shoot, S12 with a real pointer drag (code path only).

## For Goku (timings I hard-coded where `curves.ts` should own them)

1. **M1, phone laid out.** The labels-out trigger is `laidP >= LAID.loupeAt` (1.78 sD); the labels fade in 0.3 s (CSS `.lab` on phones); the loupe opens **0.3 s** later (`Scene.tsx`, `loupeOpen.current = tnow + (S.phone ? 0.3 : 0)`).
   - Piccolo's "0.75–0.85 of the section" is about 1.7–1.9 sD with the current windows, so 1.78 sits inside it.
   - Suggest `LAID.phoneLoupeDelay = 0.3` and, if you want them separate, `LAID.phoneLabelsOutAt`.
2. **M2, phone copy fades.** Out 0.25 s linear, in 0.4 s `--glide`, keyed to `data-active` (`styles.css`, phone block). Move them into motion if you want curves there.
3. **Closing line arrival (phones).** Opacity = `clamp((closing.s − 0.72) / 0.22)` in `App.tsx`.
4. **M6 fill.** Duration = `CLOSING.panelAt` (6.2 s), curve `--carry`; 0.3 s under reduced motion.
5. **Phone closing pose.** The band framing is live; the pose timing into it is yours.
6. **Phone LCP.** The lede is now the phone LCP element and paints with `.ui-in`. Showing the lede at first paint on phones (or a shorter `ENTRANCE.typeLatest` for it) would bring mobile LCP back to about FCP.
7. **S4.** The phone control is hidden at `poseT ≥ 0.12`; if you want it to fade with the pose, that's the value to curve.

## Files touched

- `site/src/`:
  - `App.tsx`, `styles.css`, `config.ts`, `state/store.ts`;
  - `scene/Stage.tsx` (new), `scene/Scene.tsx`, `scene/poses.ts`, `scene/finish.ts`, `scene/knoll.ts`, `scene/Plinth.tsx`;
  - `shared/Loupe.tsx`, `shared/loupeUI.ts` (new).
- `site/vite.config.ts`, `site/public/favicon.svg`, `site/public/apple-touch-icon.png`.
- `site/scripts/plinth-textures.py`, plus the regenerated `site/public/textures/plinth/*.jpg`.
