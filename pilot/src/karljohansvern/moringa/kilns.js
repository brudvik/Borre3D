/**
 * @file The two lime kilns at Møringa, from 1852 and 1854. Kiln B had been made into the teleprinter station, with a
 * winding stair up through the chamber to a room with windows all around, and the visitor can climb it.
 *
 * Hortenleksikon («Kalkovnene») tells of the stair and the room. Places and heights are from the laser model, and the
 * stone and the room from photos by Odd Andreas Østtveit from 2014 (Commons, CC BY-SA 3.0).
 */
import { createBuilder } from '../../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';
import { groundHeight } from '../../core/terrain.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { furnishSignalRoom } from './signal-room.js';

/** The kilns: metres east and north, and the heights of the stone and of the top of the roof. */
const KILNS = { signal: [2256, 5267.3, 7.7, 12.2], older: [2266.2, 5270, 5.6, 7.1] };

/** The radius of the tower at its foot and at the top of the stone, and of the chamber within. */
const KILN_ROUND = { foot: 3.65, top: 3.45, chamber: 1.8 };

/** The room on top: from the middle to a corner of its eight sides, and its height. */
export const SIGNAL_ROOM = { corner: 3.75, high: 2.6 };

/** How the stair turns: steps, how far each turns in radians, and where the first one is. */
const WINDING = { steps: 38, each: Math.PI / 6.4, first: -Math.PI / 2 - 0.75 };

/** Half the angle of the door in the west, seen from the middle, at the outside and in the chamber. */
const KILN_DOOR = { half: 0.5, high: 2.1 };

/** How many metres of the wall the picture of the stones covers. */
const RUBBLE_METRES = 3.4;

