# Look-dev review: D1 and D2 frames — Piccolo

## Verdict
| Direction | Verdict | In one line |
|---|---|---|
| **D1 · "Datum, premium"** | **NEEDS FIXES** (5 must-fix) | Real craft now: the hero is a big lit product with type at full scale. But the "day" barely shows, the room is near-black at every hour, and the section doesn't show its walls. |
| **D2 · "In hand"** | **NEEDS FIXES** (5 must-fix) | The strongest single image the studio has made. But the raw steel reads as bronze, the section body reads as a rust-brown lump, and the foot pad reads as a hole in the stone. |

Neither direction reads as a sketch, a diagram or a wireframe any more, and that was the main question.
On the "sketch test" (item 8), every frame passes. All the fixes below are about colour, light and one
material, and none needs a rebuild. Both directions should be fixable in one round, and Karim should then see them side by side.

What I looked at:
- all 8 stills
- both strips, plus keyframes `d1-kf-6` (15:39) and `d2-kf-7` (cap free)
- the material tables in `d1/D1Scene.tsx` and `d2/D2Scene.tsx`
- `motion/curves.ts`

I sampled the rendered pixel colours (median of a patch) to back each colour call.

**Two of these failures are mine.** I specified `Cut` as metalness 1 and roughness 0.22, and a metal
cut face mirrors a dark room, so the walls vanish. I also wrote a cove albedo and day table that render
almost black. Bulma built what I specified.

---

## Bulma's flag: does the dark section defeat Frame B?
**Yes, in both directions.** Frame B's headline is "nothing between the walls", and the picture
doesn't show two walls or a gap. In D1 the cut body reads as a dark chrome tube with reflections
inside. In D2 it reads as a rust-brown half-pipe (the cut area samples at `#2F0E00`). The label
"VACUUM / NOTHING BETWEEN THE WALLS" is carrying the whole claim, which is the wrong way round.

There are two causes:
1. **The cut faces are metal** (my spec). At 2–5 px they mirror a dark environment and disappear.
2. **Scale.** At 2.4 px/mm (D1 desktop, D2 desktop) the walls are about 2.4 px and the gap about
   7 px. At 1.6 px/mm (phones) it's 1.6 and 4.8 px. Even lit perfectly, phones can't carry it at full view.

The fix (must-fix in both directions) has three parts:
- **a. Cut faces as bright, matte, freshly cut stock.** Set `Cut` to `MeshPhysicalMaterial`, colour `#ECE7DD`, metalness 0,
  roughness 0.45, `emissive #ECE7DD`, `emissiveIntensity 0.18`, so it holds up in shade. On every
  background, the two wall rims then read as two bright lines.
- **b. The gap reads as "nothing".** Give the faces inside the vacuum void (the gap surfaces, now `Steel_Raw`) their own
  material: `#0A0B0D`, metalness 0, roughness 1, `envMapIntensity 0`. That makes a black slot between two bright lines.
  The bore, where the water sits, stays reflective steel. If the gap faces can't be selected
  separately in the GLB, Dende should split them into a `Gap` material. It's a 10-minute change in
  `build.py`; ask Whis to route it.
- **c. A detail loupe** (a circular macro inset, rendered live):
  - **Size and placement:** a 200 px circle on desktop and 132 px on phones, placed beside the body's shoulder.
  - **Render:** a second camera at about 7× magnification on the shoulder, where the gap closes into the neck. Draw it with
    drei `View` or a scissored viewport, so it uses the same scene, lighting and day; it is not a
    still image.
  - **Rim and leader:** a 1 px rim in the label colour, and the leader from the loupe to the shoulder
    ends in an arrowhead.
  - **Labels:** the VACUUM label moves to the loupe, and Body keeps its own label.

  Treat it like a macro detail shot in product photography, not a drawing callout. It's the only
  honest way to show a 3 mm gap on a 390 px screen.

Skip any of the three and Frame B still doesn't prove its own headline.

---

## D1 · "Datum, premium": NEEDS FIXES

