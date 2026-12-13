# Merged direction A+B: Datum 750, the test file — Piccolo

## Done
One merged direction, sketched and checked: **Datum 750, the test file.** The site is a single engineering file with three sheets: **Proof** (paper), **Drawing** (layout blue) and **Finishes** (paper again). The bottle never leaves its place. It always stands on one red line, and only the sheet under it changes.

**The idea that holds it together.** On sheet 1, the red pen line is the water's temperature, and it stays flat. On sheet 2, the same line, drawn from the same seeded path, becomes **Datum A**, the reference surface that every dimension on the drawing is measured from. That is what the name means. A says "nothing changed", and B says "here is everything that made sure of it". The line makes them one argument. Without the line the merge is two sites. With it, the name earns its place.

### Character
Steady and exact, and you can open it up. For people who fill a bottle in the morning, expect it unchanged at night, and like to know why. Feeling to leave with: *it doesn't change, and I can see why.*

### Sheets (sections)
1. **Sheet 1 · Proof (A leads).** Chart paper with 24 hourly rules. The dotted graphite line is the outside temperature (14 °C at 05:00, peaking at 31 °C at 14:00). The red pen line is the water, flat at 4 °C. The bottle stands on it right of centre at about 62% of the viewport height. Headline: Gohan's "The insulated steel bottle, *measured twice.*" Readings sit bottom left, the title block bottom right and the hour axis along the bottom.
2. **The turn.** The blue sheet is laid over the paper **one hour column at a time**, left to right, with the pen carriage (a hairline and a red dot on the line) at the leading edge.
3. **Sheet 2 · Drawing (B leads).** Layout-blue dye with a sheet border and a centre line. The red line is now labelled DATUM A. The drawing scale steps down once (title block: "Scale 3 : 4 of sheet 1"). The cap makes three counted quarter-turns ("CAP · TURN 1 OF 3"…), then the parts lift off one per step along the axis. Each part gets a numbered balloon, and its parts-list row fills in. The body's right half is shown in **section A–A**: two walls and an empty gap. A's section cut survives here as the drawing's section view, so the vacuum is still explained.
4. **Back to the line.** The parts reassemble in reverse steps, the scale steps back, and paper is laid over the blue in the same column-by-column way.
5. **Sheet 3 · Finishes.** The same chart, with the closing line "The temperature you poured is the temperature *you drink.*", the finishes as a timestamped log, a CTA, and the red line ending at 24 h with an end tick ("24 H · STILL 4.0 °C*").

### Palette
**One accent: recorder red.** It appears in exactly three roles on every sheet: the water/datum line, the gasket (part 4: the drawn part, its balloon and its row), and one italic phrase in each paper headline. The Status cell in the title block also uses it, as a small concept marker. The red has two inks for two papers. On paper it is `#B4281F`. On the blue it is lifted to `#FF8F84`, because `#B4281F` on the blue measures 1.95:1 and fails. A visitor reads both as "the pen", because the line is continuous across the turn.

**Brass is retired, not demoted.** A second warm accent would split the one thing the eye should follow, which is the red line that becomes the datum. B's brass job (gasket callout, "Concept only") now belongs to the red, so the gasket, "the only way in", carries the same colour as the water it protects. That is the better story.

