/**
 * Geometry of a tiled dome seen from below. Every tile is a kite: its tips sit on rings k and
 * k + 2, its sides on ring k + 1, half a step apart, so neighbouring rings interlock exactly.
 */
export const PALETTES = [
  ['#ffb52e', '#ffffff', '#17c9bd', '#2f62ff', '#8ff0e6', '#1a3fd0', '#17c9bd', '#ffffff', '#2f62ff'],
  ['#ffffff', '#17c9bd', '#0c7f86', '#ffb52e', '#17c9bd', '#8ff0e6', '#0c7f86', '#ffffff', '#17c9bd'],
  ['#17c9bd', '#ffb52e', '#ffffff', '#ff7a4d', '#ffb52e', '#2f62ff', '#ffffff', '#ffb52e', '#ff7a4d'],
  ['#ffb52e', '#2f62ff', '#ffffff', '#1a3fd0', '#8ff0e6', '#2f62ff', '#ffffff', '#17c9bd', '#1a3fd0'],
];

const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

export function buildDome({ sides = 16, rings = 11, palette = PALETTES[0], power = 1.35 } = {}) {
  const radius = (k) => Math.pow((k + 0.35) / (rings + 1.35), power);
  const step = (Math.PI * 2) / sides;
  const tiles = [];

  for (let k = 0; k < rings; k++) {
    for (let i = 0; i < sides; i++) {
      const a = (i + (k % 2) / 2) * step;
      const points = [
        polar(radius(k), a),
        polar(radius(k + 1), a + step / 2),
        polar(radius(k + 2), a),
        polar(radius(k + 1), a - step / 2),
      ];
      const r = radius(k + 1);
      const [cx, cy] = polar(r, a);
      // Every third ring alternates two colours, which draws the eight-pointed stars.
      const color = palette[(k % 3 === 2 && i % 2 ? k + 2 : k) % palette.length];
      const inlay = k > 2 && k % 2 === 1 ? palette[(k + 4) % palette.length] : null;
      tiles.push({ k, i, a, r, cx, cy, color, inlay, points });
    }
  }
  return tiles;
}

/** Shrinks a tile towards its centre; the gap left behind is the grout. */
export const inset = (tile, scale) =>
  tile.points.map(([x, y]) => [tile.cx + (x - tile.cx) * scale, tile.cy + (y - tile.cy) * scale]);
