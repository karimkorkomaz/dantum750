// D1 words: from the approved copy deck (handoffs/05-gohan-copy.md, site/src/content/copy.ts),
// restyled for the look-dev. Label names in sentence case (Geist), materials in mono caps.
export const D1_COPY = {
  leadIn: 'The insulated steel bottle,',
  display: ['measured', 'twice.'],
  lede: 'Two steel walls and a vacuum keep 750 ml cold for 24 hours or hot for 12. The red line is the water; the dotted one is the day.',
  cta: 'Run the test again',
  h2: 'Six parts on one axis, and nothing between the walls.',
  body: 'Three quarter-turns free the cap, and the rest comes apart along the centre line. Two walls of 18/8 stainless with a vacuum between them: with no air in the gap, heat has almost no way across.',
  datum: 'DATUM A',
  concept: 'Concept figures, not test results.',
  loupeName: 'Vacuum gap, ×7',
  loupeMat: 'NOTHING BETWEEN THE WALLS',
}

export const CALLOUTS_D1: { node: string; name: string; material: string; accent?: boolean }[] = [
  { node: 'Carry_Loop_Group', name: 'Carry loop', material: 'STEEL WIRE, SLEEVED' },
  { node: 'Cap_Shell', name: 'Cap shell', material: 'STEEL · MATCHES BODY' },
  { node: 'Plug', name: 'Insulated plug', material: 'FOAM-FILLED PP' },
  { node: 'Gasket', name: 'Gasket ring', material: 'THE ONLY WAY IN', accent: true },
  { node: 'Body_Section', name: 'Body, section A–A', material: 'VACUUM-WALLED 18/8 STEEL' },
  { node: 'Foot_Pad', name: 'Foot pad', material: 'SILICONE · ON DATUM A' },
]
