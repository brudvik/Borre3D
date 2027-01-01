/**
 * @file The steel that lay in the open in the naval yard: long beds on both sides of the road by the plate hall, the
 * store behind the old smithy, and the yard south of the long black shed.
 *
 * Every stack is measured in the aerial photo of 18 May 1964, and the heights are worked out from the shadows. Rust,
 * grey steel and the shape of the stacks are in the colour photos Widerøe 176044 and 181761 of 1967. What kind of
 * steel lay in each stack is assumed.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';
import { groundHeight } from '../../core/terrain.js';
import { sharedTile } from '../../houses/house-types.js';

/**
 * The places. Each has a corner in metres east and north, a direction in degrees, and its stacks: from and to along
 * the direction, from and to across it (to the left is positive), the height, and how it lies. `|` is steel across
 * the direction, `-` steel along it, and `p` plates on edge between posts.
 */
const STEEL_YARDS = [
  {
    // the store behind the old smithy
    at: [1961.7, 4970],
    degrees: -62.6,
    stacks: [
      [0.8, 3.9, 0.2, 6.2, 1.2, '|'],
      [4.9, 5.7, 0.2, 5.6, 0.9, '|'],
      [6.4, 7.4, 0.2, 5.8, 0.9, '|'],
      [9, 11.5, 0.2, 6.4, 1.6, '|'],
      [11.8, 13.1, 0.2, 6, 0.8, '|'],
      [14.5, 16, 0.2, 6.2, 1.4, '|'],
      [17.5, 18.5, 0.4, 6.2, 1, '|'],
      [21.9, 23.1, 1.8, 6.6, 1.5, 'p'],
      [24.6, 25.9, 1.8, 6.6, 1.3, 'p'],
      [34.9, 36.7, 0.4, 8, 1.1, 'p'],
      [0.9, 1.8, -9.4, -3.8, 0.9, '|'],
      [2.6, 5.8, -9.4, -3.8, 1, '|'],
      [7, 9, -9.2, -3.8, 0.7, '|'],
      [9.6, 11.6, -9.4, -3.6, 0.6, '|'],
      [13.9, 18, -9.6, -3.4, 2.1, '|'],
      [20.1, 22.4, -9.6, -3.4, 1.6, '|'],
      [23.6, 26.3, -9.4, -3.4, 1, '|'],
      [26.7, 28.6, -9.2, -3.4, 0.9, '|'],
      [29, 30.1, -9.2, -3.6, 0.7, '|'],
      [31.1, 33.6, -9.2, -3.6, 1, '|'],
      [36, 38.5, -8.8, -3.2, 1.8, '|'],
      [0.3, 1.4, -17.2, -11.2, 0.7, '|'],
      [2, 3.5, -17.2, -11.2, 0.7, '|'],
      [4.6, 7.5, -17, -11.2, 0.8, '|'],
      [8, 10, -17.2, -11, 0.8, '|'],
      [10.7, 14.2, -17.2, -11, 0.9, '|'],
      [15.2, 17.5, -17.2, -11, 1.1, '|'],
      [18.5, 20.4, -17.2, -11.2, 1, '|'],
      [21, 22.7, -17.2, -11.4, 0.8, '|'],
      [24, 27, -17, -11.6, 0.7, '|'],
      [28, 30.3, -17, -11.6, 0.8, '|'],
      [31, 33.4, -16.8, -11.6, 0.8, '|'],
    ],
  },
  {
    // the beds between the plate hall and the Citadel
    at: [1740, 5005],
    degrees: -62,
    stacks: [
      ...[12.2, 15.8, 18, 20.2, 23.8, 26.2, 28, 30.2, 32.6, 34.6, 36.6, 38.6].map((from) => [
        from,
        from + 1.1,
        from < 22 ? 1.6 : 0.2,
        9.7,
        1.1,
        '|',
      ]),
      ...[40.6, 43.6, 46.6, 49.4, 52].map((from) => [from, from + 2.2, 0.8, 9.9, 0.7, '|']),
      [57.2, 65, -2, 4, 0.9, '-'],
      [57.2, 65, 5, 13.8, 0.8, '-'],
      [72.4, 77, -1, 14, 0.8, '-'],
      [78, 85.2, -1.4, 4.2, 1, '-'],
      [78, 85.2, 5.6, 15.4, 0.7, '-'],
      [91.2, 102, -1, 6, 1, '-'],
      [91.2, 102, 7, 13, 1.1, '-'],
      [91.2, 102, 14.6, 20, 1, '-'],
      [20, 30.6, 24.4, 33, 1, '-'],
      [38, 46.4, 24.4, 33.4, 1, '-'],
      [51, 60, 24.8, 33, 1, '-'],
      [61.4, 66, 26, 33, 0.8, '-'],
      [67.6, 72, 26.6, 33, 0.8, '-'],
    ],
  },
  {
    // south of the long black shed
    at: [2012, 4974],
    degrees: -2,
    stacks: [
      [26, 33, 4.2, 7.4, 0.8, '-'],
      [26, 33.4, -0.6, 1.4, 0.9, '-'],
      [26, 40, -3.3, -1.2, 0.7, '-'],
      [26, 40, -6.4, -4.2, 0.8, '-'],
    ],
  },
];

