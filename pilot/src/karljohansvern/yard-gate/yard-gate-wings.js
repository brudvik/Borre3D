/**
 * @file The two wings of Verftsporten, with arcades towards the street, and the tower with stairs at the north end.
 */
import { archRing, backStepped, brickWall, steppedOutline } from '../brick-walls.js';
import { roofPiece } from '../gothic-walls.js';
import { END_STEPS, GATE_HEIGHTS, GATE_WALLS } from './yard-gate-plan.js';

/** The middles of the three arches in an arcade, from the middle part outwards. */
const ARCADE = [1.5, 4.42, 7.34];

/** Half the width of an arch, where it starts, and its top. */
const ARCADE_ARCH = { half: 1.2, low: 0, spring: 1.8, top: 3 };

/**
 * The arcade in front of a wing, with a deck behind a parapet on top.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from gateLooks
 * @param {number} e - 1 for the north and -1 for the south
 */
function buildArcade(build, looks, e) {
  const { half, middle, front, street } = GATE_WALLS;
  const { deck, parapet, porch } = GATE_HEIGHTS;
  const long = half - middle;
  const corners = [
    [e > 0 ? middle : -half, street - 0.05],
    [e > 0 ? half : -middle, street - 0.05],
  ];
  const where = (u) => (e > 0 ? u : long - u);
  const arches = ARCADE.map((u) => ({ at: where(u), ...ARCADE_ARCH, kind: 'bare', deep: 0.5 }));
  brickWall(build, corners, { low: -0.8, high: parapet }, arches, looks);
  for (const arch of arches) archRing(build, corners, arch, 0.2, 0.04, looks.ring);
  const side = [
    [e * half, e > 0 ? street - 0.05 : front],
    [e * half, e > 0 ? front : street - 0.05],
  ];
  const sideArch = {
    at: (street - front) / 2,
    half: 1.3,
    low: 0,
    spring: 1.7,
    top: 3,
    kind: 'bare',
    deep: 0.5,
  };
  brickWall(build, side, { low: -0.8, high: parapet }, [sideArch], looks);
  const X = e * (middle + long / 2);
  const Z = (front + street) / 2;
  const deep = street - front;
  // the back of the walls, seen from below the deck
  for (const u of [0.15, 2.96, 5.88, 8.7])
    build.box(0.5, 1.9, 0.06, looks.brick, e * (middle + u), -0.1, street - 0.56);
  build.box(long, deck - 3.05, 0.45, looks.brick, X, 3.05, street - 0.32);
  build.box(0.45, deck - 3.05, deep, looks.brick, e * (half - 0.26), 3.05, Z);
  build.box(long - 0.3, 0.25, deep - 0.3, looks.lead, X, deck - 0.2, Z);
  build.box(long, 0.9, 0.3, looks.brick, X, deck, street - 0.25);
  build.box(0.3, 0.9, deep, looks.brick, e * (half - 0.16), deck, Z);
  // the floor with its two steps, and the corbels under the parapet
  build.box(long - 0.3, porch + 0.5, deep - 0.3, looks.stone, X, -0.5, Z - 0.15);
  for (const u of ARCADE)
    build.box(2.4, porch / 2 + 0.3, 0.45, looks.stone, e * (middle + u), -0.3, street - 0.15);
  for (const y of [3.62, 4.18]) build.box(long + 0.1, 0.1, 0.16, looks.ring, X, y, street);
  for (let u = 0.15; u < long; u += 0.3)
    build.box(0.14, 0.34, 0.14, looks.ring, e * (middle + u), 3.84, street);
  build.box(long + 0.1, 0.08, 0.5, looks.cap, X, parapet, street - 0.2);
  build.box(0.5, 0.08, deep, looks.cap, e * (half - 0.2), parapet, Z);
  for (let u = 0.1; u <= long; u += 1.25)
    build.box(0.07, 0.85, 0.06, looks.cap, e * (middle + u), deck + 0.05, street);
  for (const u of [0.1, 2.96, 5.88, 8.75]) build.obstruct(e * (middle + u), street - 0.3, 0.28, 0.28, -1, 3);
  build.obstruct(e * (half - 0.25), front + 0.5, 0.25, 0.5, -1, 3);
}

/**
 * A wing with its roof and its stepped gable.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from gateLooks
 * @param {number} e - 1 for the north and -1 for the south
 */
