/**
 * @file The smaller ships at the naval yard on the day of the aerial photo: a frigate on a floating dock, one under
 * scaffolding in the old dock, a guard ship at the south quay, and small craft. None of them can be named for sure.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';
import { SEA_LEVEL } from '../../ferry/berths.js';
import { lineBetween } from '../../horten/canal-moorings.js';
import { SHIP_WHITE, buildShipHouse, buildShipHull, layBar, raiseShipMast } from './ship-hull.js';
import { raiseShipEnd } from './tankers.js';

/** Paint of the navy: light grey sides, darker decks, and primer. */
const NAVY_PAINT = {
  grey: paint('#8d959a', { roughness: 0.7 }),
  deck: paint('#5f6769', { roughness: 0.9 }),
  primer: paint('#7a5343', { roughness: 0.85 }),
  timber: paint('#a08a69', { roughness: 0.95 }),
  rust: paint('#74503f', { roughness: 0.95 }),
};

/** Barges and launches: stern and bow in metres east and north, width, and whether it is a flat barge. */
const SMALL_CRAFT = [
  {
    ends: [
      [1545, 5117.5],
      [1560, 5126.5],
    ],
    wide: 5,
  },
  {
    ends: [
      [1620.5, 5191.5],
      [1630, 5204],
    ],
    wide: 4.6,
  },
  {
    ends: [
      [1859, 4732.6],
      [1866, 4731],
    ],
    wide: 2.4,
  },
  {
    ends: [
      [1891.5, 4717.5],
      [1905.5, 4734.5],
    ],
    wide: 5,
    isBarge: true,
  },
  {
    ends: [
      [1925, 4759.5],
      [1932.5, 4769.5],
    ],
    wide: 4.4,
    isBarge: true,
  },
];

/**
 * A builder along a line, and the length of the line.
 *
 * @param {number[][]} ends - metres east and north of both ends
 * @param {Map} parts - materials and geometries shared by the ships
 */
function builderAlong(ends, parts) {
  const { x, y, angle, long } = lineBetween(ends);
  return { build: createBuilder(x, y, 0, angle, parts), long };
}

/**
 * Builds the frigate. She was launched in January 1964, so the upper works are only begun.
 *
 * @param {Map} parts - materials and geometries shared by the ships
 */
function buildFrigate(parts) {
  const { build } = builderAlong(
    [
      [1621.5, 5207.5],
      [1538.8, 5162.3],
    ],
    parts,
  );
  const { grey, deck, primer } = NAVY_PAINT;
  const size = {
    long: 95,
    beam: 11.2,
    depth: 7.6,
    water: 4.2,
    bow: 0.42,
    stern: 0.3,
    rake: 7,
    sheer: [0.1, 2.4],
    counter: 3,
  };
  const hull = buildShipHull(build, 2, size, { side: grey, deck });
  const base = hull.deckAt(0);
  build.box(44, 2.5, 8.2, primer, -2, base - 0.05, 0);
  const roof = buildShipHouse(
    build,
    { at: 11, long: 13, wide: 7.4, base: base + 2.4, decks: 2, wings: 8.6 },
    primer,
  );
  build.box(6, 3.2, 3.6, primer, -8, base + 2.4, 0);
  for (const [X, high] of [
    [12, 9],
    [3, 7],
  ])
    raiseShipMast(build, grey, [X, roof - 1, 0], [high, 0.6, 0.35]);
  for (const Z of [-3.6, 3.6]) layBar(build, grey, [3, roof - 2.5, Z / 2], [3, roof + 4, 0], 0.25);
  // props under the sides
  for (let X = -34; X <= 24; X += 5.5)
    for (const e of [-1, 1]) layBar(build, NAVY_PAINT.timber, [X, 5.5, e * 5.3], [X, 7.2, e * 9], 0.3);
}

/**
 * Builds the ship in the old dock with the poles and planks round it.
 *
 * @param {Map} parts - materials and geometries shared by the ships
 */
