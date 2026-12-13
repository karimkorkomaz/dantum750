# 16 · D2 "In hand" full site build — Bulma

## Done
- The old main site is archived at `archive/test-file-site/` (it has a README, and I checked it with `diff -rq` against the original). D2 is now the main `index.html` entry. The look-dev still works at `lookdev.html`.
- **URLs** (the dev server stays on 5180):
  - http://localhost:5180/ is the site.
  - http://localhost:5180/lookdev.html?dir=2&frame=a|b is the look-dev, and it still renders.
- `npm run build` passes. One warning remains: the three.js chunk is over 500 kB. The model and textures load after first paint.
- **Verified (screenshots in `handoffs/build/`):**
  - Every section at 1440×900 and 390×664: `1440-*` and `390-*`. These are hero, the seal mid-turn and held, laid out mid-flight and settled, keeps returning and held, finishes, closing and footer.
  - Interaction shots: `1440-swap-*` (graphite, moss and frost), `1440-cta-1/2/panel`.
  - Reduced motion: `1440-reduced-laid`.
  - The finish mask mid-turn: the boundary sweeps round with the cap following. I checked this in a crop.

## Architecture (`site/src/`)
- **`motion/curves.ts`.** This is Goku's file, and every curve, spring, timing and scroll window lives in it. It covers:
  - the curves glide, carry, thread, swap and sine, plus the detent and set springs;
  - the `TWIST`, `SPIN`, `ENTRANCE`, `SEAL`, `LAID`, `KEEPS`, `FINISH`, `CLOSING`, `IDLE` and `REVEAL` blocks.
  
  `CSS_EASE` is pushed into CSS as `--glide` and its siblings. Nothing is tuned anywhere else.
- **`config.ts`.** The one-line switches:
  - `PICK = { h1, closing, cta }`, which picks the copy options;
  - `FINISHES = 'd2' | 'original'`, where `'original'` swaps Moss for Workwear Blue `#1F3F8A`.
- **`content/copy.ts`.** All strings from Gohan's deck. The "Spec 14 additions" section wins wherever the two differ.
- **`state/store.ts`.** One mutable store `S`, plus `UI` (DOM nodes the scene writes to).
- **`state/scroll.ts`.**
  - Lenis (lerp 0.09) drives the scroll.
  - Each section reports `enter`/`p`, damped at λ5.
  - The result is one continuous `poseT` from 0 to 5: carry(seal enter) + laid crane + keeps camera window + carry(finishes enter) + carry(closing enter).
- **`scene/`:**
  - **`Scene.tsx`** holds:
    - the director: the entrance, the cap spring and detents, spin, repose, the finish swap and the CTA timeline;
    - the camera rig, which blends poses;
    - the sun keyframes, smoothstepped;
    - the bottle: the cap state merged with the seal script, the keeps screw-on and the CTA; the part flights with an arc, the set rock and the Body/Body_Section swap mid-air; the labels and the loupe.
  - **`poses.ts`**: the six camera poses.
  - **`knoll.ts`**: the laid-out slots, computed on the one fixed plinth and cached per desktop/phone.
  - **`finish.ts`**: the angle-mask shader on `Finish` only.
  - **`Plinth.tsx`**: the marble block.
  - **`textures.ts`**: the earthen render and the leaf gobo.
- **`shared/`.** Moved here from `lookdev/shared`: `model`, `StudioEnv` (the per-material envMap workaround), `Loupe`, `frameProduct` and `Grain`.
  - The look-dev imports now point at `../../shared`. `lookdev/shared/params.ts` stays look-dev-only.
- **`App.tsx` / `styles.css`.**
  - One fixed canvas, sized `100lvh` and framed on the measured `100svh`. Phone toolbar resizes are ignored.
  - Sections carry type and pin lengths only (150, 220, 150 and 120vh).
  - One fixed overlay carries the labels, the leaders, the loupe rim and caption, and the turn control.

## Built as specified
- **Entrance:** hover, drop, three quarter-turns, the push-in, then the type. If the page opens scrolled down, it skips straight to that section's pose.
- **Twist:** 0.6°/px, detents at ±15°, a 2.4 mm rise, free lift. It works with the `<button>` and with the drag; vibration fires on Android only.
- **Touch:** a direction lock (8 px, 1.2 ratio), `touch-action: pan-y`, and `pointercancel` releases it.
- **Spin:** inertia that blends home (carry, 0.8 s) on a section change.
- **Cap state is shared.** If the visitor opened it in the hero, the seal holds instead of playing its turns. The keeps section puts it away closed.
- **Seal:** scrubbed turns, a 60 mm lift, then the gasket label.
- **Laid out:**
  - the crane, then the staggered flights with a lift and an arc;
  - the set rock, at 0.8° or less;
  - the Body swaps to Body_Section mid-air;
  - each label appears after its part lands;
  - the loupe opens at 0.75 (0.92 → 1 plus a fade), then its leader draws.
  
  The loupe renders only while the section is visible.
