# Look-dev re-review — Piccolo

## Verdict
| Direction | Verdict |
|---|---|
| **D1 · "Datum, premium"** | **READY FOR KARIM** |
| **D2 · "In hand"** | **READY FOR KARIM** (do the one quick fix below first if it's quick) |

Every must-fix item from review 12 has landed.
- **D1 day:** it now reads as a day. 06:00 is a warm rake, 14:00 a cool daylit room and 18:00 a copper flank,
  and the steel changes with each.
- **D1 floor:** the reflection reads.
- **Section:** both loupes show cream wall, black gap, cream wall, and the gap closes into the neck. Frame B
  now proves its own headline, and the cut rims show on the bodies too.
- **D2 steel:** it reads as steel again (warm, not bronze).
- **D2 foot pad:** it's a part now, not a hole.
- **D2 turn control:** the copy is coherent in the free state.

Nothing in any frame reads as a sketch or a diagram.

## Bulma's held calls
1. **Finish roughness 0.30 → 0.34: yes for D1, no for D2.**
   - At 14:00, D1's body reads as mirror chrome. 0.34 moves it toward bead-blasted satin, which is truer and
     more expensive. The condition is that the two vertical highlight bands stay distinct at 1440; if they smear, use 0.32.
   - D2 stays at 0.30, because its single window slash depends on it.
   - This doesn't block showing.
2. **Carry-loop re-orientation: no, leave it.** From above it already reads as an arch, and turning it
   would cost a re-layout of the label row for no gain at this stage.

## Bulma's flags
- **D1's soft horizon at 14:00:** keep it. It reads as a ledge and gives depth, not a seam.
  - Would improve (in the build): fade the floor-to-cove junction over about 40 px with the fog colour,
    so the line behind "measured" softens at bright hours.
  - The hard-edged grey band low right at 14:00 should get the same softening.
- **Two blacks inside the D1 loupe:** it still reads correctly, because the gap is the slot framed by the two cream walls.
  Would improve (in the build): lift the bore inside the loupe to dark steel (around `#1E2024`, with its
  reflections) so only the gap is pure black.
- **Lead-in contrast of 4.6:1 at 14:00:** it passes, but it's too close. In the build, lift the lead-in and lede ink from
  `#A3AAB2` to `#B3B9C0`, and don't let the 14:00 room get any brighter.

## The one quick fix (D2, before showing if it's quick; otherwise before the build)
- **The turn-control hint fails contrast where the leaf dapple reaches it.**
  - **Where:** D2 Frame A at 1440. "or drag the cap to the left" and the right end of "TURN THE CAP A
    QUARTER" sit on the lit wall: `#CD6442`–`#CE6643`, about **3.4:1** for cream at 11–13 px.
  - **Fix:** move the control's box 60 px left, clear of the lit patch at any sway phase. If that
    doesn't hold, add a soft local scrim behind the text (`#7A3520` at 55%, radius 12 px).
  - It's an accessibility failure, not an aesthetic one. Karim won't see it, but Vegeta will.

## For Whis, when showing Karim
- Show D1 at 09:00, plus the 06/14/18 triptych and the live drag-the-day URL. Show D2 Frame A plus the live
  twist URL. The interactions are half the case; let him touch them.
- My recommendation is unchanged: D1, with D2's twist-to-open as an optional mix.
- The open questions: D1, D2 or the mix; the cobalt gasket; the CC0 travertine download.

## Files
- `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/13-piccolo-lookdev-rereview.md`

## How I checked it
- All 11 stills at full size.
- Both loupes cropped and enlarged 2×.
- Rendered colours sampled behind the D2 turn control, with the contrast computed.
- Bulma's fix-round notes and measurements read in full.

I didn't drive the live interactions this round, and the D2 strip wasn't re-checked frame by frame. Nothing was verified on a real phone.
