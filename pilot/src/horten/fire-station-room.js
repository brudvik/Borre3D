/**
 * @file The room behind the three open gates of the fire station by Torget (HORTEN-066), which the visitor can enter.
 *
 * No photo from inside is known, so everything here is assumed, except for the twelve pegs: from 1948 the watch was
 * three foremen and nine constables (Jan Ingar Hansen, Borreminne 1993, pp. 42–46).
 */
import { lampGlobe } from '../core/indoor-light.js';
import { openWall } from '../core/open-walls.js';
import { hangClock, layFloorAndCeiling, placeTable, standHere } from '../indoors/furniture.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { layHoseRoll } from './fire-engine-parts.js';

/** How many of the gates stand open, and lead into the same room. */
export const STATION_BAYS = 3;

/** Height of the ceiling, and where the room begins behind the front, in metres. */
const FIRE_ROOM = { high: 3.05, front: 0.38, wall: 0.31 };

/** Turned towards the front, and towards the room from the wall at each end. */
const FACING = { front: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 };

/**
 * Pegs along a wall with coats, helmets on the shelf above, and boots below.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - the middle of the row
 * @param {number} count - how many men
 */
function hangTurnoutGear(house, X, Z, count) {
  const { box, add, block } = standHere(house, X, Z, FACING.left);
  const coat = house.paint('#1e2124', { roughness: 0.75 });
  const long = count * 0.36;
  box(long, 0.04, 0.3, house.paint('#8a6a45'), 0, 1.86, 0.15);
  box(long, 0.1, 0.03, house.paint('#8a6a45'), 0, 1.68, 0.02);
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2) * 0.36;
    const sway = ((i * 7) % 5) * 0.012;
    box(0.3, 0.3, 0.12, coat, u, 1.38, 0.1);
    box(0.34 + sway, 0.72, 0.17, coat, u, 0.68 + sway, 0.12);
    for (const side of [-1, 1]) box(0.085, 0.62, 0.11, coat, u + side * 0.17, 1.0, 0.13);
    box(0.02, 1, 0.012, house.paint('#a98a45', { metalness: 0.6, roughness: 0.4 }), u, 0.68, 0.21);
    // the helmet with its comb, black with brass for the foremen
    const shell = house.paint(i < 3 ? '#a98a45' : '#17181a', {
      roughness: 0.3,
      metalness: i < 3 ? 0.6 : 0.1,
    });
    add(new THREE.SphereGeometry(0.125, 16, 8, 0, 2 * Math.PI, 0, Math.PI / 2), shell, u, 1.91, 0.15);
    add(new THREE.CylinderGeometry(0.165, 0.17, 0.014, 18), shell, u, 1.905, 0.15);
    box(0.016, 0.05, 0.2, shell, u, 2.01, 0.15);
    for (const side of [-1, 1]) {
      box(0.09, 0.34, 0.1, coat, u + side * 0.065, 0.02, 0.14);
      box(0.09, 0.08, 0.24, coat, u + side * 0.065, 0.02, 0.2);
    }
  }
  block(long / 2, 0.2, 0, 0.15);
}

/**
 * A rack where rolled hoses stand in rows.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its back
 * @param {number} long - metres
 */
function standHoseRack(house, X, Z, long) {
  const wood = house.paint('#8f7350');
  const look = {
    canvas: house.paint('#cabf9f', { roughness: 0.9 }),
    brass: house.paint('#a98a45', { metalness: 0.6, roughness: 0.4 }),
  };
  for (const Y of [0.12, 0.78, 1.44]) {
    house.inner.box(long, 0.04, 0.5, wood, X, Y, Z - 0.27);
    const count = Math.floor(long / 0.17);
    for (let i = 0; i < count; i++) {
      // some places are empty
      if ((i * 5 + Math.round(Y * 9)) % 11 > 7) continue;
      const roll = {
        add: (geometry, material, _x, up, out) => {
          const at = X - long / 2 + (i + 0.5) * (long / count);
          house.inner.add(geometry.rotateY(Math.PI / 2), material, at + out, Y + 0.27 + up, Z - 0.27);
        },
      };
      layHoseRoll(roll, [0, 0, 0], 0.22, 0.09, look);
    }
  }
  for (const u of [-1, 0, 1]) house.inner.box(0.06, 1.95, 0.5, wood, X + u * (long / 2 - 0.03), 0, Z - 0.27);
  house.block(X, Z - 0.27, long / 2, 0.45);
}

/**
 * A bench with a vice and tools, and branch pipes of brass on the wall above it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its back
 */
function standFireBench(house, X, Z) {
  placeTable(house, X, Z - 0.36, FACING.front, [2, 0.66, 0.86], { colour: '#7a6144', hasDrawers: true });
  const { box, add } = standHere(house, X, Z, FACING.front);
  const steel = house.paint('#5d6468', { metalness: 0.5, roughness: 0.5 });
  const brass = house.paint('#a98a45', { metalness: 0.6, roughness: 0.35 });
  box(0.16, 0.14, 0.24, steel, -0.7, 0.87, 0.5);
  box(0.24, 0.05, 0.06, steel, -0.7, 1, 0.56);
  box(0.36, 0.17, 0.2, house.paint('#a3201a'), 0.55, 0.87, 0.32);
  box(1.7, 0.6, 0.025, house.paint('#c7bb97'), 0, 1.35, 0.03);
  for (let i = 0; i < 6; i++) {
    const pipe = new THREE.CylinderGeometry(0.018, 0.045, 0.5, 12);
    add(pipe, brass, -0.65 + i * 0.26, 1.65, 0.1);
  }
}