### Checklist
| # | Check | Result |
|---|---|---|
| 1 | Product size and base | **Pass.** 74% / 57%, the base exactly on the line, nothing cropped |
| 2 | The steel reads as metal | **Pass.** Neutral steel (body `#6D7073`), two highlight bands, the red glint at the foot |
| 3 | Grounding | Pass. The contact and key shadows are there; the key shadow swings with the hour (strip) |
| 4 | Depth | **Fail.** The cove samples at `#0E0C0D`, `#141110` and `#1A1613`, so the room is black. It has no fog depth and no lit space. |
| 5 | Type | **Pass.** 184 / 92 px, "twice." sits on the line, and the contrast is easy |
| 6 | Labels (B) | Pass. Beside the parts, arrowheads on the edges, steady |
| 7 | Motion | Partial. The curves are correct in `curves.ts` and the entrance order is right in the strip, but the day isn't readable (see M1) |
| 8 | Sketch test | Pass |

### Must fix
**M1. The day doesn't show. The room is near-black at every hour.** *(Frame A, both sizes; the strip)*
- **Why it matters:** the direction's whole idea is "the day moves, it doesn't". At 09:00 the cove
  behind the bottle renders `#141110`, and at 15:39 the area behind the type is `#130E11`. Those are
  the same as night. Only the shadow and the readings change. Karim's bar asks for "colour with mood";
  right now it's a black page with a bottle on it, which looks premium for one second and then
  looks static.
- **The headroom:** Bulma measured noon behind the type at about `#131417`, and the cap is `#3A3F46`.
- **Fix:** raise the cove's lit response (albedo to `#2A2D33`, or the cove wash and sun intensities)
  until these *rendered* targets are met, and keep the type column at or below the cap:

  | Hour | Behind the type (top-left) | Behind the bottle (mid-right) | Low-right pool |
  |---|---|---|---|
  | 00:00 | `#0B0E13` | `#0F131A` | `#10141B` |
  | 06:00 | `#16110F` | `#2E1F18` | `#4A2C1E` (a warm dawn rake) |
  | 09:00 (Frame A) | `#1A1816` | `#2E2924` | `#3E3128` |
  | 14:00 | `#2C2F34` | `#3E4249` | `#464A50` (the room is clearly daylit, cool-neutral) |
  | 18:00 | `#1E1513` | `#3A2620` | `#56301F` |
  | 21:00 | `#0E1220` | `#141B2E` | `#18203A` (a blue hour you can see) |

  The page and fog colour follow the top-left column, so the edges still melt into the page.
  Re-measure the contrast at 14:00. `#EDEAE3` on `#2C2F34` is about 10:1, and `#A3AAB2` (the
  lead-in and lede) needs to stay at 4.5:1 or above.

**M2. The section doesn't show its walls (Frame B, both sizes).** See the section above: bright matte `Cut`, a black
`Gap`, and the loupe at the shoulder.

**M3. The steel doesn't change with the hour.** *(Strip frames 4–7)*
- **Why:** the sun window should slide warm across the steel. At 15:39 the body looks the same as at 09:00,
  apart from a small warm spot on the shoulder.
- **Fix:** make the sun-window Lightformer larger (scale [2.2, 1.4]) and brighter (×2.2 the key,
  not ×1.4), and dim the two white strips by about 25% when the sun is above 20° elevation, so
  the warm reflection dominates by day and the strips dominate at night.
- **Check:** in a 06:00 / 14:00 / 18:00 triptych, the steel should look visibly different in each.

**M4. The reflector floor is invisible.** *(Frame A desktop)*
- **Why:** the floor samples at `#120E0B` and there's no readable reflection of the bottle, so the
  "depth and reflections" Karim pointed to in Mallo are missing.
- **Fix:** `mixStrength` from 1.1 to 3, `mirror` from 0.35 to 0.6, keeping `blur` [400, 120]. Aim
  for a soft reflection of the lower third of the bottle at about 20% visibility, fading by 60 px
  below the line.

