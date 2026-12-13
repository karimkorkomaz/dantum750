# Look-dev spec: Datum 750, two directions — Piccolo

Karim, on the first build: "honestly? it looks ugly. it looks like a literal sketch!" He said all of it hurt.
He's right. We built the sketch's rules, not its idea. This spec keeps the ideas worth keeping and
asks for full craft everywhere else. Bulma builds four frames per direction in the real engine (hero
and teardown, each at 1440×900 and 390×664), plus a short motion test. Karim chooses from the frames.

## What failed, so we don't repeat it
| Rejected build | Why it read as a diagram | Rule now |
|---|---|---|
| Orthographic, square-on camera | No depth, no perspective, no reflections moving across the form | Perspective camera only. The product is never at 0° yaw in a hero. |
| Bottle about 30% of the viewport height | The product wasn't the hero; the paper was | The product is 63–80% of the viewport height in every hero frame |
| Flat lighting from RoomEnvironment at 0.6 | The steel read as grey plastic | A built studio: strip lights, dark gaps between them, a key with real shadows |
| `Finish` at metallic 0.15 | Raw steel looked like painted plastic | Raw Steel is metal (metalness 1). Coats get a clearcoat. |
| Chart paper, rules, title blocks, sheet borders | Every surface said "document" | No paper, no grids, no title blocks, no frames. At most one drawn line, used as a lit object. |
| Type at 56–60 px, mono at 11 px everywhere | Nothing commanded the page | h1 at 184 px (D1) or 120 px (D2) on desktop. Mono only for labels and readings. |
| Linear moves and 240 ms hard stops | Read as mechanical, not weighty | Named eased curves and damped physics. Nothing in the scene moves at a constant rate except time itself. |
| A still product with nothing to touch | Felt dead | At least one direct interaction, plus an idle life |

Mallo's signatures stay off-limits (past-projects.md): no giant wordmark behind the product, no brush
stroke, no drop with squash and bounce, no 45° explode with dolly-in and ±25° sway, no off-white or
violet, pink or lime, no Bricolage or DM Mono, no ticket. We match its craft, not its look.

## Common to both directions (engine baseline)
- **Renderer:** `NeutralToneMapping` (it keeps the red and the terracotta true), sRGB output, `antialias: true`.
  DPR is [1, 2] on desktop and [1, 1.5] on coarse pointers. `frameloop="always"` during motion,
  `demand` when idle is fine as long as the idle life still ticks.
- **Model:** `site/public/models/datum-750.glb` (Dende, 06). Don't call `computeVertexNormals()` on `Body`
  or `Body_Section`. Multiply the `AO` colour attribute into the diffuse at strength 0.85 (via
  `vertexColors` or an `onBeforeCompile` multiply). Leave `Mark` alone in every material pass.
  Switch the materials to `MeshPhysicalMaterial` so clearcoat and sheen are available.
- **Framing helper:** write one `frameProduct({ heightFrac, baseY, axisX })` that sets the camera distance from
  the vertical FOV and uses `camera.setViewOffset` (a lens shift) to place the axis and base on screen.
  Both directions specify their frames in those terms, so the frames survive any viewport size.
  Distance for a target height fraction *f* of an object of height *h*: `d = h / (2·tan(fov/2)·f)`.
- **Scroll:** Lenis (already installed), `lerp: 0.09`. Never drive a pose straight from scroll. Damp
  progress first with `THREE.MathUtils.damp(current, target, λ, dt)`, where λ is given per direction.
- **Film grain:** one static noise tile (128 px, generated once on a canvas) as a fixed overlay at
  3% opacity with `mix-blend-mode: overlay`. This makes it photographic, not a filter. It's off in forced-colours mode.
- **No spinners.** Each direction's entrance is its loader. After 3 s without the model, show
  `LOADING NN%` in the readings slot and hide it the moment the product appears.
- **Reduced motion:** final poses, cross-fades of 300 ms or less, no idle life, and interactions still
  work but without inertia.
- **Phones (coarse pointer or width below 768):** shadow maps at 1024, environment resolution 256,
  no reflector floor, and contact shadows kept.
- **What Bulma delivers for review:** a look-dev route (`/lookdev.html?dir=1|2&frame=a|b`), eight
  screenshots in `handoffs/lookdev/` named `d<1|2>-<a|b>-<1440|390>.png`, plus a 6–10 s screen
  recording or a 6-keyframe strip per direction showing the entrance and the interaction. Take the
  screenshots with a real GPU, not SwiftShader.

---

# Direction 1 · "Datum, premium"

**Character:** steady, exact, unhurried; quietly expensive. **Audience:** people who fill it at
7 am and expect it unchanged at 7 pm. **Feeling to leave with:** *the day moves, it doesn't.*

**Idea:** the bottle stands still on a dark, lit stage while the whole day passes around it. Light
moves across the steel, the shadow swings round the base, and the room goes from night to dawn to
noon to dusk. One red line on the floor never moves. That line is the water, and it is Datum A, the
line everything is measured from. The chart survives as three restrained, lit layers: the red line
(a physical line on the floor), the day curve (a faint dotted arc on the backdrop, which the
sun marker travels along), and the hour rail (the UI you drag).

**Rule of the direction:** *everything moves except the bottle. The bottle only moves when you move it.*

## Frame A · hero (first screen after the entrance, held at 09:00)

### Camera
| | 1440×900 | 390×664 |
|---|---|---|
| Type | Perspective, `fov` 22° vertical (about a 62 mm lens, so no distortion) | same |
| Height and pitch | **Level** (pitch 0), so the verticals stay perfectly parallel like a shift-lens product shot; eye at the bottle's mid-height, 0.137 m | level, eye at 0.137 m |
| Distance | ≈ 0.95 m (bottle at 74% of the viewport height) | ≈ 1.25 m (57%) |
| Placement (lens shift) | axis at x = 62%; base on the line at y = 780 px; loop top ≈ 114 px | axis at x = 50%; base on the line at y = 440 px; loop top ≈ 64 px |
| Product yaw | −28°: the loop arch reads in three-quarter, the engraving sits front-left, and the rib-gap turn marker is visible | same |

