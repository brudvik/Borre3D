/**
 * @file The dam of Sandedammen at Sande mølle: a wall of stone with a walkway and rails, and the water that runs over
 * it and down to the brook.
 *
 * The line of the wall is from the aerial photo of 18 May 1964, and its height from its shadow there. The walkway with
 * rails is in Widerøe's photo of 1956. Where the water ran over is hidden by the mill in both, and therefore assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { addFloor } from '../core/storeys.js';
import { startFallingWater } from '../outdoors/falling-water.js';
import { STONE } from '../shading/masonry.js';

/** The middle of the wall, from the north-west to the shed by the mill, in metres east and north. */
const DAM_LINE = [
  [-2243.8, 638.1],
  [-2233.2, 633.4],
  [-2231.7, 631],
  [-2231.7, 617.4],
];

/** Heights above the sea: the walkway, the sill where the water runs over, the water in the brook, and the lowest stone. */
const DAM = { top: 22.5, sill: 21.44, brook: 13.95, foot: 12.6, thick: 1.3 };

/** From and to along the wall where the water runs over, in metres north. */
const SPILLWAY = [625.9, 628.5];

/** Where the water hits the brook, in metres east, north and above the sea. */
export const MILL_FALL = [-2230.2, 627.2, 15];

/** Stone, concrete, and wood that is grey from the weather. */
const [DAM_STONE, DAM_CAP, DAM_WOOD] = [
  paint('#8d887d', { kind: STONE.blocks }),
  paint('#b4afa2', { kind: STONE.concrete }),
  paint('#8b8272', { kind: 1 }),
];

/**
 * One straight piece of the wall, with the walkway on top, and a rail on both sides.
 *
 * @param {number[]} from - metres east and north
 * @param {number[]} to - metres east and north
 * @param {number} top - height of the stone
 */
function raiseDamPiece(from, to, top) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const [long, angle] = [Math.hypot(dx, dy), Math.atan2(dy, dx)];
  const at = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const build = createBuilder(...at, 0, angle);
  const { thick, foot } = DAM;
  build.box(long + 0.5, top - foot, thick, DAM_STONE, 0, foot, 0);
  // the walkway, which goes as a bridge over the spillway
  build.box(long + 0.3, 0.14, thick + 0.14, top < DAM.top - 0.2 ? DAM_WOOD : DAM_CAP, 0, DAM.top - 0.14, 0);
  const count = Math.max(1, Math.round(long / 1.9));
  for (const side of [-1, 1]) {
    const Z = side * (thick / 2 - 0.02);
    for (let i = 0; i <= count; i++)
      build.box(0.09, 1.02, 0.09, DAM_WOOD, -long / 2 + (long * i) / count, DAM.top, Z);
    for (const up of [0.5, 0.97]) build.box(long + 0.1, 0.07, 0.07, DAM_WOOD, 0, DAM.top + up, Z);
    build.obstruct(0, side * (thick / 2 + 0.16), Math.max(0.3, long / 2 - 0.55), 0.14);
  }
  build.obstruct(0, 0, long / 2 + 0.3, thick / 2 + 0.25, foot, DAM.top - 0.8);
  build.finish();
  addFloor({ at, angle, half: [long / 2 + 0.3, thick / 2], heights: [DAM.top, DAM.top], along: 'x' });
}

/** Two steps of stone from the yard up to the walkway. */
function layDamSteps() {
  const [x, y] = DAM_LINE[3];
  const build = createBuilder(x, y, 0, Math.PI / 2);
  for (const [back, high] of [
    [0.7, 0.24],
    [1.2, 0.48],
  ])
    build.box(0.5, 1, DAM.thick, DAM_CAP, -back, DAM.top - high - 1, 0);
  build.finish();
  const heights = [DAM.top - 0.62, DAM.top];
  addFloor({ at: [x, y - 0.75], angle: Math.PI / 2, half: [0.75, DAM.thick / 2], heights, along: 'x' });
}

/** The water that runs over the sill: streaks that fall, and a thin veil behind them. */
function spillWater() {
  const [south, north] = SPILLWAY;
  const [x, y] = [DAM_LINE[3][0] + DAM.thick / 2, (south + north) / 2];
  const half = (north - south) / 2 - 0.2;
  const random = createRandom(1953);
  const water = startFallingWater([x, y, 0, DAM.brook], random);
  const fall = DAM.sill - DAM.brook;
  for (let i = 0; i < 26; i++) {
    const Z = -half + (2 * half * (i + 0.5)) / 26;
    water.jet({
      from: [-0.1, fall, Z],
      speed: [0.55 + random() * 0.25, 0, 0],
      level: 0,
      count: 42,
      wide: 0.05,
      stray: 0.16,
    });
    if (i % 2) water.splash([0.95, 0, Z], 9, 0.35, 0.3);
  }
  water.finish(12);
  const build = createBuilder(x, y, DAM.brook, 0);
  const veil = paint('#dfe7e4', {
    transparent: true,
    opacity: 0.24,
    roughness: 0.3,
    side: 2,
    depthWrite: false,
  });
  const line = [0, 0.25, 0.5, 0.75, 1].map((share) => [0.02 + 0.85 * Math.sqrt(share), fall * (1 - share)]);
  for (const [i, [X, Y]] of line.slice(1).entries()) {
    const [above, high] = line[i];
    build.face(veil, [X, Y, half], [X, Y, -half], [above, high, -half], [above, high, half]);
  }
  // a sheet of water over the sill
  build.box(
    DAM.thick + 0.1,
    0.05,
    2 * half,
    paint('#5f6f68', { roughness: 0.15 }),
    -DAM.thick / 2,
    fall - 0.03,
    0,
  );
  // stones that break the fall
  for (const [X, Z, size] of [
    [0.9, -1, 0.5],
    [1.5, 0.4, 0.65],
    [0.8, 1.3, 0.45],
    [2.3, -0.7, 0.4],
  ])
    build.box(size, size * 0.8, size * 0.9, DAM_STONE, X, -0.3, Z, 0.1, X * 2, 0.15);
  build.finish();
}

/**
 * Builds the dam.
 */
export function buildMillDam() {
  const [first, bend, north, south] = DAM_LINE;
  raiseDamPiece(first, bend, DAM.top - 0.14);
  raiseDamPiece(bend, north, DAM.top - 0.14);
  const [low, high] = SPILLWAY.map((y) => [north[0], y]);
  raiseDamPiece([north[0], north[1]], [high[0], high[1] + 0.25], DAM.top - 0.14);
  raiseDamPiece(high, low, DAM.sill);
  raiseDamPiece([low[0], low[1] - 0.25], south, DAM.top - 0.14);
  layDamSteps();
  spillWater();
}
