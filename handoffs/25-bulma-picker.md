# Finishes picker back under the bottle (desktop) — bulma

## Done
- On desktop (768 px and up), the Finishes picker is back under the bottle, as Karim asked. It hangs just below the base:
  the discs, then the name, then the line. It's right-aligned to the bottle's axis (`right: calc(50% + 8px)`,
  `top: 84.5svh`), so it sits on the clear lit stone below-left of the base. That keeps it off the base and out of the
  shadow wedge, which runs to the front-right.
- Contrast comes from placement and ink, as review 18 M4 asks:
  - all the text is stone ink `#2A130C` on the lit stone
  - no scrim, pill or badge
  - the focus ring is in ink too
- Because the picker sits low, it would rise into the base as Finishes un-pins. So it fades over its first 16 px of rise
  (`FINISH.pickerExit.fadePx` in `src/motion/curves.ts`, so Goku owns it), and the `.gone` class drops its pointer events.
  That's on top of the existing `data-active='finishes'` gate.
- A focused disc on desktop jumps to Finishes immediately (`onDiscFocus`). Otherwise the browser's own focus scroll
  would centre the low disc and overshoot the pin.
- Fix rounds 1 and 2 are kept:
  - the discs are in the Tab order
  - focus shows the picker
  - a focused disc scrolls to Finishes
  - the fade is tied to `data-active`
  - the picker leaves with its section (review 19 S3)
- The phone rules weren't touched.

## Contrast: ink `#2A130C` against the stone it sits on
Measured on the rendered pixels under each text box, with the picker hidden. The figures are WCAG ratios.

| Viewport | Name: median / 5th pct | Line: median / 5th pct |
|---|---|---|
| 1440×900 | 4.88 / 4.46 | 4.88 / 4.64 |
| 1280×800 | 4.88 / 4.60 | 4.88 / 4.58 |
| 1280×720 | 4.89 / 4.62 | 4.85 / 4.56 |
| 390×664 (unchanged) | 4.86 / 4.62 | 4.99 / 4.50 |

- A grid map of the stone under the bottle at 1440 reads 4.7–5.0 everywhere outside the shadow. Moving the picker on the
  stone can't buy more contrast, so about 4.9:1 is the ceiling for this ink.
- The 5th percentile dips below 4.5 only where a crackle vein passes under a letter (the name at 1440: 4.46).

