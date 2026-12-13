// Every word on the site, from handoffs/05-gohan-copy.md (final). Karim's picks applied:
// h1 "measured twice", CTA "Run the test again", gasket callout "GASKET RING / THE ONLY WAY IN".
// Mono lines are written in caps here where case matters; CSS also uppercases mono.

export const HEADER = {
  brand: ['DATUM 750', 'TEST FILE', 'CONCEPT'],
  nav: ['1 · PROOF', '2 · DRAWING', '3 · FINISHES'],
  navLabel: 'Sheets',
}

export const FOOTNOTE =
  '* Concept figures, not test results. A real bottle warms slowly over 24 h; the line is drawn flat to show the principle.'

export const SHEET1 = {
  eyebrow: 'SHEET 1 OF 3 · PROOF',
  h1: ['The insulated steel bottle, ', 'measured twice.'] as const, // [plain, red italic]
  lede: 'Two steel walls and a vacuum keep 750 ml cold for 24 hours or hot for 12.* The red line is the water; the dotted one is the day.',
  settled: {
    outside: ['OUTSIDE', 'PEAK 14:00', '31.0 °C'],
    inside: ['INSIDE', '00:00–24:00', '4.0 °C*'],
  },
  axisTitle: 'TIME OF DAY · H',
  chartLabel:
    'Concept temperature record over one day. Outside air, dotted line: 14 °C at 05:00, rising to a peak of 31 °C at 14:00. Water in the bottle, red line: 4.0 °C from 00:00 to 24:00. Concept figures, not test results.',
  tb: [
    ['File', 'Datum 750 · Test file'],
    ['Sheet', '1 of 3 · Proof'],
    ['Status', 'Concept product'],
    ['Part', 'Bottle, 750 ml'],
    ['Cold / hot', '24 h / 12 h*'],
    ['Scale', 'Reference'],
  ] as [string, string][],
}

export const SHEET2 = {
  eyebrow: 'SHEET 2 OF 3 · DRAWING',
  h2: 'Six parts on one axis, and nothing between the walls.',
  body: 'Three quarter-turns free the cap, and the rest comes apart along the centre line. The body is one welded part: two walls of 18/8 stainless with a vacuum between them. With no air in the gap, heat has almost no way across, and the gasket ring seals the only way in. That is why the red line stays flat.',
  capSteps: ['CAP · TURN 1 OF 3 · 90°', 'CAP · TURN 2 OF 3 · 180°', 'CAP · TURN 3 OF 3 · 270°'],
  capFree: 'CAP · FREE',
  capReduced: 'CAP · OFF IN 3 QUARTER-TURNS',
  datum: 'DATUM A',
  sectionTitle: 'SECTION A–A',
  // Deck says 'Ø 75'; Dende's fixed model is 80 mm wide, so the dimension is read from the model
  // (rounded mm). Flagged for Gohan/Karim in handoffs/07-bulma-build.md.
  diameter: (mm: number) => `Ø ${mm}`,
  alt: 'Engineering drawing of the Datum 750 on blue, taken apart along its centre line into six labelled parts, from top to bottom: carry loop, cap shell, insulated plug, gasket ring, body and foot pad. The body’s right half is cut away as section A–A, showing two steel walls with an empty vacuum gap between them. The gasket ring is silicone. The foot pad stands on a red reference line labelled Datum A.',
  tb: [
    ['File', 'Datum 750 · Test file'],
    ['Sheet', '2 of 3 · Drawing'],
    ['Status', 'Concept product'],
    ['Part', 'Bottle, 750 ml · 6 parts'],
    ['Material', '18/8 stainless'],
    ['Scale', '3 : 4 of sheet 1'],
  ] as [string, string][],
}

export type FinishId = 'raw' | 'graphite' | 'frost' | 'blue'
export const FINISHES: { id: FinishId; name: string; hex: string; log: string }[] = [
  { id: 'raw', name: 'Raw Steel', hex: '#A7AEB4', log: 'Bare 18/8, brushed. As drawn on sheet 2.' },
  { id: 'graphite', name: 'Graphite', hex: '#2E3338', log: 'Dark powder coat. Keeps scuffs quiet.' },
  { id: 'frost', name: 'Frost', hex: '#DCE3E6', log: 'Pale powder coat. Looks cold either way.' },
  { id: 'blue', name: 'Layout Blue', hex: '#1F3F8A', log: 'The drawing’s blue, in powder coat.' },
]

export const SHEET3 = {
  eyebrow: 'SHEET 3 OF 3 · FINISHES',
  h2: ['The temperature you poured is the temperature ', 'you drink.'] as const,
  finishLabel: 'Finish',
  endLabel: '24:00 · STILL 4.0 °C*',
  cta: 'RUN THE TEST AGAIN',
  ctaNote: 'Datum 750 is a concept. Nothing here is for sale.',
  tb: (finish: string) =>
    [
      ['File', 'Datum 750 · Test file'],
      ['Sheet', '3 of 3 · Finishes'],
      ['Status', 'Concept product'],
      ['Part', 'Bottle, 750 ml'],
      ['Finish', finish],
      ['Scale', 'As sheet 1'],
    ] as [string, string][],
}

export const FOOTER =
  'Datum 750 is a concept product by Karim’s Studio, 2026. Figures marked * are concept figures. Nothing is for sale.'

// Part callouts, top to bottom. `node` is the GLB node name; `lift` is the explode step (1..8) during
// which the part leaves (foot pad never moves, so it is labelled with the body, step 8).
export type Callout = { node: string; name: string; material: string; accent?: boolean; lift: number }
export const CALLOUTS: Callout[] = [
  { node: 'Carry_Loop_Group', name: 'CARRY LOOP', material: 'STEEL WIRE, SLEEVED', lift: 4 },
  { node: 'Cap_Shell', name: 'CAP SHELL', material: 'POWDER-COATED STEEL', lift: 5 },
  { node: 'Plug', name: 'INSULATED PLUG', material: 'FOAM-FILLED PP', lift: 6 },
  { node: 'Gasket', name: 'GASKET RING', material: 'THE ONLY WAY IN', accent: true, lift: 7 },
  { node: 'Body', name: 'BODY · SECTION A–A', material: 'VACUUM-WALLED 18/8 STEEL', lift: 8 },
  { node: 'Foot_Pad', name: 'FOOT PAD', material: 'SILICONE · ON DATUM A', lift: 8 },
]