/** The pale floor south of the black shed, and the field of pale blocks beside it: as `at` and along, across. */
const CASTING_FLOOR = {
  at: [2012, 4974],
  degrees: -2,
  floor: [4.4, 23.6, -7.6, 8.4],
  blocks: [35, 50, -5.4, 7.6],
};

/** The colours of steel that has lain out for a while, and the wood it lies on. */
const STEEL_LOOKS = {
  rust: ['#5a3f33', '#674636', '#4d3a33', '#6f4d3a', '#45372f'].map((colour) =>
    paint(colour, { roughness: 0.9 }),
  ),
  grey: ['#676b6c', '#777c7d', '#585c5d'].map((colour) => paint(colour, { roughness: 0.65, metalness: 0.2 })),
  sleeper: paint('#5b4d3f', { kind: 1 }),
  concrete: paint('#8a857a', { roughness: 0.95 }),
};

/** How wide the steel in a stack is, and how high one layer is. */
const STEEL_BAR = { wide: 0.4, high: 0.26 };

/** Differences between the bars, which do not disturb the rest of the model. */
const steelWear = createRandom(1964);

/**
 * Lays beams or solid bars in layers on sleepers, with uneven ends.
 *
 * @param {Object} build - from createBuilder, with the bars along X
 * @param {number} long - length of the bars
 * @param {number} wide - width of the stack
 * @param {number} high - height of the stack
 */
function stackBars(build, long, wide, high) {
  const { rust, grey, sleeper } = STEEL_LOOKS;
  const kind = steelWear() < 0.78 ? rust : grey;
  const isBeams = steelWear() < 0.75;
  for (const X of [-long * 0.36, 0, long * 0.36]) build.box(0.2, 0.32, wide, sleeper, X, -0.16, 0);
  const columns = Math.max(2, Math.round(wide / STEEL_BAR.wide));
  const layers = Math.max(1, Math.round((high - 0.16) / STEEL_BAR.high));
  const step = wide / columns;
  for (let layer = 0; layer < layers; layer++)
    for (let column = 0; column < columns; column++) {
      // the top layer has gaps, where steel has been taken
      if (layer && layer == layers - 1 && steelWear() < 0.22) continue;
      const length = long * (0.86 + steelWear() * 0.14);
      const X = ((long - length) * (steelWear() - 0.5)) / 1.2;
      const Z = (column + 0.5) * step - wide / 2;
      const colour = kind[Math.floor(steelWear() * kind.length)];
      const turn = (steelWear() - 0.5) * 0.012;
      const thick = STEEL_BAR.high - 0.03;
      const foot = 0.16 + layer * STEEL_BAR.high;
      if (!isBeams) {
        build.box(length, thick, step - 0.05, colour, X, foot, Z, 0, turn);
        continue;
      }
      // a beam is a web with a flange on top, and the flange below is that of the next beam
      build.box(length, thick, 0.045, colour, X, foot, Z, 0, turn);
      build.box(length, 0.035, step - 0.06, colour, X, foot + thick - 0.035, Z, 0, turn);
    }
}

