# Full-site spec: Datum 750, D2 "In hand" — Piccolo

Karim chose D2 ("i love D2 way better"). It replaces the "test file" direction completely: no sheets,
no chart, no Datum A, none of D1's copy. This spec extends the D2 look-dev
(`10-piccolo-lookdev.md` D2, then reviews 12 and 13) into the whole page. Build it on
`site/src/lookdev/d2/` and `shared/`. Everything the frames already do stays as it is unless it's changed here.

**Character:** solid, warm, made to be handled. **Feeling to leave with:** *I want to pick it up.*
**Rule:** *it's a real afternoon, and you can touch the thing.*
**The one memorable moment:** **you unscrew it yourself.** Three firm detents under your finger,
the cap climbing the thread, and a soft release on the third. Every section either leads to that
gesture or pays it off.

**The page's arc:** one afternoon in one room. The light goes from late-afternoon sun (the hero) to
golden hour (finishes) to dusk (closing), driven by scroll and never interactive (dragging the day
was D1's idea; it isn't used here). The bottle is set on the stone, opened, laid out, put
back together, chosen, and finally left standing in the last light.

## Karim's decisions (fixed)
- **Gasket: cobalt `#2440B8`.** It's the accent. It appears on the gasket, the turn ring, the CTA (a cobalt
  pill with cream text, 7.6:1) and the selected finish's ring, and nowhere else.
- **Stone: Poly Haven `marble_01` (CC0)**, in `assets/textures/marble_01/`: diffuse, normal (GL) and
  roughness, all 1K. It's a beige limestone, laid as tiles with grout joints. **No joint may ever show on
  the plinth.** It must read as one block. How to build it:
  1. **Crop, don't tile.** Build three textures once, with a small Node or Python script, into
     `site/public/textures/plinth/` (KTX2 or WebP; JPG is fine for the look):
     - `top`: the large tile at x 65–475, y 215–455 of the 1K map, extended to the top face's
       2.57 : 1 aspect (0.90 × 0.35 m). Extend it by placing a horizontally mirrored copy, offset
       vertically by 40 px, and cross-fading the two over a 60 px band. Uniform scale only: never
       stretch the stone.
     - `front` and `side`: cut from the tile at x 320–600, y 460–695, the same way.
     - Each crop must stay at least 6 px inside the joints. Crop the diffuse, normal and roughness
       maps identically.
  2. **Warm it.** Multiply the diffuse by `#F2E2CC`. Target a sunlit top that renders at about
     `#D4AF87` and stone in shade at about `#9C7F62`. Keep it honest limestone: no orange cast.
  3. **Material:** `MeshStandardMaterial`, `normalScale 0.35`, the roughness map remapped to the
     0.62–0.85 range (honed, not polished), `envMapIntensity 0.6`. Give each face its own UVs; don't
     use one triplanar map.
  4. The procedural stand-in can be deleted once this matches.
- **Other assets:** none needed. Specifically, **no HDRI**: the room's reflections come from the
  tuned Lightformer studio (the warm room, the window, the neutral card). That's what made the steel
  read as steel in review 13. A photographic HDRI would reintroduce colour casts we've already removed,
  and it would make the room generic. The leaf gobo stays procedural, which is the hand-made element.

## Open choice (build it as a variable)
| Variable | Values | What changes |
|---|---|---|
| `FINISHES` | `'d2'` (proposed) \| `'original'` | See Finishes. `'original'` keeps Raw Steel, Graphite, Frost and Layout Blue. |

## Global
- **One canvas, fixed full-screen, behind the HTML.** Sections scroll over it; the scene moves
  between named **poses** (camera, bottle state, light). The HTML is transparent wherever the scene
  should show. The page background is `#8A3C22` with the canvas on top.
- **Scroll:** Lenis `lerp 0.09`. Each section reports progress 0–1, damped with
  `damp(λ = 5)` before it drives anything. No pose is ever linear in raw scroll.
- **Sun keyframes** (interpolated in linear colour with smoothstep; set by the active section):

  | Pose | Key colour | Intensity | Azimuth / elevation | Dapple | Shade-wall target (rendered) |
  |---|---|---|---|---|---|
  | Hero, Thread | `#FFD9AE` | 3.0 | −110° / 30° | on, upper right | about `#9B4321` |
  | Laid out | `#FFD9AE` | 3.0 | from above-left (as in Frame B) | off | — (stone and floor) |
  | Keeps | `#FFC898` | 2.7 | −125° / 20° | on, lower and longer | about `#8A3B20` |
  | Finishes | `#FFB884` | 2.5 | −135° / 15° | on, faint | about `#7E361E` |
  | Closing | `#FF9E6E` | 1.9 | −148° / 7° | fading to 0 | about `#6E2E1A` |

  The shadow lengthens with every section; at Closing it reaches the frame edge. Text gets *easier*
  as the page goes on (cream on `#6E2E1A` is 9.2:1).
