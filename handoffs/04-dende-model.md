# Datum 750 model — Dende

## Done
I built the Datum 750 in Blender 5.3. It has six named parts on one vertical axis plus `Body_Section`, role-named materials, AO baked into a colour attribute called `AO` on every mesh, and one `Explode` action. The model is in metres, exports Y-up, and the **base of the foot pad sits exactly at the origin** (Datum A). It is 265.0 mm tall overall, the body is 75.0 mm in diameter and the cap is 54.0 mm (55.4 mm across the ribs). The shoulder curve comes straight from the sketch's body path. Edge bevels are 0.5–1.0 mm, with 45° chamfers on the neck and plug.

**How it was built:** the Blender MCP couldn't connect because Blender wasn't running (no process). So nothing of Karim's was open, and nothing could be overwritten. I built the model headless with the Blender 5.3 CLI from a fresh empty file (`--factory-startup`, `read_factory_settings(use_empty=True)`). The build is a script, so it can be reproduced and edited (`model/scripts/build.py`). I saved only to `model/datum-750.blend`.

### Parts (node names in the GLB, top to bottom)
| Part | What it is | Material(s) | Tris | Assembled Z (mm) |
|---|---|---|---|---|
| `Carry_Loop_Group` (empty) → `Carry_Loop` + `Carry_Loop_Sleeve` | 3 mm steel wire bail whose legs drop into a round boss on the cap, with a 5.2 mm silicone sleeve over the arch. **Two meshes under one empty** (I chose this over one mesh with two materials, so the sleeve can be labelled or tinted on its own). | `Steel_Raw` / `Silicone` | 696 + 496 | 243.0–265.0 |
| `Cap_Shell` | Steel cup (outer radius 27 mm) with 35 vertical grip ribs at a 10° pitch, a round top boss, and **one rib left out at the front as a turn index**. Assembled, the gap faces the camera (−Y). After each quarter-turn it moves to the right edge, then the back, then the left edge, so the three turns read even in a still. Ribs repeat every 90°, so the gap is the only thing that changes. | `Finish` | 2,916 | 199.0–245.0 |
| `Plug` | PP insulated plug: a skirt with an internal thread that screws onto the neck, and a stopper that goes into the bore. | `Plug` | 3,076 | 196.0–240.0 |
| `Gasket` | Flat silicone ring (radius 19.8–23.0 mm, 2.5 mm tall) that sits on the neck lip. | `Gasket` (`#B4281F`) | 1,536 | 212.0–214.5 |
| `Body` | One welded part. The outer wall and inner wall close together at the shoulder into a solid neck with a 2.25-turn external thread (3.2 mm pitch). Inside is a closed vacuum gap, modelled as a real internal void. | `Finish` (outer skin) + `Steel_Raw` (neck, thread, bore, inner wall, gap) | 22,212 | 2.5–212.0 |
| `Body_Section` | Same body, half section A–A. The **front-right quarter is removed** (x>0, y<0), as in the sketch: the left half shows the outside and the right half shows the cut, with the cut faces in the y=0 plane facing the front camera. Cut faces use `Cut`. You can read the outer wall, gap, inner wall, double base and solid neck with the cut thread. | `Finish`, `Steel_Raw`, `Cut` | 17,019 | 2.5–212.0 |
| `Foot_Pad` | Silicone disc, radius 33 mm, 2.5 mm thick; its underside is the origin. | `Silicone` | 1,536 | 0.0–2.5 |

**Hierarchy:** `Datum_750` (root empty) contains `Foot_Pad`, `Body`, `Body_Section`, `Gasket`, `Plug`, `Cap_Shell` and `Carry_Loop_Group` (which holds `Carry_Loop` and `Carry_Loop_Sleeve`). Every origin sits at the base point on the axis, so lift is translation on Y and turning is rotation about Y through the centre line.

**Triangle count:** 32,468 for the assembled set without `Body_Section`, and 49,487 in the GLB including `Body_Section`. The vacuum gap and the cavity account for about 40% of `Body`. If Bulma needs it lighter, I can drop the body from 96 to 64 radial segments (about −30%).

**`Body_Section` visibility:** it is a **sibling of `Body`, exported visible, with the glTF extra `hidden_by_default: true`**. On load, the site should set `Body_Section.visible = false` and swap the two on the drawing sheet. It carries the same explode keys as `Body`, so the swap works at any point in the animation. glTF has no portable "hidden" flag, so I used the extra.

**Wall and gap exaggeration:** both walls are 1.0 mm and the gap is 3.0 mm, the same in `Body` and `Body_Section`, so the outer surface doesn't jump when they swap. Production values are around 0.5–0.6 mm walls and a 1.5–2 mm gap, so the walls are about 1.8× and the gap about 1.5–2× real. This is for legibility at 0.75 drawing scale (at the sketch's ~1.6 px/mm, the gap is about 5 px and each wall about 1.6 px). As a side effect, the modelled inner volume is about 0.58 L, not 750 ml. That doesn't show on screen, but nobody should measure the model for the capacity claim.

