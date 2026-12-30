/**
 * @file The ground around the barn of the vicarage. The laser heights of our time have a metre too much towards the
 * yard and a metre too little towards the field, because the barn is gone. In Widerøe 2608 (1960) and 128831 (1959) the
 * doors stand on the ground on both sides, and the yard slopes down to them from the vicarage.
 */

/** The barn: metres east and north, direction in radians, and the height of the ground at its walls. */
const BARN_YARD = { x: 319.3, y: 129.8, angle: -0.436332, height: 26.67 };

/** How far the level ground reaches from the middle: along the barn, towards the field, and towards the yard. */
const EVEN_GROUND = { along: 20.5, field: -10.2, yard: 10.6 };

/** Metres over which the ground rises or falls to what it was: at the ends and the field, and in the yard. */
const EASED_OVER = { around: 8, yard: 15 };

/**
 * Lowers and raises the ground around the barn.
 *
 * @param {Object} grid - terrain grid with its heights in centimetres
 */
export function levelBarnYard({ x0, y0, d, nx, ny, H }) {
  if (d > 5) return;
  const { x, y, angle, height } = BARN_YARD;
  const [cos, sin, reach] = [Math.cos(angle), Math.sin(angle), 40];
  const columns = [Math.max(0, Math.ceil((x - reach - x0) / d)), Math.min(nx - 1, (x + reach - x0) / d)];
  const rows = [Math.max(0, Math.ceil((y0 - y - reach) / d)), Math.min(ny - 1, (y0 - y + reach) / d)];
  for (let j = rows[0]; j <= rows[1]; j++)
    for (let i = columns[0]; i <= columns[1]; i++) {
      const [dx, dy] = [x0 + i * d - x, y0 - j * d - y];
      const [X, Z] = [dx * cos + dy * sin, dx * sin - dy * cos];
      const past = Math.max(0, Math.abs(X) - EVEN_GROUND.along) / EASED_OVER.around;
      const across = Z > 0 ? (Z - EVEN_GROUND.yard) / EASED_OVER.yard : (EVEN_GROUND.field - Z) / EASED_OVER.around;
      const t = Math.min(1, Math.hypot(past, Math.max(0, across)));
      const old = t * t * (3 - 2 * t);
      const k = j * nx + i;
      H[k] = Math.round(height * 100 * (1 - old) + H[k] * old);
    }
}
