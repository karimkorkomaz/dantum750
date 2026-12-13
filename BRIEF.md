# Water Bottle

_Started 2026-12-05. Whis keeps this current; every decision traces back to it._

## Pitch (Karim's words)
> "new water bottle"

Answers to Whis's questions:
- Type: **insulated steel** bottle — double-wall vacuum steel body, screw cap with a carry loop,
  lid gasket.
- Character: **let Piccolo propose** 2–3 contrasting characters, each with a direction.
- Scope: **test run up to checkpoint 2** (concept → model + copy), then stop for Karim's review
  of the team before any full build.

## Product (working assumptions, Whis — change if Karim says otherwise)
- Everyday insulated bottle, ~750 ml, roughly 26–27 cm tall, ~7.5 cm diameter.
- Parts worth revealing in a teardown: outer wall, vacuum gap, inner wall (copper or similar
  lining is optional, keep claims plausible), base/foot pad, threaded neck, gasket ring, cap
  (top shell + inner plug), carry loop/handle, maybe a sip or straw insert.
- Colourways: yes, 3–5, decided with the direction.
- Real claims stay plausible and consistent (e.g. "cold for 24 h, hot for 12 h" style), labelled
  as concept figures.

## Character
_Piccolo proposed three at checkpoint 1 (details: `handoffs/01-piccolo-directions.md`). Karim picks one._
- **A · Flat Line.** Steady, exact, quietly scientific. Audience: people who fill it in the morning
  and expect it unchanged at night. Feeling: *it doesn't change.* (Piccolo recommends this one.)
- **B · Layout Blue.** Engineered, plain-spoken, tool-like. Audience: people who own good tools
  and read spec sheets. Feeling: *I could take it apart and fix it.*
- **C · Daily Object.** Warm, tactile, grounded, kept for years. Audience: people who buy fewer,
  better things. Feeling: *I want to hold that.*
None repeats Mallo's soft, squishy, playful mood.

## Brand
Fictional: **Datum 750** (chosen). Labelled as a concept everywhere.

## Direction (chosen at checkpoint 1)
**Merged A+B: "Datum 750, the test file"**, as specified in `handoffs/03-piccolo-merged.md`
and sketched in `handoffs/sketches/direction-ab.html`, with Karim's one change below.
- One engineering file, three sheets: **1 Proof** (chart paper; the water's red pen line stays
  flat while the dotted outside temperature swings) → **2 Drawing** (layout blue; the red line
  becomes DATUM A; the bottle unscrews along its axis, square-on front elevation, body shown in
  section A–A) → **3 Finishes** (back on paper; closing line, finishes, CTA).
- The bottle never leaves its base point on the red line; sheets change under it, one hour
  column at a time.
- Motion: one clock (1 tick = 120 ms); continuous moves linear, indexed steps 240 ms hard stop
  + 120 ms hold; never any overshoot or bounce.
- **Karim's change (quoted): "one thing i'd change is the parts list. i'd rather the names be
  next to the arrow pointing at the part like in mallo".** So on sheet 2: no numbered balloons
  and no parts-list table. Each part gets a label beside it with a drafting-style leader line and
  arrowhead pointing at the part (name, plus the concept material as a quieter second line).
  Labels appear as each part lifts off. On phones use the edge-label approach from Mallo (labels
  along the screen edges with long leader lines). This deliberately reuses Mallo's label idea
  because Karim asked for it; restyle it in this project's drafting language (Plex Mono caps,
  ruled leaders, arrowheads, ink on blue).

## Palette and type
From `03-piccolo-merged.md`: paper `#F2EEE4`, graphite `#22252A`, secondary `#5C5A55`, recorder
red `#B4281F` (paper only), layout blue `#17306B`, ink on blue `#F2EEE4`, secondary on blue
`#A9B8D6`, lifted pen red `#FF8F84` (blue only; Karim to confirm it reads as the same accent).
Type: Newsreader (300 on paper, 400 on blue) + IBM Plex Mono caps.
Finishes: Raw Steel `#A7AEB4` (default), Graphite `#2E3338`, Frost `#DCE3E6`, Layout Blue `#1F3F8A`.

