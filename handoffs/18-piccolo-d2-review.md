# D2 build: art review — Piccolo

## Verdict: NEEDS FIXES
**Desktop** is close. The hero, the seal and the laid-out section match the approved look-dev and meet the quality bar: a big lit product,
real light and shadow, confident type, and a twist that feels right in the strip. The seal close-up with the cobalt ring
is a genuinely good new moment.

**Phone** isn't ready. Three layout failures put type or UI over the product, and that breaks the first
principle (the product is the hero, never fighting the UI). There are also four smaller craft issues on both sizes. No
rebuilds are needed; it's one fix round. After it, I want to see the 390 stills and the phone scroll GIF again before Karim does.

What I looked at:
- every still in `handoffs/build/`
- contact sheets of four of the eight GIFs: the finish swap, the twist, laid out to keeps on phone, and the desktop
  entrance. I didn't open the other four.
- rendered pixels sampled for contrast.

I skipped function bugs; Vegeta has those.

## Bulma's deviations, judged
| Deviation | Call |
|---|---|
| Hero yaw −18° | **Accepted.** "DATUM 750" now reads fully, and the loop still reads in three-quarter. |
| The seal framed at the 60 mm lift | **Accepted.** The cropped body is a deliberate detail shot, not a cropped hero. |
| Turn control hidden in the seal on phones | **Accepted.** The drag still works, and the close-up is better clean. |
| Closing wall at `#803519` | **Accepted** (7.4:1). See W2 for the dusk itself. |
| The local scrims | **Rejected as built.** See M4. |
| No orange-peel on the coats | It now matters for Frost; folded into M5. |
| Finish clicks queued, not retargeted | Accepted. |

## Must fix
**M1. Phone: the laid-out section is cramped** (`390-3-laid`) · owner **bulma**, timing **goku**
- **What's wrong:** the body's top end runs into "good thread.", and the loupe sits over the body's neck and beside the pad.
  Seven labels and the loupe compete in 664 px.
- **Fix: split it in time, not space.**
  1. The fit rect's top goes to the h2's bottom + 24 px (about y 176), and its bottom to 600.
  2. At 0.15–0.70 the parts land with their labels, as now, but **without the loupe**.
  3. At 0.75–0.85 the labels fade out (0.3 s, `glide`), except BODY.
  4. At 0.80–1.00 the loupe opens **in the right-hand column**, at 160 px, centred level with the body's shoulder.
     Its caption goes directly under it on the stone, in stone ink, with no bar. Its leader runs to the shoulder.
  5. The caption bar at y 560 goes.
- **Scrolling back up** reverses it.

**M2. Phone: copy scrolls across the product between sections**, and the finishes heading touches the loop · owner **bulma**, curves **goku**
- **What's wrong:** in `datum-d2-scroll-laid-to-keeps-phone`, "Four finishes, all steel underneath." and the Keeps footnote
  slide straight across the standing bottle. In `390-5-finishes`, the h2's last line sits on the loop.
- **Fix (phones only):**
  1. Each section's copy is `position: sticky` inside its pinned section.
  2. At a section boundary, the outgoing copy fades out over 0.25 s, the scene re-poses, and the incoming copy fades in
     over 0.4 s (`glide`), so copy never moves across the canvas.
  3. Finishes layout at 390:
     - the h2 at 36 px, 64–180
     - the bottle 196–524
     - the discs (40 px) at 548
     - the name at 598
     - the line at 620, wrapping to 2 lines at 13 px, max 350 px.
- **Rule for Bulma's check:** at no scroll position may text overlap the product's projected box on phones.