- **Dapple:** the leaf gobo sways all the time (1.5% at about 0.15 Hz). It is never on the bottle or behind
  small text (see the contrast rule).
- **Contrast rule (from review 13):** any text under 18 px over the 3D must sit on the shade wall, the stone, or a
  scrim. Bulma samples the rendered pixels at every pose and keeps text at 4.5:1 or above. **The turn hint moves 60 px left**,
  clear of the dapple at any sway phase. If that isn't enough at some pose, add a local scrim behind the text
  (`#7A3520` at 55%, radius 12 px).
- **Materials (from the look-dev, with these changes):**
  - `Finish` Raw Steel **stays at roughness 0.30** (review 13; the window slash needs it).
  - **The engraving's "D" is swallowed by the window highlight** at the hero yaw. In D2, set
    `Mark` to `envMapIntensity 0.35` (colour and roughness unchanged), so the etched letters stop mirroring the window.
    Verify "DATUM 750" reads complete on all four finishes. If the D is still lost, change the hero
    yaw from −25° to −18° and re-check the loop.
- **Grain:** the 3% overlay, as in the look-dev.
- **Nav:** "Datum 750" (Archivo 700, wdth 112) on the left. On the right: "Concept", a 20 px chip of the current finish, and the
  CTA pill (accent). It hides on scroll down and shows on scroll up. On phones it's the wordmark plus the CTA.

## Sections

### 0 · Entrance (the loader is the open bottle)
As built in the look-dev:
1. The room fades up from `#4E2416` as the sun lands (`glide`, 0.6 s).
2. The cap assembly hovers 40 mm above the neck.
3. It screws on in three quarter-turns (`thread`, 0.32 s each, with 60 ms pauses), and the last turn seats on `detent`.
4. The camera pushes in 4% (`glide`, 2.4 s).
5. The h1 rises line by line (`glide`, 1.0 s, staggered 80 ms), then the lede and the turn control.

- **Slow load:** the cap hovers and turns slowly, with `LOADING NN%` under the kicker.
- **Opened scrolled down:** skip the entrance and show that section's pose.
- **Reduced motion:** the closed bottle fades in (0.3 s).

### 1 · Hero: "In hand" (100svh, not pinned)
The pose and layout are Frame A from the look-dev, **unchanged**: fov 26°, pitch −10°, 80% height, axis at x 62%;
h1 at 120 px, columns 1–5.
- **Interaction:** twist to open (below) and drag to spin.
- **Phone:** the look-dev layout.
  - The h1 sits at 64–176.
  - The bottle runs from 190 to 610 (63%).
  - The turn control sits on the stone at 616–650.
- **Copy slots:**
  - **Kicker:** concept label plus what it is (about 6 words).
  - **h1:** the feeling, 3–5 words, breaking into 3 lines on desktop and 2 on phones.
  - **Lede:** what it is (750 ml, double-wall steel) plus the cap invitation, max 2 lines at 32ch.
  - **Turn control:** the button label, a hint, a free state and a screw-back state (the look-dev set
    is the template).

### 2 · The seal (pinned, 150vh)
The camera moves close to the neck. This is where scroll performs the twist for anyone who didn't do it themselves.
- **Pose:**
  - The camera dollies in on one straight vector (`carry`) to the cap and neck: target about 0.23 m,
    the cap-and-neck region (about 90 mm) at 70% of the height, d ≈ 0.28 m, pitch −12°. Its axis sits at x 64%.
  - The sun is unchanged.
  - The dapple drifts out of frame naturally, because the camera is closer.
- **Scroll:**
  - **0.00–0.45:** if the cap is still closed, the three quarter-turns play scrubbed (`thread` within
    each 0.12, with 0.03 rests), rising 2.4 mm along the thread. If the visitor already opened it,
    this range holds instead.
  - **0.45–0.70:** the cap, plug and loop lift 60 mm (`glide`). The thread, the neck lip and the **gasket ring**
    come into the light.
  - **0.70–1.00:** hold. One label appears beside the gasket with an arrow (the label style from Frame B,
    in cream on the shade wall, because the background here is wall).
- **Twist** still works here: the cap is grabbable while it's on the neck.
- **Layout (1440):** h2 and body in columns 1–5, vertically centred. **Phone:**
  - The h2 sits at the top (64–170).
  - The neck and cap fill 190–600, axis 50%.
  - The gasket label goes beside the ring on the right, with a short leader.
