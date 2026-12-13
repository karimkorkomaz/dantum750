# Directions: insulated steel bottle (Piccolo, checkpoint 1)

The product: a 750 ml double-wall vacuum steel bottle with a screw cap, a carry loop and a gasket.
What it *does* is unusually quiet. It keeps something unchanged while everything around it changes.
Each direction below starts from a different answer to "what is this bottle like?"

| | A · Flat Line | B · Layout Blue | C · Daily Object |
|---|---|---|---|
| Character | steady, exact, quietly scientific | engineered, plain-spoken, tool-like | warm, tactile, kept for years |
| Feeling to leave with | "it doesn't change" | "I could take it apart and fix it" | "I want to hold that" |
| Motion | slow, linear, no overshoot | stepped, indexed, hard stops | unhurried, damped, hand-placed |
| Ground | chart paper, cream | layout-fluid blue | limestone shelf in morning light |

None of them uses Mallo's territory: no bounce, no brush stroke, no giant wordmark behind the product, no drop entrance, no three-quarter explode with edge labels, no ticket.

Sketches (open directly in a browser):
`handoffs/sketches/direction-a.html`, `direction-b.html`, `direction-c.html`.

---

## A · Flat Line

**Character.** Steady, exact, quietly scientific. A keeper. For people who fill a bottle in the morning and expect it to be the same at night: commuters, shift workers, cyclists.
**Feeling to leave with:** *it doesn't change.*

**One-line idea.** The page is a chart recorder for a day. The world's temperature swings, and the water's line stays flat.

**Signature idea, and why it fits.** Two lines run across the hero over a 24-hour axis. One is a dotted graphite line for the outside temperature, which rises into the afternoon and falls at night. The other is one red pen trace for the water, and it stays flat. The bottle stands on the red line. Holding temperature is the only thing an insulated bottle really does, and a flat line is the clearest picture of "nothing happened", which is the product working. As the page scrolls, the hour axis advances (00 → 24) and the readings update, so the whole page is paced like one day passing.

**Hero composition.** Bottle standing right of centre at about 75% of the viewport height, whole, never cropped. Faint hourly rules run vertically like chart paper. The red trace crosses the full width behind the bottle at about two-thirds height. The headline sits top left in a light serif, and two small mono readings sit bottom left ("Outside 31.0 °C / Inside 4.0 °C"). Lots of empty paper.

**Hand-made element.** The pen trace. It has a seeded tremor, an ink blot where the pen first touches down, and slight weight changes, like a recording pen on a drum. It is the only drawn mark on the page, and everything else is ruled.

**Entrance (instead of a loader).** The pen touches down at 00 and draws the red line across at a constant speed. The bottle rises into place from below, revealed upward like mercury in a thermometer, and stops exactly at rest with no overshoot. Copy and readings fade in last. If loading is slow, the pen keeps drawing and the reading shows "Loading NN%" in the readings slot. Reduced motion: the line is already drawn and the bottle fades in.

**Motion language (for Goku).** Linear or near-linear easing with long durations (2–3 s for big moves) and no bounce, spring or overshoot. Time moves at one constant rate. Rotation is slow and continuous, never flicked. If anything snaps, it is wrong.

**Teardown approach.** A **section cut**, not an explode. A vertical cutting plane (marked A–A, dash-dot in red) slices the bottle in half while the camera holds square-on. The cut face shows the outer wall, the vacuum gap (literally empty), the inner wall, the cap shell, the insulated plug and the gasket. Labels sit in one right-hand column in mono caps with straight leaders. Only the gasket gets the red accent, because it is "the only way in". Scrolling moves the cut plane across the bottle, and the last frame is the full section. On phones, the label column moves below the bottle with numbered dots, since a cut reads well at narrow widths.

**Palette.**
| Role | Hex | Notes |
|---|---|---|
| Ground (chart paper) | `#F2EEE4` | |
| Text (graphite) | `#22252A` | 13.3:1 on ground |
| Secondary text | `#5C5A55` | 5.95:1 on ground |
| Accent (recorder red): water line, one heading phrase, gasket | `#B4281F` | 5.55:1 on ground (text OK). Never as text on graphite (4.1:1, fails) |
| Cold reading (used once) | `#1E4A78` | 7.86:1 on ground |
| Chart rules | `#DCD5C6` | decorative only |

**Type.** Newsreader (light 300, italic for the accent phrase) for headings and body, and IBM Plex Mono for readings, axis and labels. Both are free on Google Fonts.

**Colourways.** Switching feels like taking a reading. The bottle turns slowly to a new angle, the colour changes as it passes, and the reading line logs the new name with a timestamp.
| Name | Hex |
|---|---|
| Raw Steel | `#A7AEB4` |
| Graphite | `#2E3338` |
| Frost | `#DCE3E6` |
| Night Shift | `#1E2B3A` |
| Ember | `#8C2F24` |

