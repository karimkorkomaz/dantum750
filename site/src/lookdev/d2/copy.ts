// D2 words. Placeholders until Gohan writes for this direction (spec: "placeholder until Gohan").
export const D2_COPY = {
  kicker: 'CONCEPT · 750 ML INSULATED STEEL BOTTLE',
  h1: ['Made', 'to be', 'held.'],
  h1Phone: ['Made to', 'be held.'],
  lede: '750 ml of double-wall steel. The cap seats in three firm quarter-turns.',
  cta: 'Choose a finish',
  turnButton: 'Turn the cap a quarter',
  turnHint: 'or drag the cap to the left',
  free: 'Free in three quarter-turns',
  // once the cap is free the control screws it back on (review 12, N4)
  freeCount: 'Free',
  screwBack: 'Screw the cap back on',
  screwHint: 'or drag the cap to the right',
  loupeName: 'VACUUM GAP, ×7',
  h2: 'Six parts. One good thread.',
  body: 'Three quarter-turns and the cap is free. Lay it out and there are six parts: a body of two steel walls with a vacuum between them, the plug, the seal, the cap, the loop and the pad.',
}

export type Callout2 = { node: string; name: string; material: string; side: 'above' | 'right' | 'below'; anchor?: 'gap' }
export const CALLOUTS_D2: Callout2[] = [
  { node: 'Carry_Loop_Group', name: 'CARRY LOOP', material: 'STEEL WIRE, SLEEVED', side: 'above' },
  { node: 'Cap_Shell', name: 'CAP SHELL', material: 'STEEL · MATCHES BODY', side: 'above' },
  { node: 'Plug', name: 'INSULATED PLUG', material: 'FOAM-FILLED PP', side: 'above' },
  { node: 'Gasket', name: 'GASKET RING', material: 'THE ONLY WAY IN', side: 'above' },
  { node: 'Body_Section', name: 'BODY', material: '18/8 STEEL, TWO WALLS', side: 'below' },
  // the loupe's caption: placed under the loupe, its leader runs from the loupe to the shoulder
  { node: 'Body_Section', name: 'VACUUM GAP, ×7', material: 'NOTHING BETWEEN THE WALLS', side: 'below', anchor: 'gap' },
  { node: 'Foot_Pad', name: 'FOOT PAD', material: 'SILICONE', side: 'below' },
]
