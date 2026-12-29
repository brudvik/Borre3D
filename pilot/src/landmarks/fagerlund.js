/**
 * @file The farm Fagerlund by Raveien, where the university is today.
 *
 * Places and sizes were measured in the aerial photo of 1960. The houses follow Widerøe 22258 from 1950, which shows
 * them from the south. The photo is grey, so the red of the outhouses is assumed.
 */
import { wallBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { addBox, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import {
  addFarmDoor,
  addGabledHouse,
  addLeanTo,
  addWindowRow,
  FARM_DARK,
  FARM_PLANKS,
  FARM_WHITE,
  FARM_WHITEWASH,
  farmBuilder,
  outhousePanes,
} from './farm-parts.js';
import { STONE } from '../shading/masonry.js';

/** Middle of each building in metres, and its direction in radians. X runs south, and Z west; along the wing, X
 * runs east and Z south. */
const FAGERLUND = {
  house: [-935.5, -1279.5, -1.37],
  washHouse: [-940, -1262.5, -1.37],
  barn: [-995, -1272.5, -1.37],
  wing: [-968, -1260, 0.229],
  storehouse: [-964, -1291, -1.37],
  gateHouse: [-911.8, -1400, -1.53],
  shed: [-927.8, -1402.5, -1.5],
};

/** The gate: the posts, from the road to the drive, on the north and the south side of it. */
const GATE_POSTS = [
  [
    [-891, -1381.4],
    [-894.6, -1385.4],
    [-899.8, -1387.8],
  ],
  [
    [-896, -1401],
    [-897.4, -1397],
    [-900.6, -1394.6],
  ],
];

/** Dark red boards of the outhouses. */
const FAGERLUND_RED = paint('#5e2b25', { kind: 1, side: 2 });

/** Pale old tiles on the house and the long wing. */
const PALE_TILES = paint('#a08c7e', { kind: 3, side: 2 });

/** Darker tiles on the barn, the storehouse and the gate house. */
const BARN_TILES = paint('#7c5548', { kind: 3, side: 2 });

/** Light plaster of the chimneys. */
const PALE_CHIMNEY = paint('#b5aea2', { kind: 5 });

/** Granite of the gate posts. */
const GATE_GRANITE = paint('#a09c93', { kind: STONE.granite });

/** Windows with dark frames, as on both houses. */
const DARK_FRAMES = { trim: paint('#43352c'), bars: paint('#d8d3c6'), crossBars: 1 };

/** The white main house, with a glazed room at the southern gable. */
function addMainHouse() {
  const build = farmBuilder(FAGERLUND.house);
  const size = { X: 8.75, Z: 4.4, eaves: 5.2, ridge: 7.8 };
  const { X, Z } = size;
  addGabledHouse(build, size, { walls: FARM_WHITE, roof: PALE_TILES });
  for (const [a, b] of [
    [6, 0.5],
    [-2.7, 0],
  ])
    build.box(0.75, 1.7, 0.75, PALE_CHIMNEY, a, 7, b);
  for (const [low, high] of [
    [0.85, 2.3],
    [3.4, 4.7],
  ]) {
    addWindowRow(build, 'l', [-6.6, -2.9, 1, 4.9], [low, high, 1.25], -Z, DARK_FRAMES);
    addWindowRow(build, 'l', [-6.4, 0.4, 5.6], [low, high, 1.15], Z, DARK_FRAMES);
    addWindowRow(build, 'g', [-2, 2], [low, high, 1.1], -X, DARK_FRAMES);
  }
  addWindowRow(build, 'g', [0], [3.4, 4.8, 1.9], X, { ...DARK_FRAMES, columns: 3 });
  addLeanTo(build, [-Z, Z], [X, X + 2.9], [3.1, 2.35], {
    walls: FARM_WHITE,
    roof: PALE_TILES,
    isGable: true,
  });
  addWindowRow(build, 'g', [-2.9, 0, 2.9], [0.8, 2, 2.3], X + 2.9, { ...DARK_FRAMES, columns: 3 });
  // the porch towards the yard
  addLeanTo(build, [1.6, 4], [Z, Z + 1.9], [2.9, 2.35], { walls: FARM_WHITE, roof: PALE_TILES });
  addFarmDoor(build, 'l', 2.8, Z + 1.9, [0.95, 2], FARM_PLANKS);
  build.finish();
}

/** The small white house north of the main house, with a chimney. What it was used for is assumed. */
function addWashHouse() {
  const build = farmBuilder(FAGERLUND.washHouse);
  const size = { X: 4, Z: 2.75, eaves: 2.6, ridge: 4.4 };
  addGabledHouse(build, size, { walls: FARM_WHITE, roof: BARN_TILES, over: 0.35 });
  build.box(0.7, 1.5, 0.7, PALE_CHIMNEY, 0.8, 3.7, 0);
  addWindowRow(build, 'l', [-2, 1.9], [1, 2, 0.95], -size.Z, DARK_FRAMES);
  addWindowRow(build, 'g', [0], [1, 2, 1], size.X, DARK_FRAMES);
  addFarmDoor(build, 'l', 0.4, size.Z, [0.95, 2], FARM_PLANKS);
  build.finish();
}

/** The large barn: whitewashed below and dark boards above, and a lower part in front of the southern gable. */
function addMainBarn() {
  const build = farmBuilder(FAGERLUND.barn);
  const size = { X: 11, Z: 6.2, eaves: 5.7, ridge: 10.6 };
  const { X, Z } = size;
  const cowshed = outhousePanes(3, 1);
  addGabledHouse(build, size, { walls: FAGERLUND_RED, roof: BARN_TILES, over: 0.6 });
  wallBox(build, FARM_WHITEWASH, -X - 0.05, X + 0.05, -Z - 0.05, Z + 0.05, 2.5, -0.6);
  addWindowRow(build, 'l', [9, 6.4, 3.4, 0.4, -2.6], [1, 1.9, 1.5], -Z - 0.06, cowshed);
  addWindowRow(build, 'g', [-0.4], [6.3, 8.1, 1.4], X, { ...outhousePanes(3, 3) });
  addWindowRow(build, 'l', [-7, -2, 3, 8], [1, 1.9, 1.3], Z + 0.06, cowshed);
  build.box(3.2, 3.4, 0.1, FARM_PLANKS, -6.6, 0, -Z - 0.08);
  const [east, west, front] = [-3.4, Z, X + 5.4];
  addLeanTo(build, [east, west], [X, front], [5.7, 4.5], {
    walls: FAGERLUND_RED,
    roof: BARN_TILES,
    isGable: true,
  });
  build.box(front - X + 0.04, 3.1, west - east + 0.1, FARM_WHITEWASH, (X + front) / 2 + 0.03, -0.7, 1.4);
  addWindowRow(build, 'g', [3.6], [3, 3.8, 1.1], front, outhousePanes(3, 0));
  addWindowRow(build, 'g', [0.4], [1, 1.9, 0.8], front + 0.05, cowshed);
  build.box(0.08, 2.1, 1.9, FARM_DARK, front + 0.07, 0, 4.8);
  build.box(0.08, 2, 0.9, FAGERLUND_RED, front + 0.07, 0, -1.3);
  addWindowRow(build, 'l', [X + 2.6], [3, 3.8, 0.8], east, outhousePanes(2, 0));
  build.window('g', -4.8, 1, 1.9, 1.2, X + 0.06, cowshed);
  build.finish();
}

/** The long, low wing from the barn towards the main house. The side towards the yard is partly open. */
function addLongWing() {
  const build = farmBuilder(FAGERLUND.wing);
  const size = { X: 23, Z: 4.7, eaves: 3, ridge: 5.8 };
  addGabledHouse(build, size, { walls: FAGERLUND_RED, roof: PALE_TILES, over: 0.5 });
  for (const a of [-14, -9.4, -4.8]) build.box(3.9, 2.5, 0.08, FARM_DARK, a, 0, size.Z + 0.02);
  for (const a of [1.5, 9, 16]) build.box(2.4, 2.4, 0.1, FARM_PLANKS, a, 0, size.Z + 0.03);
  addWindowRow(build, 'l', [5.2, 12.5, 19.6], [1.2, 1.9, 1.1], size.Z, outhousePanes(3, 0));
  addWindowRow(build, 'l', [-18, -9, 0, 9, 18], [1.6, 2.2, 1], -size.Z, outhousePanes(3, 0));
  build.box(0.06, 0.9, 0.4, FARM_WHITE, size.X + 0.03, 3.4, 0);
  build.finish();
}

/** The storehouse in the middle of the yard, on stones. */
function addYardStorehouse() {
  const build = farmBuilder(FAGERLUND.storehouse);
  const [X, Z, floor] = [2.8, 2.5, 0.55];
  for (const a of [-X + 0.25, X - 0.25])
    for (const b of [-Z + 0.25, Z - 0.25]) build.box(0.45, floor + 0.7, 0.45, GATE_GRANITE, a, -0.7, b);
  build.box(2 * X, 0.16, 2 * Z, FARM_DARK, 0, floor - 0.1, 0);
  wallBox(build, FAGERLUND_RED, -X, X, -Z, Z, 3.7, floor);
  for (const a of [-X, X]) build.face(FAGERLUND_RED, [a, 3.7, -Z], [a, 3.7, Z], [a, 5.7, 0]);
  build.gableRoof(BARN_TILES, -X, X, 0, Z, 3.7, 5.7, 0.5, 0.5);
  for (const e of [-1, 1]) build.bargeboards(FARM_WHITE, e * (X + 0.5), 0, Z, 3.7, 5.7, 0.5);
  build.window('g', 0, 3.7, 4.4, 0.55, X, outhousePanes(1, 0));
  build.window('l', 0.3, 2, 2.6, 0.7, -Z, outhousePanes(2, 0));
  build.box(1, 1.9, 0.08, FARM_PLANKS, 0, floor + 0.05, Z + 0.03);
  build.box(1.3, 0.35, 0.6, GATE_GRANITE, 0, 0, Z + 0.6);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.finish();
}

/** The gate house by Raveien: one white storey, and wide windows with dark frames towards the road. */
function addGateHouse() {
  const build = farmBuilder(FAGERLUND.gateHouse);
  const size = { X: 4.8, Z: 4.3, eaves: 3, ridge: 5.9 };
  addGabledHouse(build, size, { walls: FARM_WHITE, roof: BARN_TILES, over: 0.4 });
  build.box(0.7, 1.4, 0.7, PALE_CHIMNEY, -3.2, 5.2, 0.4);
  addWindowRow(build, 'l', [-2.1, 1.9], [1, 2.3, 1.8], -size.Z, { ...DARK_FRAMES, columns: 3 });
  addWindowRow(build, 'l', [-2.6, 2.6], [1, 2.2, 1.1], size.Z, DARK_FRAMES);
  addWindowRow(build, 'g', [-1.9], [1, 2.2, 1.1], size.X, DARK_FRAMES);
  addWindowRow(build, 'g', [0], [3.4, 4.4, 0.8], size.X, DARK_FRAMES);
  addWindowRow(build, 'g', [-1.8, 1.8], [1, 2.2, 1.1], -size.X, DARK_FRAMES);
  addFarmDoor(build, 'g', 1.7, size.X, [0.95, 2.05], FARM_PLANKS);
  build.finish();
  const shed = farmBuilder(FAGERLUND.shed);
  const small = { X: 2.5, Z: 1.7, eaves: 2.1, ridge: 3 };
  addGabledHouse(shed, small, { walls: FAGERLUND_RED, roof: BARN_TILES, trim: FAGERLUND_RED, over: 0.25 });
  addFarmDoor(shed, 'l', 0.6, -small.Z, [0.9, 1.8], FARM_PLANKS);
  shed.finish();
}

/** Granite posts on both sides of the drive, with a low, curved wall between them. */
function addFarmGate() {
  for (const line of GATE_POSTS) {
    for (const [x, y] of [line[0], line[2]]) {
      const z = groundHeight(x, y) - 0.4;
      addBox(x, y, z, 0.42, 2, 0.42, 0.2, GATE_GRANITE);
      addBox(x, y, z + 2, 0.54, 0.12, 0.54, 0.2, GATE_GRANITE);
      obstacles.push([x, y, 0, 0.4, 0.4]);
    }
    for (const i of [0, 1]) {
      const [[ax, ay], [bx, by]] = [line[i], line[i + 1]];
      const [x, y, angle] = [(ax + bx) / 2, (ay + by) / 2, Math.atan2(by - ay, bx - ax)];
      const length = Math.hypot(bx - ax, by - ay);
      addBox(x, y, groundHeight(x, y) - 0.5, length, 0.9, 0.3, angle, GATE_GRANITE);
      obstacles.push([x, y, angle, length / 2, 0.4]);
    }
  }
}

/**
 * Builds the farm.
 */
export function buildFagerlund() {
  addMainHouse();
  addWashHouse();
  addMainBarn();
  addLongWing();
  addYardStorehouse();
  addGateHouse();
  addFarmGate();
}