- **Copy slots:**
  - **h2:** about the seal and the thread, max 6 words.
  - **Body:** 2–3 short sentences, about 40 words: three quarter-turns, one silicone ring, nothing gets out.
  - **Gasket label:** a name and a short line (keep "the only way in" if Gohan wants it).

### 3 · How it's made: laid out on the stone (pinned, 220vh)
The knolled teardown from Frame B, now with its transition.
- **Scroll:**
  - **0.00–0.25:** the camera cranes up and over to the Frame B pose (pitch −72°) on a straight arc
    (`carry`). The dapple fades to 0 (`glide`, it leaves as the window drops out of view).
  - **0.15–0.75:** the parts lay themselves out, in the order loop, cap, plug, gasket, body, foot pad,
    staggered 0.07. Each one:
    - lifts 30 mm
    - turns to lie down
    - travels on an arc to its slot (`carry`)
    - lands on `set` (one rigid rock of 0.8° or less; no squash, ever).

    The body swaps to `Body_Section` mid-turn, while it's in the air. The foot pad lands tilted 6°.
  - **After each part lands:** its label appears (`glide`, 0.5 s, triggered, not scrubbed).
  - **0.75–1.00:** the loupe opens: it scales from 0.92 to 1 and fades in (`glide`, 0.6 s). Its leader then draws to the shoulder (0.4 s).
- **Layout:** Frame B as re-shot after review 13 (desktop: the loupe lies on the stone right of the neck;
  phone: the body neck-down, the loupe under the shoulder, labels in the right column).
- **The loupe renders only while this section is visible.**
- **Labels:** Frame B's set, with "STEEL · MATCHES BODY" for the cap. Keep the loop as it is (review 13).
- **Copy slots:**
  - **h2:** the parts count plus the thread, max 6 words.
  - **Body:** about 45 words naming the six parts in plain language.
  - **Labels:** 6 names plus a material line each (24 characters or fewer), and the loupe caption (name plus a line about the vacuum).

### 4 · Keeps (pinned, 150vh)
This is the benefit, said once and plainly, in big type. The parts go back together.
- **Scroll:**
  - **0.00–0.40:** the parts return in reverse order. Each lifts, turns upright and arcs home
    (`carry`, staggered 0.06). The body swaps back to `Body` mid-turn. The cap screws on in one quick, continuous
    three-quarter turn (0.6 s of scrub, `thread`), with no detent stops this time (it's being put away, not
    demonstrated).
  - **0.15–0.50:** the camera returns from overhead to a low three-quarter: pitch −6°, fov 26°, the bottle at
    62% of the height, axis x 70%. This shows more wall and a longer shadow.
  - **0.50–1.00:** hold. The sun lowers to the Keeps keyframe.
- **Layout (1440):** two big figure lines in columns 1–6, Archivo wdth 125, weight 700, **at 160 px**, one under
  the other: "24 h" and "12 h", each with a small qualifier beside it (cold / hot, 15 px caps) and a
  concept asterisk. The footnote goes at the bottom in 12 px.
- **Phone:** the figures at 88 px at the top (64–260), the bottle 280–610 (50%, axis 50%), and the footnote on the stone.
- **Copy slots:**
  - **h2:** one line on what it keeps (max 6 words). It can sit above the figures as the visually smaller element.
  - **The two figures and qualifiers:** the concept figures from the BRIEF (cold 24 h, hot 12 h).
  - **Footnote:** "concept figures, not test results", about 10 words.

### 5 · Finishes (pinned, 120vh)
- **Proposed set (`FINISHES = 'd2'`):** the room is warm, so the set should sit well in it.

  | Finish | Hex | Material | Why |
  |---|---|---|---|
  | Raw Steel | `#BFC3C6` | metal, roughness 0.30 | the hero |
  | Graphite | `#2E3338` | coat | the strongest silhouette against terracotta |
  | Frost | `#DCE3E6` | coat | pale and cool against warm; kept |
  | **Moss** (replaces Layout Blue) | `#4B5640` | coat | earthy and quiet; Layout Blue belonged to the old direction, and with a cobalt gasket a blue body would put cobalt in a fourth place |

  The coats use metalness 0, roughness 0.5, clearcoat 0.25, clearcoatRoughness 0.35, and the
  orange-peel normal (normalScale 0.12). The cap follows the body (`Finish`). `Mark` is unchanged on all of them.
- **Pose:** the bottle is centred (axis x 50%) at 70% of the height, pitch −8°, golden-hour light. The idle yaw drifts ±8° over 9 s
  (a slow `sine`) so the coat's sheen moves.
