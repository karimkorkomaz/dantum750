# Datum 750 model, checkpoint-2 fixes — Dende

## Done
I made all five of Karim's fixes in `model/scripts/build.py`, so the model is still one rebuildable script. I rebuilt it headless with the Blender 5.3 CLI (`--factory-startup`, fresh empty file), as before. Karim's Blender was open over the MCP this time. I only read its status and never sent it any code or touched its open file.

Part names, material names, hierarchy, the hidden-by-default `Body_Section` (glTF extra `hidden_by_default: true`), the base at the origin, Y-up export, and the one linear `Explode` action (4.0 s, 97 frames, 8 steps of 8 move + 4 hold frames: three quarter-turns of cap and plug, then lifts, straight up only) are **unchanged**.

### 1. Cap proportions
- **Lower:** the cap is 39.0 mm tall (was 46.0, −15.2%). The plug head is shorter to match: the plug is 37.0 mm overall (was 44.0).
- **Narrower:** the cap's outer diameter is 51.6 mm, 53.0 mm across the ribs (was 54.0 / 55.4, −4.4%). Against the new 80 mm body it is 0.65 of the body width (was 0.72), so it no longer reads chunky. The plug's outer diameter is 48.8 mm (was 50.0) and the skirt bore is 46.6 mm. Thread clearances are kept: 0.4 mm to the neck thread crest and 0.5 mm to the neck.
- **Kept:** 35 grip ribs at a 10° pitch (now 26 mm long, with 5 mm margins), and the **missing-rib turn marker still faces front (−Y)** when assembled.

### 2. AO noise: cause and fix
There were two separate things.
- **What showed in `05-finishes.png` wasn't the AO.** The preview renders never read the `AO` attribute. The speckled patches were **a cast shadow from the neighbouring bottle**: the four finishes stood side by side and the rim light comes from the right. At only 64 EEVEE samples, that soft shadow's edge was grainy. Graphite hid it, and Layout Blue has no neighbour on its right. I proved it with crops: shadows off removed the patch, and 512 samples smoothed the grain but left the patch. **Fix (render only):** `render.py` now renders each finish on its own at 128 samples and composites the four columns, so no bottle shadows another.
- **The shipped `AO` attribute did have real grain**, most visibly on the body shoulder and the loop sleeve. **Cause:** Cycles **adaptive sampling** (on by default) stopped the bake early, well short of the 256 samples I'd set, so every face corner kept its own noise. **Fix:** bake samples raised to 2048, adaptive sampling and denoising off, then a light corner-domain smoothing pass. The pass averages corners that share a vertex on one smooth surface, then runs 4 distance-weighted passes along the face edges. Sharp creases keep their own values (rib sides, lips, letter walls).
- **A problem I created and fixed along the way:** the engraving boolean cut the body's 178 mm-tall single quad row into full-height slivers. The darker AO at the letter edges then streaked up the whole body. I added profile rings just above and below the mark band, so the boolean only cuts short faces.
- **Before/after numbers** (spread of `AO` within rings that should be uniform, mark band excluded):
  | Part | Worst ring spread, before → after | Average ring spread, before → after |
  |---|---|---|
  | Body | 0.061 → 0.009 | 0.021 → 0.001 |
  | Gasket | 0.078 → 0.044 | 0.035 → 0.009 |
  | Foot_Pad | 0.009 → 0.000 | |

  0.009 is about two 8-bit levels. The Gasket's remaining worst case is where the top and side faces meet at one vertex, which is a real crease rather than noise.
- **Visual proof:** `handoffs/renders/ao-check-before-after.png` shows the attribute itself drawn as flat emission and contrast-stretched 0.85–1.0. Before shows mottling on the shoulder; after is smooth. `05-finishes.png` is re-rendered with no patches.

