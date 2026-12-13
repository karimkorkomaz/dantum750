# Look-dev frames, D1 and D2 — Bulma

## Done
I built both of Piccolo's directions (`handoffs/10-piccolo-lookdev.md`) as real 3D frames on a separate look-dev entry, using Dende's final GLB. That covers eight stills and a live motion test per direction. The main site's sections are untouched.

**Dev server:** http://localhost:5180 (it was already running and I didn't restart it).

| What | URL |
|---|---|
| D1 Frame A, hero at 09:00 | http://localhost:5180/lookdev.html?dir=1&frame=a |
| D1 Frame B, teardown with labels | http://localhost:5180/lookdev.html?dir=1&frame=b |
| D2 Frame A, hero | http://localhost:5180/lookdev.html?dir=2&frame=a |
| D2 Frame B, knolled on the stone | http://localhost:5180/lookdev.html?dir=2&frame=b |
| **D1 motion test** (entrance, idle day, drag the day, spin the bottle) | http://localhost:5180/lookdev.html?dir=1&frame=a&motion=1 |
| D1 motion test with a scripted hand dragging dawn to midnight | …`?dir=1&frame=a&motion=1&demo=1` (about 10 s) |
| **D2 motion test** (the entrance closes the cap, then twist to open, spin the body) | http://localhost:5180/lookdev.html?dir=2&frame=a&motion=1 |
| D2 motion test with a scripted three-detent unscrew | …`?dir=2&frame=a&motion=1&demo=1` (about 8 s) |
| Exact-size viewing in a desktop window | `/qa/frame.html?w=1440&h=900&src=%2Flookdev.html%3Fdir%3D1%26frame%3Da` (also `w=390&h=664`) |

Extra parameter: `&hour=14` holds D1's stills at another hour, for example noon.

**Interactions, all live, tested with real pointer input in my Chrome tab:**
- **D1, drag the day:** a horizontal drag anywhere on the stage, or on the hour rail, scrubs `hour` at 1 px = 0.03 h. Momentum carries on at friction 2.4/s. The light, the cove, the fog/page colour, the sun marker and OUTSIDE all change; INSIDE stays at 4.0 °C and the line doesn't move.
  - The rail is a `role="slider"`: arrows step 1 h and Shift steps 3 h.
  - The idle day passes at 1 h every 2.5 s. It pauses on rail hover and for 1.2 s after any input.
- **D1, spin the bottle:** 1 px = 0.008 rad, capped at 9 rad/s, inertia at friction 2.4/s. After 4 s it returns to −28° on a critically damped spring (ω₀ = 3, no overshoot), the short way round. Over the bottle the cursor becomes a 28 px ring with two arrow ticks.
- **D2, twist to open:** pointer-down on the cap (a mesh raycast), then drag left, at 1 px = 0.6°.
  - It snaps magnetically to the 90° detents within ±15° (spring k = 260, ζ = 0.7), and rises 2.4 mm over 270°.
  - The cobalt ring fills a third per detent and the counter reads n/3. At 270° the cap lifts 18 mm and the counter reads "Free in three quarter-turns". Dragging right screws it back on.
  - The "Turn the cap a quarter" button does the same by keyboard: it's a real `<button>` with a focus ring, and from 270° it screws the cap back on.
  - On Android it buzzes once per detent, only after a real gesture.
