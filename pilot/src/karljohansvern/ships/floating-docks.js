/**
 * @file The two floating docks of the naval yard, and the slipway with the parts of a hull on it. Places and measures
 * are from the aerial photo of 18 May 1964. The heights of the floating docks are assumed.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';
import { addFloor } from '../../core/storeys.js';
import { SEA_LEVEL } from '../../ferry/berths.js';
import { lineBetween } from '../../horten/canal-moorings.js';
import { STONE } from '../../shading/masonry.js';
import { SHIP_WHITE, layBar } from './ship-hull.js';

/** Paint of the docks and the slipway. */
const FLOAT_PAINT = {
  steel: paint('#6c7474', { roughness: 0.8 }),
  deck: paint('#7f7a70', { roughness: 0.95 }),
  timber: paint('#8a7355', { roughness: 0.95 }),
  concrete: paint('#a5a094', { kind: STONE.concrete }),
  primer: paint('#8f4f3e', { roughness: 0.9 }),
  pale: paint('#a9aaa3', { roughness: 0.85 }),
};

/** The docks: both ends of the middle line, width, height of the side walls, and the sides that have one. */
const FLOATING_DOCKS = [
  {
    ends: [
      [1508.5, 5112],
      [1499, 5203],
    ],
    wide: 30,
    wall: 8.5,
    sides: [-1, 1],
    blocks: true,
  },
  {
    ends: [
      [1549, 5167.5],
      [1626, 5210.5],
    ],
    wide: 23,
    wall: 7.5,
    sides: [-1, 1],
    blocks: false,
  },
];

/** Gangways: both ends and the heights there. */
const GANGWAYS = [
  [[1525, 5113], [1553, 5107], 2, 2.9],
  [[1690, 5169.5], [1723, 5177.3], 2.9, 9.6],
  [[1759, 5138], [1772, 5141], 9.6, 2.9],
];

/** The slipway: the end in the water and the upper end, half its width, and the heights. */
const SHIP_SLIP = {
  ends: [
    [1599, 5181.5],
    [1683, 5036],
  ],
  half: 8.5,
  heights: [0.7, 9.2],
};

/** The piers on both sides of the slipway, which carry the rails of the cranes out to the floating dock. */
const CRANE_PIERS = [
  [
    [1611.5, 5190.5],
    [1638, 5144],
  ],
  [
    [1580, 5176.5],
    [1606, 5131],
  ],
];

/** Parts of the hull on the slipway: metres from the lower end, length, width, height and paint. */
const HULL_PARTS = [
  [20, 12, 7.5, 3.6, 'pale'],
  [32.6, 12, 10.4, 3.8, 'pale'],
  [45.2, 12, 11.2, 4.2, 'pale'],
  [57.8, 11, 11.2, 2.6, 'primer'],
  [72, 9, 11, 2.4, 'primer'],
  [86, 8, 10, 4.6, 'primer'],
  [100, 8, 8, 2.6, 'pale'],
  [114, 6, 5, 4.2, 'primer'],
];

/**
 * Builds one floating dock: the pontoon, the side walls with a walkway on top, and blocks for the keel.
 *
 * @param {Object} dock - one of `FLOATING_DOCKS`
 * @param {Map} parts - materials and geometries shared by the ships
 */
function buildFloatingDock({ ends, wide, wall, sides, blocks }, parts) {
  const { x, y, angle, long } = lineBetween(ends);
  const build = createBuilder(x, y, 0, angle, parts);
  const { steel, deck, timber } = FLOAT_PAINT;
  const top = SEA_LEVEL + 0.9;
  build.box(long, 3.4, wide, steel, 0, top - 3.4, 0);
  build.box(long - 0.4, 0.05, wide - 0.4, deck, 0, top, 0);
  addFloor({ at: [x, y], angle, half: [long / 2, wide / 2], heights: [top, top], along: 'x' });
  for (const side of sides) {
    const Z = side * (wide / 2 - 1.5);
    build.box(long * 0.9, wall, 3, steel, 0, top, Z);
    build.box(long * 0.9 + 0.5, 0.12, 3.4, deck, 0, top + wall, Z);
    for (const out of [-1.6, 1.6]) {
      const rail = [-long * 0.45, top + wall + 1, Z + out];
      layBar(build, SHIP_WHITE, rail, [long * 0.45, rail[1], rail[2]], 0.07);
      for (let X = -long * 0.45; X <= long * 0.45; X += 3)
        build.box(0.06, 1, 0.06, SHIP_WHITE, X, top + wall, Z + out);
    }
    build.box(5, 2.5, 2.6, SHIP_WHITE, side * long * 0.2, top + wall, Z);
    for (let X = -long * 0.4; X <= long * 0.4; X += 9)
      build.box(0.25, wall, 0.25, deck, X, top, Z - side * 1.6);
    build.obstruct(0, Z, long * 0.45, 1.5, top - 1, top + wall);
  }
  for (let X = -long * 0.42; X <= long * 0.42; X += 2.4) {
    build.box(0.7, 1.1, 1.6, timber, X, top, 0);
    if (blocks) for (const Z of [-5, 5]) build.box(0.6, 0.9, 1.2, timber, X + 0.8, top, Z);
  }
}

