/**
 * @file The house Tonsåsen, today Sandeveien 58: the house with its veranda, the shed, the flagpole and the fence.
 *
 * The south gable, the veranda, the dormers, the chimneys and the flagpole follow a private photo from the 1960s, taken
 * from just outside the fence in the south. The east side is in Widerøe 103125 (1956). It shows a shorter house, so the
 * southern part seems to have been made longer before 1963. Places and sizes were measured in the aerial photo of
 * 18 May 1964. The colours of the walls and the roofs, the open lawn towards the flagpole and the row of small fruit
 * trees behind it are in Widerøe 115412 (20 July 1963, in colour). The colour round the windows, the north side and the
 * west side are assumed.
 */
import { chimney, foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { addFarmDoor, FARM_PLANKS, farmBuilder, outhousePanes } from './farm-parts.js';
import { addFlag } from './flags.js';

/** Middle of the house and the shed in metres, and their direction in radians. In the house X runs south and Z west,
 * and in the shed X runs east and Z south. */
const TONSAASEN = { house: [-1207.9, -122.8, -1.45], shed: [-1212.4, -112.9, 0.13] };

/** The walls: half the length and width, and the heights of eaves and ridge. */
const HOUSE_SIZE = { X: 6.7, Z: 2.75, eaves: 3.75, ridge: 5.75 };

/** The raised part with the dormers: where it begins and ends, its walls in the east and the west, and how high its
 * roof is there and in the middle. */
const RAISED_PART = { from: -4.8, to: -0.7, east: -2.95, west: 3.7, low: 4.95, high: 5.65 };

/** The flagpole: metres east and north, and its height. */
const GARDEN_POLE = [-1203.4, -143.6, 9];

/** The fence, from the entrance in the west and round the garden to the shed. */
const GARDEN_FENCE = [
  [
    [-1215.3, -127],
    [-1210, -146.2],
    [-1195, -144.6],
    [-1180.8, -141.8],
    [-1182.5, -125],
    [-1185.6, -109.5],
    [-1207, -109.3],
  ],
  [
    [-1217.7, -116.8],
    [-1215.8, -124.4],
  ],
];

/** White upright boards. */
const HOUSE_BOARDS = paint('#e9e7df', { kind: 1, side: 2 });

/** The darker paint round the windows. */
const WINDOW_TRIM = paint('#6d776f');

/** Reddish brown roof on the gabled house. */
const HOUSE_SHINGLES = paint('#69504c', { kind: 3, side: 2 });

/** Bluish grey roof of the dormers. */
const ROOF_FELT = paint('#78808a', { side: 2 });

/** Barbed wire. */
const BARBED_WIRE = paint('#5f5b55');

/** Windows with white bars in dark frames. */
const TONSAASEN_FRAMES = { trim: WINDOW_TRIM, bars: whitePaint };

/**
 * The part north of the middle, where the walls go up to a nearly flat roof on both sides of the ridge.
 *
 * @param {Object} build - builder of the house
 */
function raiseDormers(build) {
  const { from, to, east, west, low, high } = RAISED_PART;
  wallBox(build, HOUSE_BOARDS, from, to, east, west, low, -0.05);
  build.box(
    to - from,
    2,
    west - HOUSE_SIZE.Z,
    foundationStone,
    (from + to) / 2,
    -2,
    (west + HOUSE_SIZE.Z) / 2,
  );
  for (const X of [from, to]) build.face(HOUSE_BOARDS, [X, low, east], [X, low, west], [X, high, 0]);
  const [a, b] = [from - 0.5, to + 0.35];
  for (const wall of [east, west]) {
    const out = wall + Math.sign(wall) * 0.6;
    const edge = high - ((high - low) * out) / wall;
    for (const [mat, up] of [
      [ROOF_FELT, 0.2],
      [WINDOW_TRIM, 0.04],
    ])
      build.face(mat, [a, edge + up, out], [b, edge + up, out], [b, high + up, 0], [a, high + up, 0]);
    build.box(b - a, 0.18, 0.05, WINDOW_TRIM, (a + b) / 2, edge + 0.03, out);
    const slope = Math.atan2(high - edge, Math.abs(out)) * Math.sign(out);
    for (const X of [a, b])
      build.box(
        0.05,
        0.18,
        Math.hypot(out, high - edge),
        WINDOW_TRIM,
        X,
        (edge + high) / 2 + 0.03,
        out / 2,
        slope,
      );
  }
  const middle = (from + to) / 2;
  for (const low of [1, 3.45])
    build.window('l', middle, low, low + 1.15, 1.7, east, { ...TONSAASEN_FRAMES, columns: 3 });
  for (const X of [from + 1, to - 1]) build.window('l', X, 3.45, 4.5, 1, west, TONSAASEN_FRAMES);
  build.window('l', from + 1, 1, 2.1, 1, west, TONSAASEN_FRAMES);
  addFarmDoor(build, 'l', to - 1, west, [0.95, 2.05], FARM_PLANKS);
}

/**
 * The veranda east of the southern part, with walls of boards and three steps in the south.
 *
 * @param {Object} build - builder of the house
 */
function addSunVeranda(build) {
  const [from, to, wall, out, floor] = [-0.7, HOUSE_SIZE.X - 0.2, -HOUSE_SIZE.Z, -HOUSE_SIZE.Z - 3.2, 0.42];
  const [middle, long] = [(from + to) / 2, to - from];
  build.box(long, floor + 1.6, 3.2, foundationStone, middle, -1.6, (wall + out) / 2);
  build.box(long, 0.05, 3.2, FARM_PLANKS, middle, floor, (wall + out) / 2);
  /** A low wall of boards with a rail on top. */
  const parapet = (w, d, X, Z) => {
    build.box(w, 0.8, d, HOUSE_BOARDS, X, floor, Z);
    build.box(w + 0.1, 0.06, d + 0.1, whitePaint, X, floor + 0.8, Z);
  };
  parapet(long, 0.08, middle, out);
  parapet(0.08, 3.2, from, (wall + out) / 2);
  parapet(0.08, 1.15, to, out + 0.57);
  parapet(0.08, 0.25, to, wall - 0.12);
  for (let i = 0; i < 3; i++)
    build.box(0.34, 1.2, 1.75, foundationStone, to + 0.17 + i * 0.32, floor - 1.34 - i * 0.14, wall - 1.15);
  build.box(1.1, 0.05, 0.8, whitePaint, 2.6, floor + 0.7, out + 0.75);
  for (const e of [-1, 1]) build.box(0.05, 0.7, 0.6, FARM_PLANKS, 2.6 + e * 0.45, floor, out + 0.75);
  build.window('l', 3.6, 1.05, 2.25, 1.5, wall, { ...TONSAASEN_FRAMES, columns: 2 });
  build.window('l', 0.4, floor + 0.1, 2.4, 1, wall, {
    ...TONSAASEN_FRAMES,
    columns: 1,
    crossBars: 2,
    sill: false,
  });
  build.obstruct(middle, (wall + out) / 2, long / 2 + 0.2, 1.8);
}

/** The house, with its gable towards the south. */
function addTonsaasenHouse() {
  const build = farmBuilder(TONSAASEN.house);
  const { X, Z, eaves, ridge } = HOUSE_SIZE;
  build.box(2 * X + 0.08, 2.1, 2 * Z + 0.08, foundationStone, 0, -2, 0);
  wallBox(build, HOUSE_BOARDS, -X, X, -Z, Z, eaves);
  gables(build, HOUSE_BOARDS, -X, X, Z, eaves, ridge);
  build.gableRoof(HOUSE_SHINGLES, -X, X, 0, Z, eaves, ridge, 0.65, 0.5);
  for (const e of [-1, 1]) build.bargeboards(WINDOW_TRIM, e * (X + 0.5), 0, Z, eaves, ridge, 0.65);
  // the ends of the purlins under the roof
  for (const e of [-1, 1])
    for (const b of [1.1, 2, 2.75])
      build.box(0.5, 0.13, 0.13, whitePaint, X + 0.25, ridge - (b * (ridge - eaves)) / Z - 0.13, e * b);
  build.window('g', 0.1, 3.3, 4.35, 0.85, X, TONSAASEN_FRAMES);
  build.window('g', 0.35, 1, 2.25, 1.9, X, { ...TONSAASEN_FRAMES, columns: 3 });
  build.window('g', 0, 3.3, 4.3, 0.85, -X, TONSAASEN_FRAMES);
  for (const e of [-1, 1]) build.window('l', -5.8, 1.05, 2.15, 0.95, e * Z, TONSAASEN_FRAMES);
  for (const along of [1.2, 4.6]) build.window('l', along, 1, 2.1, 1.1, Z, TONSAASEN_FRAMES);
  raiseDormers(build);
  chimney(build, -1.4, 0.9, 5.2, 1, 0.55);
  chimney(build, -3.7, 0.5, 5.3, 1.35, 0.55);
  addSunVeranda(build);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.obstruct((RAISED_PART.from + RAISED_PART.to) / 2, RAISED_PART.west - 0.5, 2.4, 0.9);
  build.finish();
}

/** The shed behind the house, with a lower part in front of it that has a light roof. */
function addTonsaasenShed() {
  const build = farmBuilder(TONSAASEN.shed);
  const [X, Z, eaves, ridge] = [4.8, 2.2, 2.3, 3.7];
  build.box(2 * X, 2, 2 * Z, foundationStone, 0, -1.9, 0);
  wallBox(build, HOUSE_BOARDS, -X, X, -Z, Z, eaves);
  gables(build, HOUSE_BOARDS, -X, X, Z, eaves, ridge);
  build.gableRoof(HOUSE_SHINGLES, -X, X, 0, Z, eaves, ridge, 0.35, 0.35);
  for (const e of [-1, 1]) build.bargeboards(WINDOW_TRIM, e * (X + 0.35), 0, Z, eaves, ridge, 0.35);
  const [from, to, out, low] = [-3.4, 3.6, Z + 1.7, 1.95];
  build.box(to - from, 2, out - Z, foundationStone, (from + to) / 2, -1.9, (Z + out) / 2);
  build.face(HOUSE_BOARDS, [from, 0, out], [to, 0, out], [to, low, out], [from, low, out]);
  for (const a of [from, to]) build.face(HOUSE_BOARDS, [a, 0, Z], [a, 0, out], [a, low, out], [a, eaves, Z]);
  const [a, b, c] = [from - 0.2, to + 0.2, out + 0.25];
  build.face(ROOF_FELT, [a, low + 0.03, c], [b, low + 0.03, c], [b, eaves + 0.04, Z], [a, eaves + 0.04, Z]);
  addFarmDoor(build, 'l', 2.4, out, [0.85, 1.8], FARM_PLANKS);
  build.window('l', -0.2, 0.95, 1.6, 0.9, out, { ...outhousePanes(2, 0), trim: WINDOW_TRIM });
  build.box(0.08, 2, 1.9, FARM_PLANKS, X + 0.03, 0.05, 0);
  build.obstruct(0, 0.8, X + 0.3, 3.2);
  build.finish();
}

/** The tall white flagpole between two posts. */
function raiseGardenFlag() {
  const [x, y, height] = GARDEN_POLE;
  const build = farmBuilder([x, y, 0]);
  build.add(new THREE.CylinderGeometry(0.045, 0.08, height, 10), whitePaint, 0, height / 2 + 0.1, 0);
  build.add(new THREE.SphereGeometry(0.08, 10, 8), whitePaint, 0, height + 0.15, 0);
  for (const e of [-1, 1]) build.box(0.06, 1.5, 0.2, whitePaint, e * 0.12, -0.3, 0);
  build.obstruct(0, 0, 0.25, 0.25);
  build.finish();
  addFlag(x, y, groundHeight(x, y) + height, height);
}

/** Posts with three wires round the garden. The wires follow the slope from post to post. */
function fenceGarden() {
  const [x0, y0] = TONSAASEN.house;
  const [build, z0] = [farmBuilder([x0, y0, 0]), groundHeight(x0, y0)];
  for (const line of GARDEN_FENCE)
    walkAlong(
      line,
      (x, y, long, angle) => {
        const [ax, ay] = [(Math.cos(angle) * long) / 2, (Math.sin(angle) * long) / 2];
        const [start, end] = [groundHeight(x - ax, y - ay), groundHeight(x + ax, y + ay)];
        build.box(0.08, 1.5, 0.08, FARM_PLANKS, x - ax - x0, start - z0 - 0.3, y0 - y + ay, 0, angle);
        const [reach, tilt] = [Math.hypot(long, end - start), Math.atan2(end - start, long)];
        for (const up of [0.4, 0.75, 1.1]) {
          const Y = (start + end) / 2 - z0 + up;
          build.box(reach, 0.012, 0.012, BARBED_WIRE, x - x0, Y, y0 - y, 0, angle, tilt);
        }
        obstacles.push([x, y, angle, long / 2 + 0.1, 0.3]);
      },
      2.5,
    );
  build.finish();
}

/**
 * Builds the house, the shed, the flagpole and the fence.
 */
export function buildTonsaasen() {
  addTonsaasenHouse();
  addTonsaasenShed();
  raiseGardenFlag();
  fenceGarden();
}