| Role | Hex | Used on | Contrast |
|---|---|---|---|
| Paper (sheets 1, 3) | `#F2EEE4` | ground | |
| Graphite text | `#22252A` | paper | 13.27:1 on paper, 12.02:1 on paper title block |
| Secondary text | `#5C5A55` | paper | 5.95:1 on paper, 5.39:1 on paper title block |
| Recorder red (accent) | `#B4281F` | paper only | 5.55:1 on paper, 5.03:1 on paper title block. **Never on the blue (1.95:1).** |
| Paper title block fill | `#E9E3D6` | paper | |
| Chart rules | `#DCD5C6` | paper, decorative | (red text never sits on it; it would be 4.4:1) |
| Layout blue (sheet 2) | `#17306B` | ground, with dye mottle | |
| Ink on blue (= the paper colour, reversed out) | `#F2EEE4` | blue | 10.84:1 on blue, 14.81:1 on blue title block |
| Secondary on blue | `#A9B8D6` | blue | 6.29:1 on blue, 8.59:1 on blue title block |
| Pen red, lifted (accent on blue) | `#FF8F84` | blue only | 5.69:1 on blue, 7.78:1 on blue title block |
| Blue title block fill | `#0E1A38` | blue | |
| CTA | `#22252A` fill, `#F2EEE4` text | paper | 13.27:1 |

All text pairs pass 4.5:1. The text on the blue is deliberately the paper colour, so sheet 2 reads as the same stock and ink, reversed. The dye mottle only darkens the blue, so text contrast on it can only rise. Bulma and Goku should still spot-check the lightest mottle areas in the build.

