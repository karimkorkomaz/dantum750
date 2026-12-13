// The loupe's DOM (its rim, leader, head and caption), written by the scene's label code. No three.js
// here, so the page shell can hold the refs before the 3D chunk loads.
export const loupeUI = {
  rim: null as SVGCircleElement | null,
  leader: null as SVGPathElement | null,
  head: null as SVGPathElement | null,
  cap: null as HTMLElement | null,
}