**Closing.** The trace reaches 24 and stops. The bottle is unchanged on the line. The closing line goes there (Gohan's call; placeholder: "Poured at seven. Still seven.").

**Risks.**
- It could read as a data page if the chart gets busy. Keep it to two lines and two readings, with no extra charts or numbers.
- The temperature figures must stay plausible and labelled as concept figures. The flat line is an idealisation, so add a footnote that real-world drift is small but not zero.
- Slow, linear motion can feel sluggish. Goku needs durations that feel calm rather than slow (about 2–3 s for the big moves, and never longer for UI).

---

## B · Layout Blue

**Character.** Engineered, plain-spoken, tool-like. Built to be carried for years and repaired, not replaced. For people who own good tools and read spec sheets.
**Feeling to leave with:** *I could take it apart and fix it.*

**One-line idea.** The site is a machinist's drawing scratched into blue-dyed steel. Every part is numbered, and every part comes off.

**Signature idea, and why it fits.** *Layout fluid* is the deep blue dye machinists paint on steel before marking it out. Scribed lines cut through the dye to bright metal. The whole page is that surface. Dimension lines, the centre line and the sheet border are scratched in, and the product is presented as a drawing sheet with a title block (part, material, finish, concept status). A steel bottle shown on the material of steel-working reads as honest construction, not lifestyle. Note: this is not a blueprint (cyan with white lines). It is dye on metal, with mottled texture and burred, overshooting lines.

**Hero composition.** A drawing-sheet frame inset from the viewport. A heavy condensed headline in caps is set top left. The bottle stands in front elevation right of centre, whole, with a scribed 265 mm height dimension, a Ø 75 mm diameter dimension and a centre line. A callout reads "Cap · 3 turns". The title block sits bottom right. The product is the only solid object, and everything else is line.

**Hand-made element.** The scribe marks. They are slightly irregular scratched lines with burrs (a small displacement), overshooting corners the way a hand scriber does, and the uneven dye mottle underneath. A secondary touch is punch-stamped letters for the brand mark, each letter at a slightly different depth and baseline.

**Entrance.** First, the scriber draws the sheet: border, centre line, then dimensions, in short stepped strokes. Then the bottle assembles on the centre line. The foot pad, the body and the gasket seat in order. The cap descends and screws on in exactly three stepped quarter-turn indexes, with a hard stop on each, then the title block fills in. Reduced motion: the drawing is already there and the bottle appears assembled.

**Motion language (for Goku).** Mechanical and indexed. Moves happen in counted steps (quarter-turns, 90° indexing) with short, firm ease-out and a hard stop, and no bounce. Think vice and lathe, not spring. Durations are short (150–400 ms per step) and are repeated to count turns. The idle state is still, with no sway.

**Teardown approach.** **Unscrew along the axis**, in a square-on front elevation (not three-quarter). The cap unscrews in counted turns and lifts away. The plug, gasket, body, neck and foot pad separate vertically along the scribed centre line, evenly spaced. Each part gets a **numbered balloon** (circle and leader, the engineering BOM convention), keyed to a parts list beside it (number, part, material). The gasket's balloon and row are the only accent. On phones, the balloons stay on the parts and the parts list stacks below, so there are no edge labels.

**Palette.**
| Role | Hex | Notes |
|---|---|---|
| Ground (layout fluid) | `#17306B` | mottled texture over it |
| Text and scribe lines (bright steel) | `#E6EAEE` | 10.4:1 on ground |
| Secondary text | `#A9B8D6` | 6.29:1 on ground |
| Title block fill | `#0E1A38` | steel text 14.2:1, secondary 8.59:1 |
| Accent (brass): CTA outline, gasket callout, "Concept only" | `#E8B54A` | 6.66:1 on ground, 9.1:1 on title block |

**Type.** Archivo at a condensed width (wdth about 72, weight 800) for headings, Archivo at regular width for body, and Martian Mono for labels, title block and the parts list. All are free on Google Fonts. Archivo's width axis lets one family do both drawing caps and readable body.

**Colourways.** Presented as *finishes* on the title block. Switching indexes the bottle 90° in one firm step, and the finish changes as the face turns away. The title block's Finish cell updates with it.
| Name | Hex |
|---|---|
| Raw 304 | `#A9B0B7` |
| Black Oxide | `#22262B` |
| Layout Blue | `#1F3F8A` |
| Signal | `#D8692B` |
| Olive Drab | `#4E5636` |

**Closing.** Sheet 4 of 4. The cap screws back on, the drawing is complete and the title block is signed "concept". Placeholder line for Gohan: "Built like a tool, not a gift."

**Checkout metaphor (if one is added later).** A workshop order sheet or job card, with part numbers and a stamped "issued" mark. Not a ticket.

**Risks.**
- The look is the closest to an existing visual language (technical drawing), so execution decides it. The dye mottle and scratched lines must feel physical, or it becomes "blueprint template".
- "Every part replaceable" is a product claim. Keep it as a concept statement, or confirm with Karim that the fictional brand offers spare gaskets and caps.
- A dark blue page is heavy for a long scroll. Keep sections short and the copy sparse.
- The condensed caps headline must still say what the product is (it does: "A 750 ml steel bottle…").

---

## C · Daily Object

**Character.** Warm, tactile, grounded. The thing you keep on the shelf by the door, carry by one finger, and still own in ten years. Calm but not cold, and warm without being playful. For people who buy fewer, better things.
**Feeling to leave with:** *I want to hold that.*

**One-line idea.** One object on a shelf in morning light, with a hand-written kraft tag tied to its loop.

**Signature idea, and why it fits.** A **kraft paper tag tied to the carry loop** with string, its colour name and number hand-written (No. 03 · Moss). The carry loop is a real feature of this product, and the tag makes it the emotional centre: the bottle is something you pick up by that loop. When the colourway changes, the tag turns over and shows the new name. The colours are named after things people keep (clay, moss, tea, slate, stone), and the swatches are shown as glaze test tiles.

**Hero composition.** A low shelf line across the lower part of the viewport. The bottle stands on it right of centre at about 75% height, whole, with the tag hanging to its right. Soft morning window light falls across the wall in two blurred bands, and the bottle casts a long, faint shadow up and to the right. A warm serif headline sits bottom left, near the shelf, so the object and the words share one surface. It is quiet, with a lot of wall.

**Hand-made element.** The hand-written tag (string, punched hole, pencil-like lettering). The colourway tiles have slightly irregular, hand-cut corners. Everything else is set type.

**Entrance.** The light comes up. The page starts in dim early light, and a warm band of window light sweeps across the wall and brightens the bottle in place. Nothing drops, flies or assembles. When the light settles, the tag swings once on its string and comes to rest (damped, one and a half swings, no bounce). Then the copy fades in. Reduced motion: everything starts lit and the tag hangs still.

**Motion language (for Goku).** Unhurried and weighty, as if moved by a hand. Use ease-in-out over 0.8–1.4 s for object moves, damped with no overshoot. The tag is the only pendulum on the page. Turns are gentle and partial (a quarter turn to show the loop, never a full spin). Colour changes cross-fade over about 0.9 s like a change in light.

**Teardown approach.** **Knolling.** The camera tilts down to a high three-quarter top view of the shelf. The bottle comes apart and the parts are laid out side by side in a neat row on the surface, square and evenly spaced, the way you lay out parts to clean them. Order: loop, cap shell, plug, gasket, body, foot pad. Each part has a small kraft tag label beside it, not leader lines. The copy explains how to clean each part, which makes the teardown useful. On phones, it becomes a 2×3 grid of parts with the tag under each.

**Palette.**
| Role | Hex | Notes |
|---|---|---|
| Ground (limestone wall) | `#ECE6DA` | very light paper grain |
| Text (warm near-black) | `#2A2620` | 12.1:1 on ground |
| Secondary text | `#6B6458` | 4.71:1 on ground |
| Accent (fired clay): one heading phrase, active tile ring | `#9C4A2A` | 4.93:1 on ground; use at heading sizes |
| Links and small labels (olive) | `#4F5A3A` | 5.92:1 on ground |
| Tag (kraft), tag only | `#C8A472` | ink on it 6.45:1 |
| Shelf | `#DCD3C3` | decorative |

**Type.** Young Serif for headings, Hanken Grotesk for body and UI, and Nanum Pen Script for the tag and tile names only, as the hand-written voice. All are free on Google Fonts.

**Colourways.** The bottle stays where it is. The light shifts, the colour cross-fades, and the tag flips to the new number and name. The tiles are the swatches (tested in the sketch: click them).
| Name | Hex |
|---|---|
| 01 Limestone | `#D9D2C4` |
| 02 Kiln | `#A24E2E` |
| 03 Moss | `#5E6B45` |
| 04 Tea | `#B58A57` |
| 05 Slate | `#3F4650` |

**Closing.** Evening light. The same bottle sits on the same shelf, and the tag is turned to the visitor's chosen colour. Placeholder line for Gohan: "Keep it. That's the point."

**Checkout metaphor (if one is added later).** A shop's hand-written paper parcel label. Not a ticket.

**Risks.**
- Of the three, this is closest to Mallo in warmth. It stays clear of Mallo only if the motion stays weighty and calm (no hops or spins) and the tag remains the single hand-made mark.
- "Warm, earthy, serif" is a common lifestyle-brand look. The tag and the knolling teardown are what make it specific, so they have to be done well.
- Light effects can slide into generic glow. The light must be soft and shaped like a window, and must never sit on the product as a rim light.
- Script type is limited to a few words on the tag and tiles.

---

## Recommendation: A · Flat Line

A is the only direction whose signature idea *is* the product's function. The flat line against the swinging day explains vacuum insulation in a single image before anyone reads a word, and the section-cut teardown then shows why the line is flat. It is also the furthest from Mallo: slow and exact instead of bouncy, ruled instead of brushed, a line instead of a wordmark. It gives Goku one clear rule (constant rate, no overshoot), which keeps the build disciplined.

B is a strong second and the better choice if Karim wants the brand to feel durable and repairable rather than thermal. C is the most immediately likeable, and the most likely to look like other lifestyle sites.

A possible mix if Karim wants it: A's world and motion with B's numbered parts list under the section cut. Don't mix C's warmth into A; it would soften the one idea.
