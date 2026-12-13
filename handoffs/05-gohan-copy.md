# Copy deck: Datum 750, the test file — Gohan

## Done
The complete copy deck for the three-sheet site, below: header, sheets 1–3, footer, SEO/share, and accessibility text. Options are given only for the h1, the closing headline and the CTA, each with a pick. Everything else is final.

Conventions in this deck:
- `*...*` marks the **one red italic phrase** in a paper headline (Newsreader italic, recorder red `#B4281F`).
- `MONO CAPS` lines are set in IBM Plex Mono caps. I've written them in caps where the case matters. Bulma can also set them in sentence case and use `text-transform`.
- `*` (a trailing asterisk on a figure) points to the concept footnote. Every performance figure on the site carries it.
- Figures used, and no others: 750 ml · cold 24 h · hot 12 h · 18/8 stainless, double wall, vacuum gap · outside 14 °C at 05:00, peak 31 °C at 14:00 · water 4.0 °C · Ø 75. There's no promise of replaceable parts anywhere.

---

## 1. Header (all three sheets, identical)

| Element | Copy |
|---|---|
| Brand line | `DATUM 750 · TEST FILE · CONCEPT` |
| Nav 1 | `1 · PROOF` |
| Nav 2 | `2 · DRAWING` |
| Nav 3 | `3 · FINISHES` |
| Nav aria-label | `Sheets` |

---

## 2. Sheet 1 · Proof (paper)

**Eyebrow:** `SHEET 1 OF 3 · PROOF`

### h1: options
1. **The insulated steel bottle, *measured twice.*** ← **pick**
2. The insulated steel bottle that *holds the line.*
3. The insulated steel bottle, *on the record.*

**Why 1 still wins:** the site now measures the bottle twice. Sheet 1 measures it in time (the chart), and sheet 2 measures it in space (the drawing). So the headline has become literally true of the page's structure, and "measure twice" brings precision with it. Option 2 describes the hero image well, but "hold the line" is a stock phrase. Option 3 is quieter and weaker.

### Body (lede)
> Two steel walls and a vacuum keep 750 ml cold for 24 hours or hot for 12.* The red line is the water; the dotted one is the day.

### Chart readings (bottom left, `MONO CAPS`)
While the pen draws, both rows tick hour by hour:
- `OUTSIDE · 09:00 · 24.3 °C` (pattern: `OUTSIDE · hh:00 · nn.n °C`)
- `INSIDE · 09:00 · 4.0 °C*` (pattern: `INSIDE · hh:00 · 4.0 °C*`)

When the pen stops at 24:00, they settle on:
- `OUTSIDE · PEAK 14:00 · 31.0 °C`
- `INSIDE · 00:00–24:00 · 4.0 °C*`

The inside row is set in recorder red. The outside row is set in secondary graphite `#5C5A55`.

### Axis label
- Axis title (left end of the axis, `MONO CAPS`): `TIME OF DAY · H`
- Ticks: `00  03  06  09  12  15  18  21  24`. On phones, show every 6 h: `00  06  12  18  24`.

### Title block (fields as `label → value`)
| Label | Value |
|---|---|
| File | Datum 750 · Test file |
| Sheet | 1 of 3 · Proof |
| Status | Concept product (red) |
| Part | Bottle, 750 ml |
| Cold / hot | 24 h / 12 h* |
| Scale | Reference |

(Sheet 1 is the reference that sheet 2 is scaled against. That's why the value is "Reference" and not the sketch's "1 : 1 (stand-in)": the screen isn't 1 : 1, and a drawing wouldn't claim it was.)

### Concept footnote (bottom, `MONO`, secondary)
> \* Concept figures, not test results. A real bottle warms slowly over 24 h; the line is drawn flat to show the principle.

---

## 3. Sheet 2 · Drawing (layout blue)

**Eyebrow:** `SHEET 2 OF 3 · DRAWING`

### Heading (h2)
> **Six parts on one axis, and nothing between the walls.**

(No red italic on this sheet. The headline accent is paper-only, and the red on this sheet belongs to the datum and the gasket.)

