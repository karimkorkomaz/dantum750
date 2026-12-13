# QA: Datum 750, D2 "In hand" (checkpoint 3) — Vegeta

## Verdict: **FAIL**

There are 7 must-fix issues. The worst ones:
- the signature turn button can't be reached by Tab;
- on phones, the page ends with the CTA lying across the bottle and the footer covering it;
- some laid-out labels and the desktop concept footnote are at 2–2.7:1.

The rest of the core works: the twist, spin, finish picks (including mid-turn), the CTA run, reduced motion, and touch scrolling. There is no horizontal scroll anywhere and no third-party requests. Fix the must-fix list and I'll re-run.

---

## Must-fix

### M1 · The turn control can't be reached with the keyboard (bulma)
- **Where:** hero, all viewports.
- **Steps:** load the page, then press Tab repeatedly.
- **Expected:** after the nav, focus lands on "Turn the cap a quarter".
- **Actual:**
  - **Desktop:** Datum 750 → chip → Choose a finish → Raw Steel disc (the page jumps to Finishes) → Open it again → `<body>` → wraps.
  - **Phone:** the same without the chip.
  - The turn `<button>` comes last in the DOM, after the overlay. It's `visibility:hidden` everywhere except hero and seal, so forward Tab never reaches it while it's visible. It can only be reached with Shift+Tab from the top.
- **Evidence:** headless Tab log (1440 and 390). Crops: `qa-d2/1440-focus-01..06.png`, `390-focus-01..06.png`.
- **Fix:** move `.turn` in the DOM to right after the hero lede. It can stay `position:fixed`.

### M2 · The page ends badly on phones (bulma layout, goku closing pose)
- **Where:** Closing, at 390×664 and 360×640.
- **Steps:** scroll to the bottom. Then press "Open it again".
- **Expected:**
  - The resting end frame shows the closing line, the bottle uncropped above the footer, and the CTA on the stone.
  - The panel doesn't cover the bottle.
- **Actual:**
  - At the end of the scroll, the stacked footer (about 180 px) covers the lower half of the bottle.
  - "Open it again" lies across the bottle body.
  - The note "Datum 750 is a concept bottle…" is ink on the steel/wall: **1.94:1 at 390 and 1.44:1 at 360** (p10).
  - "Still hot at dusk.\*" has scrolled off the top.
  - After the CTA, the panel's scrim sits over the cap and the disabled CTA sits on the bottle.
  - The intended frame (`390-closing-top.png`) only exists about 180 px before the end, and the visitor can't stop there.
- **Evidence:** `390-closing-bottom.png`, `360-closing-bottom.png`, `390-cta-3-panel.png`, `390-closing-top.png`.

### M3 · Laid-out label contrast (bulma)
- **Where:** Laid out, resting state, all viewports.
- **Expected:** 4.5:1 or better (spec 14 contrast rule).
- **Actual (sampled p10):**
  - `DOUBLE-WALL 18/8 STEEL` is **2.0–2.15:1** at 1440, 1280, 390 and 360. It sits in the body's cast shadow.
  - At 390 and 360, `STEEL · MATCHES BODY` is **2.1:1** and `FOAM-FILLED PP` is **2.1:1**.
  - All other 10–11 px material lines are 3.6–4.1:1, and `BODY` (14 px) is 3.9–4.0:1.
- **Evidence:** `1440-laid-held.png`, `390-laid-held.png`, `360-laid-held.png`.
- **Fix:** add a stone scrim behind the label, or move the body label out of the shadow. The material lines also need darker ink or a larger size.

### M4 · The concept footnote is unreadable on desktop (bulma)
- **Where:** Keeps, at 1440 and 1280.
- **What's wrong:** "\* Concept figures, not test results…" is 12 px cream on the sunlit stone: **2.63–2.69:1**. It's the disclaimer for the 24 h and 12 h claims.
- **Expected:** 4.5:1 or better. Phones already set it in ink on the stone (3.6:1 there, which is still short; see S7).
- **Evidence:** `1440-keeps-held.png`.

