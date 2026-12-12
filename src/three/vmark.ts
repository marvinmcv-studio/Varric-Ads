/**
 * Geometry of the Varric "V" monogram (same path as components/brand/VMark.tsx, viewBox 0 0 100 88).
 * Shared by the particle sampler (three/shapes.ts) and the hero's V-shaped video mask so both line up exactly.
 * No three.js import: safe for the main chunk.
 */
export const V_PATH = "M61 53.5L37 3H3L50 84L97 3H63L39 53.5";
/** Visual centre of the mark in path units (bbox 3..97 × 3..84) and its height. */
export const V_CENTER = { x: 50, y: 43.5 } as const;
export const V_HEIGHT = 81;
/** Filled silhouette: outer V with the notch where the two inner strokes cross (x=50, y≈30.4). */
export const V_FILL: ReadonlyArray<readonly [number, number]> = [
  [3, 3], [37, 3], [50, 30.4], [63, 3], [97, 3], [50, 84],
];

/**
 * Where to anchor the zoom so the solid part of the V ends up covering a viewport of aspect `r` (w/h).
 * Solves for the largest r-shaped rectangle centred on x=50 that fits under the notch and inside the arms;
 * returns its centre (path units) and half-height, so `scaleToCover = viewportH / (2 * halfH)`.
 */
export function vCoverAnchor(r: number) {
  const k = 47 / 81; // arm slope: half-width shrinks by k per unit towards the tip
  const notch = 30.4;
  const span = 84 - notch; // 53.6
  // r·a = (span − 2a)·k  →  a = span·k / (r + 2k)
  const a = (span * k) / (r + 2 * k);
  return { x: 50, y: notch + a, halfH: a };
}

/** Polygon points (CSS px) for the V placed with its centre at (cx, cy), `s` px per path unit, zoomed about `anchor`. */
export function vPolygon(cx: number, cy: number, s: number, anchorY = V_CENTER.y) {
  return V_FILL.map(([x, y]) => [cx + (x - V_CENTER.x) * s, cy + (y - anchorY) * s] as const);
}