function buildShipUnderScaffold(parts) {
  const { build } = builderAlong(
    [
      [1893.5, 4758.5],
      [1936.5, 4803.3],
    ],
    parts,
  );
  const { grey, deck, timber } = NAVY_PAINT;
  const size = {
    long: 62,
    beam: 10,
    depth: 6.4,
    water: 3.6,
    bow: 0.4,
    stern: 0.3,
    rake: 4,
    sheer: [0.3, 1.8],
    counter: 3,
  };
  const hull = buildShipHull(build, -5.5, size, { side: grey, deck });
  const base = hull.deckAt(0);
  const roof = buildShipHouse(build, { at: 5, long: 14, wide: 7, base, decks: 2, wings: 8.4 }, grey);
  build.box(11, 2.4, 6, grey, -11, base, 0);
  raiseShipMast(build, grey, [1, roof, 0], [7, 0.5, 0.3]);
  raiseShipMast(build, grey, [-8, base + 2.3, 0], [4, 2.6, 2.3], 0.1);
  const random = createRandom(64);
  for (let X = -30; X <= 29; X += 2.1)
    for (const e of [-1, 1]) {
      const out = Math.max(1.6, hull.halfAt(X)) + 0.9;
      const top = base + 2.4 + random() * 3.4;
      for (const more of [0, 1.1])
        build.box(0.13, top + 6.5, 0.13, timber, X + random() * 0.3, -6.5, e * (out + more));
      for (const high of [-2.5, -0.2, 1.9]) {
        build.box(2.3, 0.08, 1, timber, X + 1, high, e * (out + 0.55));
        build.box(0.1, 0.1, 1.6, timber, X, high - 0.1, e * (out + 0.55));
      }
      if (random() > 0.55) layBar(build, timber, [X, -4, e * out], [X + 2.1, top - 1, e * (out + 1.1)], 0.11);
    }
}

/**
 * Builds the guard ship at the south quay. Her size fits three ships that the navy took over that very month.
 *
 * @param {Map} parts - materials and geometries shared by the ships
 */
function buildGuardShip(parts) {
  const { build } = builderAlong(
    [
      [1829.5, 4717.5],
      [1775.5, 4701.5],
    ],
    parts,
  );
  const { grey, deck } = NAVY_PAINT;
  const size = {
    long: 56.8,
    beam: 9.3,
    depth: 6,
    water: 3.7,
    bow: 0.42,
    stern: 0.3,
    rake: 6,
    sheer: [0.9, 3],
    counter: 5,
  };
  const hull = buildShipHull(build, SEA_LEVEL - 3.5, size, { side: grey, deck });
  raiseShipEnd(build, hull, [12, 28], 1.9, { side: grey, deck });
  const base = hull.deckAt(0);
  build.box(22, 2.4, 6, SHIP_WHITE, -6, base, 0);
  const roof = buildShipHouse(build, { at: 2, long: 7, wide: 6, base: base + 2.3, decks: 2, wings: 7.5 });
  raiseShipMast(build, NAVY_PAINT.grey, [-6, base + 2.3, 0], [5.6, 2.8, 2.5], 0.1);
  raiseShipMast(build, SHIP_WHITE, [3, roof, 0], [9, 0.5, 0.25]);
  raiseShipMast(build, SHIP_WHITE, [14, base + 2, 0], [10, 0.5, 0.25]);
  const fore = hull.deckAt(21) + 1.9;
  build.add(new THREE.CylinderGeometry(1.1, 1.3, 1.1, 14), grey, 21, fore + 0.55, 0);
  layBar(build, grey, [21, fore + 1.5, 0], [25.5, fore + 2.3, 0], 0.22);
}

/**
 * Builds the barges and launches.
 *
 * @param {Map} parts - materials and geometries shared by the ships
 */
function buildSmallCraft(parts) {
  for (const { ends, wide, isBarge } of SMALL_CRAFT) {
    const { build, long } = builderAlong(ends, parts);
    if (isBarge) {
      build.box(long, 1.7, wide, NAVY_PAINT.rust, 0, SEA_LEVEL - 0.8, 0);
      build.box(long - 0.6, 0.06, wide - 0.6, NAVY_PAINT.timber, 0, SEA_LEVEL + 0.88, 0);
      build.obstruct(0, 0, long / 2, wide / 2, -1, SEA_LEVEL + 1.2);
      continue;
    }
    const depth = wide * 0.5;
    const size = {
      long,
      beam: wide,
      depth,
      water: depth * 0.5,
      bow: 0.5,
      stern: 0.3,
      rake: 1,
      sheer: [0.1, 0.5],
      counter: 0.5,
    };
    const hull = buildShipHull(build, SEA_LEVEL - depth * 0.45, size, {
      side: NAVY_PAINT.grey,
      deck: NAVY_PAINT.timber,
      rail: false,
    });
    build.box(long * 0.32, 1.5, wide * 0.6, SHIP_WHITE, long * 0.05, hull.deckAt(0) - 0.05, 0);
  }
}

/**
 * Builds the ships of the navy and the small craft of the yard.
 *
 * @param {Map} parts - materials and geometries shared by the ships
 */
export function buildNavyShips(parts) {
  buildFrigate(parts);
  buildShipUnderScaffold(parts);
  buildGuardShip(parts);
  buildSmallCraft(parts);
}
