# Re-look after fix round 1 — Piccolo

## Verdict: READY TO SHIP
There are no must-fixes left. Each item from review 18 landed as I directed it:
- **M1, phone laid out:** the parts sit clear of the heading at both 390 and 360. The labels give way to the loupe, which
  sits in the right column level with the shoulder and leads to it. BODY stays.
- **M2, phone copy:** the section copy is fixed and cross-fades, so nothing crosses the bottle. The finishes layout matches the numbers.
- **M3, phone closing:** at the page's end the bottle sits fully above the CTA, then the note, then the footer.
  Nothing covers it.
- **M4, the pills:** all of them are gone, and contrast now comes from placement.
  - The turn control sits on the shaded wall left of the cap.
  - The seal label is on the shade side of the ring at both sizes.
  - The desktop finish selector is under the heading on the wall.
  - The phone finish text is ink on stone.
  - The Keeps footnote is ink, and the closing note is fully on the wall.

  None of the new placements puts text on the sunlit wall or across the bottle's shadow.
- **M5, the coats:** Frost no longer glares, and the orange peel gives the coats a painted-metal surface.
- **M6, the CTA:** it stays cobalt with cream text while busy.
- **M7, the footer:** it's the last pixel.

**W1** (stone calmed by 38%) is right: it reads as honed limestone now, not cracked earth.
**W5** (closing at 70%) is right: about 72% at 1440, with the footer clear.

## Noted, not blocking (fine to ship as is)
- **The phone finishes heading breaks badly:** "Four finishes, all / steel / underneath." It's a two-minute fix:
  `text-wrap: balance`, or explicit breaks "Four finishes, / all steel / underneath." (bulma)
- **Frost reads warm ivory in this room**, against a cool chip. The light is honest, so leave it unless Karim
  mentions it.
- **After an odd number of swaps the engraving faces away**, because each swap turns the bottle 180°. Let it go.

## Files
- `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/22-piccolo-relook.md`

## How I checked it
I looked at the desktop, 390 and 360 stills for every section, the swaps and the CTA states. I didn't play
Goku's GIFs or test any interaction live. Vegeta is re-testing function.