/**
 * Sets plates on edge between posts, leaning a little.
 *
 * @param {Object} build - from createBuilder, with the plates along X
 * @param {number} long - length of the plates
 * @param {number} wide - width of the stand
 * @param {number} high - height of the plates
 */
function standPlates(build, long, wide, high) {
  const { rust, grey, sleeper } = STEEL_LOOKS;
  for (const X of [-long * 0.3, long * 0.3]) {
    build.box(0.2, 0.3, wide + 0.3, sleeper, X, -0.15, 0);
    for (const Z of [-wide / 2 - 0.08, wide / 2 + 0.08]) build.box(0.1, high * 0.8, 0.1, rust[0], X, 0, Z);
  }
  const count = Math.round(wide / 0.16);
  for (let i = 0; i < count; i++) {
    const colour = steelWear() < 0.75 ? grey[i % 3] : rust[i % 5];
    const [length, height] = [long * (0.8 + steelWear() * 0.2), high * (0.8 + steelWear() * 0.2)];
    const Z = ((i + 0.5) * wide) / count - wide / 2;
    build.box(length, height, 0.035, colour, (steelWear() - 0.5) * 0.3, 0.15, Z, 0.06);
  }
}

/**
 * Lays one stack where it lay.
 *
 * @param {Object} yard - from STEEL_YARDS
 * @param {Array} stack - one of its stacks
 */
function laySteelStack({ at, degrees }, [a0, a1, c0, c1, high, lies]) {
  const angle = (degrees * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [a, c] = [(a0 + a1) / 2, (c0 + c1) / 2];
  const [x, y] = [at[0] + cos * a - sin * c, at[1] + sin * a + cos * c];
  const isAlong = lies == '-';
  const [long, wide] = isAlong ? [a1 - a0, c1 - c0] : [c1 - c0, a1 - a0];
  const build = createBuilder(
    x,
    y,
    groundHeight(x, y),
    angle + (isAlong ? 0 : Math.PI / 2),
    sharedTile(x, y),
  );
  (lies == 'p' ? standPlates : stackBars)(build, long, wide, high);
  build.obstruct(0, 0, long / 2, wide / 2);
}

/** Lays the pale floor of concrete, and the blocks that were cast there. */
function layCastingFloor() {
  const { at, degrees, floor, blocks } = CASTING_FLOOR;
  const angle = (degrees * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const put = (a, c, draw) => {
    const [x, y] = [at[0] + cos * a - sin * c, at[1] + sin * a + cos * c];
    draw(createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y)));
  };
  const { concrete } = STEEL_LOOKS;
  const [a0, a1, c0, c1] = floor;
  // in squares, so that the floor follows the ground
  for (let a = a0; a < a1 - 0.1; a += 3.2)
    for (let c = c0; c < c1 - 0.1; c += 3.2)
      put(a + 1.6, c + 1.6, (build) => build.box(3.19, 0.4, 3.19, concrete, 0, -0.375, 0));
  const [b0, b1, d0, d1] = blocks;
  for (let i = 0; i < 26; i++) {
    const [a, c] = [b0 + (((i * 7) % 26) / 26) * (b1 - b0), d0 + steelWear() * (d1 - d0)];
    if (a < 41 && c < -0.6) continue; // steel lies there
    const [long, high] = [0.8 + steelWear() * 1.5, 0.35 + steelWear() * 0.4];
    put(a, c, (build) => {
      build.box(long, high, 0.6, concrete, 0, -0.08, 0, 0, (steelWear() - 0.5) * 0.7);
      build.obstruct(0, 0, long / 2, 0.35);
    });
  }
}

/**
 * Lays out all the steel, and the floor south of the black shed.
 */
export function laySteelStores() {
  for (const yard of STEEL_YARDS) for (const stack of yard.stacks) laySteelStack(yard, stack);
  layCastingFloor();
}