### 3. Engraved mark
- **"DATUM 750"**, **engraved 0.3 mm deep**. Cap height 4.5 mm, baseline 9.0 mm above the datum (6.5 mm above the body's bottom edge), centred on the front (−Y), 35.2 mm wide with slightly open tracking (1.12).
- **Font:** DejaVu Sans Mono, the monospace font bundled with Blender (free licence). It's close to Plex Mono in build; Plex isn't installed as a TTF on this machine.
- **How it's built:** the text is wrapped onto the cylinder so the depth stays even, and cut with an exact boolean **into `Body` before the section copy, so it's part of both `Body` and `Body_Section`**. There is no separate `Mark` mesh. The engraving's floor and walls use **`Steel_Raw`**, reading as laser-etched through the coat to the steel, so the mark stays steel on every finish. The edges round the letters are marked sharp, and the cylinder and engraving floor carry radial custom normals, so the re-cut facets shade exactly like the untouched wall. No halos are visible in `06-mark-detail.png`. The mesh is manifold (0 non-manifold edges).
- **Reads the right way round** from the front camera (`01`, `06`).
- **In section**, the cut takes the front-right quarter, so `Body_Section` shows only "DATU…", as a real section would. See the questions below.

### 4. Honest capacity
The walls and gap are still exaggerated (1.0 mm walls and a 3.0 mm gap, as before). I made the body wider and taller and solved the straight-wall height in the script for the target volume.

- **Outer body diameter:** 80.0 mm (was 75.0).
- **Body:** 2.5–228.7 mm. The straight wall runs to 181.5 mm, the shoulder to 214.7 mm and the neck top to 228.7 mm. The shoulder keeps the sketch's curve, scaled in height with the radius step.
- **Overall height:** 274.6 mm, base to the top of the loop sleeve (was 265.0).
- **Inner volume, measured** two ways (the analytic sum of the profile revolved at 96 segments, and `bmesh.calc_volume` on a closed cavity mesh), which agree to 0.1 ml:
  - **752.0 ml with the plug in** (cavity below the stopper face at 212.7 mm)
  - **771.1 ml to the brim** (neck top)

  Both are within the 740–780 ml window, so "750 ml" is honest.
- **Proportions:** height to diameter is 3.43 (was 3.53), calm and in line with real 750 ml bottles. The foot pad grew to 71 mm diameter, keeping its 4.5 mm inset.

### 5. Gasket
3.5 mm tall (228.7–232.2 mm), was 2.5 mm. The plug head now sits on it.

### Explode offsets (recomputed; even 14 mm gaps between bounding boxes)
| Part | Assembled Y (mm) | Offset at end (+Y) | Exploded Y (mm) | Label anchor (centre, exploded) |
|---|---|---|---|---|
| Foot_Pad | 0.0–2.5 | 0 (stays on Datum A) | 0.0–2.5 | 1.3 |
| Body / Body_Section | 2.5–228.7 | 14.0 | 16.5–242.7 | 129.6 |
| Gasket | 228.7–232.2 | 28.0 | 256.7–260.2 | 258.4 |
| Plug | 212.7–249.7 | 61.5 | 274.2–311.2 | 292.7 |
| Cap_Shell | 215.7–254.7 | 109.5 | 325.2–364.2 | 344.7 |
| Carry_Loop_Group | 252.7–274.6 | 125.5 | 378.2–400.1 | 389.2 |

- **Fit:** the exploded stack is 400.1 mm, 1.46× the assembled height (was 1.50×). At 0.75 of the hero scale that is 1.09× the hero bottle's on-screen height (was 1.12×), so it fits the square-on frame slightly more easily than before.
- **Clearance beside the stack:** everything stays within ±40 mm of the axis (the body is the widest part).
- **Label spacing:** the closest label centres are gasket to plug, 34.3 mm apart (was 38 mm), about 51 px at 1.5 px/mm.

## Files (created / changed)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/scripts/build.py`: parametric body with the volume solve and mesh cross-check, cap/plug/gasket/loop placed relative to the neck top, engraved mark, recomputed offsets, AO bake fix and smoothing
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/scripts/render.py`: framing follows the model, per-finish compositing for `05`, new `06` view
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/datum-750.blend` (saved with Body_Section hidden, frame 1)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/datum-750.raw.glb`: **1.96 MB (1,962,184 bytes)**, was 1.46 MB. The increase comes from the custom normals (more split vertices) and the mark.
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/datum-750.glb`: **359 KB (358,596 bytes)**. Same gltf-transform command as before (meshopt, `--simplify false`, the rest unchanged).
- Re-rendered and overwritten in `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/renders/`: `01-front-assembled.png`, `02-front-exploded.png`, `03-front-section-exploded.png`, `03b-section-detail-shoulder.png`, `04-three-quarter-assembled.png`, `05-finishes.png`
- New in the same folder: `06-mark-detail.png` (60 × 30 mm close-up of the mark, front, orthographic) and `ao-check-before-after.png` (an extra, as proof for fix 2)
- This report: `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/06-dende-model-fixes.md`
- I didn't write anything into `site/`.

**Triangles:** 34,380 assembled without `Body_Section` (was 32,468); 52,614 in the GLB including `Body_Section` (18,234).
| Body | Cap_Shell | Plug | Gasket | Foot_Pad | Carry_Loop | Carry_Loop_Sleeve |
|---|---|---|---|---|---|---|
| 24,124 | 2,916 | 3,076 | 1,536 | 1,536 | 696 | 496 |

## How I checked it
- **Build output:** volume solve plus mesh cross-check (752.0 / 771.1 ml), the Z range of every part, and stack and offsets as in the table.
- **AO before/after:** measured with a ring-spread script on the old and new `.blend`, and drawn as a stretched emission render.
- **Compressed GLB re-imported** into a clean Blender:
  - parts and hierarchy are as before
  - one action, `Explode`
  - last-frame offsets are 14.0 / 28.0 / 61.49 / 109.5 / 125.49 mm
  - cap and plug end at 270°
  - the loop lifts linearly
- **GLB JSON** (raw and compressed):
  - one animation, `Explode`, with 21 channels
  - the same six material names
  - `COLOR_0` on every primitive
  - `hidden_by_default` on `Body_Section`
- **Looked at every render.** I also zoomed in on the "D" of the mark. The light sliver there is the metallic counter wall reflecting light, not a defect.

## Not verified / risks
- **Not seen in three.js or a browser.** The custom normals and the meshopt-decoded `COLOR_0` should be checked in the real renderer.
- **The mark's legibility depends on the lighting.** Its floor is the shiny `Steel_Raw` (metallic 1.0, roughness 0.30), so on Raw Steel it can drop out where the floor reflects something the same tone as the coat. In `05-finishes.png` the "5" on the Raw Steel bottle nearly disappears; it reads fine in `01`, `04` and `06`, and on Graphite and Layout Blue. Fix if wanted: give the engraving its own matte material (for example `Mark`, roughness 0.6). That adds a seventh material, which I didn't do without asking.
- **The AO attribute now has dark letters** (min ~0.55 in the engraving). On the web that helps the mark read; it's intended.
- **Wall and gap are still exaggerated.** The capacity is honest *for this model*; a production bottle with thinner walls would hold more at this size.

## Questions for Karim (if any)
1. In the section view (`Body_Section`, sheet 2), the half-section cuts the mark to "DATU…", as a real section would. Keep it that way, or move the mark so it survives the cut (for example ending at the centre line, slightly left of front)?
2. Should the engraving be matte (a new `Mark` material) so it reads more evenly on Raw Steel, or stay raw steel, honest to laser-etching?

## Next (who should pick this up, and what they need to know)
- **Whis:** copy `model/datum-750.glb` to `site/public/models/datum-750.glb`.
- **Bulma, what's unchanged:**
  - names: `Datum_750`, `Foot_Pad`, `Body`, `Body_Section`, `Gasket`, `Plug`, `Cap_Shell`, `Carry_Loop_Group` > `Carry_Loop`, `Carry_Loop_Sleeve`
  - materials: `Finish`, `Steel_Raw`, `Plug`, `Gasket`, `Silicone`, `Cut`
  - `Explode`: 4.0 s, step *k* moves during 0.5k → 0.5k+0.333 s
  - the mesh-child-under-animated-node structure after compression
- **Bulma, what's changed:**
  - **The model is bigger:** 274.6 mm tall (was 265.0) and 80 mm wide (was 75). Any framing or scale constants based on 265 mm or 75 mm need updating.
  - **The exploded stack is 400.1 mm.** Use the new label anchors from the offsets table.
  - **The mark:** it's in `Body` and `Body_Section` as `Steel_Raw` faces, so tinting `Finish` leaves it steel on every finish.
  - **Normals:** the GLB now carries custom normals. Don't call `computeVertexNormals()` on `Body` or `Body_Section`, or the facets around the mark will show.

## Mark material (follow-up, Karim's answers)
- **Section cut:** kept as it is. `Body_Section` shows "DATU…", as Karim decided.
- **New material `Mark`** on the engraving's floor and walls, in both `Body` and `Body_Section` (552 and 267 faces). Before this, those faces used `Steel_Raw`.
  - Base colour `#7D8288` (sRGB), metallic 0.50, roughness 0.62. That's a low-gloss, laser-etched steel.
  - In the GLB, `pbrMetallicRoughness` is `baseColorFactor [0.205, 0.223, 0.246, 1]` (linear), `metallicFactor 0.5`, `roughnessFactor 0.62`.
  - The mid tone is deliberate. My first try, a darker `#5E6369` (metallic 0.55, roughness 0.68), read well on Raw Steel and Frost but disappeared on Graphite and Layout Blue. `#7D8288` is darker than the light coats and lighter than the dark ones, like a real etch through a coat.
- **Checked:**
  - `05-finishes.png`: the full "DATUM 750" reads on all four finishes at about the same quiet strength, including the "5" on Raw Steel that used to drop out.
  - `06-mark-detail.png`: clean, even letters.
  - `01`, `02`, `03`, `03b` and `04` are re-rendered too, so the set matches.
- **Unchanged:**
  - geometry, names, offsets, the `Explode` action (one animation, 21 channels; at the last frame Body 14.0 / Gasket 28.0 / Plug 61.5 / Cap 109.5 / Loop 125.5 mm, with cap and plug at 270°)
  - custom normals, `COLOR_0` and the `hidden_by_default` extra
  - triangles: 34,380 assembled, 52,614 with `Body_Section`
- **Files:** `model/datum-750.raw.glb` is 1.96 MB (1,964,208 bytes) and `model/datum-750.glb` is 362 KB (361,500 bytes), with the same gltf-transform command. I re-imported the compressed file and checked it. There are now seven materials: `Finish`, `Steel_Raw`, `Mark`, `Cut`, `Silicone`, `Gasket`, `Plug`.
- **For Bulma:** tint only `Finish` per finish and **leave `Mark` alone**. It's the same etched steel on every finish. Don't merge it into `Steel_Raw` or `Finish` in any material override pass.

## Gap material (follow-up, Piccolo's lookdev review M2)
- **New material `Gap`, in `Body_Section` only:** `#0A0B0D`, metallic 0, roughness 1.
  - In the GLB: `baseColorFactor [0.0030, 0.0033, 0.0040, 1]`, `metallicFactor 0`. Roughness is left at the glTF default of 1.
  - It covers the **2,993 faces that line the vacuum void**: the inner face of the outer wall, the outer face of the inner wall, and the void's rounded closed ends at the base and shoulder.
  - **How they're found:** `build.py` tags the gap faces when it revolves them, carries the tag through both booleans, and deletes it before export. The tag doesn't ship.
- **`Body` is unchanged.** Its gap faces stay `Steel_Raw`; you can't see them from outside. The bore and the inner surface where the water sits stay reflective `Steel_Raw` in both meshes.
- **`Cut` check:** all `Cut` faces lie on the two section planes (y = 0 with x > 0, and x = 0 with y < 0), so the material covers only the wall cross-sections. Four of them are zero-area slivers where the cut crosses the neck thread ends; they're on the plane but have no defined normal. They're invisible, so I left the geometry alone.
- **Will the gap read on screen?**
  - **Gap:** a constant 3.0 mm all the way up the body, until it rounds closed into the solid neck at the shoulder. At full view that's about 7 px on desktop (2.4 px/mm) and 4.8 px on phones (1.6 px/mm), so it reads as a black slot.
  - **Walls:** 1.0 mm each, about 2.4 px on desktop and 1.6 px on phones. They're the weak part at full view, so the two bright rims are likely to blur on phones.
  - **The shoulder:** where the slot rounds off and closes, the closure is too small to read at full view. That's exactly what the 7× loupe is for (about 17 px/mm at 2.4 px/mm).
  - I haven't changed any wall or gap dimensions.
- **Render:** `handoffs/renders/07-section-gap.png` is a close-up of the shoulder, exploded, on `#121417`. It uses Piccolo's `Cut` styling for preview only: `#ECE7DD`, roughness 0.45, metallic 0, emission 0.18. The `Cut` stored in the GLB is still `#CFC7B6`, roughness 1, so the site sets Piccolo's values. The two walls read as bright lines with a black slot between them, closing into the solid neck. The render script is `model/scripts/render_gap.py`.
- **Unchanged:**
  - names, offsets, the `Explode` action (one animation, 21 channels; last frame Body 14.0 / Gasket 28.0 / Plug 61.5 / Cap 109.5 / Loop 125.5 mm, with cap and plug at 270°)
  - normals, `COLOR_0`, `Mark`, `hidden_by_default`
  - triangles: 34,380 assembled; `Body_Section` 18,234
- **Files:** `model/datum-750.raw.glb` is 1.97 MB (1,965,296 bytes) and `model/datum-750.glb` is 363 KB (363,048 bytes). I re-imported the compressed file and checked it. There are now eight materials: `Finish`, `Steel_Raw`, `Mark`, `Cut`, `Gap`, `Silicone`, `Gasket`, `Plug`.
- **For Bulma:**
  - Style `Gap` as "nothing": `#0A0B0D`, metalness 0, roughness 1, `envMapIntensity 0`.
  - Style `Cut` per Piccolo (bright, matte, slightly emissive).
  - Tint only `Finish`; leave `Mark`, `Gap` and `Cut` alone.