**M5. The cap label contradicts the picture.** *(Frame B, both directions)*
- **What's wrong:** "Cap shell / POWDER-COATED STEEL", but on Raw Steel the cap is visibly bare steel.
- **Fix:** route it to Gohan. Either "Cap shell / STEEL, MATCHED TO THE FINISH" or finish-aware copy.
  Bulma swaps the string.

### Would improve
- **The sun marker** is a 6 px ring floating mid-left, which reads as a stray dot. Make it a 10 px
  filled disc in `#EDEAE3` at 85% with a 1 px ring 4 px out, so it reads as intentional.
  At 15:39 the curve peak also brushes the loop; lower the curve's top band from 12% to 16% of the
  height.
- **The h1 lead-in** "The insulated steel bottle," sits about 60 px above "measured" and reads as a
  separate element. Close the visible gap to about 24 px.
- **The steel** reads as polished chrome rather than bead-blasted. Raise `Finish` roughness from 0.30 to
  0.34 after M3, but only if the highlights stay crisp. Judge it by eye.
- **Frame B's dash-dot centre line** shows through the cut opening. Fade it to 0 between the gasket and
  Datum A, so it doesn't draw over the section.

---

## D2 · "In hand": NEEDS FIXES

### Checklist
| # | Check | Result |
|---|---|---|
| 1 | Product size and base | **Pass.** 80% / 63%, standing on the stone with a long, crisp shadow |
| 2 | The steel reads as metal | **Fail on colour.** It reads as bronze or brass: the shade edge samples at `#3B1502` (rust) and the lit side at `#B29E8F`. A buyer would think it's a bronze finish. |
| 3 | Grounding | Pass. The best shadows in either direction |
| 4 | Depth | Pass. Wall falloff, the leaf dapple, and the plinth edge meeting the wall |
| 5 | Type | **Pass.** 120 / 60 px; cream on the shaded wall (`#8B3A1E`) is about 6.4:1 |
| 6 | Labels (B) | Pass on placement and arrows; fail on what they point at (the section and the pad) |
| 7 | Motion | Pass on the strip: the entrance screws the cap closed, then 1/3, 2/3 and free, with the cobalt gasket shown on release. That's a lovely beat. |
| 8 | Sketch test | Pass, comfortably |

### Must fix
**N1. Raw Steel reads as bronze.** *(Frame A both sizes, Frame B)*
- **Why:** the shade side mirrors a saturated terracotta room. Warmth is right; brass is not.
  It misstates the product's colour.
- **Fix:**
  - Change the env background from `#4E2416` to a desaturated `#3A2C26`.
  - Add a neutral dark-grey card (`#2A2B2D`, intensity 1, scale [1.5, 3]) on the right, at [2.4, 0.4, 0.8],
    so the shade edge goes charcoal.
  - Keep the warm floor bounce, but at 0.7 instead of 1.2.
- **Target:** the body's shade edge renders at about `#2E2826` (charcoal with a hint of warmth), not
  `#3B1502`, and the mid-body stays near `#857B72`.
- Check Raw Steel against Frost and Graphite before you call it done.

**N2. The section body reads as a dark rust lump.** *(Frame B, both sizes; worst at 390, where the vertical body has no
readable form)* Apply the shared section fix (bright `Cut`, black `Gap`, loupe). In D2 the loupe lies on
the stone like a print at the end of the body. Its rim is in label ink and its leader goes to the
shoulder.

**N3. The foot pad reads as a hole in the stone.** *(Frame B, both sizes)*
- **Why:** the disc samples at `#2E2011`, a flat black 140 px circle that is the heaviest shape in
  the layout and pulls the eye from the body.
- **Fix (D2 `Silicone` only):** colour `#4A4E53`, roughness 0.55, sheen 0.4 with
  `sheenColor #B8B0A8`.
- Tilt the pad 6° about its long axis, so the key catches its 2.5 mm edge as a thin bright rim and it reads as a part
  lying on the stone, not a cut-out.