The bottle is never cropped. On screen it's about 666 px tall at 1440 and 376 px at 390.

### Set and background
- **Floor:** an 8 × 8 m plane with drei `MeshReflectorMaterial`: `color #101318`, `roughness 0.9`,
  `metalness 0.2`, `blur [400, 120]`, `mixBlur 6`, `mixStrength 1.1`, `mirror 0.35`,
  `resolution 1024`, `depthScale 1.2`, `minDepthThreshold 0.4`, `maxDepthThreshold 1.2`. The result is a
  dark, softly blurred reflection, like honed basalt, not a mirror.
  On phones, use a plain `#101318` roughness-1 plane with ContactShadows.
- **Cove:** an infinity cove behind (the floor curves up at z = −1.4 m with a 0.6 m radius to 2.5 m
  high), `MeshStandardMaterial #1C1F24`, roughness 1. The day's light grades across it, so the
  "gradient" is real light falloff on a real surface, never a CSS gradient.
- **Fog:** `THREE.Fog`, colour = the current page background, near 1.6 m, far 4.5 m. The cove dissolves
  into the page edge with no visible seam.
- **Page background:** the same colour as the fog, animated with the hour (table below). The HTML
  sits on it, and the canvas is transparent at its edges.
- **The red line (Datum A):** a 3D strip 1.2 mm wide on the floor (y = 0.0005), passing through the
  bottle's base point and running parallel to the image plane, wider than the frame. `MeshBasicMaterial
  #E8452F`, `toneMapped: false`. Its reflection shows in the lower body of the steel. That detail is
  free and it sells the depth.
- **The day curve:** a dotted line (drei `Line`, dashed, 1.5 px, `#EDEAE3` at 22% opacity) on the cove
  at z = −1.3 m, tracing the concept outside temperature (14 °C at 05:00, 31 °C at 14:00, from
  `chart.ts`). A 6 px ring marker rides it at the current hour. The marker's position *is* the sun
  direction (next section). This is the only "chart" left on screen.
- **Hero lighting at 09:00:** the cove reads deep slate-umber, darkest top-left (where the type
  sits) and warmest low right, behind the bottle.

### Lighting (sun-driven; the values here are for 09:00)
- **Key (the sun):** `directionalLight`, colour and intensity from the hour table. At 09:00 it's
  `#FFE2C4`, intensity 2.2, from azimuth −50° (front-left) and elevation 28°. `castShadow`, map 2048
  (1024 on phones), `shadow.radius 8`, `bias −0.0002`, `normalBias 0.0015`, with tight shadow-camera
  bounds (±0.5 m). It casts a long, soft shadow back-right across the floor.
- **Environment:** drei `<Environment resolution={512}>` (256 on phones) with Lightformers on a near-black
  `#050608` background. The dark gaps are what give the steel its contrast.
  - A left strip, rect, intensity 6, at [−2.4, 0.6, 1.2], scale [0.25, 4], white: the long, crisp
    highlight down the left of the body.
  - A right strip, rect, intensity 3, at [2.2, 0.4, 0.6], scale [0.18, 4], white: a thinner
    second highlight.
  - A top softbox, rect, intensity 1.0, at [0, 3, 0.5], scale [3, 1.2]: the shoulder and cap top.
  - A **sun window**, rect, scale [1.4, 1.0], placed 4 m out along the sun direction, with the key's
    colour and intensity × 1.4. This is the warm highlight that slides across the steel as the hour
    changes. Re-render the environment (`frames={Infinity}`) only while the hour is changing, at
    every second frame; otherwise freeze it.
  - A back rim, rect, intensity 2, at [0, 1, −3], scale [3, 0.4], **white**: a clean silhouette on
    the shoulder and the loop. It's always neutral; there are no coloured rims.
- **Fill:** `hemisphereLight` with sky `#9FB0C8`, ground `#1A1C20`, intensity 0.15. Just enough
  to keep the shadow side from going black.
- **Shadows:** the key's soft shadow plus drei `ContactShadows` (`opacity 0.6`, `blur 2`,
  `far 0.3`, `resolution 512`, colour `#000`) for a firm contact under the foot pad.
- **What the steel reflects:** two vertical white strips, the warm sun window, the dark cove, the
  floor, and the red line at the base. Check the frame for **at least two clean vertical highlight
  lines** on the body and a visible reflection of the line at the foot.

### The day (one parameter, `hour` 0–24, drives everything)
| Hour | Key colour | Key intensity | Sun azimuth / elevation | Page and fog | Note |
|---|---|---|---|---|---|
| 00:00 | `#AFC2E0` (moon) | 0.35 | +60° / 35° | `#07090D` | night; the steel is lit almost only by the strips |
| 06:00 | `#FFB07A` | 1.4 | −80° / 6° | `#120F12` | dawn; a long, raking shadow |
| 09:00 | `#FFE2C4` | 2.2 | −50° / 28° | `#0D1014` | **Frame A** |
| 14:00 | `#FFF6EC` | 2.6 | −5° / 62° | `#14181E` | noon; a short shadow, the brightest cove |
| 18:00 | `#FF9A5C` | 1.6 | +78° / 8° | `#130F10` | dusk |
| 21:00 | `#7F9BD0` | 0.5 | +95° / −4° (the sky window only, no key shadow) | `#090B10` | blue hour |
Interpolate in linear colour space with a smoothstep between rows. **Text safety:** at the noon peak,
keep the cove behind the type column at or below `#3A3F46`. Clamp the cove's albedo or the key
intensity if it climbs higher.

