# Copy deck: Datum 750, D2 "In hand" — Gohan

## Done
This is the complete copy for the D2 site. It replaces the "test file" deck in `05-gohan-copy.md`: sheets, chart, Datum A, "measured twice" and "Run the test again" are all gone.
- **What carries over:** the name, the concept figures, the part callouts (including `STEEL · MATCHES BODY` and `THE ONLY WAY IN`), the kicker and the concept labelling.
- **Section list:** Piccolo's `14-piccolo-d2-site-spec.md` hadn't landed when I finished. I wrote to the sections Whis listed (hero → how it's made → finishes → closing → footer), using the slot names from `site/src/lookdev/d2/copy.ts` where they exist. If 14 adds or renames slots, I'll map the copy over.

**Voice:** warm, tactile, calm. It describes a thing you keep and hold. The words stay specific (steel, thread, stone, coffee) and dry. Sentence case throughout, except kicker, labels and counters, which are set in caps per the spec.

**Figures**, and no others: 750 ml · cold 24 h · hot 12 h · 18/8 stainless, double wall, vacuum gap · three quarter-turns to open. Every performance figure carries `*`, which points to the footer note. There's no replaceable-parts promise.

---

## 1. Header
| Slot | Copy |
|---|---|
| Wordmark | `Datum 750` |
| Header button (cobalt; scrolls to finishes) | `Choose a finish` |
| Nav, if one is added (sentence case) | `The bottle` · `Inside` · `Finishes` |

---

## 2. Hero (Frame A)

**Kicker** (`kicker`): `CONCEPT · 750 ML INSULATED STEEL BOTTLE`

### h1: options
1. **Made to be held.** ← **pick.** Desktop: `Made / to be / held.` Phone: `Made to / be held.`
2. Hold on to it. Desktop: `Hold / on to / it.` Phone: `Hold on / to it.`
3. Pick it up. Desktop: `Pick / it / up.` Phone: `Pick it / up.`

**Why 1:** it says what the whole direction is about, and Karim fell for the frame with these words in it. Option 2 has the better double meaning (grip it, and keep it for years). It's my second choice if Karim wants a touch more wit. Option 3 is the feeling-to-leave-with as an order, but the hero's actual gesture is turning, not picking up.

**Category in the h1 (for Bulma):** the display line can't carry "insulated steel bottle" at 120 px in five columns. So the kicker should sit **inside** the `<h1>`, as its first, smaller line:

```html
<h1><span class="kicker">Concept · 750 ml insulated steel bottle</span> Made to be held.</h1>
```

That keeps the category in the h1 for search and screen readers, with no visual change.

### Lede (`lede`)
> 750 ml in double-wall steel. Cold for 24 hours, hot for 12.*

That's 60 characters, two lines at 32ch. It brings back the cold/hot claim that was dropped to fit, and it stays at two lines.

### Twist-to-open control (beside the cap)
| State | Counter | Button (and its aria-label) | Hint |
|---|---|---|---|
| Closed | `0/3` | `Turn the cap a quarter` | `or drag the cap to the left` |
| After turn 1 | `1/3` | `Turn the cap a quarter` | `or drag the cap to the left` |
| After turn 2 | `2/3` | `Turn the cap a quarter` | `or drag the cap to the left` |
| Free (270°) | `Free` | `Screw the cap back on` | `or drag the cap to the right` |
| Screwing back | `2/3`, `1/3` (counting down) | `Screw the cap back on` | `or drag the cap to the right` |
| Seated again | `0/3` | as Closed | as Closed |

- **Screen-reader announcements** (one polite live region; these strings only):
  - `Cap turned a quarter. 1 of 3.`
  - `Cap turned a quarter. 2 of 3.`
  - `Cap free. The gasket ring is showing.`
  - `Cap screwed back on.`
- **Loading** (under the kicker): `LOADING NN%`
- **Body spin:** it has no visible hint, because the bottle invites it. Accessible description on the canvas: `Drag the bottle to turn it around.`
- The old `free` string ("Free in three quarter-turns") is retired. It's replaced by the `Free` counter (review 12, N4).

---

## 3. How it's made (Frame B, laid out on the stone)

**h2** (`h2`): **Six parts. One good thread.** (Kept. It's the right sentence.)

**Body** (`body`):
> Three quarter-turns and the cap is free. Lay it out and there are six parts. The body is one welded piece: two walls of 18/8 steel with nothing between them, and heat has almost no way across nothing.

(That's 3 sentences, about 45 words. If it has to be shorter, cut "Lay it out and there are six parts.")

### Part callouts
Name, then the material line. At most 3 words a line, except the loupe caption.

| Node | Name | Material line |
|---|---|---|
| `Carry_Loop_Group` | `CARRY LOOP` | `STEEL WIRE, SLEEVED` |
| `Cap_Shell` | `CAP SHELL` | `STEEL · MATCHES BODY` |
| `Plug` | `INSULATED PLUG` | `FOAM-FILLED PP` |
| `Gasket` | `GASKET RING` | `THE ONLY WAY IN` |
| `Body_Section` | `BODY` | `DOUBLE-WALL 18/8 STEEL` |
| `Foot_Pad` | `FOOT PAD` | `SILICONE · NO CLATTER` |

Changes from the look-dev build:
- **Body:** `18/8 STEEL, TWO WALLS` → `DOUBLE-WALL 18/8 STEEL`. It's three words, and it reads as one material, not a list.
- **Foot pad:** `SILICONE` → `SILICONE · NO CLATTER`. This gives the foot pad's line the same small "why" as the others: a silicone pad sets the bottle down quietly on stone. In D2 it replaces the D1 line `ON DATUM A`.
- **Gasket:** silicone is no longer on screen. It's named in the Frame B alt text.

### Loupe caption (on the stone, under the loupe)
| Name | Material line |
|---|---|
| `VACUUM GAP · SHOWN ×7` | `NOTHING BETWEEN THE WALLS` |

"×7" on its own read like a part count. "Shown ×7" says it's magnified.

---

## 4. Finishes

**h2:** **Four finishes, all steel underneath.**

**Body:**
> Only the outside changes. Inside, every Datum 750 is bare 18/8, so the water tastes of water.

| Finish | Line |
|---|---|
| `Raw Steel` (default) | Bare 18/8, bead-blasted. Shows the light. |
| `Graphite` | Near-black powder coat. Keeps scuffs quiet. |
| `Frost` | Pale powder coat. Looks cold either way. |
| `Workwear Blue` (was Layout Blue) | Deep blue powder coat, the colour of old overalls. |

- **Rename:** "Layout Blue" named the D1 drawing sheet, which no longer exists. "Workwear Blue" fits D2's kept-for-years character and keeps the same hex `#1F3F8A`. If Karim wants to keep "Layout Blue", the line becomes `Deep blue powder coat.`
- **Finish buttons:** visible name as above; aria: `Finish: Raw Steel` etc., with `aria-pressed`.
- **Live announcement on change:** `Finish set to Graphite.`

---

## 5. Closing line and CTA

### Closing line: options
1. **Coffee at seven. Still hot at five.*** ← **pick**
2. The temperature you poured is the temperature you drink.
3. Hold on to it. (Use this only if it isn't the h1.)

**Why 1:** it's a day in two times, with no adjectives. It's specific, warm and dry, and it sits inside the 12 h hot figure (10 h). Option 2 is still true and still good, but it's the old direction's voice. Option 3 is the quiet, sentimental ending, and it's best kept for the h1 slot.

### CTA: options (one action; it collects nothing)
1. **`Open it again`** ← **pick.** It scrolls to the top with the cap seated and focuses the turn control, so you get the signature gesture once more. It has no destination, no form and no data, and it fits the voice.
2. `Lay it out again`: it scrolls back to Frame B and replays the knolling.
3. `Choose a finish`: it repeats the header button. It's useful, but it's the same action twice.

**Line under the CTA:**
> Datum 750 is a concept. Nothing here is for sale.

---

## 6. Footer
> Datum 750 is a concept product by Karim's Studio, 2026. Nothing is for sale.
> \* Concept figures, not test results.

---

## 7. SEO and share
| Tag | Copy | Length |
|---|---|---|
| `<title>` | `Datum 750 · Insulated Steel Water Bottle (Concept)` | 50 |
| meta description | `Datum 750 is a concept insulated steel water bottle: 750 ml, double-wall vacuum steel, cold 24 h, hot 12 h. Turn the cap and take it apart.` | 139 |
| og:title | `Datum 750 · Made to be held (concept)` | 37 |
| og:description | `A concept insulated steel water bottle you open yourself: three quarter-turns, six parts laid out on stone. 750 ml, cold 24 h, hot 12 h (concept figures).` | 154 |
| og:image alt | `A bead-blasted steel water bottle with a ribbed cap and carry loop, standing on a travertine block in late sun against a terracotta wall.` | |
| application-name / apple-mobile-web-app-title | `Datum 750` | |

If the h1 changes, og:title follows it: `Datum 750 · <h1 without the full stop> (concept)`.

---

## 8. Accessibility and reduced motion

**Hero canvas** (`role="img"`, aria-label):
> Datum 750, a concept insulated steel water bottle, standing on a travertine block in late afternoon sun against a terracotta wall. Bead-blasted steel body, ribbed cap, carry loop.

**Frame B canvas** (`role="img"`, aria-label):
> The bottle taken apart and laid out on the stone in six parts: carry loop, cap shell, insulated plug, a silicone gasket ring, the body cut lengthwise, and a silicone foot pad. A magnified circle shows the cut wall: two steel walls with an empty vacuum gap between them.

**Reduced motion:**
- The entrance shows the cap already seated.
- Each turn jumps straight to its detent, and the counter and announcements are unchanged.
- In Frame B the parts appear already laid out, with labels visible.
- No copy changes, and the leaf dapple and camera drift stay still.

---

## Files (created / changed)
- Created `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/15-gohan-d2-copy.md`. No other file touched, and no site code.

## How I checked it
- I read the D2 sections of `10-piccolo-lookdev.md`, reviews 12 and 13, Bulma's D2 notes in `11-bulma-lookdev.md`, and the slot names in `site/src/lookdev/d2/copy.ts` (read only).
- I looked at `d2-a-1440.png` and `d2-b-1440.png`.
- Lengths for the title, meta, og fields and lede were counted by script.
- I checked against the ban list, for emoji and for exclamation marks: none.
- Every figure comes from the agreed set and carries `*`. "Concept" appears in the kicker, title, meta, og, the line under the CTA and the footer.

## Not verified / risks
- **Piccolo's 14 hadn't landed.** If it adds sections (say a spec strip or an "in use" frame), they need copy from me.
- **Not set in the layout.** Line lengths are estimates. The lede was written to Bulma's two-line limit at 32ch.
- **The closing line's times.** "Coffee at seven. Still hot at five." makes a concept heat claim in time-of-day terms (10 h, inside 12 h). It carries `*`.
- **The CTA's honesty.** The line under the CTA says nothing is for sale. It doesn't promise "nothing is collected", but the CTA pick itself collects nothing. If analytics are ever added, nothing in the copy becomes false.
- **The cap hint's contrast** (review 13) is a layout fix for Bulma. The copy is unchanged and works at any position.

## Questions for Karim
1. h1: keep "Made to be held." (my pick), or "Hold on to it."?
2. Closing line: "Coffee at seven. Still hot at five." (my pick)?
3. CTA: "Open it again" (my pick)?
4. Rename "Layout Blue" to "Workwear Blue", now that the drawing sheet is gone?

## Next
- **Bulma:**
  - Replace the strings in `copy.ts` with this deck.
  - Wrap the kicker inside the h1 (snippet above).
  - Add the live-region strings.
  - Wire "Open it again" to scroll to the top, seat the cap and focus the turn button.
- **Piccolo:** if your 14 has slots this deck doesn't cover, send them through Whis and I'll fill them.

---

## Spec 14 additions — Gohan

This section follows the section numbers in `14-piccolo-d2-site-spec.md`. **Where it differs from sections 1–8 above, this section wins.** Bulma: build from this section first, and use the sections above only for slots it doesn't mention.

### What changed in the deck above
- **Closing line.** Spec 14 caps it at 5 words, so "Coffee at seven. Still hot at five." no longer fits. The new options and pick are under §6.
- **How it's made, body.** The spec asks for the six parts in plain language. The new text is under §3.
- **Loupe caption.** `NOTHING BETWEEN THE WALLS` is 25 characters, over the 24-character limit. The new line is `EMPTY ON PURPOSE`.
- **Finishes.** The heading is unchanged. The body sentence ("Only the outside changes…") is now optional, because the spec has no body slot. Every finish line is now about how it feels to hold. There's a Moss line, and the Workwear Blue line is kept too.
- **CTA.** "Open it again" stays (reason under §6). It now follows the spec's behaviour (push in, cap off and on, panel), not my earlier "scroll to top". The scroll to the top belongs to "Start again".

### Nav
| Slot | Copy |
|---|---|
| Wordmark | `Datum 750` |
| Concept label | `Concept` |
| Finish chip (aria-label) | `Current finish: Raw Steel. Change finish` |
| Nav pill (scrolls to Finishes) | `Choose a finish` |

The nav pill and the closing CTA are two different actions, so they get two different labels.

### 1 · Hero
This is unchanged from §2 above:
- **Kicker:** `CONCEPT · 750 ML INSULATED STEEL BOTTLE`
- **h1:** **Made to be held.** (pick). Alternatives: *Hold on to it.* / *Pick it up.*
- **Lede:** `750 ml in double-wall steel. Cold for 24 hours, hot for 12.*`
- **Turn-control states:** as in the table in §2.

The spec wants a cap invitation in the lede. The turn control beside the cap already makes that invitation, so I've kept the cold/hot claim in the lede instead. If Bulma would rather have the invitation in the lede, use: `750 ml of double-wall steel. Give the cap three quarter-turns.`

### 2 · The seal
- **h2:** **Three quarter-turns. One ring.**
- **Body** (36 words):
  > The cap climbs 2.4 mm of thread in three quarter-turns and presses down on one silicone ring. That ring is the only way in or out. Close it, tip the bottle over, and nothing comes out.
- **Gasket label** (cream on the shade wall):
  - `GASKET RING`
  - `THE ONLY WAY IN`
- **Turn control:** the same strings as the hero, while the cap is on the neck.
- **Canvas aria-label:**
  > Close-up of the cap lifting off the neck, showing the steel thread and the silicone gasket ring that seals it.

  This doesn't name a colour, because the gasket's colour (cobalt or not) is still Karim's call.

### 3 · How it's made
- **h2:** **Six parts. One good thread.**
- **Body** (39 words, plain-language parts):
  > Laid out, it's six parts: a loop to carry it by, a steel cap, a foam-filled plug, one silicone ring, the body, and a pad to stand on. The body is two steel walls with nothing between them.
- **Labels** (all 24 characters or fewer):

| Name | Line | Chars |
|---|---|---|
| `CARRY LOOP` | `STEEL WIRE, SLEEVED` | 19 |
| `CAP SHELL` | `STEEL · MATCHES BODY` | 20 |
| `INSULATED PLUG` | `FOAM-FILLED PP` | 14 |
| `GASKET RING` | `THE ONLY WAY IN` | 15 |
| `BODY` | `DOUBLE-WALL 18/8 STEEL` | 22 |
| `FOOT PAD` | `SILICONE · NO CLATTER` | 21 |
| Loupe: `VACUUM GAP · SHOWN ×7` | `EMPTY ON PURPOSE` | 16 |

The aria-label for this canvas is unchanged from §8 above.

### 4 · Keeps
- **h2** (above the figures, the smaller element): **It keeps what you pour.**
- **Figures:**

| Figure (160 px) | Qualifier (15 px caps) |
|---|---|
| `24 h*` | `COLD` |
| `12 h*` | `HOT` |

- **Footnote** (12 px):
  > \* Concept figures, not test results. Real bottles drift slowly.
- **Canvas aria-label:**
  > The bottle back in one piece, standing in low sun with a long shadow. Cold for 24 hours, hot for 12, concept figures.

### 5 · Finishes
- **h2:** **Four finishes, all steel underneath.**
- **Optional sub-line**, if a slot is ever added: `Only the outside changes. Inside, every one is bare 18/8.`

**Finish names and lines** (each line is 12 words or fewer and says how it feels in the hand):

| Name | Line |
|---|---|
| `Raw Steel` | Bare 18/8, bead-blasted. Cool and fine-grained under the thumb. |
| `Graphite` | Near-black powder coat. Dry to the touch; keeps scuffs quiet. |
| `Frost` | Pale powder coat. Smooth, and it looks cold either way. |
| **`Moss`** (Piccolo's set) | Deep green powder coat. Quiet in the hand, at home outdoors. |
| `Workwear Blue` (my set) | Deep blue powder coat, the colour of old overalls. |

- **Moss vs Workwear Blue:** I side with Piccolo's Moss. Its reason is a design rule: a blue body would put cobalt in a fourth place. My rename only fixed the name. Both lines are ready. Karim decides.
- **Radio group:** aria-label `Finish`. Each option's accessible name is the finish name plus its line.
- **Live announcement** when the turn ends: `Finish set to Moss.`

### 6 · Closing (at dusk)

**Closing line options** (5 words or fewer, 120 px, columns 1–5):
1. **Still hot at dusk.\*** ← **pick.** Desktop: `Still / hot at / dusk.` Phone: `Still hot / at dusk.`
2. Hold on to it.
3. Same as you poured it.

**Why 1:** this section is lit at dusk, so the line describes the scene you're looking at. It also carries the 12 h claim without a number: a drink poured in the morning, still hot as the light goes. Option 2 stays my second choice for the h1, so use it here only if the h1 stays "Made to be held." and Karim wants the softer ending. Option 3 is accurate but flat.

**CTA options** (2–4 words, one accent pill):
1. **`Open it again`** ← **pick.** The spec's action takes the cap off and screws it back on, so the label says exactly what happens. It promises nothing and sells nothing.
2. `Hold this one`: Piccolo's placeholder. It's warm, but next to a finish name it reads like *reserve this one*, which sounds like buying, on a site that sells nothing.
3. `One more turn`: shorter and wry. It's good if the pill must be narrow on phones.

**Other closing slots:**
- **Note under the CTA** (10 words):
  > Datum 750 is a concept bottle. Nothing here is for sale.
- **Panel** (`role="status"`, 28 words, with the finish name filled in):
  > Datum 750 in {Finish}. This is a concept bottle, so it stops here: nothing is sold, nothing is saved, nothing is sent. Thank you for holding it.
- **Link after the panel:** `Start again`
- **Canvas aria-label:**
  > The bottle in {Finish}, standing on the stone at dusk with its shadow running to the edge.

### 7 · Footer
| Slot | Copy |
|---|---|
| Disclaimer (21 words) | Datum 750 is a concept product. It isn't made or sold, and its figures are concept figures, not test results. |
| Collection line | This site collects nothing and sends nothing. |
| Credit (6 words) | A concept by Karim's Studio, 2026. |

**Condition:** the collection line is only true with no analytics, no tracking pixels and no third-party fonts loaded at runtime. If Google Fonts load from Google's servers, the browser sends Google a request. In that case, self-host the fonts, or change the line to `This site saves nothing and sells nothing.`

### SEO and share
These are unchanged from §7 above, with one exception. If the closing line or h1 changes, only og:title follows the h1.

### Checks
- Counted label characters, word counts for every body, and the panel and disclaimer, by script.
- Ran the ban list: no banned words, no emoji, no exclamation marks.
- All figures come from the agreed set and carry `*`.