/**
 * Builds the slipway: a slope of concrete with low walls, two lines of timber, and the parts of the hull.
 *
 * @param {Map} parts - materials and geometries shared by the ships
 */
function buildShipSlip(parts) {
  const { ends, half, heights } = SHIP_SLIP;
  const { x, y, angle, long } = lineBetween(ends);
  const build = createBuilder(x, y, 0, angle, parts);
  const { concrete, timber } = FLOAT_PAINT;
  const slope = (heights[1] - heights[0]) / long;
  const heightAt = (X) => heights[0] + (X + long / 2) * slope;
  const [a, b] = [-long / 2, long / 2];
  const top = (X, Z, more = 0) => [X, heightAt(X) + more, Z];
  build.face(concrete, top(a, half), top(b, half), top(b, -half), top(a, -half));
  for (const e of [-1, 1]) {
    const Z = e * half;
    const side = [[a, -4, Z], [b, -4, Z], top(b, Z), top(a, Z)];
    build.face(concrete, ...(e > 0 ? side : side.reverse()));
    layBar(build, concrete, top(a, Z, 0.25), top(b, Z, 0.25), 0.5);
    layBar(build, timber, top(a, e * 2.6, 0.2), top(b, e * 2.6, 0.2), 0.6);
  }
  build.face(concrete, [b, -4, half], [b, -4, -half], top(b, -half), top(b, half));
  addFloor({ at: [x, y], angle, half: [long / 2, half], heights, along: 'x' });
  const random = createRandom(151);
  for (const [from, l, w, h, look] of HULL_PARTS) {
    const X = a + from + l / 2;
    const base = heightAt(X) + 1.2;
    const wall = FLOAT_PAINT[look];
    const tilt = Math.atan(slope);
    build.box(l, 0.12, w, wall, X, base, 0, 0, 0, tilt);
    for (const e of [-1, 1]) build.box(l, h, 0.14, wall, X, base, (e * w) / 2, 0, 0, tilt);
    for (let R = -l / 2; R <= l / 2; R += l / 4) {
      const high = h * (0.55 + random() * 0.45);
      build.box(0.12, high, w, wall, X + R, heightAt(X + R) + 1.2, 0);
    }
    build.box(l, h * 0.7, 0.12, wall, X, base, 0, 0, 0, tilt);
    for (let R = -l / 2 + 1; R < l / 2; R += 2.5)
      for (const Z of [-w * 0.35, 0, w * 0.35]) build.box(0.6, 1.3, 1, timber, X + R, heightAt(X + R), Z);
    build.obstruct(X, 0, l / 2, w / 2);
  }
}

/**
 * Builds the floating docks, the gangways and the slipway.
 *
 * @param {Map} parts - materials and geometries shared by the ships
 */
export function buildFloatingDocks(parts) {
  for (const dock of FLOATING_DOCKS) buildFloatingDock(dock, parts);
  for (const [from, to, low, high] of GANGWAYS) {
    const { x, y, angle, long } = lineBetween([from, to]);
    const build = createBuilder(x, y, 0, angle, parts);
    for (const Z of [-0.7, 0.7]) {
      layBar(build, SHIP_WHITE, [-long / 2, low, Z], [long / 2, high, Z], 0.16);
      layBar(build, SHIP_WHITE, [-long / 2, low + 1, Z], [long / 2, high + 1, Z], 0.08);
    }
    const [reach, tilt] = [Math.hypot(long, high - low), Math.atan2(high - low, long)];
    build.box(reach, 0.08, 1.4, FLOAT_PAINT.timber, 0, (low + high) / 2, 0, 0, 0, tilt);
    addFloor({ at: [x, y], angle, half: [long / 2, 0.7], heights: [low, high], along: 'x' });
  }
  for (const ends of CRANE_PIERS) {
    const { x, y, angle, long } = lineBetween(ends);
    const build = createBuilder(x, y, 0, angle, parts);
    build.box(long, 0.9, 8.4, FLOAT_PAINT.concrete, 0, 2.12, 0);
    for (let X = -long / 2 + 1; X < long / 2; X += 5)
      for (const Z of [-3.6, 0, 3.6]) build.box(0.7, 7, 0.7, FLOAT_PAINT.concrete, X, -5, Z);
    addFloor({ at: [x, y], angle, half: [long / 2, 4.2], heights: [3.02, 3.02], along: 'x' });
  }
  buildShipSlip(parts);
}