**N4. The turn control contradicts itself once the cap is free.** *(`d2-kf-7`/`8`)*
- **What's wrong:** "Free in three quarter-turns" sits above "TURN THE CAP A QUARTER / or drag the cap to the left".
- **Fix:** in the free state, the button text becomes "Screw the cap back on", the hint becomes "or
  drag the cap to the right", and the counter line reads "Free". Also keep the control out of the dapple's
  sway path; it sits at the dapple's lower-left edge now. Move it 40 px down and left, or clip the gobo away from the
  control's box.

**N5. The cap label contradicts the picture.** Same as D1's M5 ("POWDER-COATED STEEL" on a bare-steel cap).

### Would improve
- **The travertine stand-in** reads as sand or sandpaper (streaky and grainy) and as a cardboard slab in
  Frame B. It's acceptable for choosing the direction, but **it must be replaced before any build ships**
  (a CC0 set, Karim's OK, Dende's licence check). Until then, halve the streak contrast and the pore
  density so it reads as quiet stone.
- **Frame B's carry loop** is so small (about 60 px) that it reads as a stray clip. Turn it so the arch faces the camera
  and lift its sleeve's sheen.
- **The kicker** "DATUM 750 · CONCEPT" repeats the nav wordmark 80 px above it. Change the kicker to
  "CONCEPT · 750 ML INSULATED STEEL" (Gohan's call).
- **Phone Frame B:** the BODY and VACUUM labels under the body read as a separate block. Once the loupe
  exists, VACUUM moves to it and only BODY stays.

---

## For Karim, after the fixes (no change to my recommendation)
I still recommend **D1**, because it keeps his story, h1, CTA and labels, but only once M1 lands. D1 at
its current near-black would lose to D2 on mood, and he'd be right to pick D2. Show both after one fix
round, at the same hour (D1 at 09:00), with the live URLs for the interactions. The twist in D2 is the
better interaction, so the "D1 with D2's twist" option should stay on the table.

---

# Look-dev review — Piccolo
## Done
- I reviewed all 8 stills, both motion strips and the key keyframes against spec 10, the 8-point checklist
  and the quality bar, and checked the material tables and `curves.ts` in the code.
- Both directions need fixes: five must-fix items each, all colour, light and material, with no rebuilds.
- I judged Bulma's section flag: it defeats Frame B in both directions. The three-part fix is above, and part
  of the cause was my own `Cut` spec.
- Neither direction reads as a sketch any more.

## Files (created / changed)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/12-piccolo-lookdev-review.md` (this file).
  No site code was touched.

## How I checked it
- I opened every PNG at full size and compared each against the spec's numbers (product fraction, base, type size).
- I sampled the rendered colours from the stills with a small PIL script (patch medians) for the cove,
  steel, wall, stone, the cut faces and the foot pad. The values are quoted inline.
- I read the per-direction material tables in `D1Scene.tsx`/`D2Scene.tsx` and the curve values in `motion/curves.ts`.

## Not verified / risks
- I didn't drive the live interactions or watch the motion in real time. I judged motion from the strips,
  the code and Bulma's fps numbers. Karim should feel the drag and the twist live.
- The D1 M1 targets are rendered-pixel targets, and they interact with the fog and tone mapping, so Bulma will need
  a couple of iterations. The contrast must be re-measured at 14:00.
- The `Gap` material may need Dende to split the faces in `build.py`.
- The loupe is a new element (a second view). It's worth its cost, but it needs a perf check on phones.

## Questions for Karim
None new. The open ones (D1/D2/mix, the cobalt gasket, the CC0 travertine download) still stand.

## Next
- **Bulma:** fix D1 M1–M4 and D2 N1–N4, including the section fix in both directions. Re-shoot the 8 stills,
  plus a D1 triptych at 06:00, 14:00 and 18:00 (`&hour=`). Hand back to me for a second look before Karim.
- **Dende (via Whis):** split the vacuum-gap faces into their own `Gap` material if Bulma can't select them.
- **Gohan (via Whis):** the cap-shell material line (M5/N5) and the D2 kicker.