## Sections
Entrance (pen draws 24 h, bottle rises like mercury) → Sheet 1 Proof → turn → Sheet 2 Drawing
(cap three quarter-turns, parts lift off one by one with labels) → turn back → Sheet 3
Finishes + CTA. No checkout in this test run.

## References and assets
| File | What it is | What to take from it |
|---|---|---|
| _(none yet — Karim can drop files into `references/`)_ | | |

## Decisions log
- 2026-12-05 · Insulated steel bottle; Piccolo proposes characters; test run stops at checkpoint 2.
- 2026-12-05 · Karim likes the name **Datum 750**. Direction not chosen yet (checkpoint 1 pending).
- 2026-12-05 · Checkpoint 1: Karim called the merged sketch "really good" → **merged A+B chosen**,
  name **Datum 750**. Change: part names beside the parts with arrow leaders (like Mallo) instead
  of the numbered parts list. Still open: lifted red on blue (assumed OK), CTA wording (Gohan
  proposes), four finishes (kept), no replaceable-parts promise (default).
- 2026-12-05 · Make phase for the test run: Dende (model) and Gohan (copy). Bulma's site build
  waits until after checkpoint 2, per the agreed test-run scope.
- 2026-12-05 · Copy (Karim): h1 **"The insulated steel bottle, measured twice."** and CTA
  **"Run the test again"** (replays the pen from the top; collects nothing). Copy deck:
  `handoffs/05-gohan-copy.md`. Gasket label: **GASKET RING / THE ONLY WAY IN** (Karim; "silicone" moves to the alt text, per Gohan's fallback).
- 2026-12-05 · Checkpoint 2: Karim approved the model **with Whis's fixes** and asked to
  **continue to the full build** (scope now: full site, all four checkpoints). Fixes: cap ~15%
  lower and slightly narrower; smooth the AO noise; small engraved "DATUM 750" mark near the
  base; body enlarged so the inner volume is honestly ~750 ml; gasket 3.5 mm; keep the
  missing-rib turn marker.
- 2026-12-05 · Engraving (Karim): give the "DATUM 750" engraving its own matte `Mark`
  material so it reads on every finish; keep the section view cutting it to "DATU…".
- 2026-12-05 · Karim on the first build (quoted): "honestly? it looks ugly. it looks like a literal
  sketch! the mallo website was way better regarding motion/animations/design/UI". QA stopped;
  the look gets reworked before anything else.
- 2026-12-05 · **Checkpoint 1b: Karim chose D2 "In hand"** (quoted: "i love D2 way better").
  Spec: `handoffs/10-piccolo-lookdev.md` (D2) with fixes from reviews 12/13; frames in
  `handoffs/lookdev/d2-*`; live at `/lookdev.html?dir=2`. This **replaces** the "test file"
  direction (sheets, chart, Datum A) and its D1-specific copy ("measured twice", "Run the test
  again"); Gohan writes D2's copy. Model, part labels beside parts with arrows, the section
  loupe and the name Datum 750 carry over. Open: cobalt vs red gasket; CC0 stone texture.
- 2026-12-05 · Karim: **gasket in cobalt blue** (D2's accent: gasket, turn ring, CTA). Downloads
  approved for this site (quoted: "you can download anything that you think improves the
  website"): free/CC0 assets from reputable sources, recorded with a SOURCE.md. Stone:
  Poly Haven `marble_01` (CC0) in `assets/textures/marble_01/`, use a single tile, tint warm.
- 2026-12-05 · **Checkpoint 3 passed**: Karim viewed the live D2 site ("it looks amazing").
  Defaults stand (h1 "Made to be held.", closing "Still hot at dusk.*", CTA "Open it again",
  Moss, cobalt). Remaining: one combined fix round (Piccolo review 18 + Vegeta QA 19) in the
  background, Piccolo's quick re-look, then ship prep (og.jpg, site URL, Lighthouse, real phone)
  only when Karim asks. Karim noted the process felt slow → studio app gets quick/full modes.