### Type
**Newsreader + IBM Plex Mono** (A's pairing, both on Google Fonts), on both papers.
- Newsreader is used for headlines and body copy: weight 300 on paper, and **400 on the blue**, because a light serif thins out when reversed. The italic is kept for the one red phrase on each paper sheet.
- IBM Plex Mono, in caps with 0.06em tracking, is used for every engineering voice: readings, axis, title block, parts list, balloons, dimensions and callouts.

Why A's pairing and not B's: Plex Mono already does B's drawing job (it is an engineering face), and the drawing's character comes from the linework, the balloons and the title block, not from condensed caps. Archivo's heavy condensed caps would have pulled sheet 2 towards a different brand. One serif voice across all three sheets is what makes it read as one file.

### Motion rules (for Goku): one clock, two kinds of movement
The file has one clock: **1 tick = 120 ms = one chart hour.** Everything is either continuous or indexed, and both run on that clock.
- **Continuous (A's pen):** constant speed, linear. The pen draws 24 hours in 24 ticks (2.88 s). In the final version, the sheet swap runs at the **same speed as the pen**, one hour column per tick (2.88 s), so laying a new sheet feels like the recorder advancing.
- **Indexed (B's quarter-turns):** each step is a 2-tick move (240 ms) with a hard-stop ease, `cubic-bezier(.2,0,0,1)`, followed by a 1-tick hold. There is no overshoot, spring or bounce, ever. The steps are: 3 cap quarter-turns, 5 separations, 1 scale change, 1 finish change, and the reverse steps for reassembly.
- **Fades:** 4 ticks, linear, used only for text and table rows.
- **How they combine:** the continuous layer marks time passing, and the indexed layer marks things happening. Because they share one tick, a quarter-turn always lasts exactly two chart hours of pen travel, which keeps the page feeling like one instrument.
- **Entrance:** the pen touches down at 00 (ink blot) and draws for 24 ticks. The readings tick hour by hour with it. When the pen reaches the bottle's column (15:00), the bottle rises into view from the base upwards (a linear clip reveal, like mercury), then the copy fades in. The readings settle on "Outside · peak 14:00 · 31.0 °C / Inside · 00–24 h · 4.0 °C*".
- **Idle:** still. No sway, no float.
- **Reduced motion:** no pen draw and no stepping. Each sheet swap is a single cut at the midpoint of its scroll range, and parts jump to place. This is in the sketch (checked with `--force-prefers-reduced-motion`).

### The page change (the key risk) and how it is handled
Six things stay put across the turn, so it reads as a sheet change in one file, not a new site:
1. **The bottle** is one object above all the sheets and never moves off its base point.
2. **The red line** is the same seeded path at the same height on all three sheets. Only its ink and label change: "Inside" → "DATUM A" → "24 h · still 4.0 °C".
3. **The title block** keeps the same position, grid and fields on every sheet. Only the sheet number, scale and finish change, so you watch "1 of 3 · Proof" become "2 of 3 · Drawing" as the edge passes it.
4. **The header** keeps the same brand line and the same nav; only the underline moves.
5. **The grid:** the new sheet is laid along the chart's own hour columns, so the transition uses the chart's own geometry.
6. **The type** stays the same pairing and the same left text column at the same coordinates.

**In the sketch:** the swap is scroll-scrubbed and quantised to the 24 columns (24 hard steps), with the pen carriage at the edge. Use the jump buttons in the top bar (Mid-turn, Mid-turn back) to see it frozen halfway.

**Intended final version:** scroll-*triggered*, not scrubbed. When the teardown section is reached, the carriage runs left to right at pen speed (1 column per tick, 2.88 s) and lays the blue. The red line changes ink as the carriage passes over it, so you see the red become the datum. The bottle stays still the whole time, and after the last column the 3D model steps down to the drawing scale in one indexed step. The camera stays square-on: front elevation for the whole teardown, never three-quarter. The return to paper is the same move.

**Phones (not sketched):** 12 two-hour columns instead of 24. The parts list stacks under the drawing, and the balloons stay on the parts.

### Parts list (sheet 2)
| No. | Part | Material (concept) |
|---|---|---|
| 1 | Carry loop | Steel wire, silicone sleeve |
| 2 | Cap shell | Steel, powder coat |
| 3 | Insulated plug | PP, foam filled |
| 4 | **Gasket ring** (accent) | Silicone · "the only way in" |
| 5 | Body · section A–A | 18/8 stainless, two walls, vacuum gap, threaded neck (one welded part) |
| 6 | Foot pad | Silicone |

Six parts, not B's seven. B listed the threaded neck and the double wall separately, but they are one welded body, and you can't unscrew a vacuum. The walls are shown honestly in the section instead.

### Finishes (sheet 3)
Switching is one indexed step, and the log records it like a reading (timestamp plus "Finish set · name"), with the title block's Finish cell updating too.

| Name | Hex | Note |
|---|---|---|
| Raw Steel | `#A7AEB4` | default |
| Graphite | `#2E3338` | |
| Frost | `#DCE3E6` | |
| Layout Blue | `#1F3F8A` | ties to sheet 2 |

Dropped: Ember (a red bottle would compete with the one accent), plus Night Shift, Signal and Olive Drab. Rule: **sheet 2 always draws the bottle in raw steel**, because a drawing shows the material, not the finish. This also keeps a Layout Blue bottle from disappearing into the blue sheet. The sketch does this.

### Hand-made element
Only one: **the pen trace** (seeded tremor, ink blot at touch-down), which runs through all three sheets. B's scribe burr is dropped, so sheet 2's lines are clean, ruled draughting. The dye mottle stays as the material of the blue ground, not as a mark. Two hand-made marks would break the one-element principle.

### Against past work
No bounce, brush stroke, wordmark behind the product, drop entrance, three-quarter explode with edge labels or ticket. Nothing repeats Mallo.

### Recommendation: the merge over plain A, if the turn is built as described
I recommend this merge over plain A. With the name Datum 750, a flat line only becomes a *datum* if there is a drawing measured from it, and sheet 2 is that drawing. The merge adds B's "I could take it apart" without weakening A's one image, because the image (the line) carries straight through. A is still the safer build. It has one ground, one teardown and no sheet swap, and it costs Goku and Bulma less. If Karim wants a cheaper test run, plain A with the numbered parts list under the section cut is the fallback, and it loses the datum payoff. If the swap can't be made to feel like the same file (see risks), choose plain A rather than ship a seam.

## Files (created / changed)
- Created `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/sketches/direction-ab.html`: self-contained, Google Fonts only, desktop 1440×900 canvas scaled to the window.
- Created `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/03-piccolo-merged.md` (this report).
- BRIEF.md was not touched; Whis records the decision.

## How I checked it
- Rendered in headless Chrome at 1440×932 (stage 1440×900) at six points: p 0 (hero after the entrance), 0.18 (mid-turn), 0.40 (cap turns), 0.60 (sheet 2 fully exploded), 0.88 (mid-turn back), 1.0 (sheet 3). I looked at every screenshot. I also rendered the finish click (`#p=1&c=1` and `&c=3`): the bottle, log line, row marker and title-block Finish cell all update. Reduced motion was rendered with `--force-prefers-reduced-motion`.
- Console: captured with `--enable-logging=stderr --v=1` in three states (load, `#p=0.6`, `#p=1&c=3`), with no messages or errors. I confirmed the capture works with a probe page that logs an error. I re-rendered all states and rechecked the console after the final edit.
- **Overlapping corner label from sketch A, fixed:** the fixed "sketch note" covered the "24 h" axis label. Sketch labelling now lives in a separate 32 px bar above the design, the concept label sits in the header and title block, and the title block clears the axis. In the final render, "24 H" is visible on sheets 1 and 3.
- All contrast ratios were computed with the WCAG formula (script), as listed in the table above.
- Helper for anyone reviewing: `direction-ab.html#p=0.6` opens at any point of the scroll, and `&c=0..3` clicks a finish. The top-bar buttons jump between states.

## Not verified / risks
- **The seam is still the risk.** The sketch's scrubbed column wipe proves the geometry. The scroll-*triggered*, pen-speed version I describe is not built, and its feel (does 2.88 s feel calm or slow?) only shows up in Goku's build.
- **Two inks for one accent.** `#FF8F84` is visibly pinker than `#B4281F`. The continuous line makes it read as the same pen in the sketch, but Karim should judge it. Darkening the blue to make the paper red work isn't possible: even the darker title-block blue gives `#B4281F` only 2.67:1.
- **Scale step.** The bottle shrinks to 0.75 when sheet 2 arrives so the exploded stack fits. In 3D this must be one indexed step, not a camera dolly, or it reads as a zoom.
- **Length.** Three sheets plus a pinned teardown is a long scroll. The sketch uses 720vh. Goku should keep the exploded hold short.
- **Claims.** Materials and figures are concept values. I removed B's "every part replaceable" from the copy. If Karim wants it back, it's a brand promise to confirm.
- **Not checked:** mobile layout (not sketched), Firefox/Safari, keyboard path through the sticky stage beyond the top-bar buttons and finish buttons, and real font-loading flashes (the sketch uses `display=swap`).
- Sheet 2's empty parts-list rules before the parts lift are intentional (a blank form filling in), but the empty rows could look unfinished to some eyes.

## Questions for Karim
1. Merge or plain A? My recommendation is the merge, with plain A as the cheaper fallback.
2. Is the lifted pen red on the blue (`#FF8F84`) acceptable as "the same accent"?
3. CTA: "Join the test list" is a placeholder. What should the concept site's single action be?
4. Four finishes (Raw Steel, Graphite, Frost, Layout Blue): keep, or add a fifth?

## Next
- **Whis:** take the sketch to Karim (open `direction-ab.html` and scroll, or use the top-bar jumps) and record the decision in BRIEF.md.
- **Gohan (if the merge is chosen):** copy for three sheets: sheet 1 hero (current pick used), sheet 2 heading and body ("Six parts on one axis." is a draft), sheet 3 closing (your closing line is used as the headline), the CTA label, the concept footnote, and parts-list wording.
- **Bulma (checkpoint 2):** the model needs six separable parts along one axis, a cap with visible grip ribs (they show the quarter-turns), a half-section of the body (two walls, empty gap, threaded neck welded on), and the base exactly at the origin, because the base sits on Datum A.
- **Goku (later):** the motion rules above are the contract: one 120 ms tick, continuous moves are linear, indexed steps are 240 ms hard-stop plus a 120 ms hold, and nothing overshoots.