- **Switching (how it feels: "turned in the hand"):**
  - The bottle turns 180° about its axis (`swap`, 0.9 s), and **the new finish is on the far side.**
  - A shader mask on `Finish` splits the body by angle around the axis. The old finish faces the camera and
    the new one faces away, so the new colour rotates into view as a clean vertical boundary
    sweeping round the cylinder, and the cap follows with the same mask.
  - It's like turning a bottle to see the other one, with no fades, hops or background tints.
  - Re-clicking during a turn retargets smoothly; the velocity carries over.
- **Selector:**
  - An HTML radio group (`role="radiogroup"`; arrow keys move and select) laid out as four
    44 px discs on a row, sitting **on the stone** below the bottle, with the finish name under the row
    (Archivo 15 px caps) and one descriptive line (14 px).
  - Each disc is a flat swatch with a 1 px inner rim. Raw Steel gets a two-stop vertical metal tone, not a glossy
    gradient. The selected disc has a 2 px accent ring, 3 px out.
  - The nav chip mirrors the selection.
- **Phone:** the h2 at the top (64–150), the bottle 160–520 (54%), the discs at 548, and the name and line under them, on the stone.
- **Copy slots:**
  - **h2:** about choosing, max 5 words.
  - **Per finish:** a name of 1–2 words and a line of 12 words or fewer saying how it feels to hold.

### 6 · Closing (100svh minus the footer, not pinned)
- **Pose:**
  - The camera is low (pitch −4°) with the bottle at 78% of the height, axis x 62%, **in the chosen finish**,
    cap closed, at dusk.
  - The shadow runs to the frame edge and the dapple fades out as the sun drops.
  - The idle stays the same, with the camera's breathing drift only.
- **Layout (1440):**
  - The closing line in Archivo wdth 125 / 700 at 120 px, columns 1–5, bottom-aligned with the
    stone's top edge.
  - Under it, the CTA (accent pill, 17 px, 56 px tall) and a one-line note in 13 px.
  - The footer sits below on `#5A2616`.
- **Phone:**
  - The closing line at 56 px, 64–200.
  - The bottle 210–560.
  - The CTA full-width at 584 (52 px tall).
  - The note under the CTA, then the footer.
- **What the CTA does (it collects nothing):** "Hold this one" (a Gohan slot).
  1. The camera pushes in 12% (`glide`, 1.6 s) and the bottle turns once, slowly, in the chosen finish (`carry`, 2.4 s).
  2. The cap lifts off and screws back on, in three quarter-turns, mirroring the entrance.
  3. A quiet panel appears beside it (on the shade wall, `role="status"`). It names the chosen finish and
     plainly says this is a concept: nothing is sold, nothing is saved, nothing is sent.
  4. Then a "Start again" link scrolls to the top and replays the entrance.

  It takes no form, no fields, no storage and no network calls. If the visitor hasn't
  chosen a finish, Raw Steel is used.
- **Copy slots:**
  - **The closing line:** the clever line goes here, max 5 words.
  - **The CTA:** 2–4 words.
  - **The note under the CTA:** about 12 words saying it's a concept.
  - **The panel:** about 25 words.
  - **Start again:** 2 words.

### 7 · Footer
On `#5A2616`, cream text (11.0:1).
- The concept disclaimer, the year, and the studio credit, with no client names.
- One line saying nothing is collected or sent.
- 13 px, Archivo 400. The phone stacks it in one column.
- **Copy slots:** a disclaimer (about 20 words) and the credit (about 6 words).

## Interactions
| Interaction | Where | Feel (constants in `curves.ts`) |
|---|---|---|
| **Twist to open** (the signature) | Hero; Seal while the cap is on the neck; Closing | Drag left to unscrew at 1 px = 0.6°, with `detent` snaps every 90° (±15°), rising 2.4 mm over 270°. At 270° the cap is free and lifts 18 mm (`glide`, 0.6 s). Dragging right screws it back on. Android: `vibrate(8)` per detent after a real gesture. Keyboard: the real `<button>` (one quarter per press, then "screw back on" from free). The cap state is shared across sections: if it's open in the hero, the Seal section skips its turns. |
| **Drag to spin** | Hero, Keeps, Finishes, Closing | 1 px = 0.007 rad, friction 3.2/s, and it stays where you leave it. A section change re-poses the bottle by blending from its current yaw (`carry`, 0.8 s), never snapping. |
| **Finish switch** | Finishes, plus the nav chip popover | The `swap` turn with the angle mask, as above. The radio group handles the keyboard. |
| **Touch** | everywhere | The stage is `touch-action: pan-y`. A horizontal drag on the cap twists; on the body it spins. Vertical swipes always scroll. |
| **Cursor** | over the cap / over the body | A 28 px ring with an arc arrow (twist) / two side ticks (spin). No text. |

