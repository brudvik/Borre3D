/**
 * @file What carries the roof in the halls of the bus factory: floor, ceiling with holes for the skylights, columns,
 * beams, lamps, and a rail with hoists. Widerøe's photos of 19 July 1960 show columns of steel where the long hall was
 * made longer. The rest is not known from pictures, and is assumed.
 */
import { lampGlobe } from '../core/indoor-light.js';
import { slabWithHoles } from './hall-parts.js';

/** Height of the lamps above the floor, below the ceiling. */
const LAMP_DROP = 1.19;

/**
 * Tubes in pairs under white shades of sheet metal.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} plan - as for frameHall
 * @param {THREE.Material} steel - for the rods they hang in
 */
function hangHallLamps(house, { long, ceiling, lampRows, isClosed }, steel) {
  const { inner } = house;
  const shade = house.paint('#dcdad0', { side: 2 });
  const level = ceiling - LAMP_DROP;
  for (let X = -long + 2.4; X < long - 0.4; X += 5.05)
    for (const Z of lampRows) {
      if (isClosed?.(X, Z)) continue;
      inner.box(1.6, 0.05, 0.34, shade, X, level, Z);
      for (const e of [-0.08, 0.08])
        inner.box(1.5, 0.04, 0.04, lampGlobe(house.name), X, level - 0.05, Z + e);
      for (const u of [-0.6, 0.6]) inner.box(0.012, LAMP_DROP - 0.04, 0.012, steel, X + u, level + 0.04, Z);
    }
}

/**
 * Floor, ceiling, columns, beams, lamps and hoists.
 *
 * @param {Object} house - from createOpenHouse, with `look.concrete`
 * @param {Object} plan - half the length `long` and half the width `wide`, the heights `top` and `ceiling`, the
 *   `skylights` as middle along and across, length and width, where along the hall the `columns` stand, their
 *   `columnRow` across it, the `lampRows`, the `hoists` along the rail at `railAt`, and `isClosed` for places without
 *   lamps
 */
export function frameHall(house, plan) {
  const { inner, outer } = house;
  const { long, wide, top, ceiling, skylights, columns, columnRow, hoists, railAt } = plan;
  outer.box(2 * long - 0.1, 0.3, 2 * wide - 0.1, house.look.concrete, 0, -0.3, 0);
  house.floor(-long, long, -wide, wide);
  const boards = house.paint('#c9c6b8', { roughness: 0.9 });
  const steel = house.paint('#6d8078', { roughness: 0.6 });
  slabWithHoles(inner, boards, [-long, long, -wide, wide], [ceiling, ceiling + 0.05], skylights);
  for (const [X, Z, length, width] of skylights)
    for (const e of [-1, 1]) {
      inner.box(length, top - ceiling + 0.3, 0.05, boards, X, ceiling, Z + e * (width / 2));
      inner.box(0.05, top - ceiling + 0.3, width, boards, X + e * (length / 2), ceiling, Z);
    }
  for (const X of columns) {
    inner.box(0.16, 0.36, 2 * wide - 0.4, steel, X, ceiling - 0.36, 0);
    for (const y of [ceiling - 0.38, ceiling - 0.04]) inner.box(0.3, 0.03, 2 * wide - 0.4, steel, X, y, 0);
    inner.box(0.18, ceiling, 0.18, steel, X, 0, columnRow);
    inner.box(0.3, 0.03, 0.3, steel, X, 0, columnRow);
    house.block(X, columnRow, 0.2, 0.2);
  }
  hangHallLamps(house, plan, steel);
  // a rail along the hall, with hoists on chains
  const dark = house.paint('#2c2f2f');
  inner.box(2 * long - 1, 0.18, 0.12, house.paint('#b08a3a'), 0, ceiling - 0.62, railAt);
  for (const X of hoists) {
    inner.box(0.36, 0.34, 0.3, house.paint('#a34f35'), X, ceiling - 1, railAt);
    inner.box(0.03, 1.5, 0.03, dark, X, ceiling - 2.5, railAt);
    inner.box(0.12, 0.16, 0.05, dark, X, ceiling - 2.65, railAt);
  }
}