### Materials (on top of Dende's)
| Material | Spec |
|---|---|
| `Finish`, Raw Steel (hero default) | Physical, `color #B9BEC2`, **metalness 1.0**, roughness 0.30 (bead-blasted), `envMapIntensity 1.2`. Optional: `anisotropy 0.5` with rotation along the height, only if the mesh carries UVs and the result is clean; skip it otherwise. |
| `Finish`, the coats (Graphite `#2E3338`, Frost `#DCE3E6`, Layout Blue `#1F3F8A`) | metalness 0, roughness 0.55, **clearcoat 0.35**, clearcoatRoughness 0.25, `envMapIntensity 1.0`, plus a fine orange-peel normal (a tiling noise normal map, normalScale 0.12) |
| `Steel_Raw` (neck, thread, wire, inner) | metalness 1, roughness 0.16, `envMapIntensity 1.3` |
| `Cut` (section faces) | Freshly machined: `#D5D9DC`, metalness 1, roughness 0.22. These cut faces should *catch* the light. |
| `Gasket` | `#C2301F`, roughness 0.45, sheen 0.3 (`sheenColor #FF8F84`), the silicone sheen |
| `Plug` | `#2A2E33`, roughness 0.55 |
| `Silicone` (pad, sleeve) | `#2B2F34`, roughness 0.62, sheen 0.2 |
| `Mark` | unchanged |

### Type
- **Families:** **Instrument Serif** (Google Fonts, 400 and italic) for display. **Geist** (400/500) for
  text. **Geist Mono** (400/500) for labels and readings only.
- **The h1 stands on the line.** "measured twice." has no descenders, so the baseline of
  "twice." sits exactly on the red line's screen y. Desktop: the type stands on Datum A, beside the
  bottle. Phone: the h1 hangs just under the line, with the top of the "d" ascender 12 px below it.
  Either way, **the type touches Datum A**, so the text is measured from the same line as the
  bottle.
- **h1 markup:** one `<h1>`. The first line, "The insulated steel bottle,", is in Geist 500; then "measured" / "twice."
  in Instrument Serif 400 on two lines.

| Style | 1440 | 390 | Details |
|---|---|---|---|
| h1 display ("measured / twice.") | **184 px** | **92 px** | Instrument Serif 400, line-height 0.86, tracking −0.02em, `#EDEAE3`; `clamp(88px, 12.8vw, 200px)`, and `23.6vw` under 600 px. Check that "measured" fits in 350 px at 390. |
| h1 lead-in ("The insulated steel bottle,") | 22 px | 15 px | Geist 500, `#A3AAB2`, 28 px above the display lines (desktop) |
| h2 (Frame B) | 96 px | 46 px | Instrument Serif 400, line-height 0.9, max 12ch |
| Lede | 19 px / 1.5 | 16 px / 1.5 | Geist 400, `#A3AAB2`, max 34ch |
| Readings | 13 px | 11 px | Geist Mono 500 caps, tracking 0.08em |
| Label name / material | 15 px / 11 px | 13 px / 10 px | Geist 500 / Geist Mono caps at 0.08em |
| Nav | 13 px | 13 px | Geist 500 |

- **Grid (1440):** 12 columns, 72 px margins, 24 px gutters (86 px columns).
  - The h1 spans columns 1–7, bottom-aligned on the line.
  - The lede sits in columns 1–5, top-aligned at y = 168.
  - The bottle's axis sits on columns 9–10.
  - The readings (OUTSIDE / INSIDE / the hour) go in columns 11–12, 24 px above the line.
  - The hour rail spans columns 1–12, 40 px below the line.
  - Nav: the wordmark "Datum 750" on the left, "Concept" and the CTA on the right. The chapter
    links are dropped.
- **Grid (390):** 20 px margins.
  - Nav: 0–52 px.
  - Readings at the top-left (y 64): OUTSIDE and INSIDE, each on its own line. The hour sits at the top-right.
  - Bottle: 64–440.
  - Line: y 440.
  - The h1 lead-in at 452, then the display lines from 476 to about 634.
  - The rail becomes a thin swipe strip along the line, with no tick labels.

### Palette (contrast checked against the darkest and the lightest background each text sits on)
| Role | Hex | Contrast |
|---|---|---|
| Night (page, fog) | `#07090D` → `#14181E` (by hour) | — |
| Cove albedo (3D only) | `#1C1F24` | — |
| Floor (3D only) | `#101318` | — |
| Text primary, warm white | `#EDEAE3` | 16.1:1 on `#0B0E13`; 8.8:1 on the noon cove cap `#3A3F46` |
| Text secondary | `#A3AAB2` | 8.2:1 on `#0B0E13`; 5.8:1 on `#2A2E34` |
| **Recorder red**, line and gasket (3D) | `#E8452F` (line), `#C2301F` (gasket) | not text |
| **Red for text** (INSIDE reading, DATUM A, gasket label) | `#FF5A45` | 6.3:1 on `#0B0E13`; 4.9:1 on `#2A2E34` |
| CTA, filled | `#FF5A45` fill with `#0B0E13` text | 6.3:1 |
| Key-light colours | see the day table (lights only, never text) | — |

**Red has one meaning: the water's line.** It appears on the floor line, the INSIDE reading, the
gasket ("the only way in") and the CTA ("Run the test again" re-runs the line). It doesn't appear
on headings.