## Files (created / changed)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/styles.css`: the Finishes block and its desktop media
  block, lines 122–161
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/App.tsx`: the picker exit fade (around lines 192–207)
  and the desktop `onDiscFocus` jump (around lines 367–373)
- `C:/Users/ASUS/karims-studio/projects/water-bottle/site/src/motion/curves.ts`: `FINISH.pickerExit`
- Screenshots in `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/build-25/`:
  - `d1440-5-finishes.png`
  - `d1280x800-5-finishes.png`
  - `d1280x720-5-finishes.png`
  - `d1440-focus.png` (a disc reached by Tab)
  - `p390-5-finishes.png`

## How I checked it
- `npm run build` passes. The only warning is the existing chunk-size warning on Stage.
- I used headless Chrome over CDP against `vite preview`:
  - shots at 1440×900, 1280×800, 1280×720, and 390×664 with mobile and touch emulation
  - contrast sampled in the page from the screenshot pixels
- Behaviour at 1440 and 1280×720:
  - From the top, the 5th Tab lands on the Raw disc. The section is `finishes`, its top is at 0, the picker has
    opacity 1 and pointer events, and the disc is in view (y 761 / 608).
  - Scrolling 5% of a screen past the pin sets the children's opacity to 0 and adds `.gone`. By 50% the section is
    `closing` and the picker's opacity is 0.
  - Before Finishes (in Keeps), the picker's opacity is 0.
- At 390, the discs are at 548, the name at 598 and the line at 619, wrapping to 2 lines. That matches review 18 M2.
- The preview server on 5181 is stopped.

## Not verified / risks
- The name's darkest 5% at 1440 is 4.46 where a vein crosses it. The median is 4.88. W1 (lighter veins) would lift this.
  It's Piccolo's and Dende's item, and I didn't do it here.
- I didn't test a real mouse, a real phone, or screen widths between 768 and 1280.
- The disc focus was tested with synthetic Tab key events in headless Chrome.

## Questions for Karim
- None.

## Next
- Piccolo can give it a quick look against the avoid list, using the shots above.
- Goku owns `FINISH.pickerExit.fadePx` if the exit should feel softer.

## Round 2 (Piccolo, handoff 26: one shared left edge)

### Done
- The desktop `.picker` is now `left: calc(50% - var(--pk-dx, 8px) - var(--pk-w)); right: auto; justify-items: start; text-align: left`.
- The offset isn't hard-coded. `--pk-w` is computed from three values:
  - `--disc` (44px) and `--disc-gap` (18px), now defined once on `.picker` and used by `.disc` and `.discs`
  - `--pk-n`, the disc count, which App.tsx sets inline from `FINISH_SET.length`
  - At 1440 this resolves to 230px.
- The discs haven't moved: the first disc's left edge is at x 482 at 1440, as before, and at 402 at 1280. The name and
  the line now start flush under the first disc's left edge.
- Unchanged:
  - the line stays on one line at 14px (`nowrap`)
  - the sizes, the stack gaps and the 84.5svh top
  - the phone rules (the phone's 40px discs and 14px gap still override)

### Contrast and clearance, round 2
Ink is #2A130C, measured under the new boxes with the picker hidden. "Line end to shadow" scans right along the line's
centre until the stone drops below 75% of its luminance.

| Viewport | Name: median / 5th pct | Line: median / 5th pct | Line end to shadow | Line bottom to fold |
|---|---|---|---|---|
| 1440×900 | 4.94 / 4.68 | 4.88 / 4.61 | 878 to 980, 102 px | 49 px |
| 1280×800 | 4.94 / 4.70 | 4.85 / 4.58 | 798 to 902, 104 px | 33 px |
| 1280×720 | 4.94 / 4.68 | 4.85 / 4.58 | 798 to 902, 104 px | 21 px |
| 1024×768 | 4.94 / 4.70 | 4.85 / 4.57 | 670 to 772, 102 px | 28 px |
| 390×664 (unchanged) | 4.86 / 4.62 | 4.99 / 4.49 | n/a | 13 px |

- Every median and every 5th percentile on desktop is now 4.5 or better. The round-1 dip (name at 1440, 4.46) is gone,
  because the name no longer sits over that vein.
- The 390 numbers are identical to round 1.

### Shots (`C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/build-25/`)
- `d1440-5-finishes.png`
- `d1280x800-5-finishes.png`
- `d1280x720-5-finishes.png`
- `d1024x768-5-finishes.png` (new)
- `d1440-focus.png`
- `p390-5-finishes.png`

### Checked
- `npm run build` passes.
- Focus and exit at 1440 and 1024:
  - the 5th Tab lands on the first disc, Finishes is pinned at top 0, and the picker shows and can be clicked
  - 5% past the pin, `.gone` is set and the children's opacity is 0
  - in Keeps, the picker's opacity is 0
- The preview server on 5181 is stopped.

### Off (not the picker)
- **At 1024×768, the Finishes h2 runs onto the bottle.** "underneath." breaks into five lines and the last line
  overlaps the body (see `d1024x768-5-finishes.png`).
  - It's the h2's 72px size in a 4-column width at that width. This round didn't touch it, so it was there before.
  - The likely fix is a clamp on `.fin-h2`'s size between 768 and about 1200 (for example `min(72px, 6.4vw)`).
  - I haven't changed it: it's outside this brief. It needs Piccolo's call on the type scale.