### M5 · Phone laid-out is cramped (bulma; known, confirmed)
- **Where:** 390 and 360.
- **What's wrong:**
  - The h2 "Six parts. One good thread." sits on the end of the cut body. At 360, "thread." is drawn over the body's base.
  - The loupe overlaps the foot pad, and the FOOT PAD label touches the pad.
  - The label column wraps into 3–4 line stacks. The contrast is in M3.
- **Evidence:** `390-laid-held.png`, `360-laid-held.png`.

### M6 · The Finishes h2 sits over the bottle on phones (bulma; known, confirmed)
- **Where:** 390 and 360.
- **What's wrong:** the carry loop crosses the descenders of "underneath." It's worse at 360.
- **Evidence:** `390-finishes-held.png`, `360-finishes-held.png`, `390-nav-choose-finish.png`.

### M7 · No concept label and no category in the h1 on phones (bulma)
- **Where:** hero, under 768 px.
- **What's wrong:**
  - `.h1 .kicker` and `.concept` are both `display:none`.
  - The phone's first screen says "Concept" nowhere.
  - The h1's accessible name is just "Made to be held." `display:none` removes the kicker from the accessibility tree, which defeats Gohan's reason for putting it inside the h1.
- **Expected:**
  - Some visible "Concept" mark on the phone's first screen (the nav, or a short kicker).
  - The kicker kept in the h1, visually hidden rather than `display:none`.
- **Evidence:** `390-hero.png`, and `styles.css` in the phone media query.

---

## Should-fix

**S1 · The 3D isn't deferred, so main-thread blocking is high (bulma).**
- The three/R3F chunk (`Grain-*.js`, 1.0 MB, 268 KB gz) is modulepreloaded and evaluated before first paint. `App` imports `Canvas` statically.
- Long tasks:
  - **Unthrottled desktop:** 537, 679 and 898 ms (TBT about 1.2 s).
  - **4× CPU at 412×823:** TBT about **2.8 s**, longest task 1.44 s.
  - **4× CPU plus slow 4G:** TBT about **3.7 s**, longest task 2.1 s.
- `performance.md` #1 and #3 apply: paint the shell first, lazy-load the 3D after `fonts.ready` and idle, and compile asynchronously before revealing.

**S2 · LCP is late on desktop (bulma/goku).** The LCP element is the lede, which waits for `ui-in` after the entrance: 3.18–3.24 s unthrottled. On phones the h1 lines are the likely LCP once revealed.

**S3 · Text slides over the bottle as Finishes un-pins (goku/bulma).**
- The discs, finish name and line scroll up across the bottle body at every viewport (`*-closing-enter.png`). The line on its pale scrim drops to 3.3:1.
- On phones, "Still hot at dusk." also enters across the bottle (2.55:1).
- Fade the picker out on exit.

**S4 · The phone turn control loses its background (bulma).**
- During the hero → seal move, the ink "0/3 · TURN THE CAP A QUARTER" stays fixed while the stone leaves. That puts it on terracotta: **2.19:1 and 1.28:1** (`390-seal-mid-camera.png`).
- At rest, the label is 3.65:1 where it meets the bottle foot.

**S5 · The counter ignores the seal's scroll turns (bulma).** In the seal, the control reads "0/3 · Turn the cap a quarter" while the cap is visibly at about 114° (`1440-seal-turns.png`). Either follow `capShown` or hide the control while scroll drives the cap.

**S6 · The turn hint overlaps the ring (bulma).**
- The hint's `margin-left:-60px` slides its scrim under the ring graphic (`1440-turn-control-zoom.png`).
- The hint is at p10 4.1–4.4:1 (12 px), and "0/3" is 4.1:1 at 1280.

