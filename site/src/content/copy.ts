// All words on the site: handoffs/15-gohan-d2-copy.md ("Spec 14 additions" wins where it differs).
// Karim's still-open picks are switches in src/config.ts, not edits here.
import { PICK } from '../config'

const H1_OPTIONS = [
  { desk: ['Made', 'to be', 'held.'], phone: ['Made to', 'be held.'], og: 'Made to be held' },
  { desk: ['Hold', 'on to', 'it.'], phone: ['Hold on', 'to it.'], og: 'Hold on to it' },
  { desk: ['Pick', 'it', 'up.'], phone: ['Pick it', 'up.'], og: 'Pick it up' },
]
const CLOSING_OPTIONS = [
  { desk: ['Still', 'hot at', 'dusk.'], phone: ['Still hot', 'at dusk.'], star: true },
  { desk: ['Hold', 'on to', 'it.'], phone: ['Hold on', 'to it.'], star: false },
  { desk: ['Same as', 'you', 'poured it.'], phone: ['Same as you', 'poured it.'], star: false },
]
const CTA_OPTIONS = ['Open it again', 'Hold this one', 'One more turn']

export const COPY = {
  word: 'Datum 750',
  concept: 'Concept',
  navCta: 'Choose a finish',
  chipAria: (f: string) => `Current finish: ${f}. Change finish`,

  hero: {
    kicker: 'Concept · 750 ml insulated steel bottle',
    h1: H1_OPTIONS[PICK.h1],
    lede: '750 ml in double-wall steel. Cold for 24 hours, hot for 12.*',
    loading: (n: number) => `LOADING ${String(n).padStart(2, '0')}%`,
    canvasAria:
      'Datum 750, a concept insulated steel water bottle, standing on a travertine block in late afternoon sun against a terracotta wall. Bead-blasted steel body, ribbed cap, carry loop.',
    spinAria: 'Drag the bottle to turn it around.',
  },
  turn: {
    button: 'Turn the cap a quarter',
    hint: 'or drag the cap to the left',
    free: 'Free',
    screwBack: 'Screw the cap back on',
    screwHint: 'or drag the cap to the right',
    say: {
      q1: 'Cap turned a quarter. 1 of 3.',
      q2: 'Cap turned a quarter. 2 of 3.',
      free: 'Cap free. The gasket ring is showing.',
      back: 'Cap screwed back on.',
    },
  },
  seal: {
    h2: 'Three quarter-turns. One ring.',
    body: 'The cap climbs 2.4 mm of thread in three quarter-turns and presses down on one silicone ring. That ring is the only way in or out. Close it, tip the bottle over, and nothing comes out.',
    label: { name: 'GASKET RING', line: 'THE ONLY WAY IN' },
    canvasAria: 'Close-up of the cap lifting off the neck, showing the steel thread and the silicone gasket ring that seals it.',
  },
  laid: {
    h2: 'Six parts. One good thread.',
    body: "Laid out, it's six parts: a loop to carry it by, a steel cap, a foam-filled plug, one silicone ring, the body, and a pad to stand on. The body is two steel walls with nothing between them.",
    loupe: { name: 'VACUUM GAP · SHOWN ×7', line: 'EMPTY ON PURPOSE' },
    canvasAria:
      'The bottle taken apart and laid out on the stone in six parts: carry loop, cap shell, insulated plug, a silicone gasket ring, the body cut lengthwise, and a silicone foot pad. A magnified circle shows the cut wall: two steel walls with an empty vacuum gap between them.',
  },
  keeps: {
    h2: 'It keeps what you pour.',
    figures: [
      { fig: '24 h', q: 'COLD' },
      { fig: '12 h', q: 'HOT' },
    ],
    foot: '* Concept figures, not test results. Real bottles drift slowly.',
    canvasAria: 'The bottle back in one piece, standing in low sun with a long shadow. Cold for 24 hours, hot for 12, concept figures.',
  },
  finishes: {
    h2: 'Four finishes, all steel underneath.',
    groupAria: 'Finish',
    say: (f: string) => `Finish set to ${f}.`,
  },
  closing: {
    line: CLOSING_OPTIONS[PICK.closing],
    cta: CTA_OPTIONS[PICK.cta],
    note: 'Datum 750 is a concept bottle. Nothing here is for sale.',
    panel: (f: string) =>
      `Datum 750 in ${f}. This is a concept bottle, so it stops here: nothing is sold, nothing is saved, nothing is sent. Thank you for holding it.`,
    again: 'Start again',
    canvasAria: (f: string) => `The bottle in ${f}, standing on the stone at dusk with its shadow running to the edge.`,
  },
  footer: {
    disclaimer: "Datum 750 is a concept product. It isn't made or sold, and its figures are concept figures, not test results.",
    // true only while the site loads no analytics and no third-party fonts (all fonts are self-hosted)
    collects: 'This site collects nothing and sends nothing.',
    credit: "A concept by Karim's Studio, 2026.",
  },
}

// The six parts as they are laid out (spec order: loop, cap, plug, gasket, body, foot pad)
export type Callout = { node: string; name: string; line: string; side: 'above' | 'below' | 'right' }
export const CALLOUTS: Callout[] = [
  { node: 'Carry_Loop_Group', name: 'CARRY LOOP', line: 'STEEL WIRE, SLEEVED', side: 'above' },
  { node: 'Cap_Shell', name: 'CAP SHELL', line: 'STEEL · MATCHES BODY', side: 'above' },
  { node: 'Plug', name: 'INSULATED PLUG', line: 'FOAM-FILLED PP', side: 'above' },
  { node: 'Gasket', name: 'GASKET RING', line: 'THE ONLY WAY IN', side: 'above' },
  { node: 'Body_Section', name: 'BODY', line: 'DOUBLE-WALL 18/8 STEEL', side: 'below' },
  { node: 'Foot_Pad', name: 'FOOT PAD', line: 'SILICONE · NO CLATTER', side: 'below' },
]