## Motion for Goku (start from `site/src/lookdev/motion/curves.ts`)
| Name | Value | Use |
|---|---|---|
| `glide` | `cubic-bezier(0.16, 1, 0.3, 1)` | arrivals, type, labels, the loupe, the cap lifting free |
| `carry` | `cubic-bezier(0.65, 0, 0.35, 1)` | camera moves, parts travelling, re-posing |
| `thread` | `cubic-bezier(0.5, 0, 0.25, 1)` | each quarter-turn |
| `swap` (new) | `cubic-bezier(0.7, 0, 0.2, 1)`, 0.9 s | the finish turn: a slow start, as if picking it up, and a long soft stop |
| `sine` (new) | `0.5 − 0.5·cos(πt)` | idle yaw drift, dapple and breath |
| `detent` | spring k 260, ζ 0.7 | thread snaps, with an overshoot of 1.5° or less |
| `set` | spring k 140, ζ 0.55 | parts landing on the stone: one rigid rock of 0.8° or less |

Timings: everything in the section blocks above.
- Triggered type reveals are 1.0 s with an 80 ms stagger.
- Labels are 0.5 s.
- The sun and dapple follow the damped scroll, smoothstepped between keyframes.
- **Never:** linear moves, bounce, squash, or a hop on finish change.
- **Reduced motion:**
  - Sections cross-fade between poses (0.3 s) with no camera flights.
  - The parts appear in place.
  - The finish swaps with a 0.2 s fade.
  - No idle drift, no dapple sway.
  - The twist and the button still work, without inertia.

## Type, palette and grid
As in the D2 look-dev:
- **Fonts:** Archivo (variable width), with JetBrains Mono for label material lines and counters only.
- **Grid:** 12 columns, 64 px margins and 24 px gutters at 1440; 20 px margins on phones.
- **Display scale:** h1 120/60, the section h2 72/40, the Keeps figures 160/88, and the closing 120/56.

Palette:
- room `#B86B5C` albedo (it renders as the shade terracotta)
- page `#8A3C22`
- cream `#FFF1E4`, secondary `#F3D9C6` (4.8:1 on the hero wall; keep it for 16 px and up)
- stone ink `#2A130C` / `#5A4632`
- footer `#5A2616`
- cobalt `#2440B8` as the accent.

The accent appears only on the gasket, the turn ring, the CTA and the selected finish ring.

## Performance (budgets for Bulma)
- One canvas.
- The loupe renders only in section 3.
- Shadows: 4096 on desktop and 1024 on phones; the dapple spot shadow only while the dapple is visible.
- Environment re-renders only while the light keyframes are changing, at most every second frame.
- Desktop holds 60 fps or better while scrubbing through all sections.
- On phones, aim for 50 fps or better on a mid-range device. Log the isolated GC frame (look-dev) in the perf pass.

## Don'ts (carried forward)
- No paper, grids, sheets, a chart or Datum A.
- No off-white ground. No wordmark behind the product.
- No bounce or squash. No background tint on finish change. No coloured rim.
- No dapple across the bottle's face.
- No small text on the sunlit wall.
- The product is never smaller than 50% of the height in a standing pose, and never cropped.

## Done
- Logged start (and done, below).
- Extended the D2 look-dev into a full-site spec:
  - seven sections (the entrance, hero, Seal, Laid out, Keeps, Finishes, Closing, plus the footer)
  - the scroll choreography and the light arc from afternoon to dusk
  - the interactions, phone layouts, Goku's curves and the CTA behaviour
  - copy slots for Gohan
- Folded in review 13: the turn-hint contrast, Raw Steel staying at 0.30, and the `Mark` envMapIntensity fix for the swallowed "D".
- Folded in Karim's decisions (a cobalt gasket, and the `marble_01` stone cropped to a single tile and warmed). The finish set stays as a build variable.

## Questions for Karim (Whis)
1. **Finishes:** swap Layout Blue for Moss? (`FINISHES`)

## Next
- **Bulma:** build the site from this spec on the look-dev scene code, with `FINISHES` wired as a variable. The plinth textures come from `marble_01`, cropped as described.
- **Goku:** tune the motion after Bulma hands over the files. The section timings and `curves.ts` are the starting point.
- **Gohan:** writes into the slots above.
- **Piccolo:** reviews the build against this spec and the quality bar.