### Body
> Three quarter-turns free the cap, and the rest comes apart along the centre line. The body is one welded part: two walls of 18/8 stainless with a vacuum between them. With no air in the gap, heat has almost no way across, and the gasket ring seals the only way in. That is why the red line stays flat.

(Piccolo's "the only way in" lives here, in a full sentence, where it reads naturally. The callout below gets a three-word version.)

### Cap quarter-turn steps (`MONO CAPS`, ink on blue, beside the cap)
One label per indexed step. Each replaces the one before it.
1. `CAP · TURN 1 OF 3 · 90°`
2. `CAP · TURN 2 OF 3 · 180°`
3. `CAP · TURN 3 OF 3 · 270°`
4. Hold after turn 3, as the cap lifts: `CAP · FREE`

Reduced motion (no stepping): show the single static label `CAP · OFF IN 3 QUARTER-TURNS`.

### Part callouts (name + concept material; leader line with an arrowhead)
Line 1 is the name, in ink `#F2EEE4`. Line 2 is the material, in secondary on blue `#A9B8D6`. On the gasket, both lines and the leader use lifted pen red `#FF8F84`. Each line is at most three words.

| Order (top → bottom) | Line 1 · name | Line 2 · material (concept) |
|---|---|---|
| 1 | `CARRY LOOP` | `STEEL WIRE, SLEEVED` |
| 2 | `CAP SHELL` | `POWDER-COATED STEEL` |
| 3 | `INSULATED PLUG` | `FOAM-FILLED PP` |
| 4 (red) | `GASKET RING` | `SILICONE · ONLY DOOR` |
| 5 | `BODY · SECTION A–A` | `VACUUM-WALLED 18/8 STEEL` |
| 6 | `FOOT PAD` | `SILICONE · ON DATUM A` |

Notes:
- **Gasket:** "the only way in" is four words with the material, so the callout uses `ONLY DOOR`. That's telegraphic, in the way drawing notes are, and the full phrase sits in the body copy above. If Karim prefers the original, use `GASKET RING` / `THE ONLY WAY IN` and move `SILICONE` to the alt text. That's the only rule I'd bend for it.
- **Foot pad:** `ON DATUM A` is literal, because the base sits on the datum line (Bulma's model has its base at the origin). It's the one quiet joke in the callouts. It also repeats the name's meaning.
- **Phones (edge labels):** use the same two lines, unchanged. No line is wider than `VACUUM-WALLED 18/8 STEEL` (24 characters).

### Datum and section labels
- On the red line, right end: `DATUM A`
- Section view, at the cutting-plane arrows: `A` and `A`
- Section title, under the body: `SECTION A–A`
- Optional small notes inside the section, if Bulma has room (ink on blue, no leaders needed): `OUTER WALL` · `VACUUM` · `INNER WALL`
- Diameter dimension (keep it from the sketch): `Ø 75`

### Title block
| Label | Value |
|---|---|
| File | Datum 750 · Test file |
| Sheet | 2 of 3 · Drawing |
| Status | Concept product (lifted red) |
| Part | Bottle, 750 ml · 6 parts |
| Material | 18/8 stainless |
| Scale | 3 : 4 of sheet 1 |

---

## 4. Sheet 3 · Finishes (paper)

**Eyebrow:** `SHEET 3 OF 3 · FINISHES`

### Closing headline (h2): options
1. **The temperature you poured is the temperature *you drink.*** ← **pick**
2. Same water. Same temperature. *Later.*
3. Fill it at six. *Drink it as poured.*

**Why 1:** it's the whole claim in plain words, and the red phrase lands on the person, not the product. Option 2 is drier and funnier, but it reads as a joke more than a promise. Use it if Karim wants more wit. Option 3 adds a time that the chart doesn't show.

### Finishes (log rows, `MONO CAPS` for the name; the log-line in secondary)
| Finish | Log-line |
|---|---|
| `RAW STEEL` | Bare 18/8, brushed. As drawn on sheet 2. |
| `GRAPHITE` | Dark powder coat. Keeps scuffs quiet. |
| `FROST` | Pale powder coat. Looks cold either way. |
| `LAYOUT BLUE` | The drawing's blue, in powder coat. |

- Readings row after a switch: `LOGGED · hh:00 · FINISH SET · RAW STEEL` (Goku: use the pen's current hour, or a fixed `06:00`. Either reads fine.)
- Title-block Finish cell: the finish name, in sentence case (`Raw Steel`).
- Finish group aria-label: `Finish`

### 24 h end-of-line label (red, at the line's end tick)
`24:00 · STILL 4.0 °C*`

(I use `24:00` and not `24 H` so it matches the time-of-day axis and the readings.)

### CTA: options (the single action; nothing is sold)
1. **`RUN THE TEST AGAIN`** ← **pick.** Scrolls to the top and replays the pen. It needs no backend, collects nothing and promises nothing, and it fits the file: a test you can repeat.
2. `MARK UP THIS FILE`: opens a feedback route (mailto or form) to the studio. Good if the site's job is to collect reactions. It needs a destination, which Karim would have to choose.
3. `PRINT SHEET 2`: prints the drawing. Good as an object, but it needs a print stylesheet and a static SVG of the exploded view, which is extra build.

### Line under the CTA (`MONO`, secondary)
> Datum 750 is a concept. Nothing here is for sale.

(This works under any of the three CTAs.)

### Title block
| Label | Value |
|---|---|
| File | Datum 750 · Test file |
| Sheet | 3 of 3 · Finishes |
| Status | Concept product (red) |
| Part | Bottle, 750 ml |
| Finish | Raw Steel (updates) |
| Scale | As sheet 1 |

### Concept footnote
Same as sheet 1:
> \* Concept figures, not test results. A real bottle warms slowly over 24 h; the line is drawn flat to show the principle.

---

## 5. Footer
> Datum 750 is a concept product by Karim's Studio, 2026. Figures marked * are concept figures. Nothing is for sale.

---

## 6. SEO and share
| Tag | Copy | Length |
|---|---|---|
| `<title>` | `Datum 750 · Insulated Steel Water Bottle (Concept)` | 50 |
| meta description | `Datum 750 is a concept insulated steel water bottle: 750 ml, double-wall vacuum steel, cold 24 h, hot 12 h. Proved on paper, then taken apart.` | 142 |
| og:title | `Datum 750 · The insulated steel bottle, measured twice (concept)` | 64 |
| og:description | `A concept insulated steel water bottle, proved on chart paper and taken apart on the drawing. 750 ml, cold 24 h, hot 12 h (concept figures).` | 140 |
| og:image alt | `A steel water bottle standing on a flat red line across chart paper, while a dotted line for the day's outside temperature rises and falls around it.` | |
| application-name / favicon title | `Datum 750` | |
| apple-mobile-web-app-title | `Datum 750` | |

og:image alt assumes the share image is the sheet 1 hero. If Bulma uses the drawing instead, use the drawing alt text below, shortened to its first sentence.

---

## 7. Reduced motion and accessibility

**Chart aria-label** (on the sheet 1 chart SVG, `role="img"`; reused on sheet 3):
> Concept temperature record over one day. Outside air, dotted line: 14 °C at 05:00, rising to a peak of 31 °C at 14:00. Water in the bottle, red line: 4.0 °C from 00:00 to 24:00. Concept figures, not test results.

**Drawing alt text** (sheet 2 exploded view):
> Engineering drawing of the Datum 750 on blue, taken apart along its centre line into six labelled parts, from top to bottom: carry loop, cap shell, insulated plug, gasket ring, body and foot pad. The body's right half is cut away as section A–A, showing two steel walls with an empty vacuum gap between them. The foot pad stands on a red reference line labelled Datum A.

**Reduced motion:** the readings show their settled values at once (`OUTSIDE · PEAK 14:00 · 31.0 °C` / `INSIDE · 00:00–24:00 · 4.0 °C*`), and the cap shows `CAP · OFF IN 3 QUARTER-TURNS`. All part callouts are visible together. No copy changes otherwise.

**Live regions:** keep the readings `aria-live="off"` while they tick. After a finish switch, announce only the log row (`Finish set · Graphite`), politely.

---

## Files (created / changed)
- Created `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/05-gohan-copy.md` (this deck and report). No other file touched.

## How I checked it
- Counted the character lengths of the title, the meta description and the og fields with a script (numbers in the table).
- Checked the deck against the ban list (elevate, seamless, unleash, revolutionary, next-level, game-changer, immerse, "crafted for those who"), and for emoji and exclamation marks. None found.
- Checked every callout line for at most three words (`BODY · SECTION A–A` counts as three; the "·" isn't a word).
- Figures: only those in BRIEF.md and Piccolo's direction. No replaceable-parts claim. Every performance figure carries `*`. "Concept" appears in the title, header, title block, footnote, CTA note, footer, meta and og fields.
- I placed the copy against the sketch's slots (`direction-ab.html`: header, eyebrow, lede, readings, foot, title block, parts, finishes, CTA).
- No new name, so no new clash search. Datum 750 cleared in `02-gohan-names.md`, with a quick search only (not a trademark check).

## Not verified / risks
- **Line lengths are untested in the layout.** The sheet 2 body is four sentences (about 60 words), which may be long for the left column at 1440 px. If it overflows, cut the third sentence's second clause ("and the gasket ring seals the only way in").
- The `ONLY DOOR` callout is a judgement call (see the note on sheet 2). The alternative is ready.
- "Brushed" (Raw Steel) and "powder coat" (the other three) are concept finishes. They're plausible, and they're consistent with the cap shell being powder-coated steel.
- "A real bottle warms slowly" is deliberately not a number. If Karim wants a drift figure, it needs a concept value agreed first.
- The og:image alt assumes the share image is sheet 1.

## Questions for Karim
1. h1: keep "measured twice" (my pick), or "holds the line"?
2. CTA: "Run the test again" (my pick, nothing to build or collect) or "Mark up this file" (collects feedback, needs a destination)?
3. Gasket callout: `SILICONE · ONLY DOOR`, or the longer `THE ONLY WAY IN`?

## Next
- **Bulma (after checkpoint 2):** place the copy as written. Mono lines are caps. The red italic phrase is in `<em>`. On sheet 2, use leader-and-arrowhead callouts in the given order, with the gasket in lifted red. Title-block values per sheet are in the tables above.
- **Goku:** the cap step labels map one-to-one to the three indexed quarter-turns, plus `CAP · FREE` on the lift. Reduced-motion strings are in section 7.
- **Whis:** take the three questions to Karim at checkpoint 2.

---

## Addendum: look-dev fixes (M5/N5 cap label, D2 kicker) — Gohan

### 1. Cap shell material line (M5 for D1, N5 for D2)
The cap takes the body's finish, so the line should say that rather than name a coating.

| Line 1 · name | Line 2 · material |
|---|---|
| `CAP SHELL` | **`STEEL · MATCHES BODY`** ← pick |

This is true on every finish: the cap is bare steel on Raw Steel and coated on the others. It needs no code logic. It's also plainer than Piccolo's "STEEL, MATCHED TO THE FINISH", which is four words.

**Alternative, if Bulma prefers per-finish copy** (the line swaps with the finish):
- Raw Steel: `BEAD-BLASTED STEEL`
- Graphite, Frost, Layout Blue: `POWDER-COATED STEEL`

**Knock-on fix:** the look-dev spec makes Raw Steel *bead-blasted*, not brushed. That changes the Raw Steel log-line in section 4 above to:
`RAW STEEL` · Bare 18/8, bead-blasted. As drawn on sheet 2.
In D2, which has no sheet 2, it reads: Bare 18/8, bead-blasted. Shows the light.

### 2. D2 ("In hand") hero kicker
This replaces "DATUM 750 · CONCEPT", which repeated the nav wordmark. The h1 ("Made to be held.") doesn't name the product category, so the kicker has to carry both the category and the concept label.

1. **`CONCEPT · 750 ML INSULATED STEEL BOTTLE`** ← pick. This is Piccolo's suggestion with "BOTTLE" added, because without it the kicker could describe a flask or a tumbler.
2. `CONCEPT · INSULATED STEEL BOTTLE · TURN THE CAP`. This one names the hero's signature gesture right next to it, so it doubles as the affordance cue for twist-to-open. Use it if the turn control needs a stronger prompt. It drops "750 ML", which then has to appear in the lede.

Checks: neither string uses a banned word or an exclamation mark, and both include "concept" and "insulated steel bottle".