### Materials (named by role; colours are sRGB hex)
- `Finish`: `#A7AEB4` Raw Steel, satin (metallic 0.15, roughness 0.42). Used on the body outer skin and the whole cap shell, ribs and boss included. This is the one the site tints.
- `Steel_Raw`: `#C4C9CD`, metallic 1.0, roughness 0.30. Used on the neck, thread, bore, inner wall, gap surfaces and wire.
- `Plug`: `#3B4148`, roughness 0.62.
- `Gasket`: `#B4281F` recorder red, roughness 0.55.
- `Silicone`: `#2E3338` graphite, roughness 0.72. Used on the sleeve and foot pad.
- `Cut`: `#CFC7B6`, roughness 1.0, flat-shaded. Used only on the section cut faces, for the site to restyle (for example ink on blue).
- **AO:** baked with Cycles into the colour attribute `AO` (byte, face corner) on every mesh. It is exported as `COLOR_0`. Each part was baked **on its own** (self-occlusion only, 30 mm distance), so separated parts don't carry dark patches from neighbours they've left. The fully enclosed vacuum gap bakes nearly black, which helps the gap read as empty in the section. The site needs `vertexColors: true` (or AO multiplied in a shader) to use it.

### Teardown animation: `Explode`
- One glTF animation, **`Explode`**, lasting **4.0 s**: 97 frames at 24 fps, sliding to start at 0. Frame 1 (t = 0) is assembled and frame 97 (t = 4.0) is fully exploded. All keys are **linear**, so the site applies its own hard-stop ease per step.
- Moves are straight up only (Blender Z, which is glTF Y). The only rotation is on `Cap_Shell` and `Plug`: 270° about Y in three indexed steps of +90° (counter-clockwise from above, the unscrew direction). The loop doesn't rotate, and because the cap boss is round, the cap turns under the loop without showing a mismatch.
- **Step timing:** 8 steps of 12 frames each, with 8 frames of movement and 4 of hold, matching the 240 ms + 120 ms tick ratio. Step *k* (0–7) moves during t = [0.5k, 0.5k + 0.333] s and holds until 0.5(k+1) s. The site can map each indexed step onto its own clock.
  | Step | t (s) | What moves |
  |---|---|---|
  | 0–2 | 0.0–1.5 | Cap_Shell + Plug turn 1, 2, 3 (0→90→180→270°) |
  | 3 | 1.5–2.0 | Carry_Loop_Group lifts |
  | 4 | 2.0–2.5 | Cap_Shell lifts |
  | 5 | 2.5–3.0 | Plug lifts |
  | 6 | 3.0–3.5 | Gasket lifts |
  | 7 | 3.5–4.0 | Body (+ Body_Section) lifts |
- **Per-part offsets at the last frame** (mm, +Y). The gap between neighbouring parts' bounding boxes is an even **14 mm**:
  | Part | Offset | Exploded Y range (mm) | Label anchor (centre) |
  |---|---|---|---|
  | Foot_Pad | 0 (stays on Datum A) | 0.0–2.5 | 1.3 |
  | Body / Body_Section | 14.0 | 16.5–226.0 | 121 |
  | Gasket | 28.0 | 240.0–242.5 | 241 |
  | Plug | 60.5 | 256.5–300.5 | 279 (head at 284) |
  | Cap_Shell | 115.5 | 314.5–360.5 | 338 |
  | Carry_Loop_Group | 131.5 | 374.5–396.5 | 386 |
- The exploded stack is 396.5 mm, 1.50× the assembled height. At 0.75 of the hero scale it is 1.12× the hero bottle's on-screen height. That is about the same as the sketch's own exploded stack (392 mm), so it fits the sketch's frame with the base on the datum. Label centres are at least 38 mm apart along the upper stack (about 57 px at the sketch's 1.5 px/mm). Everything sits within ±37.5 mm of the axis, so the space beside the stack is free for leaders and labels.
- One difference from the sketch: the sketch moved the foot pad **down** (−14). Whis's brief says straight up only, so the pad stays on the datum and the body lifts off it.

### Exports
- Raw: `model/datum-750.raw.glb`, **1.46 MB (1,464,072 bytes)**. Exported with the pipeline settings (GLB, apply modifiers, Y-up, no cameras or lights, vertex colour by name `AO`, extras on, force sampling). One change: `export_animation_mode='ACTIONS'` with `export_merge_animation='ACTION'`. With the pipeline's `SCENE` mode, Blender 5.3 wrote six per-object animations. ACTIONS mode merges the slotted action into one `Explode`.
- Compressed: `model/datum-750.glb`, **337 KB (336,932 bytes)**, well under 1 MB. I used the existing `C:/Users/ASUS/concept-site/site/node_modules/.bin/gltf-transform` with the concept-site `model` script's flags, my own paths, and one change, `--simplify false`:
  `gltf-transform optimize datum-750.raw.glb datum-750.glb --compress meshopt --texture-compress webp --simplify false --palette false --join false --flatten false --instance false --texture-size 1024`
  With the script's `--simplify-error 0.0002`, the file was 299 KB, but simplify put small spikes into the neck thread and bore (I could see them in a render of the re-imported GLB). The 38 KB saving wasn't worth it.

