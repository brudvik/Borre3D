/**
 * @file The waterworks by Borrevannet: the quay of stone, and the bridge out to the tower where the water was taken in.
 *
 * The quay, the bridge, the tower and the boat were measured in the aerial photo of 18 May 1964 (norgeibilder.no). How
 * the tower looks is from a photo by Peter Fiskerstrand, 18 July 2018 (Wikimedia Commons, CC BY-SA 4.0). The stones in
 * the quay are from an old photo without a year. The houses are in the file BORRE-392.
 */
import { FILL } from '../bastoy/quay-decks.js';
import { createBuilder } from '../core/builder.js';
import { SCENE } from '../core/helpers.js';
import { linearColour, paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { addFloor } from '../core/storeys.js';
import { windowMaterial } from '../core/window-glass.js';
import { addPipeRailing } from '../ferry/ramp.js';
import { buildBoat, draught } from '../landmarks/boat-model.js';
import { createFleet } from '../landmarks/fleet.js';
import { layStones } from '../outdoors/stones.js';
import { STONE } from '../shading/masonry.js';

/** The corner of the quay that the bridge starts beside. */
const BRIDGE_CORNER = [-953.8, 3945.4];

/** The edge of the quay towards the lake, from the north-west and round to the bay, metres east and north. */
const PUMP_QUAY = [
  [-957.6, 3972],
  [-959.9, 3965],
  [-961, 3959],
  [-961.2, 3952.5],
  [-958.8, 3948.3],
  BRIDGE_CORNER,
  [-949.7, 3943.7],
  [-941.4, 3940.6],
  [-933.1, 3938.4],
  [-926.5, 3936.4],
];

/** A point under the houses, which the top of the quay reaches back to. */
const QUAY_HEART = [-937, 3960];

/** Height of the quay and of the bridge, metres above the sea. */
const QUAY_LEVEL = 11.3;

/** Where the bridge leaves the quay, and the middle of the tower. */
const INTAKE_BRIDGE = [
  [-951.4, 3944.2],
  [-967.3, 3938.6],
];

/** From the middle of the tower to the middle of each of its eight walls. */
const TOWER_REACH = 2.05;

/** Height of the brick walls of the tower. */
const TOWER_WALLS = 4.1;

/** The rowing boat on the bay: as for `buildBoat`. */
const PUMP_BOAT = [-941.9, 3934.6, 79, 5.1, 0];

/** Concrete that has stood in the lake. */
const LAKE_CONCRETE = paint('#a29d90', { kind: STONE.concrete });

/**
 * Lays the quay: gravel on top, and a sloping wall of field stones down into the lake.
 *
 * @param {Map} parts - geometries by material
 */
function layPumpQuay(parts) {
  const build = createBuilder(0, 0, 0, 0, parts);
  const rubble = paint('#8f887b', { kind: STONE.rubble, side: 2 });
  const bed = SCENE.water.level - 2.2;
  const chance = createRandom(1905);
  const colour = linearColour('#8d8679');
  const stones = [];
  for (let i = 1; i < PUMP_QUAY.length; i++) {
    const [[ax, ay], [bx, by]] = [PUMP_QUAY[i - 1], PUMP_QUAY[i]];
    const long = Math.hypot(bx - ax, by - ay);
    // out over the water, which lies to the right of the line
    const out = [(by - ay) / long, -(bx - ax) / long];
    const foot = ([x, y]) => [x + out[0] * 1.4, bed, -(y + out[1] * 1.4)];
    const edge = ([x, y]) => [x, QUAY_LEVEL, -y];
    const [a, b] = [PUMP_QUAY[i - 1], PUMP_QUAY[i]];
    build.face(FILL.gravel, edge(a), edge(b), edge(QUAY_HEART));
    build.face(rubble, foot(a), foot(b), edge(b), edge(a));
    const angle = Math.atan2(by - ay, bx - ax);
    // the kerb stops where the bridge begins
    if (a != BRIDGE_CORNER)
      build.box(
        long + 0.2,
        0.3,
        0.45,
        LAKE_CONCRETE,
        (ax + bx) / 2,
        QUAY_LEVEL - 0.2,
        -(ay + by) / 2,
        0,
        angle,
      );
    addFloor({
      at: [(ax + bx) / 2 - out[0] * 2.6, (ay + by) / 2 - out[1] * 2.6],
      ...{ angle, half: [long / 2 + 0.4, 2.7], heights: [QUAY_LEVEL, QUAY_LEVEL], along: 'x' },
    });
    for (let k = 0; k < long * 1.6; k++) {
      const [u, off, size] = [chance(), 1 + chance() * 1.3, 0.5 + chance() * 0.7];
      const height = SCENE.water.level + 0.9 - off * 0.7;
      const shade = colour.clone().multiplyScalar(0.75 + chance() * 0.4);
      const [x, y] = [ax + (bx - ax) * u + out[0] * off, ay + (by - ay) * u + out[1] * off];
      stones.push([x, y, height, size * 1.25, size * 0.75, size, chance() * 6.3, 0.3, shade]);
    }
  }
  layStones(stones, 'boulder');
}

/**
 * Puts a box on one of the eight walls of the tower.
 *
 * @param {Object} build - from createBuilder, in the middle of the tower
 * @param {number} turn - which way the wall faces, in radians from the bridge outwards
 * @param {number[]} size - width, height and thickness
 * @param {THREE.Material} material - of the box
 * @param {number} low - its underside
 * @param {number} [out] - how far its middle is outside the wall
 */
function onTowerWall(build, turn, [width, high, deep], material, low, out = 0) {
  const reach = TOWER_REACH + out;
  build.box(
    ...[width, high, deep, material],
    ...[Math.cos(turn) * reach, low, Math.sin(turn) * reach],
    ...[0, Math.PI / 2 - turn],
  );
}

/**
 * The roof of copper: steep at the foot, and nearly flat at the top.
 *
 * @param {Object} build - from createBuilder, in the middle of the tower
 */
function roofIntakeTower(build) {
  const copper = paint('#87917c', { metalness: 0.25, roughness: 0.6, side: 2 });
  const rings = [
    [TOWER_REACH + 0.24, 0],
    [TOWER_REACH * 0.7, 1.15],
    [0.03, 1.4],
  ];
  const corner = ([reach, up], k) => {
    const turn = ((k + 0.5) * Math.PI) / 4;
    const far = reach / Math.cos(Math.PI / 8);
    return [Math.cos(turn) * far, TOWER_WALLS + 0.25 + up, Math.sin(turn) * far];
  };
  for (let k = 0; k < 8; k++)
    for (const i of [0, 1])
      build.face(
        copper,
        ...[
          corner(rings[i], k + 1),
          corner(rings[i], k),
          corner(rings[i + 1], k),
          corner(rings[i + 1], k + 1),
        ],
      );
}

/**
 * Builds the tower of brick on its foot of concrete. The door is at the end of the bridge.
 *
 * @param {Object} build - from createBuilder, in the middle of the tower, X outwards from the land
 */
function raiseIntakeTower(build) {
  const brick = paint('#a0614c', { kind: 6 });
  const [dark, iron] = [paint('#4c5650', { roughness: 0.6 }), paint('#3d3a36', { metalness: 0.3 })];
  const pale = paint('#c9c8bd', { roughness: 0.6 });
  const side = 2 * TOWER_REACH * Math.tan(Math.PI / 8);
  const foot = QUAY_LEVEL - SCENE.water.level + 3.6;
  for (let k = 0; k < 8; k++) {
    const turn = (k * Math.PI) / 4;
    onTowerWall(build, turn, [side + 0.16, foot, 0.5], LAKE_CONCRETE, 0.25 - foot, -0.02);
    onTowerWall(build, turn, [side, TOWER_WALLS, 0.3], brick, 0.2, -0.15);
    onTowerWall(build, turn, [side + 0.06, 0.16, 0.3], brick, TOWER_WALLS - 0.14, -0.07);
    onTowerWall(build, turn, [side + 0.12, 0.12, 0.3], brick, TOWER_WALLS + 0.02, 0);
    // the corners stand a little out from the walls
    for (const end of [-1, 1]) {
      const along = (end * (side - 0.2)) / 2;
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      const at = [cos * TOWER_REACH - sin * along, 0.25, sin * TOWER_REACH + cos * along];
      build.box(0.24, TOWER_WALLS - 0.3, 0.1, brick, ...at, 0, Math.PI / 2 - turn);
    }
  }
  for (const turn of [Math.PI / 2, -Math.PI / 2, 0]) {
    onTowerWall(build, turn, [0.86, 2, 0.05], pale, 0.65, 0.01);
    onTowerWall(build, turn, [0.74, 1.88, 0.05], windowMaterial(), 0.71, 0.02);
    for (const up of [0.47, 0.94, 1.41]) onTowerWall(build, turn, [0.76, 0.04, 0.05], pale, 0.69 + up, 0.03);
    onTowerWall(build, turn, [0.04, 1.88, 0.05], pale, 0.71, 0.03);
    onTowerWall(build, turn, [1.1, 0.12, 0.2], LAKE_CONCRETE, 0.52, 0.03);
    onTowerWall(build, turn, [1.1, 0.22, 0.06], brick, 2.66, 0.02);
  }
  onTowerWall(build, Math.PI, [1, 2.15, 0.06], dark, 0.25, 0.02);
  onTowerWall(build, Math.PI, [1.26, 0.24, 0.07], brick, 2.4, 0.02);
  // the ledge of iron outside the window
  onTowerWall(build, Math.PI / 4, [1.5, 0.06, 0.9], iron, 0.1, 0.65);
  for (const u of [-0.7, 0.7]) {
    const [cos, sin] = [Math.SQRT1_2, Math.SQRT1_2];
    build.box(0.05, 0.95, 0.05, iron, cos * 3.1 - sin * u, 0.1, sin * 3.1 + cos * u, 0, Math.PI / 4);
  }
  roofIntakeTower(build);
}

/**
 * Casts the bridge from the quay to the tower, with a railing of pipes on both sides.
 *
 * @param {Map} parts - geometries by material
 */
function buildIntake(parts) {
  const [[ax, ay], [bx, by]] = INTAKE_BRIDGE;
  const angle = Math.atan2(by - ay, bx - ax);
  const long = Math.hypot(bx - ax, by - ay);
  const build = createBuilder(bx, by, QUAY_LEVEL, angle, parts);
  const [start, end] = [-long + 0.35, -TOWER_REACH + 0.1];
  const [middle, span] = [(start + end) / 2, end - start];
  build.box(span, 0.22, 2.2, LAKE_CONCRETE, middle, -0.2, 0);
  for (const Z of [-1.02, 1.02]) {
    build.box(span, 0.95, 0.26, LAKE_CONCRETE, middle, -0.95, Z);
    addPipeRailing(
      build,
      [start + 1.4, 0, Z],
      [end, 0, Z],
      paint('#8b9088', { metalness: 0.3 }),
      [0.35, 0.7, 1.05],
    );
  }
  for (const X of [start + 5.2, start + 9.8]) build.box(0.5, 6, 2, LAKE_CONCRETE, X, -6.6, 0);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  addFloor({
    at: [bx + cos * middle, by + sin * middle],
    ...{ angle, half: [span / 2, 1], heights: [QUAY_LEVEL, QUAY_LEVEL], along: 'x' },
  });
  for (const Z of [-1.05, 1.05])
    obstacles.push([
      bx + cos * (middle + 1) + sin * Z,
      by + sin * (middle + 1) - cos * Z,
      angle,
      span / 2 - 1,
      0.1,
    ]);
  build.obstruct(0, 0, TOWER_REACH, TOWER_REACH);
  raiseIntakeTower(build);
}

/** Builds the quay, the bridge, the tower and the boat. */
export function buildPumpShore() {
  const parts = new Map();
  layPumpQuay(parts);
  buildIntake(parts);
  createBuilder(0, 0, 0, 0, parts).finish();
  const fleet = createFleet();
  const [x, y, degrees] = PUMP_BOAT;
  fleet.add(
    buildBoat(PUMP_BOAT, SCENE.water.level - draught(PUMP_BOAT)),
    [x, y, (degrees * Math.PI) / 180],
    0.5,
  );
  fleet.finish();
}