/** A wall of round and split natural stones in many shades, with light mortar between them. It repeats. */
function rubble() {
  const map = canvasTexture(512, 512, (c, size) => {
    c.fillStyle = '#857b6e';
    c.fillRect(0, 0, size, size);
    const random = createRandom(1854);
    const shades = ['#6f5a52', '#7d685c', '#5f5450', '#86705f', '#6a5f59', '#917a68', '#574b47', '#7a5f55'];
    const rows = 7;
    for (let row = 0; row < rows; row++) {
      const count = 5 + Math.floor(random() * 3);
      const tall = size / rows;
      for (let i = 0; i < count; i++) {
        const wide = size / count;
        const [x, y] = [(i + 0.5 + (row % 2) * 0.4) * wide, (row + 0.5) * tall];
        const corners = Array.from({ length: 9 }, (_, k) => {
          const turn = (k * 2 * Math.PI) / 9;
          const reach = 0.47 + random() * 0.16;
          return [Math.cos(turn) * wide * reach * 1.06, Math.sin(turn) * tall * reach * 1.06];
        });
        c.fillStyle = shades[Math.floor(random() * shades.length)];
        for (const shift of [-size, 0, size]) {
          c.beginPath();
          corners.forEach(([dx, dy], k) => c[k ? 'lineTo' : 'moveTo'](x + shift + dx, y + dy));
          c.closePath();
          c.fill();
        }
      }
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return standardMaterial({ map, side: 2, roughness: 0.95 });
}

/**
 * Makes the picture on a shape repeat evenly.
 *
 * @param {THREE.BufferGeometry} shape - with its picture from 0 to 1 in both directions
 * @param {number} long - metres along
 * @param {number} tall - metres up
 */
function spreadStones(shape, long, tall) {
  const { uv } = shape.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (uv.getX(i) * long) / RUBBLE_METRES, (uv.getY(i) * tall) / RUBBLE_METRES);
  return shape;
}

/** The materials of the towers. */
const kilnLooks = () => ({
  stone: rubble(),
  brick: paint('#8a5646', { kind: 6 }),
  iron: paint('#4a3d38', { roughness: 0.8 }),
  boards: paint('#8e4a3f', { kind: 1, side: 2 }),
  white: paint('#e6e2d6'),
  roof: paint('#6b4a39', { side: 2, roughness: 0.9 }),
  tar: paint('#4f463f', { kind: 1, side: 2 }),
});

/**
 * Builds the round tower of stone with its two buttresses, its iron bands and the bricked-up mouth.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from kilnLooks
 * @param {number} high - height of the stone
 * @param {boolean} hasDoor - is there a door in the west?
 */
function buildKilnTower(build, looks, high, hasDoor) {
  const { foot, top, chamber } = KILN_ROUND;
  const below = 2.5;
  const around = (r0, r1, low, tall, gap) => {
    const start = -Math.PI / 2 + gap;
    const wall = new THREE.CylinderGeometry(r1, r0, tall, 40, 3, true, start, 2 * Math.PI - 2 * gap);
    build.add(
      spreadStones(wall, Math.round((2 * Math.PI * r0) / RUBBLE_METRES) * RUBBLE_METRES, tall),
      looks.stone,
      0,
      low + tall / 2,
      0,
    );
  };
  const doorTop = KILN_DOOR.high;
  if (hasDoor) {
    around(foot, foot - 0.06, 0, doorTop, KILN_DOOR.half / foot);
    around(foot, foot, -below, below, 0);
    around(foot - 0.06, top, doorTop, high - doorTop, 0);
    around(chamber, chamber, 0, doorTop, Math.asin(KILN_DOOR.half / chamber));
    around(chamber, chamber, doorTop, high - doorTop - 0.1, 0);
    // the sides and the top of the way in through the wall
    const middle = -(foot + chamber) / 2 + 0.05;
    const long = foot - chamber + 0.25;
    for (const s of [-1, 1])
      build.box(long, doorTop, 0.06, looks.stone, middle, 0, s * (KILN_DOOR.half + 0.03));
    build.box(long, 0.1, KILN_DOOR.half * 2 + 0.1, looks.iron, middle, doorTop - 0.02, 0);
  } else around(foot, top, -below, high + below, 0);
  for (const y of [high * 0.84, high - 0.12])
    build.add(new THREE.TorusGeometry(top + 0.07, 0.05, 6, 44).rotateX(Math.PI / 2), looks.iron, 0, y, 0);
  // two buttresses stand on each side of the mouth in the south, which is closed with brick
  const tallest = high * 0.55 + below;
  for (const s of [-1, 1]) {
    const pier = spreadStones(new THREE.BoxGeometry(1.1, tallest, 2), 2, tallest);
    build.add(pier, looks.stone, s * 1.6, tallest / 2 - below, foot - 0.1);
  }
  build.box(1.9, 2.2, 0.3, looks.brick, 0, 0, foot - 0.05);
}

/**
 * Lays an eight-sided roof with its chimney.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the roof
 * @param {Object} looks - from kilnLooks
 * @param {number[]} size - the height of the eaves, of the top, and the radius
 */
function roofKiln(build, material, looks, [eaves, top, radius]) {
  const cone = new THREE.CylinderGeometry(0.3, radius, top - eaves, 8, 1, true, Math.PI / 8);
  build.add(cone, material, 0, (eaves + top) / 2, 0);
  const rim = new THREE.CylinderGeometry(radius, radius, 0.14, 8, 1, false, Math.PI / 8);
  build.add(rim, looks.iron, 0, eaves - 0.03, 0);
  build.box(0.5, 1, 0.5, looks.brick, 0, top - 0.25, 0);
}

/**
 * The winding stair with its steps of wood around a post.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} floor - height of the room on top
 */
function windStair(house, floor) {
  const wood = house.paint('#8a6a48');
  const iron = house.paint('#3c3f40', { roughness: 0.6 });
  const { steps, each, first } = WINDING;
  const [inner, outer] = [0.1, KILN_ROUND.chamber - 0.05];
  const middle = (inner + outer) / 2;
  for (let i = 0; i < steps; i++) {
    const turn = first - i * each;
    const high = (floor * (i + 1)) / steps;
    const [X, Z] = [Math.sin(turn) * middle, Math.cos(turn) * middle];
    const tread = new THREE.BoxGeometry(0.62, 0.05, outer - inner);
    house.inner.add(tread, wood, X, high - 0.03, Z, 0, turn);
    const post = new THREE.BoxGeometry(0.025, 0.95, 0.025);
    house.inner.add(
      post,
      iron,
      Math.sin(turn) * (outer - 0.06),
      high + 0.45,
      Math.cos(turn) * (outer - 0.06),
      0,
      turn,
    );
    // where one can stand on it, in small squares along the step
    for (const reach of [0.5, 0.95, 1.4]) {
      const [x, z] = [Math.sin(turn) * reach, Math.cos(turn) * reach];
      const half = 0.16 + reach * 0.13;
      house.floor(x - half, x + half, z - half, z + half, high);
    }
  }
  house.inner.add(new THREE.CylinderGeometry(0.1, 0.1, floor + 1, 14), iron, 0, (floor + 1) / 2, 0);
  house.block(0, 0, 0.06, 0.06, 0, floor + 1);
}

/**
 * Stops the visitor at the round wall, all the way up, except in the door.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number} level - height of the floor above the sea
 * @param {number} high - height of the stone
 */
function closeKilnWall(x, y, level, high) {
  const pieces = 20;
  const { foot, chamber } = KILN_ROUND;
  for (let i = 0; i < pieces; i++) {
    const turn = (i * 2 * Math.PI) / pieces;
    const isDoor = Math.abs(turn - Math.PI) < 0.2;
    const part = createBuilder(x, y, 0, turn);
    part.obstruct(
      (foot + chamber) / 2,
      0,
      (foot - chamber) / 2,
      0.58,
      level + (isDoor ? KILN_DOOR.high + 0.4 : -2),
      level + high - 0.3,
    );
  }
}

/**
 * Builds kiln B with the stair and the room on top.
 */
function buildSignalKiln() {
  const [x, y, high, top] = KILNS.signal;
  const around = [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
    groundHeight(x + 3.4 * Math.cos(i), y + 3.4 * Math.sin(i)),
  );
  const level = Math.max(groundHeight(x - 3.7, y), Math.min(...around)) + 0.08;
  const settings = { door: '#6b4a38', trim: '#8a8578', dado: 1, height: high + SIGNAL_ROOM.high, floor: 0 };
  const house = createOpenHouse('kalkovn B', [x, y, level, 0], settings, () => true);
  const looks = { ...kilnLooks(), clear: house.look.glass };
  buildKilnTower(house.outer, looks, high, true);
  const disc = new THREE.CylinderGeometry(KILN_ROUND.chamber + 0.1, KILN_ROUND.chamber + 0.1, 0.1, 30);
  house.inner.add(disc, house.paint('#8b8378', { kind: 4 }), 0, -0.04, 0);
  house.inner.box(2.4, 0.1, 1, house.paint('#8b8378', { kind: 4 }), -2.9, -0.09, 0);
  house.floor(-4.4, 1.7, -0.9, 0.9, 0.02);
  house.floor(-1.3, 1.3, -1.6, 1.6, 0.02);
  // the open door of boards
  const leaf = new THREE.BoxGeometry(1, 2, 0.06).translate(-0.5, 0, 0).rotateY(0.3);
  house.outer.add(leaf, paint('#5f4434', { kind: 1 }), -KILN_ROUND.foot - 0.02, 1.04, KILN_DOOR.half + 0.03);
  windStair(house, high);
  const last = WINDING.first - (WINDING.steps - 1) * WINDING.each;
  furnishSignalRoom(house, looks, high, last);
  roofKiln(house.outer, looks.roof, looks, [high + SIGNAL_ROOM.high, top, SIGNAL_ROOM.corner + 0.35]);
  closeKilnWall(x, y, level, high);
  house.finish();
}

/**
 * Builds the two kilns.
 */
export function buildKilns() {
  buildSignalKiln();
  const [x, y, high, top] = KILNS.older;
  const build = createBuilder(x, y, groundHeight(x, y), -0.5);
  const looks = kilnLooks();
  buildKilnTower(build, looks, high, false);
  roofKiln(build, looks.tar, looks, [high + 0.05, top, KILN_ROUND.top + 0.35]);
  build.obstruct(0, 0, KILN_ROUND.foot, KILN_ROUND.foot);
  build.finish();
}