### Motion feel
| Curve | Value | Use |
|---|---|---|
| `settle` | `cubic-bezier(0.22, 1, 0.36, 1)` | arrivals, type reveals, labels |
| `carry` | `cubic-bezier(0.65, 0, 0.35, 1)` | camera moves, part lifts |
| `turn` | `cubic-bezier(0.45, 0, 0.2, 1)` | the cap's quarter-turns: a firm start and a long, soft stop |
| `light` | `cubic-bezier(0.4, 0, 0.2, 1)` | light, colour and fog changes |
| Spring `hold` | critically damped, ω₀ = 3 rad/s | the drag returns to rest. **No overshoot anywhere in D1.** This is weight, not bounce. |

**Entrance: sunrise, the loader is the night.**
1. The screen opens on the night (`#07090D`). The cove is dark and the bottle is already standing
   there, unseen.
2. At 0–1.4 s, the red line draws across the floor from left to right (`settle`).
3. At 0.6–3.4 s, the sun rises. The hour runs from 05:00 to 09:00 (`light`), so the strips fade up first, the rim
   finds the silhouette, then the warm key and the shadow swing round. The bottle is revealed *by
   light*, never by moving.
4. At 1.2–3.6 s, the bottle eases from yaw −40° to −28° (`settle`, 2.4 s), so the reflections slide and
   you can tell it's 3D.
5. At 1.6 s, the h1's three lines mask up from 100% (`settle`, 1.1 s, staggered 90 ms).
6. At 2.4 s, the lede, the readings and the rail fade in and rise 8 px (`settle`, 0.8 s).
7. After that, the readings tick up to their 09:00 values.

**Idle life:** the day keeps passing at 1 hour every 2.5 s (a full day a minute) while the hero is in
view. The sun window slides over the steel, the shadow swings, and the readings change, but INSIDE
stays at 4.0 °C and the line never moves. It pauses on hover over the rail, and during drags.

**Scroll** (damped at λ = 6): from the hero to the teardown, the camera cranes up and out on one
straight vector (`carry`), and the hour holds at its current value.

### Interaction
1. **Drag the day (the signature).** A horizontal drag anywhere on the stage except the bottle, or on the
   hour rail, scrubs `hour`. 1 px = 0.03 h, with momentum released at friction 2.4/s.
   - The sun marker rides the dotted curve, the shadow rotates around the base, the cove grades through
     the day, and OUTSIDE counts 14 → 31 °C. INSIDE stays at 4.0 °C, and the red line doesn't move
     a pixel.
   - Keyboard: the rail is a `role="slider"` (0–24, arrows step 1 h, Shift+arrow steps 3 h).
   - Touch: `touch-action: pan-y` on the stage, so horizontal swipes scrub and vertical swipes scroll.
2. **Drag the bottle to spin it** (the baseline). Pointer-down on the bottle's hit area: 1 px = 0.008 rad,
   capped at 9 rad/s, with inertia at friction 2.4/s. After 4 s idle, it returns to −28° on the `hold`
   spring. The cursor is a 28 px ring with two small arrow ticks (no emoji, no text).

### The one memorable moment
You drag the day from dawn to midnight. Light pours across the steel and the room changes colour,
while the red line and the 4.0 °C reading hold perfectly still. The story is told by your own hand.

## Frame B · the teardown (scroll, pinned for about 220vh)

