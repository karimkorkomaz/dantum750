// Karim's still-open picks, as one-line switches (copy: handoffs/15-gohan-d2-copy.md; spec 14 "Open choice").
// (no three.js here: the page shell imports this before the 3D chunk loads)

/** h1: 0 "Made to be held." · 1 "Hold on to it." · 2 "Pick it up."
 *  closing: 0 "Still hot at dusk.*" · 1 "Hold on to it." · 2 "Same as you poured it."
 *  cta: 0 "Open it again" · 1 "Hold this one" · 2 "One more turn" */
export const PICK = { h1: 0, closing: 0, cta: 0 }

/** The finish set: 'd2' = Piccolo's (Moss replaces the blue), 'original' = with Workwear Blue. */
export const FINISHES: 'd2' | 'original' = 'd2'

export type Finish = {
  id: string
  name: string
  hex: string
  line: string
  coat: boolean // powder coat (metalness 0, roughness 0.5, clearcoat 0.25) vs bare metal
  /** The material's base colour when it differs from the chip (Frost renders warm in the room). */
  mat?: string
  clearcoat?: number // default 0.25 for coats
  clearcoatRoughness?: number // default 0.35
}
const RAW: Finish = { id: 'raw', name: 'Raw Steel', hex: '#BFC3C6', coat: false, line: 'Bare 18/8, bead-blasted. Cool and fine-grained under the thumb.' }
const GRAPHITE: Finish = { id: 'graphite', name: 'Graphite', hex: '#2E3338', coat: true, line: 'Near-black powder coat. Dry to the touch; keeps scuffs quiet.' }
const FROST: Finish = { id: 'frost', name: 'Frost', hex: '#DCE3E6', coat: true, mat: '#D2DBE1', clearcoat: 0.5, clearcoatRoughness: 0.2, line: 'Pale powder coat. Smooth, and it looks cold either way.' }
const MOSS: Finish = { id: 'moss', name: 'Moss', hex: '#4B5640', coat: true, line: 'Deep green powder coat. Quiet in the hand, at home outdoors.' }
const WORKWEAR: Finish = { id: 'workwear', name: 'Workwear Blue', hex: '#1F3F8A', coat: true, line: 'Deep blue powder coat, the colour of old overalls.' }

export const FINISH_SET: Finish[] = FINISHES === 'd2' ? [RAW, GRAPHITE, FROST, MOSS] : [RAW, GRAPHITE, FROST, WORKWEAR]