- **D2, spin the body:** 1 px = 0.007 rad, heavy inertia (friction 3.2/s), and it stays where you leave it.
- **Reduced motion, both directions** (checked with Chrome's forced setting): the final poses only, no idle life, no push-in, and fades of 0.3 s or less. The interactions still work, without inertia.

## Files (created / changed)
All paths are under `C:/Users/ASUS/karims-studio/projects/water-bottle/`.

**New, the look-dev entry**
- `site/lookdev.html`: the second Vite entry (`noindex`)
- `site/src/lookdev/main.tsx`: routes `dir`; each direction lazy-loads its own fonts
- `site/src/lookdev/lookdev.css`
- `site/src/lookdev/motion/curves.ts`: **Goku's module.** All named curves (settle, carry, turn, light, glide, thread), the springs (hold, detent, set), the drag constants and the timings.
- `site/src/lookdev/shared/`:
  - `params.ts`: the route parameters
  - `frameProduct.ts`: the spec's framing helper (height fraction, base y and axis x via `setViewOffset`; works for pitched cameras too), plus `fitPoints` for Frame B layouts
  - `model.ts`: GLB setup. It builds per-direction `MeshPhysicalMaterial`s, multiplies AO at 0.85, never touches `Mark`, never recomputes normals, reads the exploded pose from Dende's `Explode` clip and samples silhouettes for the label anchors.
  - `StudioEnv.tsx`: a Lightformer cube environment that re-renders only when asked, at most every second frame
  - `Grain.tsx`: a 128 px static noise tile at 3%, `overlay`, off in forced colours
- `site/src/lookdev/d1/`: `D1App.tsx`, `D1Scene.tsx`, `day.ts` (the hour table, in linear colour with smoothstep), `store.ts`, `copy.ts`
- `site/src/lookdev/d2/`: `D2App.tsx`, `D2Scene.tsx`, `textures.ts` (procedural earthen render, leaf gobo and travertine shader), `store.ts`, `copy.ts`

**Changed**
- `site/vite.config.ts`: a second build input, and the main site's font-preload plugin now runs on `index.html` only. It was injecting Newsreader/Plex preloads into lookdev.html; the main site's output is unchanged.
- `site/qa/frame.html`: a `src=` parameter so it can frame the look-dev route
- `site/package.json` / `package-lock.json`: the fonts below

**Deliverables**
- `handoffs/lookdev/`: `d1-a-1440.png`, `d1-a-390.png`, `d1-b-1440.png`, `d1-b-390.png`, `d2-a-1440.png`, `d2-a-390.png`, `d2-b-1440.png`, `d2-b-390.png`
- `handoffs/lookdev/motion/`: `d1-strip.png` with `d1-kf-1…7.png` (entrance, then the day dragged from dawn to midnight), and `d2-strip.png` with `d2-kf-1…8.png` (entrance, then 1/3, 2/3, free)
- `handoffs/11-bulma-lookdev.md` (this file)

**Packages added** (Fontsource only, all small): `@fontsource/instrument-serif`, `@fontsource/geist`, `@fontsource/geist-mono`, `@fontsource-variable/archivo` (the `wdth` axis is used), `@fontsource/jetbrains-mono`. Nothing heavy was added and nothing was downloaded.

## How I checked it
- **Build:** `npm run build` passes with both entries; `dist/lookdev.html` contains no main-site preloads. `tsc -b` is clean.
- **Screenshots:** all eight are exactly 1440×900 or 390×664 PNGs.
  - My Chrome tab saves only scaled JPEGs, so I captured the stills in headless Chrome over CDP with `--use-angle=d3d11`. I checked its renderer string: **ANGLE (AMD Radeon(TM) Graphics, Direct3D11)**, the same real GPU as my tab, not SwiftShader.
  - The 390 captures emulate a phone viewport (mobile + touch), so the phone path is active: no reflector, 1024 shadows, environment at 256.
  - I watched the motion and drove the interactions in my own Chrome tab, which I've now closed.
- **Against the quality bar**, I looked at every frame honestly and fixed what failed. The failures I fixed:
  - The type floated above Datum A.
  - D1's steel read as gunmetal.
  - A red env strip read as a coloured rim.
  - D2's wall rendered hot orange, its steel bronze, and its stone like cork.
  - The lede sat on the stone.
  - Labels collided or clipped.
  - h1 glyphs peeked out of their masks.
  - A seam showed between the cove and the floor.

  Now each frame has a big lit product with real depth (fog and falloff in D1; plinth, wall and long sun shadow in D2), two clean highlight lines (D1) or one window slash (D2), contact and key shadows, and large type. Nothing in them reads as paper, grid or drawing.
- **Framing (measured):**
  - D1 A: base on the line at y 780, axis at 62%, loop top at about 114 (74%). Phone: base at 440, 57%.
  - D1 B: the 400 mm stack at 80% with Datum A at 810 (phone: 62%, at 620, axis at 30%).
  - D2 A: base at 800, 80%, axis at 62% (phone: 610, 63%).
- **D1 h1:** the baseline of "twice." is measured in the browser and set on the line's projected y, so it sits on Datum A at any size.
- **Contrast on rendered pixels:**
  - D1 at noon (`&hour=14`): the cove behind the type column renders about #131417 at the median, well under the #3A3F46 cap.
  - D2: the shaded wall renders about #9B4321. Cream #FFF1E4 on it is about 5.8:1 and the lede's #F3D9C6 about 4.8:1.
- **fps, measured with rAF in my Chrome tab:** 1440×900 frame at DPR 1.25, so an 1800×1125 canvas. The display runs at 144 Hz.
  - **D1, the day drag** (scripted, 5.2 s, with the reflector floor and the environment re-rendered every second frame): **117 fps average, p95 12.5 ms, worst 13.4 ms**, no hitches. The entrance runs at 115 fps.
  - **D2, the three-detent unscrew** (4 s): **142 fps, capped by vsync**, p95 7.2 ms. There is **one isolated 43–55 ms frame per run**. Its timing moves from run to run (t = 1.7, 4.9 and 5.1 s), it isn't tied to the detent, the counter, the ring or `vibrate` (I ruled each out), and it looks like a GC pause. It's logged for the perf pass. The entrance runs at 141 fps.
  - Before these runs I fixed a 117 ms hitch on the first frame after the reveal. The shaders were recompiling because the env map was attached after `compileAsync`; the map is now attached first, and the entrance clock waits 8 warm-up frames, so anything left lands in the dark before the first move.

## Deviations from the spec, and why
**Both directions**
- **Engine bug found:** in three r187, `envMapIntensity` is **ignored** for materials that take the env from `scene.environment`; only `material.envMap` honours it. `StudioEnv` now hands the cube map to every PBR material, so the spec's per-material values (Finish 1.2/1.5 and so on) take effect. The first build's "grey plastic" partly came from this.
- I used my own `StudioEnv` instead of drei's `<Environment frames>`, so D1 re-renders only while the hour changes, at most every second frame, as the spec asks.
- I tuned the Lightformer intensities beyond the spec values to reach the look (listed per direction below). Neutral tone mapping is kept.

**D1**
- **Datum A:** a 1.2 mm flat strip projects to under half a pixel at this grazing angle, so it's a bar 0.7 mm tall and 3 mm deep, about 2 px at 1440.
- **The line's reflection in the steel:** an environment light can't do it, because the line is too close to the bottle to count as "at infinity"; my red env strips read as a coloured rim on the silhouette, which the spec forbids. Instead the `Finish` shader adds a short red glint in the lowest 3–8 mm of the wall where it turns sideways. It appears only once the line has drawn past the foot.
- **Strips:** left at 11 (spec 6), right at 6 (spec 3), top at 2.2 (spec 1), plus a dim 0.35 card on the camera side so the front of the steel isn't a black hole. Finish envMapIntensity is 1.5 (spec 1.2). This gives two clean vertical highlights.
- **Cove:** a vertex-colour grade from the floor colour into the cove albedo hides the junction seam. I also added a shadowless "cove wash" spot behind the bottle, keyed to the sun, for the warm pool low right; it's not in the spec and it never lights the front of the bottle.
- **Fog** is measured from the product: near = distance + 0.65 and far = distance + 3.55. That gives exactly 1.6/4.5 at Frame A desktop and keeps Frame B and the phone from fogging the bottle.
- **The day curve** is placed on the cove plane by screen band (14–31 °C maps to 42–12% of the height). It's hidden in Frame B, where it crossed the label column.
- **Entrance:** the strips, rim and sun fade up as separate groups (0.6 s, 1.1 s and 1.6 s), so it opens on real night, as the spec wants. At 05:00 alone the room was already lit.
- **Frame B:** the model yaw is −38°. The foot-pad label is pushed under Datum A, and its leader doglegs. The labels are relaxed to at least 44 px apart (40 on phones).
- **Type:**
  - The lead-in margin is 12 px, so the visible gap to the display lines is about 28 px; the display line-height adds the rest.
  - On short desktop windows the display size also caps at 20.45vh; it's identical at 1440×900.
  - On phones the lede is hidden (there's no slot for it in the phone grid).
  - The fine print is hidden in Frame B and on short windows, where it collided.
  - Label names are in sentence case (Geist); materials are mono caps.
- **Not built:** the A→B scroll crane, the clipping-plane section sweep, and the per-part triggered label entrances (Frame B is a still pose); the coats' orange-peel normal (only Raw Steel is shown); anisotropy.

**D2**
- **Wall albedo** is `#B86B5C`, not `#B5532F`. Neutral tone mapping subtracts a small black offset from every channel, which crushed #B5532F's blue to zero and rendered a hot orange (#822301). The new albedo renders the shade at about #9B4321, close to the spec's #8A3C22.
- **The window former** sits at [−2.7, 0.15, 1.5], scale [0.45, 3.2], intensity 34 (spec: [−3, 2.2, −1.2] at 8). A camera looking down 10° sees the *lower* half of the room in a vertical steel wall, so a window high up lit only the shoulder.
  - I added a stone-coloured bounce former so the lower body reflects the travertine, not orange.
  - The env background is `#4E2416`, a little less saturated than #5A2414.
  - Finish roughness is 0.30 (spec 0.36) with envMapIntensity 1.15, for a crisp slash.
  - A soft neutral hemisphere (0.36) plus a soft wall spot give the room its falloff.
- **The dapple spot** comes from the upper right with a 0.115 rad cone, so the leaves land on the wall behind and right of the bottle and never touch it.
- **Set:**
  - The **plinth is 0.90 m long** instead of 0.60, so the block runs out of frame at the hero framing.
  - The bottle stands near the back edge and the wall is at z −0.28, so the stone's top edge meets the wall low in frame and the lede stays on the wall.
  - **Travertine is a procedural shader stand-in** (world-space veins and pores, a slightly cool albedo against the warm sun). Nothing was downloaded; it needs Karim's OK and Dende's licence check before a real CC0 set replaces it.
  - The earthen render is a procedural canvas albedo plus a normal map (normalScale 0.25).
- **Frame B:**
  - The desktop fit rect is x 530–1236, not 1376, to leave room for the body's label beyond its neck.
  - The four labels above the parts sit on two staggered rows; on one baseline they overlapped.
  - On phones, **the body's two labels sit on the free stone under its base end** instead of crossing the column; seven labels in the 390 px column overlapped.
  - The plinth is placed so the h2 stays on the terracotta.
- **Phone Frame A:** the turn control sits on the stone, so it's in label ink, not cream.
- **Touch:** the stage is `touch-action: pan-y` throughout. In a single canvas, `touch-action: none` can't be limited to the cap's area. A horizontal drag on the cap still twists, and vertical swipes still scroll.
- **Copy:** the D2 lede is shortened to two lines to keep it off the stone (I dropped the cold/hot claim), and the CTA "Choose a finish" is a placeholder. All D2 copy is Piccolo's placeholder until Gohan writes for it.
- **Not built:** the knolling transition (lifts, arcs and the `set` spring), and the coats.

## Not verified / risks
- **Real phones:** not tried. That leaves touch feel (especially the twist under `pan-y`), GPU cost at DPR 1.5 and thermal behaviour unverified. The phone stills come from desktop GPU emulation.
- **fps:** measured on a desktop AMD iGPU at 144 Hz only. D2 has one ~45 ms frame per run (likely GC).
- **The section in Frame B** reads as a dark interior. The 1 mm walls and 3 mm gap are only 2–5 px, so "nothing between the walls" depends on the label more than on the picture. Piccolo should judge this in both directions.
- **The keyframe strips** come from headless capture, which is slower than real time; the times in the files are approximate. The live URLs are the real feel test. There's no screen recording.
- **Contrast** is estimated from sampled pixels, not a full audit (that's Vegeta's job).

## Questions for Karim (Whis to bring them with the frames)
1. D1 or D2, or D1 with D2's twist-to-open (Piccolo's question)?
2. D2 only: is the cobalt gasket OK?
3. D2 only: may Dende download a CC0 travertine set (about 1k, KTX2) to replace the procedural stand-in?

## Next
- **Piccolo:** review the eight frames in `handoffs/lookdev/`, the strips in `handoffs/lookdev/motion/` and the live motion URLs against your checklist, before Karim sees them.
- **After Karim picks:**
  - **Bulma** builds the full site on this scene code: the A→B scroll transitions, D1's section sweep or D2's knolling transition, the triggered label entrances, the finishes with the orange-peel coats, and a perf pass covering the D2 GC frame and the shadow and env costs on phones.
  - **Goku** takes `site/src/lookdev/motion/curves.ts` as the starting point of the motion language.
  - **Gohan** writes the copy for whichever direction wins (D2's is placeholder).

---

# Fix round (review 12): Bulma

## Done
Every must-fix from `12-piccolo-lookdev-review.md` is in: D1 M1–M4, D2 N1–N4, and the section fix (M2/N2) in both directions. Gohan's strings are in. Dende's GLB with the `Gap` material is now in `site/public/models/`. The 8 stills are re-shot, and there is a new D1 set at 06:00, 14:00 and 18:00. Same URLs as above.

**Section, both directions (M2/N2)**
- **`Cut`:** `#ECE7DD`, metalness 0, roughness 0.45, emissive `#ECE7DD` at 0.18. **`Gap`:** `#0A0B0D`, metalness 0, roughness 1, envMapIntensity 0.
- The code takes Dende's `Gap` material when the GLB has it. A fallback (`splitGap` in `shared/model.ts`) can still find the gap faces in an older GLB by connectivity plus a short normal raycast. I checked it against Dende's split: same 5,840 triangles.
- **The loupe** (`shared/Loupe.tsx`):
  - **Render:** a live second camera at 7× on the shoulder, where the gap closes into the neck. It's the same scene and light, so it follows the hour in D1. It renders into a 4× MSAA half-float target and is drawn as a circle: 200 px on desktop, 132 px on phones.
  - **Rim and leader:** a 1 px rim in the label colour, and a leader with an arrowhead to the shoulder.
  - **Framing:** the camera looks mostly square onto whichever cut face turns toward the viewer. The space around the section renders as the lit room (D1) or the stone (D2), so the gap is the only true black in it.
  - **Leaving out the floor:** the reflector floor sits on a main-only layer, so the loupe never re-renders the mirror. Shadows are not re-rendered for the loupe either.
- **D1 layout:** the loupe takes a slot in the label column after the gasket, with the caption "Vacuum gap, ×7 / NOTHING BETWEEN THE WALLS". The Body label keeps its own line.
- **D2 desktop:** the loupe lies on the stone right of the neck, with its caption under it. The BODY label moved under the body. The fit rect is narrowed (right edge 1236 → 1110) to make room.
- **D2 phone:**
  - The body now lies neck-down, so the loupe sits under the shoulder.
  - BODY joins the right column, pinned level with the gap between two parts, so its leader runs between them.
  - The fit rect bottom moved from 640 to 590.
  - VACUUM is only on the loupe now.

**D1**
- **M1, the day:**
  - The cove's albedo is now black above its foot. A per-hour lit-response term lights it, driven by Piccolo's rendered targets (new `room`/`pool` columns in `d1/day.ts`).
  - The feed is inverted through Neutral tone mapping's black offset (`untone()`), so the values *render* as the targets. The room grows from page-dark on the type side to the room target behind the bottle.
  - The low-right pool is an additive soft ellipse on the floor at the cove's foot.
  - The page and fog take the top-left column directly. Three's fog is mixed after tone mapping, so it isn't inverted.
  - The cove's foot shares the floor's albedo, so the key and the environment light the junction the same way.
- **M3, the steel:** the sun window is now scale [2.2, 1.4] at 2.2× the key. The two white strips dim 25% once the sun passes about 20° elevation. The 06/14/18 set shows three different steels: a warm left rake at dawn, neutral at 14:00, and a warm right flank at 18:00.
- **M4, the floor reflection:** reflector `mixStrength` 3 and `mirror` 0.6; the blur stays at [400, 120]. The floor albedo is now `#2A2D33`.
- **Would-improves done:**
  - The sun marker is a 10 px disc at 85% with a 1 px ring 4 px out.
  - The curve's top band is lowered from 12% to 16% (13% on phones).
  - The lead-in sits about 24 px above "measured".
  - The centre line now starts above the section body.
- **Not done:** Finish roughness stays 0.30. I held back the 0.34 change pending Piccolo's eye on the new light.

**D2**
- **N1, the steel:**
  - The env background is `#3A2C26`, the stone bounce 0.7 (was 1.0) and the floor bounce 0.3 (was 0.5).
  - The neutral `#2A2B2D` card is at [2.4, 0.4, 0.8], scale [2.2, 4], intensity **4.5 instead of 1**, plus a continuation behind it at [1.6, 0.3, −1.8].
  - At intensity 1 the tone mapper's black offset still turned the reflection rust (`#221106`).
- **N3, the foot pad:** `Silicone` is now `#4A4E53`, roughness 0.55, sheen 0.4 with sheen colour `#B8B0A8`. The pad is tilted 6° in the knolling.
- **N4, the turn control:**
  - In the free state the counter reads "Free", the button reads "Screw the cap back on" (aria-label too), and the hint reads "or drag the cap to the right".
  - The control sits 40 px lower, and the dapple aims 0.1 m further right. It now sways clear of the control (strip frames 7–8).
- **Would-improve done:** the travertine is quieter, with half the streak contrast and fewer pores.
- **Not done:** the carry-loop re-orientation.

**Copy from Gohan**
- The cap shell's material line is "STEEL · MATCHES BODY" in both directions. I confirmed in the GLB that `Cap_Shell` uses `Finish` only, so the line holds for any finish.
- D2's kicker is "CONCEPT · 750 ML INSULATED STEEL BOTTLE".
- The Raw Steel log-lines don't appear in these frames (there's no finish selector in the look-dev).

## Files (created / changed)
All paths are under `site/src/lookdev/`.

- **New:** `shared/Loupe.tsx`
- **Changed:**
  - `shared/model.ts`: the `Gap` material, the gap fallback, and `gapTop`
  - `d1/day.ts`: the targets, `untone()`, strip dimming and the window gain
  - `d1/D1Scene.tsx`, `d1/D1App.tsx`, `d1/copy.ts`
  - `d2/D2Scene.tsx`, `d2/D2App.tsx`, `d2/copy.ts`, `d2/store.ts`, `d2/textures.ts`
  - `lookdev.css`
- **Model:** `site/public/models/datum-750.glb` is Dende's new GLB (363 KB).
- **Stills:** `handoffs/lookdev/`, the 8 stills re-shot plus `d1-a-1440-h06.png`, `-h14.png` and `-h18.png`.
- **Strips:** re-shot in `handoffs/lookdev/motion/`.
- **Dev-only parameters:** `&room= &pool= &floor= &floorc=` (D1 room gains), and `&lr= &ly= &lmag=` (loupe focus and magnification). The defaults are the shipped values.

## How I checked it (sampled pixels, patch medians, 1440×900)
**D1 Frame A, rendered against Piccolo's targets.** Patches: behind the type is x 20–60, y 280–440; behind the bottle is x 1030–1130, y 300–480; the pool is x 1150–1400, y 560–660. Each cell gives the rendered value with the target in brackets.

| Hour | Behind the type | Behind the bottle | Low-right pool |
|---|---|---|---|
| 00 | `#101216` (`#0B0E13`) | `#14171C` (`#0F131A`) | `#0F121C` (`#10141B`) |
| 06 | `#1C1614` (`#16110F`) | `#39261E` (`#2E1F18`) | `#482D15` (`#4A2C1E`) |
| 09 | `#23201C` (`#1A1816`) | `#39312B` (`#2E2924`) | `#493421` (`#3E3128`) |
| 14 | `#35373B` (`#2C2F34`) | `#474A4E` (`#3E4249`) | `#3A414C` (`#464A50`) |
| 18 | `#241A17` (`#1E1513`) | `#442B21` (`#3A2620`) | `#523114` (`#56301F`) |
| 21 | `#131622` (`#0E1220`) | `#1A1F32` (`#141B2E`) | `#111B39` (`#18203A`) |

- Everything is within about 5–11 levels of its target. The room and the type side run a few levels bright; the pool is close, a touch more saturated at 06:00 and 18:00 from the key's own warmth on the floor.
- At 14:00 the type column stays at `#35373B`–`#3C3E42`, under the `#3A3F46` cap, apart from one patch at `#3C3E42`.
- **Contrast at 14:00:** the lede and lead-in `#A3AAB2` measure **4.6–5.1:1** (lowest is behind the lead-in), and `#EDEAE3` measures 8.9–9.9:1. Both pass, but the lead-in sits close to 4.5:1. If the 14:00 room goes any brighter, the lead-in ink needs lifting.

**D2**
- Raw Steel's shade edge renders `#2F3034`–`#342B27` (target about `#2E2826`; it was `#3B1502`). The mid-body is `#796F65` (target about `#857B72`); the lit side is `#FCF0E2`.
- The foot pad renders `#493D2F` in Frame B (it was `#2E2011`): a warm-grey part with a lit rim, not a hole.

**Section:** in all four B frames the two wall rims read as bright lines along the cut. The loupe shows cream wall, black gap, cream wall, and the gap closing into the neck.

**Loupe cost at 390×664:**
- Its target is 165×165 px at DPR 1.25, about 7% of the frame's pixels, plus one extra scene draw. It skips the floor mirror and the shadow pass.
- With `__loupe.off` toggled, the frame time is identical within noise (13.9 ms both ways, vsync-bound on this machine): D1 13.89 vs 13.88 ms, D2 13.98 vs 13.89 ms. So no cost shows here, but the real phone GPU is unmeasured.

**fps after the fixes, desktop, 1440×900, DPR 1.25:**
- **D1 day drag:** 111.7 fps, p95 17.1 ms, one 29 ms frame. The stronger reflector and the room shader cost about 5 fps against the first round.
- **D2 unscrew:** 143.5 fps, p95 7.4 ms, worst 17.4 ms in the gesture. One 58 ms frame at t = 1.65 s in the entrance, the same isolated, probably-GC frame as the first round.

**Build:** `npm run build` passes and `tsc -b` is clean. I captured the stills in headless Chrome on the real AMD GPU (renderer string checked) and measured fps in my Chrome tab, now closed.

## Not verified / risks
- **The loupe on a real phone:** cost and legibility at 132 px are unchecked. On my GPU it costs nothing measurable.
- **Raw Steel against Frost and Graphite:** not checked, because the look-dev has no finish switch yet. Piccolo asked for this check.
- **D1's horizon:** the floor meets the cove with a soft horizon line, most visible at 14:00. I kept it because it reads as depth rather than as a seam, but Piccolo should judge it.
- **The loupe's interior:** inside the circle, the bottle's bore is dark steel, so there are two blacks (the bore and the gap). The gap is the one framed by the two cream walls.
- **The travertine** is still a procedural stand-in; the CC0 question for Karim stands.

## Next
Piccolo re-reviews before Karim sees anything.