**M3. Phone: the closing ends with the CTA and the note over the bottle** (`390-7-footer`) · owner **bulma**
- **Fix:** on phones, frame the closing bottle in a **band read from the DOM every frame**:
  - top = max(56, the closing line's bottom + 16)
  - bottom = the CTA's top − 16

  As the footer scrolls in, the closing line scrolls away, so the bottle keeps about 50% of the height and is never
  covered.
- The final viewport is the bottle, the CTA, the note and the footer, which is the Mallo closing lesson.

**M4. The scrim pills read as stickers** (the hero turn control, the seal gasket label, the finish name and line) · owner **bulma**

The avoid list rules out stickers and badges. Remove the pills and solve contrast by *placement*:
- **Hero turn control (1440):** move it to the **shaded wall left of the cap**, right-aligned 24 px from the cap's
  left edge (about x 560–790, y 200–260). Put the ring on its right, nearest the cap. Cream needs no scrim there
  (`#8B3A1E`, about 6.4:1). This also fixes the ring currently overlapping the hint text.
- **Seal gasket label:** put it on the **left** of the ring (shade side), with the leader pointing right. No scrim.
  The phone seal label is the same: on the left of the ring. It's about 4.1:1 on the lit wall now.
- **Finishes (1440):**
  - Move the selector into the **left column under the h2** (y about 470): the discs, then the name in 15 px caps,
    then the line in 15 px cream on the shaded wall.
  - This also gets the discs out of the bottle's shadow and off its base.
  - On phones, put the name and line in stone ink `#2A130C` directly on the lit stone, left of the shadow, with no pill.
- **Other text on stone:**
  - The Keeps footnote at 1440 is cream on stone, about 2.7:1. Set it in stone ink, as on phones.
  - The closing note at 1440 straddles the stone edge. Raise the CTA block 24 px so the note sits fully on the wall.

**M5. Frost reads as ivory plastic and doesn't match its chip** (`1440-swap-frost`, the CTA panel) · owner **bulma**
- **What's wrong:** the chip is cool pale grey, but the bottle renders warm ivory with no highlight. It looks like a
  plastic bottle.
- **Fix:**
  - Change Frost's base colour to `#D2DBE1`, with clearcoat 0.5 and clearcoatRoughness 0.2, so it carries the window
    slash.
  - **Do the orange-peel normal now** for all the coats: a procedural tiling noise normal, normalScale 0.12. It's what
    makes a coat read as painted metal rather than plastic.
- **Target:** Frost's mid-body in the finishes pose renders as a pale grey, with at most a slight warm cast from the room.
  Re-check Graphite and Moss after the normal map goes in.

**M6. The CTA's busy state turns muddy purple** (`1440-cta-panel`) · owner **bulma**, fill timing **goku**
- **What's wrong:** while the sequence plays, the button fades to a dull violet and its text drops to low contrast.
  It looks broken.
- **Fix:** keep the pill cobalt and the text cream (7.6:1), and set `aria-disabled`. Show progress as a 2 px cream line
  that fills along the pill's bottom edge over the sequence's length (`carry`).

**M7. Desktop: a stone strip shows below the footer** (`1440-7-footer`, about y 885–900) · owner **bulma**
- **What's wrong:** the page doesn't end on the footer.
- **Fix:** make the footer the last pixel of the document. The body background is `#5A2616`, and the canvas must not
  draw below the footer's bottom.

## Would improve
- **W1. The stone reads as cracked earth in full sun** (the hero, keeps and finishes bands): the dark crackle veins are too strong.
  Compress the diffuse around its mean by 35–40% and lighten the veins.
  If it still reads as mud, re-crop from the calmer tile at x 320–600, y 460–695. Owner bulma (Dende can help).
- **W2. The closing doesn't read as dusk.** The shadow is short and runs behind the bottle.
  - Rotate the key so the shadow falls toward the front-right and reaches the frame edge, as the spec says.
  - Push the key to `#FF9E6E` at elevation 7° and fade the dapple fully.
  - This last light is the page's ending; it should feel like one. Owner bulma.
- **W3. Phone laid-out mid-flight:** the cap and plug fly through the h2 band (`390-3-laid-mid`). Fade the h2 to 0 during flights,
  or keep the arcs below y 180. Owner goku.
- **W4. Graphite:** a light vertical sliver stays on the right edge after the swap (`1440-swap-graphite`). Check that
  the angle mask fully closes at the end of the turn, and that it isn't a leftover of the old finish. Owner goku/bulma.
- **W5. Closing bottle at 1440:** it's about 64% of the height, against the spec's 78%. That's acceptable because of the footer, but
  aim for 70% once M7 is fixed.

## Files
- `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/18-piccolo-d2-review.md`

## Not verified
- I didn't render the live site myself; I worked from Bulma's stills and the GIFs.
- I didn't judge the motion feel in real time, and I didn't test anything on a real phone.
- The contrast figures are sampled pixel medians, so Vegeta's audit is the authority.

## Next
- **Bulma:** M1–M7, then re-shoot all the `390-*` stills, `1440-1`, `1440-5`, `1440-6`, `1440-7`, `1440-swap-frost`,
  the CTA states and the phone scroll GIF.
- **Goku:** the timings for M1, M2 and M6, plus W3 and W4.
- **Piccolo:** a short re-look at the re-shot stills before Karim.