- **Finishes:**
  - a 180° `swap` turn with a far-side angle mask, as a radio group with arrow keys;
  - the live announcement "Finish set to X." when the turn ends;
  - the nav chip mirrors the selection;
  - an idle drift of ±8° over 9 s.
- **Closing CTA:** push-in of 12%, one slow turn, the cap off and back on, then the `role=status` panel. "Start again" scrolls to the top and replays the entrance. It uses no forms, no storage and no network.
- **Copy and accessibility:**
  - The kicker sits inside the h1. The h1 and closing line have hidden full-text copies, and the visual lines are aria-hidden.
  - The canvas aria-label changes per section.
  - The live region covers the cap quarters, free and back.
- **Also built:**
  - the nav: it hides on scroll down, "Choose a finish" scrolls to Finishes, and the chip goes there too;
  - the cursors (ring with an arc or with side ticks);
  - the grain;
  - the footer, which has no analytics and self-hosted fonts, so "collects nothing" stays true.
- **SEO:** Gohan's title, description, og/twitter tags and alt text, and theme-color `#8A3C22`. `og.jpg` is still to make. The font preload now targets Archivo wdth.
- **Reduced motion:**
  - poses switch with a 0.3 s cross-fade;
  - parts appear in place;
  - the finish changes with a 0.2 s fade;
  - no drift and no sway;
  - the twist and button still work, without inertia.
- **Stone:** marble_01 cut per face (`scripts/plinth-textures.py`) with normalScale 0.35 and envMapIntensity 0.6. The rendered top samples `#D2AE83`–`#D5B189` against the spec's ~`#D4AF87`.
  - The warmed tile averaged `#A58860` and rendered ochre, so `STONE_LIFT` in `Plinth.tsx` multiplies the albedo per channel.
- **`Mark` envMapIntensity is 0.35.** The D was still faint at −25°, so the hero, seal, finishes and closing yaw is now −18° (keeps −26°). "DATUM 750" reads fully on Raw, Graphite, Moss and Frost.

## fps (desktop, real AMD GPU through ANGLE in headless Chrome; this setup is not vsync-capped)
| Run | fps | p95 frame | max frame |
|---|---|---|---|
| Full scroll, top to bottom in 14 s | 130.5 | 13.9 ms | 90 ms (one frame, laid out) |
| Twist (4 s scripted hand) | 131.8 | 13.1 ms | 23 ms |

Per section: hero 134, seal 134, laid 117, keeps 129, finishes 136, closing 133.

Fixed along the way: switching the dapple's `castShadow` off changed the light setup and recompiled every material, which stalled for about 1.5 s three times. It now uses `shadow.autoUpdate` instead. The loupe's shader variants are also precompiled at load (`loupeWarm`).

## Deviations
- **The sunlit wall fails the contrast rule for small text.** The turn control and the gasket label sat at 3.7:1, so their small text sits on the spec's local scrim (`#7A3520` at 55%), as do the hint and the phone loupe caption. On phones the finish name and line get a pale stone scrim, because they land partly in the bottle's shadow.
- **The seal pose frames the cap at its 60 mm lift.** The framed height runs from 0.175 to 0.335 m. Without this the lifted cap left the frame on desktop and ran into the h2 on phones.
- **On phones the turn control is hidden in the seal.** The close-up puts it over the steel, and the drag still works there.
- **The closing pose frames the bottle above the footer.** The page ends with the footer covering the bottom of the screen, so the bottle can't be framed on the full height.
- **The orange-peel normal (normalScale 0.12) on the coats is not done.** There is no finish normal map yet. The coats are metalness 0, roughness 0.5 and clearcoat 0.25.
- **No popover on the nav chip.** It scrolls to Finishes instead.
- **A finish clicked during a turn is queued, not retargeted.** It plays when the turn ends, so the colour never jumps. Velocity does not carry over.
- **The slow load doesn't make the cap hover and turn slowly.** Only `LOADING NN%` shows after 3 s.
- **The closing wall renders about `#803519`, against the spec's ~`#6E2E1A`.** The closing hemisphere and glow are already lowered. Cream on it is 7.4:1.

## Known issues / not verified
- Not tested on a real phone: touch twist and spin against scroll, the toolbar behaviour, real-device fps. Only 390×664 emulation was checked.
- One 90 ms frame the first time the laid-out section renders (likely the loupe's render-target allocation).
- The transition frames between laid out and keeps can put the bottle across the Keeps figures on phones while the camera is mid-flight. They clear once the pose lands.
- `package.json` still lists the unused Newsreader, Plex, Geist and Instrument Serif. Geist and Instrument Serif are still used by look-dev D1; the others can go when the look-dev is retired.
- `og.jpg` is not made yet. `%VITE_SITE_URL%` needs a value before deploy.

## For Goku
- All motion lives in `site/src/motion/curves.ts`. The scene and the page only read names from it.
- The CSS transition durations (type 1.0 s with an 80 ms stagger, labels 0.5 s) live in `styles.css`. They use the `--glide` variable that `curves.ts` sets.
- The debug hook in dev is `window.__s` (the state, plus `__s.fps` with the dt per frame).