function buildWing(build, looks, e) {
  const { half, middle, yard, front } = GATE_WALLS;
  const { eaves, ridge, porch } = GATE_HEIGHTS;
  const long = half - middle;
  const where = (u) => (e > 0 ? u : long - u);
  const upper = { half: 0.62, low: 5.55, top: 7.7, rows: 4 };
  const street = [
    [e > 0 ? middle : -half, front],
    [e > 0 ? half : -middle, front],
  ];
  const below = { half: 0.55, low: porch + 0.9, spring: 2.5, top: 3, rows: 3 };
  const door = { half: 0.55, low: porch, spring: 2.5, top: 3.05, kind: 'niche', back: looks.frame };
  const openings = ARCADE.map((u, i) => ({ at: where(u), ...(i == (e > 0 ? 2 : 1) ? door : below) }));
  for (const u of [1.55, 4.45, 7.35]) openings.push({ at: where(u), ...upper });
  brickWall(build, street, { low: -0.8, high: eaves }, openings, looks);
  const back = [
    [e > 0 ? half : -middle, yard],
    [e > 0 ? middle : -half, yard],
  ];
  const windows = [1.6, 4.5, 7.3].flatMap((u) => [
    { at: u, ...upper },
    { at: u, half: 0.6, low: 1.05, spring: 2.45, top: 3.05, rows: 3 },
  ]);
  brickWall(build, back, { low: -0.8, high: eaves }, windows, looks);
  for (const [[a, Z], out] of [
    [street[0], 1],
    [back[1], -1],
  ]) {
    const X = a + long / 2;
    for (const [y, far] of [
      [eaves - 0.75, 0.05],
      [eaves - 0.5, 0.09],
      [eaves - 0.25, 0.14],
    ])
      build.box(long, 0.1, far * 2, looks.ring, X, y, Z);
    // flat arches of bricks over the windows
    for (const u of [1.55, 4.45, 7.35])
      build.box(1.6, 0.3, 0.05, looks.ring, e * (middle + u), 7.72, Z + out * 0.02);
  }
  const wide = (front - yard) / 2;
  const across = (front + yard) / 2;
  const gable = [
    [e * half, e > 0 ? front : yard],
    [e * half, e > 0 ? yard : front],
  ];
  const ends = [-2, 2].flatMap((u) => [
    { at: wide + u, ...upper },
    { at: wide + u, half: 0.6, low: 1.05, spring: 2.45, top: 3.05, rows: 3 },
  ]);
  if (e > 0) ends.splice(0);
  ends.push({ at: wide, half: 0.4, low: 9.9, spring: 10.9, top: 11.3, rows: 2 });
  brickWall(build, gable, { outline: steppedOutline(wide, -0.8, END_STEPS) }, ends, looks);
  backStepped(build, gable, { middle: wide, steps: END_STEPS, from: eaves - 0.2, thick: 0.5 }, looks);
  const slope = (ridge - eaves) / wide;
  for (const s of [-1, 1]) {
    const edge = across + s * (wide + 0.3);
    const foot = eaves - 0.3 * slope + 0.08;
    roofPiece(build, s < 0 && e < 0 ? looks.redTile : looks.tile, [
      [e * 0.5, foot, edge],
      [e * (half - 0.48), foot, edge],
      [e * (half - 0.48), ridge, across],
      [e * 0.5, ridge, across],
    ]);
  }
  build.box(half - 0.5, 0.1, 0.3, looks.cap, (e * half) / 2, ridge - 0.04, across);
  const tilt = Math.atan(slope);
  build.box(4.6, 0.12, 0.9, looks.lead, e * (middle + 4.2), ridge - 1.9 * slope - 0.02, across + 1.9, tilt);
  build.obstruct(e * (middle + long / 2), across, long / 2, wide, -1, eaves);
}

/**
 * The square tower with a flat roof by the north gable, as seen in the aerial photo. It is taken to hold stairs.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from gateLooks
 */
function buildStairTower(build, looks) {
  const [X0, X1, Z0, Z1, high] = [14.95, 18.5, -7.7, -3.9, 13.4];
  const slit = (at) =>
    [3.2, 6.4, 9.6].map((low) => ({ at, half: 0.35, low, spring: low + 1, top: low + 1.35, rows: 2 }));
  const walls = [
    [[X1, Z1], [X1, Z0], []],
    [[X1, Z0], [X0, Z0], slit(1.8)],
    [[X0, Z1], [X1, Z1], []],
    [[X0, Z0], [X0, Z1], []],
  ];
  for (const [from, to, openings] of walls)
    brickWall(build, [from, to], { low: -0.8, high }, openings, looks);
  const [X, Z] = [(X0 + X1) / 2, (Z0 + Z1) / 2];
  build.box(X1 - X0 + 0.2, 0.25, Z1 - Z0 + 0.2, looks.cap, X, high, Z);
  build.obstruct(X, Z, (X1 - X0) / 2, (Z1 - Z0) / 2, -1, high);
}

/**
 * Builds both wings.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from gateLooks
 */
export function buildGateWings(build, looks) {
  for (const e of [-1, 1]) {
    buildWing(build, looks, e);
    buildArcade(build, looks, e);
  }
  buildStairTower(build, looks);
}