/**
 * The bell, the telephone and a board with notices by the last gate, and hand extinguishers on the floor.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - the middle
 */
function hangAlarm(house, X, Z) {
  const { box, add } = standHere(house, X, Z, FACING.right);
  const black = house.paint('#191919', { roughness: 0.3 });
  const red = house.paint('#a3201a', { roughness: 0.35 });
  box(0.2, 0.28, 0.1, black, 0, 1.35, 0.06);
  box(0.24, 0.05, 0.06, black, 0, 1.63, 0.12);
  add(
    new THREE.SphereGeometry(0.13, 16, 8, 0, 2 * Math.PI, 0, Math.PI / 2).rotateX(Math.PI / 2),
    red,
    0,
    2.25,
    0.04,
  );
  box(1.1, 0.8, 0.03, house.paint('#8a6a45'), 1.1, 1.25, 0.02);
  for (const [u, y, wide, high] of [
    [0.8, 1.6, 0.3, 0.38],
    [1.15, 1.5, 0.22, 0.3],
    [1.42, 1.62, 0.2, 0.28],
    [1.1, 1.3, 0.34, 0.16],
  ])
    box(wide, high, 0.008, house.paint('#ece7d8'), u, y, 0.04);
  for (const u of [-0.75, -0.5, -1.0]) {
    add(new THREE.CylinderGeometry(0.085, 0.085, 0.5, 16), red, u, 0.27, 0.16);
    add(new THREE.SphereGeometry(0.085, 14, 6), red, u, 0.52, 0.16);
    box(0.03, 0.09, 0.03, black, u, 0.58, 0.16);
  }
}

/**
 * Builds the room and what is in it.
 *
 * @param {Object} station - from startHouse
 * @param {number[][]} gates - the openings of the front: from, to, lower and upper edge
 */
export function furnishFireStation({ box: [x, y, angle, length, width, base] }, gates) {
  const [X0, X1] = [length / 2 - (STATION_BAYS * length) / 7, length / 2 - FIRE_ROOM.wall];
  const [Z0, Z1] = [-width / 2 + FIRE_ROOM.front, width / 2 - FIRE_ROOM.wall];
  const settings = { trim: '#6b5a40', height: FIRE_ROOM.high, floor: 0, centre: [(X0 + X1) / 2, 0] };
  const house = createOpenHouse('HORTEN-066', [x, y, base, angle], settings, () => true);
  layFloorAndCeiling(house, [X0, X1, Z0 - 0.36, Z1], { colour: '#8d8b84' });
  house.inner.box(
    X1 - X0,
    0.05,
    Z1 - Z0,
    house.paint('#e9e6da'),
    (X0 + X1) / 2,
    FIRE_ROOM.high,
    (Z0 + Z1) / 2,
  );
  const [low, white] = [house.paint('#7f938c'), house.paint('#e6e2d3')];
  const open = gates.filter(([from]) => from > X0);
  for (const [bottom, top, colour] of [
    [0, 1.35, low],
    [1.35, FIRE_ROOM.high, white],
  ]) {
    const layer = [{ material: colour, thickness: 0.02, offset: 0 }];
    const wall = { bottom, top, openings: [] };
    openWall(house.inner, { ...wall, side: 'l', at: Z1 - 0.01, from: X0, to: X1 }, layer);
    openWall(house.inner, { ...wall, side: 'g', at: X1 - 0.01, from: Z0, to: Z1 }, layer);
    openWall(house.inner, { ...wall, side: 'g', at: X0 + 0.01, from: Z0, to: Z1 }, layer);
    const openings = open.map(([a, b, , high]) => [a, b, bottom, Math.min(top, high)]);
    openWall(house.inner, { ...wall, side: 'l', at: Z0 + 0.01, from: X0, to: X1, openings }, layer);
  }
  for (let i = 0; i < STATION_BAYS; i++)
    for (const Z of [-2.2, 1.8]) {
      const X = length / 2 - ((i + 0.5) * length) / 7;
      house.inner.box(0.12, 0.05, 1.5, house.paint('#d9d6ca'), X, FIRE_ROOM.high - 0.07, Z);
      house.inner.box(0.07, 0.05, 1.4, lampGlobe(house.name), X, FIRE_ROOM.high - 0.12, Z);
    }
  hangTurnoutGear(house, X1 - 0.02, 1.6, 12);
  standFireBench(house, X1 - 2.2, Z1 - 0.02);
  standHoseRack(house, X0 + 3.2, Z1 - 0.02, 4.4);
  hangAlarm(house, X0 + 0.02, -1.6);
  hangClock(house, X1 - 2.2, Z1 - 0.02, FACING.front, 2.5);
  house.floor(X0, X1, -width / 2 - 0.1, Z1);
  // walls: behind, at both ends, and between the gates
  house.block((X0 + X1) / 2, width / 2, (X1 - X0) / 2 + 0.3, 0.45, 0, 6);
  house.block(length / 2, 0, 0.45, width / 2 + 0.2, 0, 6);
  house.block((X0 - length / 2) / 2, 0, (X0 + length / 2) / 2 + 0.2, width / 2 + 0.2, 0, 6);
  const edges = [X0, ...open.flatMap(([a, b]) => [a, b]).sort((p, q) => p - q), X1];
  for (let i = 0; i < edges.length; i += 2)
    house.block((edges[i] + edges[i + 1]) / 2, -width / 2 + 0.2, (edges[i + 1] - edges[i]) / 2, 0.3, 0, 6);
  house.finish();
}