## Files (created / changed)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/datum-750.blend` (saved with Body_Section hidden, frame 1)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/datum-750.raw.glb`
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/datum-750.glb`
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/scripts/build.py`: rebuilds the whole model, bakes AO, saves and exports the raw GLB (`blender -b --factory-startup --python build.py`)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/scripts/render.py`: preview renders (EEVEE, paper background), doesn't save the .blend
- `C:/Users/ASUS/karims-studio/projects/water-bottle/model/scripts/verify_glb.py`: re-imports a GLB and prints parts, tris, AO attribute and animation samples
- Renders in `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/renders/`, all real EEVEE renders on `#F2EEE4`:
  - `01-front-assembled.png`: front elevation, orthographic, assembled
  - `02-front-exploded.png`: front elevation, orthographic, exploded (last frame)
  - `03-front-section-exploded.png`: front elevation with `Body_Section`, exploded (the state the drawing sheet shows)
  - `03b-section-detail-shoulder.png` (extra): close-up of the section at the shoulder and neck, showing the two walls, the gap closing into the solid neck, and the cut thread
  - `04-three-quarter-assembled.png`: three-quarter perspective, assembled
  - `05-finishes.png`: Raw Steel, Graphite, Frost and Layout Blue side by side (the Finish material retinted; cap and body change together)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/04-dende-model.md` (this report)

## How I checked it
- Printed every part's world Z range and triangle count after the build. The base is at 0.00 and the top at 264.97 mm.
- Read the raw GLB's JSON: one animation `Explode`, 0–4 s, 97 samples. It has channels for all seven animated nodes, the `hidden_by_default` extra on `Body_Section`, six materials with the brief's names, and `COLOR_0` on every mesh.
- Re-imported **the compressed GLB** into a clean Blender. All parts and the hierarchy are present and the `Explode` action plays. Sampled positions: the loop lifts linearly (16.4 mm at 1/8 of its step), and the last-frame offsets are 14.0 / 28.0 / 60.49 / 115.48 / 131.47 mm with cap and plug at 270°. I rendered the section from the compressed file to check that meshopt or quantisation didn't break the walls or thread.
- Looked at every render, plus close-ups of the section at the shoulder and the base and an exploded three-quarter view (scratch only). They confirm the gap is a closed void, the walls are even, the base is double, and nothing interpenetrates when exploded.

## Not verified / risks
- **Not seen in three.js or a browser.** Bulma should check the meshopt and quantisation decode, the `Explode` scrub, and the AO colour attribute in the real renderer.
- **Node structure after compression:** quantisation moved each animated part's mesh into a child node. So `Body`, `Cap_Shell`, `Plug`, `Gasket`, `Foot_Pad` and `Body_Section` are animated **groups with a mesh child**. In Blender the child imports as e.g. `Body.001`; in three.js it may share the name. Get parts with `getObjectByName('Body')` and tint by traversing its children's materials, or simply tint the shared `Finish` material, which is one material for body and cap.
- The **cut faces read only faintly on paper** in `03-front-section-exploded.png` (light `Cut` on light paper, as asked). They read clearly on a dark ground (checked in a dark-background render) and in the close-up. On the blue sheet, the site should restyle `Cut` (for example ink `#F2EEE4`, unlit) and could render the gap surfaces dark.
- The **gasket is 2.5 mm tall**, so in front elevation it is a thin red line, about 4 px at the drawing scale. That's honest to the part, but the leader arrow needs to land precisely. If Karim wants it more visible, I can make it a taller lip seal (for example 5 mm) without changing the other offsets.
- The cap's single missing rib (the turn index) is my addition, to make the quarter-turns readable in a still. It's easy to remove.
- The `Finish` metallic value (0.15) is a guess at a satin powder coat. Frost may look slightly chalky and Graphite slightly glossy; Bulma can tune roughness per finish.
- Renders don't use the AO attribute; it is for the real-time site.

## Questions for Karim (if any)
1. Is the cap's turn index (one rib left out, facing front when assembled) welcome, or should the rib ring be uniform?
2. Is the gasket fine at its true 2.5 mm height on the drawing sheet, or should it be thicker so its red reads?

## Next (who should pick this up, and what they need to know)
- **Bulma (after checkpoint 2):** copy `model/datum-750.glb` to `site/public/models/datum-750.glb`; the raw file stays out of `public/`. On load: hide `Body_Section` (its extra `hidden_by_default` marks it), take the `Explode` clip (4.0 s) and scrub per step using the table above (step *k* moves during 0.5k → 0.5k+0.333 s). Apply the hard-stop ease to the time within each step, since the keys are linear. Tint only `Finish`, and keep sheet 2 at Raw Steel `#A7AEB4`. Restyle `Cut` for the blue sheet. Label anchors are in the offsets table; all parts stay within ±37.5 mm of the axis.
- **Whis:** the Blender MCP wasn't connected (Blender was closed), so I worked headless. Karim's Blender was never touched. To inspect the model live, open `model/datum-750.blend`.