**S7 · Other text under 4.5:1 at rest (bulma).**
- 1280 closing note "Datum 750 is a concept bottle…": 3.92:1. It straddles the stone edge (`1280-closing-bottom.png`).
- Phone Keeps footnote: 3.57:1.
- Finish line: p10 4.2–4.3:1, because the scrim doesn't cover the whole line height.
- In transit: the desktop "Four finishes…" h2 crosses the stone at 2.9:1. It's large text, so 3:1 applies, but it's still short.

**S8 · The laid-out flights leave the frame (goku).**
- At 1440, stopping at laid s = 1.2 leaves the standing body half off the top-right edge and the plug off the top (`1440-laid-flights.png`).
- Under reduced motion this is the resting look for the parts not yet placed (`1440-reduced-laid-mid.png`).
- On phones, a landed part's label draws over the body still in flight: "STEEL WIRE, SLEEVED" at 1.04:1 (`390-laid-flights.png`).

**S9 · The finish turn isn't the spec's `swap` (goku).**
- Handoff 17 lists `swap` (0.7, 0, 0.2, 1), 0.9 s.
- Measured on the real GPU, a single pick takes **0.75 s with a fast start**: 1.07 rad at 185 ms, half the turn by about 200 ms. `planTurn` (bezier 0.25, y1, 0.2, 1, and `retargetPerPi` 0.75) drives every turn, including the first.
- The spec's "slow start, as if picking it up" is lost.

**S10 · Reduced motion still pushes the camera in on the CTA (goku).** With the real flag, the camera still pushes in 12% over 1.6 s (`S.dolly` 0.888 at +0.6 s). `dolly` isn't gated on `REDUCED`.

**S11 · The favicon and apple-touch-icon are the old D1 art (bulma).** They show the paper ground, grid lines and the red datum line, all of which spec 14 lists under Don'ts.

**S12 · Dragging the cap free isn't announced (bulma).**
- Reaching Free by mouse or touch drag leaves the live region at "Cap turned a quarter. 2 of 3."
- The announcement condition needs `twisting || tween || focus`, and the lift happens after release.
- The button path announces correctly.

**S13 · Phones drop the lede and section bodies (gohan/bulma, decision).**
- The lede (with the cold/hot claim), the seal body and the laid-out body are `display:none` under 768 px.
- So phone and screen-reader users on phones never get the plain-language six parts or the lede.
- The spec's phone layouts omit them, so this needs a decision, not just a fix.

## Nits
- **N1 (bulma).** A 17 px strip of canvas shows under the footer at the bottom of the page. The cause is the `aria-live` `<p class="sr">`: it keeps its default 16 px margin and has no `top`, so it extends the document. Visible in `1440-closing-bottom.png`. Fix: `.sr { margin:0 }`.
- **N2 (bulma).** The console warning `THREE.Clock: This module has been deprecated` appears in dev and preview. There are no errors in either.
- **N3 (gohan/bulma).** During Finishes, the canvas aria-label uses the Closing text ("standing on the stone at dusk").
- **N4 (bulma).** "Start again": focus falls to `<body>` for about 2 s while the page scrolls up (the button unmounts), then lands on the h1. Fine in the end.
- **N5 (bulma).** "Open it again" stays `aria-disabled` after the panel until you leave the Closing section.
- **N6 (bulma).** Spec 14 lists the twist in Closing, but the turn control is hidden there (`cap-ok` is only set in hero and seal).
- **N7 (bulma).** `lookdev.html` and the D1 look-dev chunk (60 KB) ship in `dist`. Drop that input before deploy.
- **N8.** On the phone hero, the bottle's foot reaches 632 px (spec ≤ 610) and the control starts at 612, so they touch.

## Ship items (known; they don't fail the build)
- `og.jpg` is missing. In the preview, `/og.jpg` falls back to `index.html` (text/html).
- `VITE_SITE_URL` is still `https://datum-750.example.com` in the canonical, og and twitter tags.
- There is no `sitemap.xml`. `robots.txt` is present.
- Unused fontsource packages: Newsreader, Plex, Geist and Instrument Serif.

