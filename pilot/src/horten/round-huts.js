/**
 * @file The two huts with round roofs at the camp by the canal, HORTEN-361 and HORTEN-364.
 *
 * Measured in the aerial photo of 18 May 1964. The round, pale roofs and the ochre walls are from Widerøe's
 * colour photo 191468 of 6 June 1969 (National Library of Norway, public domain). Doors and windows are
 * assumed.
 */
import { paint } from '../core/materials.js';
import { startHouse } from './drawn-house.js';

/** Straight pieces that each roof is made of. */
const ROOF_BENDS = 14;

/** Boards in ochre, grey felt, white wood, dark doors and panes. */
const [HUT_BOARDS, HUT_FELT, HUT_TRIM, HUT_DOOR, HUT_PANE] = [
  paint('#b5965a', { kind: 2, side: 2 }),
  paint('#a8a8a1', { kind: 5, side: 2 }),
  paint('#e8e3d3'),
  paint('#5a4a36', { kind: 1 }),
  paint('#39444a', { roughness: 0.14 }),
];

/**
 * Height of the round roof.
 *
 * @param {Object} house - from startHouse
 * @param {number} Z - metres from the middle of the hut
 */
function hutRoofHeight({ halfWidth, eaves, ridge }, Z) {
  return eaves + (ridge - eaves) * Math.pow(Math.max(0, 1 - (Z / halfWidth) ** 2), 0.62);
}

/**
 * Builds one hut.
 *
 * @param {string} id - number of the house
 * @param {number} [index] - which of its buildings the hut is. The first one is where a visitor is taken
 */
function buildRoundHut(id, index = 0) {
  const house = startHouse(id, index);
  const { build, length, halfWidth, eaves } = house;
  const half = length / 2;
  const across = Array.from(
    { length: ROOF_BENDS + 1 },
    (_, i) => -halfWidth * Math.cos((i * Math.PI) / ROOF_BENDS),
  );
  for (let i = 0; i < ROOF_BENDS; i++) {
    const [a, b] = [across[i], across[i + 1]];
    const [low, high] = [a, b].map((Z) => hutRoofHeight(house, Z));
    const lid = half + 0.35;
    build.face(
      HUT_FELT,
      [-lid, low + 0.1, a],
      [lid, low + 0.1, a],
      [lid, high + 0.1, b],
      [-lid, high + 0.1, b],
    );
    for (const end of [-1, 1]) {
      build.face(
        HUT_BOARDS,
        [end * half, 0, a],
        [end * half, 0, b],
        [end * half, high, b],
        [end * half, low, a],
      );
      const X = end * lid;
      build.face(HUT_TRIM, [X, low - 0.1, a], [X, high - 0.1, b], [X, high + 0.1, b], [X, low + 0.1, a]);
    }
  }
  const panes = { trim: HUT_TRIM, glass: HUT_PANE, columns: 2, crossBars: 2 };
  for (const side of [-1, 1]) {
    build.box(length, eaves + 0.05, 0.12, HUT_BOARDS, 0, 0, side * (halfWidth - 0.06));
    build.box(length + 0.7, 0.16, 0.1, HUT_TRIM, 0, eaves - 0.05, side * (halfWidth + 0.06));
    const count = Math.round(length / 4.2);
    for (let i = 0; i < count; i++) {
      const X = -half + ((i + 0.5) * length) / count;
      if (side > 0 && i == count >> 1) build.box(1.5, 2.15, 0.08, HUT_DOOR, X, 0.1, halfWidth + 0.03);
      else build.window('l', X, 1.05, 2.25, 1.25, side * halfWidth, panes);
    }
  }
  for (const end of [-1, 1]) {
    build.box(0.08, 2.5, 2.4, HUT_DOOR, end * (half + 0.03), 0.05, 0);
    build.box(0.1, 0.12, 2.7, HUT_TRIM, end * (half + 0.04), 2.55, 0);
    for (const Z of [-3.8, 3.8]) build.window('g', Z, 1.15, 2.35, 1.3, end * half, panes);
  }
  build.box(length + 0.1, 0.5, halfWidth * 2 + 0.1, paint('#9a968b', { kind: 5 }), 0, -0.4, 0);
  build.obstruct(0, 0, half + 0.1, halfWidth + 0.1);
  build.finish();
}

/**
 * Builds both huts.
 */
export function buildRoundHuts() {
  buildRoundHut('HORTEN-361');
  buildRoundHut('HORTEN-364', 1);
}