### Camera
| | 1440×900 | 390×664 |
|---|---|---|
| fov, pitch | 22°, level | 22°, level |
| Eye height | 0.200 m (the stack's centre) | 0.200 m |
| Distance | ≈ 1.29 m (the 400.1 mm stack at 80% height) | ≈ 1.67 m (62%) |
| Placement | axis x = 60%; Datum A at y = 810 | axis x = 30%; Datum A at y = 620 |
| Model yaw | Turn about 35° so the camera **looks into the removed quarter**. Both cut faces, the walls and the vacuum gap read in depth; it's a 3D cutaway, not an elevation. | same |

From Frame A, the camera cranes and pulls back on one straight vector (`carry`, scrubbed), and the
model yaw blends from −28° to the cutaway angle at the same time.

### Sequence (fractions of the pinned scroll; each beat is eased, not linear in scroll)
| Beats | Range | What happens |
|---|---|---|
| Cap turns 1–3 | 0.00–0.30 | Three quarter-turns of the cap and plug (`turn`, 0.08 each, with 0.02 rests). The cap rises 2.4 mm along the thread (3.2 mm pitch × ¾), which is honest. The step labels from the copy deck appear beside the cap. |
| Lifts | 0.30–0.70 | The parts lift in order, from the loop down to the body (`carry`, overlapping by 40%), to Dende's exploded offsets. The foot pad stays on Datum A. |
| Section | 0.45–0.60 | The body opens. A clipping plane sweeps the front-right quarter away (0.7 s worth), then `Body_Section` swaps in on the same silhouette. Render the inside faces during the sweep with `side: DoubleSide`, in a dark `#15181C`. |
| Labels | after each part settles | Each label fades in and slides 6 px (`settle`, 0.5 s), **triggered, not scrubbed**, so they never jitter |
| Centre line | 0.30 onward | A dash-dot centre line (white, 25%, 1 px, drei `Line`) draws up through the stack from Datum A |

The day keeps running in Frame B. Reflections move over the separated parts while the parts hold
still, so you see the layers from many angles without any sway.

### Labels (Karim's request: beside the parts, with arrows)
- **Desktop:** the labels form one column at the stack's axis + 170 px. Each leader is horizontal,
  1 px `#EDEAE3` at 55%, and ends in a 7 px solid arrowhead touching the part's **silhouette edge**
  (project a local anchor on the part's right-hand rim, not its centre). The label y follows the
  projected anchor, re-projected every frame. There's at least 40 px between labels; the gasket
  and plug are the tight pair, so relax them apart.
- **Gasket:** label name and arrow in red `#FF5A45`, "GASKET RING / THE ONLY WAY IN". "DATUM A" sits in
  Geist Mono 12 caps, red, at the right end of the line.
- **Phone:** the same column at x = 190–370, with the stack on the left (axis x = 30%). The leaders get
  longer but the labels stay beside their parts, with no edge stacks and no legend.
- **Copy:** the h2 "Six parts on one axis, and nothing between the walls." sits in columns 1–5, top-left (y 120).
  The body copy goes below it at 17 px, max 34ch. Phone: the h2 at the top (y 64–190), with the stack and labels below.

## Don'ts (D1), any of which makes it read as a diagram again
- No chart paper, grid, rules, title blocks, sheet borders or frame lines.
- No orthographic camera, no 0° front-on hero, no flat ambient light.
- No product smaller than 55% of the viewport height in a hero.
- No mono type for headings or body. Mono is for labels and readings only.
- No linear easing and no hard stops on any move.
- No red on headings. Red means the water's line.
- No CSS glow or gradient blob behind the bottle, and no coloured rim light.
- No dimension lines, balloons or section hatching. The cut faces are lit metal, not drawing marks.

## Mood references (D1)
| Reference | What to take |
|---|---|
| [Hiroshi Sugimoto, *Seascapes* (Fraenkel Gallery)](https://fraenkelgallery.com/portfolios/seascapes) | One perfectly level line held while light and weather change around it; deep, patient tonality |
| [James Turrell (Pace Gallery)](https://www.pacegallery.com/artists/james-turrell/) | Light as the material; a space whose colour drifts slowly through the day |
| [Bang & Olufsen Beolab 90](https://www.bang-olufsen.com/en/us/speakers/beolab-90) | A metal object on a dark stage, carved by strip light: premium without decoration |
| [Apple AirPods Max](https://www.apple.com/airpods-max/) | The scale of the product on screen, metal reflections on dark, and type confidence |
| [drei MeshReflectorMaterial docs](https://drei.docs.pmnd.rs/shaders/mesh-reflector-material) | Technical: the blurred, depth-faded floor reflection |

---

# Direction 2 · "In hand" (fresh)

**Character:** solid, warm, made to be handled. A tool for the hand, kept for years. **Audience:**
people who buy fewer, better things and carry one bottle everywhere: walkers, makers, desk-to-park
days. **Feeling to leave with:** *I want to pick it up.*

**New angle:** not *what it does* (holding temperature), but *how it feels to use*: the weight in the
hand, a good thread, three quarter-turns, a quiet seal. Everyone knows the twist of a bottle cap,
so we let you do it.

**Look:** a warm still life. A monochrome terracotta room in hand-applied earthen render, one
honed travertine block as the plinth, and hard late sun through an unseen window throwing a long,
crisp shadow and a soft dapple of leaves on the wall. The steel bottle sits in it like an
object in an editorial shoot. It's the opposite of D1: warm against dark, tactile against exact,
hard sun against a slow day, and a wide grotesk against a fine serif.

**Rule of the direction:** *it's a real afternoon, and you can touch the thing.*

## Frame A · hero

### Camera
| | 1440×900 | 390×664 |
|---|---|---|
| Type | Perspective, `fov` 26° | same |
| Pitch | **−10°** (looking down slightly, like at an object on a table you're about to pick up). The slight convergence of the verticals is deliberate, and intimate. | −10° |
| Distance | ≈ 0.74 m (bottle at 80% height, about 720 px) | ≈ 0.94 m (63%, about 420 px) |
| Placement | axis x = 62%; base on the plinth top at y ≈ 800 | axis x = 50%; base at y ≈ 610; loop top ≈ 190 |
| Product yaw | −25°: the loop in three-quarter, the rib-gap turn marker facing the camera (it's what you'll turn) | same |

### Set and background
- **The room:** two planes, a back wall and a floor, at 3 × 2 m each, meeting out of frame.
  `MeshStandardMaterial #B5532F`, roughness 0.95, with a tiling noise normal map (normalScale 0.25)
  for a hand-applied earthen render. This is the one hand-made texture in the material.
- **The plinth:** a honed travertine block, 0.60 × 0.09 × 0.35 m, with a 2 mm bevel. Use a CC0
  travertine or limestone set from ambientCG or Poly Haven (1k, KTX2; Dende picks and verifies the
  licence). Its top face is a warm band across the bottom of the frame; its lit front edge sits at
  the frame bottom on desktop.
- **The leaf dapple (the hand-made element):** a `SpotLight` with a `.map` (three r187 supports projected
  textures). The map is a seeded canvas texture of soft branch and leaf silhouettes, blurred 6 px,
  drawn once. It lands on the wall upper-right, behind the bottle, giving it a bright, broken backdrop
  patch that makes the silhouette pop. It sways gently (the idle life). **The dapple stays on the
  wall and plinth, never across the bottle's face.** Angle the spot so the bottle is outside its
  cone, or use a per-object light layer.
- **Page background:** `#8A3C22` (the shade terracotta) behind and around the canvas, so the edges
  of the render melt into the page. Add no CSS gradients; the depth comes from the light falloff on the wall.

### Lighting
- **Key (the sun):** `directionalLight`, `#FFD9AE`, intensity 3.0, from azimuth −110°
  (behind-left) and elevation 30°.
  - The left rim and shoulder catch hard sun, and the front face sits in warm bounce.
  - The shadow falls long toward the front-right across the plinth.
  - `castShadow`, map 4096 (1024 on phones), `shadow.radius 2` (crisp sun), `bias −0.0001`,
    `normalBias 0.002`, with tight bounds around the plinth.
- **Environment:** drei `<Environment resolution={512}>`, Lightformers on a `#5A2414` background
  (a dim terracotta room, so the steel turns warm grey).
  - A **window**, rect, intensity 8, `#FFE6C8`, at [−3, 2.2, −1.2], scale [1.2, 1.6]: one crisp
    warm highlight on the left of the body and the cap ribs.
  - A floor bounce, rect, intensity 1.2, `#D9825A`, below at [0, −2, 0.5], scale [5, 5], facing
    up: the warm underglow on the lower body.
  - A camera-side fill, rect, intensity 0.8, `#FFF1E4`, at [0.5, 0.8, 3], scale [2, 1.5]: it
    keeps the front from going muddy.
- **Shadows:** the key shadow (the design element: long, crisp, falling across the stone) plus
  `ContactShadows` (`opacity 0.55`, `blur 1.2`, `far 0.05`) for a firm contact line.
- **What the steel reflects:** a warm room, one window highlight and the stone. Raw Steel should
  read as warm pewter with one bright vertical slash on the sun side.

### Materials
| Material | Spec |
|---|---|
| `Finish`, Raw Steel (hero) | metalness 1, roughness 0.36 (bead-blasted), `#BFC3C6`, `envMapIntensity 1.0` |
| `Finish`, the coats | metalness 0, roughness 0.5, clearcoat 0.25, clearcoatRoughness 0.35, the same orange-peel normal as D1 |
| `Steel_Raw` | metalness 1, roughness 0.18 |
| `Gasket` | **retinted cobalt `#2440B8`**, roughness 0.45, sheen 0.3. This is the D2 accent: a cobalt seal against terracotta. It's a look-dev proposal; Karim decides. |
| `Plug` | `#2A2E33`, roughness 0.55 |
| `Silicone` | `#2B2F34`, roughness 0.62, sheen 0.2 |
| `Cut` | polished steel `#D5D9DC`, metalness 1, roughness 0.2 |
| `Mark` | unchanged |

### Type
- **Families:** **Archivo** (Google Fonts, variable width and weight) for both display and text.
  **JetBrains Mono** for the labels' material line and the turn counter only.
- **The display is wide and heavy** (`font-stretch: 125%`, weight 700): solid, tool-like, the
  opposite of Mallo's condensed. Sentence case.
- **h1 (placeholder until Gohan):** "Made to be held." over three lines ("Made / to be / held."). The
  name Datum 750 appears in the kicker and the nav.

| Style | 1440 | 390 | Details |
|---|---|---|---|
| h1 | **120 px** | **60 px** | Archivo wdth 125, wght 700, line-height 0.92, tracking −0.03em, `#FFF1E4`; `clamp(56px, 8.4vw, 132px)`. On phones, two lines: "Made to / be held." |
| h2 (Frame B) | 72 px | 40 px | the same face |
| Kicker | 13 px | 12 px | Archivo wdth 112, wght 600, caps, tracking 0.08em: "DATUM 750 · CONCEPT" |
| Lede | 19 px / 1.5 | 16 px / 1.5 | Archivo wdth 100, wght 400, `#F3D9C6`, max 32ch |
| Label name / material | 14 px / 11 px | 13 px / 10 px | Archivo wdth 112, wght 650, caps / JetBrains Mono |

- **Grid (1440):** 12 columns, 64 px margins, 24 px gutters.
  - The kicker sits at y = 120.
  - The h1 spans columns 1–5, from y 300 to about 630, set on the shaded wall.
  - The lede goes below the h1.
  - The bottle's axis is on column 8.
  - The turn control sits beside the cap (see Interaction).
- **Grid (390):** 20 px margins.
  - The h1 at y 64–176, over the wall.
  - The bottle from 190 to 610.
  - The plinth edge and the turn control at 616–650.

### Palette
| Role | Hex | Contrast |
|---|---|---|
| Room albedo (3D) | `#B5532F` | — |
| Page / shade terracotta | `#8A3C22` (renders `#7A3520`–`#8E3F24` in shade) | — |
| Text primary, cream | `#FFF1E4` | 6.6:1 on `#8E3F24`; 8.0:1 on `#7A3520`; 4.9:1 on the lit wall `#A9502F` (keep body copy off the lit wall) |
| Text secondary | `#F3D9C6` | 6.6:1 on `#7A3520` |
| Travertine (3D, label ground) | `#D8C7AE` | — |
| Label ink on stone | `#2A130C` / secondary `#5A4632` | 10.6:1 / 5.4:1 |
| **Cobalt accent** | `#2440B8` | the gasket, the turn ring and the CTA fill; cream on cobalt is 7.6:1 |
| Sun | `#FFD9AE` (light only) | — |

**The cobalt appears in exactly three places:** the gasket, the turn ring and the CTA.

### Motion feel
| Curve | Value | Use |
|---|---|---|
| `glide` | `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out) | arrivals, type, the camera settling |
| `carry` | `cubic-bezier(0.65, 0, 0.35, 1)` | parts travelling to the stone |
| `thread` | `cubic-bezier(0.5, 0, 0.25, 1)` | each quarter-turn |
| Spring `detent` | k = 260, ζ = 0.7 | the magnetic snap to each 90° detent, with an overshoot of 1.5° or less: the feel of a good thread |
| Spring `set` | k = 140, ζ = 0.55 | a part set down on the stone: one rigid rock on its edge of 0.8° or less. **No squash, ever**, because this is steel. |

**Entrance: it closes itself (the loader is the open bottle).**
1. At 0–0.6 s, the room fades up from `#5A2414` as the sun lands (`glide`).
2. The bottle body is already standing. The cap assembly (cap, plug, loop) hovers 40 mm above the neck.
3. At 0.4 s, the cap descends and screws on: three quarter-turns (`thread`, 0.32 s each, with 60 ms
   pauses). The last turn seats with a `detent` settle and the contact shadow tightens slightly.
4. At 1.8 s, the camera pushes in 4% (`glide`, 2.4 s).
5. At 2.0 s, the h1 rises line by line (`glide`, 1.0 s, staggered 80 ms), then the lede and the turn
   control follow.
6. On a slow load, the cap keeps hovering and turning slowly, with `LOADING NN%` under the kicker.

**Idle life:**
- The leaf dapple sways: a noise offset on the gobo of 1.5% amplitude at about 0.15 Hz.
- The camera breathes: a Lissajous drift of ±0.4° yaw and ±0.25° pitch over periods of 11 s and 7 s,
  like a handheld held very still.
- The bottle doesn't move unless touched.

**Scroll** (damped at λ = 5): the teardown is scroll-scrubbed, but each part has its own sub-range
and travels on an arc, so it's always eased.

### Interaction
1. **Twist to open (the signature).** Pointer-down on `Cap_Shell` (a raycast hit), then drag left
   to unscrew.
   - 1 px = 0.6°, so 150 px makes a quarter-turn.
   - The cap and plug rotate together and rise along the thread: 2.4 mm over 270°, which is honest.
   - The cap snaps magnetically to the 90° detents within ±15° (`detent` spring).
   - A cobalt ring beside the cap fills one third per detent. The turn counter beside it reads
     "1/3" (JetBrains Mono).
   - Android: `navigator.vibrate(8)` on each detent.
   - At 270° the cap is **free**. It lifts 18 mm (`glide`, 0.6 s), and the counter reads "Free in three
     quarter-turns". Dragging the other way screws it back on.
   - Keyboard: a real `<button>` beside the cap, "Turn the cap a quarter" (Enter or Space turns
     it by 90°), with a visible focus ring.
   - Touch: `touch-action: none` only on the cap's hit area, so the page still scrolls everywhere else.
2. **Drag the body to spin it** (the baseline). 1 px = 0.007 rad, heavy inertia (friction 3.2/s), and it stays
   where you leave it. It's a real object, so there's no spring-back.

### The one memorable moment
You unscrew it yourself: three firm detents under your finger, the cap climbing the thread, and a
soft release on the third. Then you scroll, and it lays itself out on the stone.

## Frame B · laid out on the stone (knolling)

The teardown isn't an explosion. The parts come off and are **laid out on the travertine**,
parallel and at right angles, the way a maker lays out a tool. It's tactile and photographic,
and unlike both Mallo's three-quarter explode and D1's axial stack.

### Camera
| | 1440×900 | 390×664 |
|---|---|---|
| Pitch | −72° (nearly top-down, but kept off 90° so the shadows and the parts' thickness read) | −72° |
| fov | 26° | 26° |
| Framing | fit the layout's bounds into x 520–1376 px, y 100–820 | fit the layout into x 20–250, y 150–640 |
| Move from Frame A | the camera cranes up and over on a straight arc (`carry`, 1.4 s of scrub) | same |

### Layout on the stone (millimetres, the plinth's top face)
- **Desktop:**
  - The **body**, as `Body_Section`, lies along the front edge, **cut face up**. The model's front
    (the removed quarter) faces the camera, so the length of the cut face reads straight down: the
    outer wall, the empty vacuum gap, the inner wall, the solid neck and the cut thread.
  - The foot pad lies flat beside its base end, 24 mm away.
  - Above them, a row of the smaller parts in assembly order: loop, cap (on its side, ribs showing), plug (on its side),
    gasket (flat; the cobalt ring reads as a ring from above). The gaps are equal at 24 mm, and
    their centres sit on one line parallel to the body.
  - The layout is about 330 × 160 mm. At this framing that's about 2.4 px/mm, so the body is about
    550 px long.
- **Phone:** the same layout rotated 90°. The body runs vertically on the left (cut face up), and the
  small parts and the foot pad form a column to its right.
- **Getting there** (scrubbed sub-ranges in the order loop, cap, plug, gasket, body, foot pad, staggered by 0.07):
  - Each part lifts 30 mm, rotates to lie down, and travels on an arc to its slot (`carry`).
  - It lands with the `set` spring.
  - The body swaps to `Body_Section` while it's in the air, during its rotation. No visible pop: the
    swap happens mid-turn.
  - The key's shadow lands on the stone under each part.

### Labels (beside the parts, with arrows)
- Each label sits **beside its part on the stone**, in label ink on the travertine:
  - small parts: the label above, with a short vertical leader
  - the body: the label beyond its neck end
  - the foot pad: the label below it.
- Leaders are 1 px `#2A130C` at 70% with a 6 px solid arrowhead touching the part's edge. Labels
  appear after each part lands (`glide`, 0.5 s, triggered, not scrubbed).
- The gasket's label name is in ink, like the others. Cobalt on the travertine would pass (5.1:1),
  but the cobalt part already carries the accent, and the cobalt stays in its three places.
- An extra body callout points at the gap: "VACUUM · NOTHING BETWEEN THE WALLS".
- **Phone:** the labels sit in the column to the right of the small parts, x 260–370, beside each
  part with short leaders. The body's labels sit to its right, with longer leaders crossing the
  small-part column's gaps. No edge stacks, no legend.
- **Copy (placeholder until Gohan):** the h2 "Six parts. One good thread." sits on the wall-coloured page
  to the left (columns 1–4, y 120), with body copy below. Phone: the h2 at the top, y 64–140.

## Don'ts (D2)
- No off-white or paper ground (Mallo, and our rejected build).
- No line drawings, grids or drawing marks. The lines here are label leaders only.
- No bounce or squash. Steel rocks once and stops.
- No wordmark behind the product.
- No cool or blue lighting, no coloured rim, and no dapple across the bottle's face.
- No body text on the sunlit patch of wall (contrast there is only 4.9:1).
- Don't let the cobalt spread beyond its three places.
- No product under 60% of the viewport height in the hero.
- Don't make the twist the only way to open. Scroll and the keyboard must do it too.

## Mood references (D2)
| Reference | What to take |
|---|---|
| [Asylum's Aesop Marina Bay Sands (INDESIGN)](https://www.indesignlive.com/singapore/projects/asylum-balances-warm-and-cool-textures-at-aesop-store-marina-bay-sands) | Exactly our pairing: a monochrome terracotta earthen render against stainless steel |
| [Al-Jawad Pike's Aesop Harrods counter (Dezeen)](https://dezeen.com/2026/10/30/al-jawad-pike-aesop-store-harrods-terracotta-counter) | The warmth and depth of terracotta in the photography, and how the light rakes the surface |
| [Austin Kleon, "Always be knolling"](https://austinkleon.com/2023/09/18/always-be-knolling/) | The knolling principle behind Frame B: like objects parallel and at right angles |
| [three.js SpotLight docs (`map`)](https://threejs.org/docs/#api/en/lights/SpotLight) | Technical: the projected texture used for the leaf dapple |

---

# Recommendation

**Direction 1, "Datum, premium".**
- It keeps everything Karim already chose: the story, "measured twice", "Run the test again", and the labels.
- The failure was craft, not the idea. This spec moves the idea from paper into light.
- Its signature interaction, dragging the day, *is* the story, so the page can only belong to this
  product. Mallo's moment was a toy; this one is proof.

D2 is the stronger *tactile* idea, and twist-to-open is the better gesture. If Karim loves the
twist but prefers D1's world, the twist can replace D1's cap turns in the teardown without breaking
the story. That would be a mix, and it's Karim's call.

# Review checklist I'll use on Bulma's frames
Each frame is pass or fail. A failed frame goes back with the fix.
1. **Product height** on screen within ±4% of the spec, never cropped, and the base exactly on the line (D1) or the plinth (D2).
2. **The steel reads as metal:** at least two clean highlight lines (D1) or one crisp window slash (D2); a visible reflection of the line at the foot (D1).
3. **Grounding:** the contact and key shadows are both present and soft (D1) or crisp (D2), with no floating.
4. **Depth:** the fog or light falloff makes the background recede; no flat fills behind the product.
5. **Type:** the h1 is measured at 184/92 px (D1) or 120/60 px (D2); D1's baseline sits on the line; all text meets the contrast table on the *rendered* pixels.
6. **Labels:** beside the parts, with the arrowheads on the silhouette edges, at least 40 px apart, and steady while the scene moves.
7. **Motion test:** no linear moves; the entrance plays in the specified order; the interaction has inertia and weight; reduced motion works.
8. **The sketch test:** if any part of the frame could be mistaken for a diagram, wireframe or sketch, it fails.

---

# Look-dev spec — Piccolo
## Done
- I studied the rejected build (the keyframes in `handoffs/motion/`, the 1440 screenshot, and the scene code,
  which uses an orthographic camera, RoomEnvironment at 0.6 and a metallic 0.15 finish).
- I studied Mallo's craft: its scene code (Lightformer studio, key shadows, ContactShadows, damped
  poses, drag inertia), its type scale (a 31vw wordmark), the share image and the case study.
- I wrote a buildable look-dev spec for two directions: D1 "Datum, premium" (kept story,
  full craft) and D2 "In hand" (fresh: terracotta still life, twist to open, knolled teardown).
  Each has the hero and teardown at 1440 and 390, with camera, light, materials, set, type, palette,
  motion curves, interaction, the memorable moment, don'ts and mood references.
- I recommend D1, with the D2 twist as an optional mix.

## Files (created / changed)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/10-piccolo-lookdev.md` (this file)

## How I checked it
- I solved the camera distances from the FOV and the model sizes in 06 (274.6 mm tall; the 400.1 mm stack).
- I estimated the type widths against the column widths at both sizes.
- I computed the WCAG contrast for every text and background pair listed.
- I checked the library versions in `site/package.json` (three 0.187, drei 10.7, Lenis): every
  feature named here (Physical clearcoat and sheen, SpotLight map, MeshReflectorMaterial,
  Lightformers, ContactShadows) exists there.
- I compared both directions against past-projects.md.

## Not verified / risks
- **No frames exist yet, so the review is still to do.** I'll review Bulma's frames against the checklist above as soon as they're in `handoffs/lookdev/`.
- **Live Mallo:** in headless Chrome only its type and brush rendered (the model needs a GPU). I
  judged its 3D from its source and the share image.
- **D1 performance:** the reflector floor plus an environment re-rendered while the hour changes is
  the heaviest part. Phones drop the reflector by spec. Bulma should measure desktop fps during a
  day drag, and if it falls below 50, lower the env resolution to 256.
- **D1 contrast:** the noon brightness behind the type has to stay capped (`#3A3F46` or darker). Vegeta
  should check the rendered pixels, not the hex values.
- **D2 assets:** the travertine texture is still to be sourced (CC0; Dende verifies the licence), and the leaf
  gobo is procedural. The cobalt gasket changes a product colour Karim hasn't seen.
- The anisotropic brushed steel in D1 is optional and depends on the GLB's UVs.
- The D2 copy is placeholder text.

## Questions for Karim (Whis to bring them with the frames)
1. D1 or D2? Or D1 with D2's twist-to-open?
2. D2 only: is a cobalt gasket acceptable, or should it stay recorder red?

## Next
- **Bulma:** build the eight frames and the two motion tests, following this file, on a look-dev route. Don't touch
  the main site's sections yet. Hand back the screenshots in `handoffs/lookdev/`.
- **Dende (only if D2 is built):** source and check a CC0 travertine set, and the plinth block.
- **Goku:** after Karim picks, take the named curves and the interaction physics here as the
  starting point of the motion language.
- **Piccolo:** review the frames before Karim sees them (checkpoint 1b).