---

## Verified OK
- **No horizontal scroll** at any viewport or scroll position (scrollWidth = clientWidth in all 64 sampled states).
- **Twist:**
  - Mouse: 150 px gives one quarter, the counter and announcements are right, and Free gives an 18 mm lift.
  - Screwing back by drag works. A release between detents falls home.
  - Keyboard: Enter and Space each turn one quarter. From Free, one press screws it back. The aria-label follows the state.
- **Spin:** inertia carries 2.16 → 3.93 rad and stays there. It blends home on a section change.
- **Cap state is shared:** with the cap freed in the hero, the seal holds. Keeps puts it back closed.
- **Finishes:**
  - A pick made mid-turn retargets without stopping.
  - The arrow keys move and select, and roving tabindex is correct.
  - "Finish set to X." is announced, and the nav chip's aria-label mirrors the pick.
- **Nav:**
  - "Choose a finish" scrolls to Finishes on desktop and phone.
  - The nav hides on scroll down and comes back while it has focus.
- **CTA:**
  - Push-in, the cap off (40 mm, cobalt gasket) and back on.
  - At about 6.6 s the panel (`role=status`) shows the right finish and takes focus. Tab then goes to "Start again".
  - "Start again" scrolls to the top, replays the entrance and focuses the h1.
  - No forms, storage or network.
- **Fast scroll:** wheel bursts down to the bottom and back, and reversing mid-run, leave no stuck states. Labels, the loupe, keeps-in, the cap and the CTA all reset, and the nav comes back.
- **Touch** (emulated, 390, `pointer:coarse`, `touch-action:pan-y`):
  - vertical swipes on the cap and on the body scroll the page (y +311, +315);
  - a horizontal swipe on the cap twists a quarter;
  - a horizontal swipe on the body spins;
  - a tap on the button turns.
- **Reduced motion** (real `--force-prefers-reduced-motion`, `matchMedia` true from load):
  - the entrance is skipped;
  - no Lenis;
  - poseT steps 0 → 1 → 2 with no flights;
  - parts appear in place;
  - the swap is a 219 ms fade;
  - the panel arrives at 0.3 s.
- **Reload partway down the page:** the entrance is skipped and the section's pose shows immediately.
- **Console:** no errors in dev (5180) or preview (5181). The only warning is N2.
- **Network** (preview, full run through every section plus the CTA and "Start again"): **24 requests, all on localhost, zero third-party.** Fonts (Fontsource) and plinth textures are self-hosted. **"This site collects nothing and sends nothing" holds.**
- **Sizes** (transfer):

  | Item | Size |
  |---|---|
  | Model | 363 KB (under the 1 MB budget) |
  | Plinth textures (9) | 84 KB |
  | Archivo latin wdth | 90 KB (preloaded) |
  | JetBrains Mono | 21 KB |
  | JS | about 364 KB gz |
  | **Total** | **931 KB** |

- **Copy** matches Gohan's deck, with the spec 14 additions winning:
  - h1 "Made to be held." with the kicker inside the h1 (desktop);
  - the closing "Still hot at dusk.\*";
  - the CTA "Open it again";
  - the Moss set;
  - the cobalt gasket;
  - all labels, the loupe caption, the announcements, the panel and the footer.
  - Every figure carries \*.
- **Concept labelling** appears in the kicker and nav (desktop only, see M7), the Keeps footnote, the CTA note, the panel, the footer, the title, the meta and the og tags.
- **SEO:**
  - `lang`, title, description, canonical, og and twitter (summary_large_image) with alt, application-name, theme-color, favicon and a 180 px apple-touch-icon are all present.
  - One h1 and an h2 per section.
  - No Product structured data.
- **Regressions:** Goku's phone Keeps overlap fix holds. No text overlaps at keeps-return or keeps-landing at 390 or 360, and the figures only rise once the bottle is upright.

