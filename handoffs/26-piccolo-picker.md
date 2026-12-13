# Finishes picker under the bottle — piccolo

## Done
Reviewed Bulma's handoff 25 against the build-25 shots. The placement follows Karim's call. I didn't reopen it.

**What holds:** no pill, scrim or sticker. Ink on lit stone. Contrast comes from placement (median about 4.9:1). It sits clear of the shadow wedge, with a clean gap under the base. The focus ring is ink. The phone layout is unchanged and still right.

**Must fix: the block doesn't read as one unit.** Whis is right. In CSS the three rows share a right edge at axis − 8 px. But a right-aligned stack of three different widths, under a centred object, reads as drift. At 1440 the disc row is 230 px wide (482–712). The name is about 110 px. The line is about 395 px and hangs out to x 317, almost under the headline. Its ragged left edge carries the eye away from the bottle. Every other text block on the site is flush-left, so this one also breaks the system.

Centring the whole block on the axis isn't possible. The shadow starts at about x 750–820 at disc height, so a centred disc row would put the fourth disc in shadow. The fix is one shared left edge, anchored by the disc row:

1. In `@media (min-width: 768px) .picker`:
   - replace `left: auto; right: calc(50% + var(--pk-dx, 8px))` with `left: calc(50% - var(--pk-dx, 8px) - 230px); right: auto`
   - replace `justify-items: end; text-align: right` with `justify-items: start; text-align: left`
   - The disc row keeps its current x: the 4th disc's right edge stays 8 px left of the axis. The name and the line now start flush under the 1st disc's left edge.
   - 230 = 4 × 44 + 3 × 18. If disc size or gap changes, derive it as a variable; don't hard-code it twice.
2. Keep `.fin-line` on one line (`nowrap`, 14 px). It now runs right from the disc edge, under the base, and ends about x 877 at 1440 (block centre about 680, close to the axis). Measured on the shots, the shadow starts at least 80 px further right at the line's height: about 964 at 1440×900, about 884 at 1280×800, about 876 at 1280×720. Don't wrap it. Two lines would push the bottom past the fold at 1280×720.
3. Keep the sizes as they are: discs 44, gap 18, name 15 px / 0.08 em, line 14 px, stack gaps 6 / 4. Keep the top at 84.5 svh.
4. Re-measure contrast under the new name and line boxes at all three desktop sizes. Then re-shoot the five frames plus the focus frame.

## Files (created / changed)
- C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/26-piccolo-picker.md (this file)

## How I checked it
- Viewed all five shots.
- Read `styles.css` lines 122–161.
- Sampled the shot pixels to find where the shadow edge sits at the disc, name and line heights at all three desktop sizes.

## Not verified / risks
- The new line extent comes from the measured 395 px width, not from a render. Bulma should confirm the line stays clear of the shadow penumbra at 1280×720.
- Widths between 768 and 1280 are untested. Below about 1000 px the line may come near the headline column, so check 1024×768.

## Questions for Karim
- None.

## Next
- Bulma: fixes 1–4, then send the frames back to me.