## Performance (production preview, fresh headless profile, cache disabled)

| Run | FCP | LCP (element) | CLS | Long tasks | TBT approx. |
|---|---|---|---|---|---|
| Desktop 1440, unthrottled | 1.15–1.22 s | 3.18–3.24 s (lede) | 0 | 537 / 679 / 898 / 393 ms | ~1.2 s |
| Mobile 412×823, DPR 1.75, unthrottled | 0.88 s | 0.88 s (nav pill) | 0 | 529 / 448 / 838 / 247 ms | ~1.0 s |
| Mobile, **4× CPU** | 1.01 s | 1.01 s (nav pill)\* | 0 | 1444 / 908 / 516 / 374 … ms | **~2.8 s** |
| Mobile, 4× CPU + slow 4G (150 ms, 1.6 Mbps) | 3.35 s | 3.35 s (nav pill)\* | 0 | 2141 / 1036 / 495 / 439 … ms | ~3.7 s |

\* The h1 lines start clipped (translateY inside overflow:hidden). In this run the observer reported the nav pill as LCP. Lighthouse may count the h1 when it's revealed instead, which happens about 10 s in on the throttled run.

**Real GPU desktop** (my Chrome tab, 1536×730 at DPR 1.25, a scripted 14 s scroll through every section):
- 108 fps on average, p50 8.7 ms, p95 12.3 ms;
- the worst frame was 136 ms, and 3 frames went over 50 ms (the first laid-out/loupe render).

**What Karim's own Lighthouse run should show** (Incognito, Mobile, on the production preview):
- **Performance about 35–55.** TBT will be red at 2 s or more, because the 3D is parsed and compiled on the main thread before and after first paint.
- **FCP** about 2.5–3.5 s.
- **LCP** about 3–4.5 s. It can run later if Lighthouse counts the h1's reveal.
- **CLS** 0, and SI about 4–6 s.
- **Desktop** about 60–80, limited by TBT.

After S1, the target is 60–90 on mobile, the skill's normal range for WebGL. A dev-server run will score far lower, so it isn't comparable.

## Not verified / risks
- **Real phones were not tested:**
  - iPhone Safari and Android Chrome touch, against real scrolling;
  - the toolbar band;
  - haptics (`vibrate`);
  - real phone GPU fps and the 1024 shadow budget.
  
  Touch was emulated through CDP at 390.
- **Lighthouse itself was not run** (not installed, per the brief). The numbers above come from PerformanceObserver.
- **No screen reader was tested** (NVDA or VoiceOver). I checked the roles, names, live-region text and focus in the DOM only.
- **No other browsers:** Safari and Firefox weren't tested; Chrome only.
- **Contrast method:** a screenshot with the text made transparent, then the contrast of each text's colour against every third pixel in its box. I report p10 (and the minimum where it matters). Grain and dapple are included as rendered.
- **Aesthetics** are Piccolo's call (for example, the 1280 closing bottle at about 62% of the height against the spec's 78%). I only reported broken or unreadable states.

## Files
- Report: `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/19-vegeta-qa.md`
- Proof screenshots: `C:/Users/ASUS/karims-studio/projects/water-bottle/handoffs/qa-d2/`
  - `{1440,1280,390,360}-<state>.png`: 16 scroll states per viewport, including mid-transitions.
  - Twist, spin, swap, CTA and Start again shots.
  - Focus crops, reduced-motion shots, fast-scroll shots and the turn-control zoom.
- I changed no source files. I built `dist/` as briefed. The preview server is stopped and my Chrome tab is closed.

## Next
- **Bulma:** M1–M7, then S1, S3–S7 and S11–S12, and N1, N4–N7.
- **Goku:** the phone Closing pose (M2), and S8–S10.
- **Gohan and Whis:** S13 (whether phones keep the lede and section bodies) and N3.
- **Vegeta:** re-run the full sweep and the Tab order after the fixes.
