/**
 * @file The shop of Alfred Berg by Torget (HORTEN-033), which the visitor can enter by the corner.
 *
 * Jan Ingar Hansen tells of it in Borreminne 1998/99, pp. 115–120: the old shelves, the cured meat, the Swiss cheese,
 * coffee, tea, juice from their own factory, an early cold counter and fluorescent tubes, and delicacies such as snails
 * and ants in chocolate. No photo from inside is known, so where things stood is assumed.
 */
import { lampGlobe } from '../core/indoor-light.js';
import { openWall } from '../core/open-walls.js';
import { placeCoffeeMill } from '../crossroads/self-service-extras.js';
import { raiseWallShelves } from '../crossroads/shop-shelves.js';
import { hangDoor } from '../indoors/doors.js';
import { hangClock, standHere } from '../indoors/furniture.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { BERG_ROOM, fillBergWindows, standBergJuice, standColdCounter } from './alfred-berg-goods.js';

/** Height of the floor above the foot of the house. */
const BERG_FLOOR = 0.12;

/**
 * Walls, floor and ceiling. The cut corner belongs to the other set of coordinates, `corner`.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} corner - from createOpenHouse, with the door at its origin and the street at +Z
 */
function raiseBergRoom(house, corner) {
  const { X0, X1, Z0, Z1, cutX, cutZ, high } = BERG_ROOM;
  const low = house.paint('#b9a77f', { roughness: 0.55 });
  const plaster = house.paint('#e6dfc8');
  const windows = {
    l: [
      [-5.3, -2.9],
      [-2.4, 0],
    ],
    g: [
      [-3.55, -2],
      [0.45, 2.05],
    ],
  };
  const edges = [0.43, 2.71];
  for (const [bottom, top, material] of [
    [0, 1, low],
    [1, high, plaster],
  ]) {
    const layer = [{ material, thickness: 0.1, offset: 0 }];
    const holes = (list) => list.map(([a, b]) => [a, b, Math.max(bottom, edges[0]), Math.min(top, edges[1])]);
    const wall = { bottom, top, openings: [] };
    openWall(
      house.inner,
      { ...wall, side: 'l', at: Z1 + 0.03, from: cutX, to: X1, openings: holes(windows.l) },
      layer,
    );
    openWall(
      house.inner,
      { ...wall, side: 'g', at: X0 - 0.03, from: Z0, to: cutZ, openings: holes(windows.g) },
      layer,
    );
    openWall(house.inner, { ...wall, side: 'l', at: Z0, from: X0, to: X1 }, layer);
    openWall(house.inner, { ...wall, side: 'g', at: X1, from: Z0, to: Z1 }, layer);
    const door = [-0.7, 0.7, bottom, Math.min(top, 2.5)];
    openWall(corner.inner, { ...wall, side: 'l', at: -0.09, from: -1.5, to: 1.5, openings: [door] }, layer);
  }
  const boards = house.paint('#7d6a4c', { roughness: 0.5 });
  const dark = house.paint('#6a5940', { roughness: 0.5 });
  const white = house.paint('#ece8da');
  // boards along the room, which end at the cut corner
  const count = 42;
  const wide = (Z1 - Z0) / count;
  for (let i = 0; i < count; i++) {
    const Z = Z0 + (i + 0.5) * wide;
    const from = X0 + Math.max(0, Z - cutZ);
    house.inner.box(X1 - from, 0.04, wide - 0.006, i % 3 ? boards : dark, (from + X1) / 2, -0.045, Z);
    house.inner.box(X1 - from, 0.04, wide + 0.002, white, (from + X1) / 2, high, Z);
  }
  for (const Z of [-1.4, 2.2])
    for (const X of [-5.6, -2.2]) {
      house.inner.box(1.7, 0.05, 0.16, house.paint('#d9d6ca'), X, high - 0.06, Z);
      for (const e of [-0.04, 0.04])
        house.inner.box(1.6, 0.04, 0.04, lampGlobe(house.name), X, high - 0.11, Z + e);
    }
  // a skirting board and a threshold cover the ends of the boards
  for (const side of [-1, 1]) corner.inner.box(0.82, 0.13, 0.12, dark, side * 1.13, -0.02, -0.19);
  corner.inner.box(1.44, 0.03, 0.34, dark, 0, -0.022, -0.12);
  house.floor(X0, X1, Z0, cutZ);
  house.floor(cutX, X1, cutZ, Z1);
  corner.floor(-1.5, 1.5, -1.6, -0.05);
  corner.floor(-0.75, 0.75, -0.1, 0.3);
}

/**
 * The long counter of oak, with scales, paper, jars and a till, and the old shelves behind it.
 *
 * @param {Object} house - from createOpenHouse
 */
function standBergCounter(house) {
  const { X0, X1, Z0 } = BERG_ROOM;
  const thing = standHere(house, -3.5, -1.75, 0);
  const oak = house.paint('#7b5632', { roughness: 0.45 });
  const light = house.paint('#936a40', { roughness: 0.45 });
  const marble = house.paint('#dedcd4', { roughness: 0.2 });
  const brass = house.paint('#b2924c', { metalness: 0.65, roughness: 0.3 });
  const white = house.paint('#eceade', { roughness: 0.3 });
  const { box, add, block } = thing;
  box(4.6, 0.9, 0.62, oak, 0, 0, 0);
  for (let i = 0; i < 6; i++) box(0.62, 0.58, 0.02, light, -1.9 + i * 0.76, 0.17, 0.32);
  box(4.72, 0.045, 0.74, marble, 0, 0.9, 0);
  block(2.35, 0.55, 0, 0);
  // scales with two pans of brass
  box(0.42, 0.07, 0.18, white, -1.5, 0.945, 0);
  box(0.05, 0.26, 0.05, brass, -1.5, 1.01, 0);
  box(0.46, 0.02, 0.03, brass, -1.5, 1.25, 0);
  for (const e of [-1, 1])
    add(new THREE.CylinderGeometry(0.13, 0.08, 0.04, 18), brass, -1.5 + e * 0.22, 1.13, 0);
  // the till
  box(0.46, 0.2, 0.44, house.paint('#54402c', { roughness: 0.35 }), 1.6, 0.945, 0);
  box(0.42, 0.24, 0.26, brass, 1.6, 1.14, -0.05);
  box(0.34, 0.12, 0.05, white, 1.6, 1.38, -0.05);
  for (let i = 0; i < 12; i++) {
    const key = new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8).rotateX(Math.PI / 2);
    add(key, white, 1.47 + (i % 4) * 0.085, 1.2 + (i >> 2) * 0.05, 0.09);
  }
  // a roll of paper, and jars with sweets
  add(
    new THREE.CylinderGeometry(0.07, 0.07, 0.55, 16).rotateZ(Math.PI / 2),
    house.paint('#c3a578'),
    0.75,
    1.03,
    -0.1,
  );
  for (const [i, colour] of ['#c8483a', '#e3b84a', '#6d9a5a', '#d98aa0', '#7a4a2c'].entries()) {
    add(
      new THREE.CylinderGeometry(0.075, 0.075, 0.2, 14),
      house.paint(colour, { roughness: 0.2 }),
      -0.85 + i * 0.19,
      1.045,
      -0.12,
    );
    add(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), brass, -0.85 + i * 0.19, 1.16, -0.12);
  }
  placeCoffeeMill(house, -6.35, -1.75);
  house.block(-6.35, -1.75, 0.3, 0.3);
  const levels = [0.14, 0.52, 0.9, 1.26, 1.62, 1.98];
  raiseWallShelves(house, [(X0 + X1) / 2, Z0 + 0.07, 0], X1 - X0 - 0.3, { seed: 5, levels });
  // tins of tea on top, black, red and green with gold
  const top = standHere(house, (X0 + X1) / 2, Z0 + 0.27, 0);
  top.box(X1 - X0 - 0.3, 0.04, 0.4, oak, 0, 2.34, 0);
  for (let i = 0; i < 22; i++) {
    const u = -3.75 + i * 0.355;
    top.box(
      0.2,
      0.28,
      0.2,
      house.paint(['#1d1b1a', '#7c231d', '#274a36'][i % 3], { roughness: 0.3 }),
      u,
      2.38,
      0,
    );
    top.box(0.13, 0.1, 0.006, brass, u, 2.46, 0.103);
    top.add(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 14), brass, u, 2.675, 0);
  }
}

/**
 * Builds the shop.
 *
 * @param {Object} berg - from startHouse
 * @param {number[]} cornerBox - of the cut corner, from cutCornerWall: metres east and north, and the angle
 */
export function furnishAlfredBerg({ box: [x, y, angle, length, width, base] }, cornerBox) {
  const { X0, X1, Z0, Z1, high } = BERG_ROOM;
  const isOpen = () => true;
  const settings = { trim: '#d8d2bf', door: '#c79a2a', height: high, floor: 0, centre: [(X0 + X1) / 2, 0] };
  const level = base + BERG_FLOOR;
  const house = createOpenHouse('HORTEN-033', [x, y, level, angle], settings, isOpen);
  const corner = createOpenHouse(
    'HORTEN-033',
    [cornerBox[0], cornerBox[1], level, cornerBox[2]],
    settings,
    isOpen,
  );
  raiseBergRoom(house, corner);
  hangDoor(
    corner,
    { side: 'l', at: 0.01, out: 1 },
    { at: 0, width: 1.4, y0: 0, y1: 2.48, kind: 'door', isGlazed: true },
  );
  standBergCounter(house);
  standColdCounter(house);
  fillBergWindows(house);
  standBergJuice(house);
  hangClock(house, -3.8, Z1 - 0.04, Math.PI, 2.72);
  // the walls around the room, and the rest of the house
  const [a, b] = [length / 2, width / 2];
  const cut = a + BERG_ROOM.cutX;
  house.block((X1 + a) / 2, 0, (a - X1) / 2 + 0.3, b + 0.35, -1, 6);
  house.block((X1 - a) / 2, (Z0 - b) / 2, (X1 + a) / 2 + 0.35, (Z0 + b) / 2 + 0.3, -1, 6);
  house.block((X1 - a + cut) / 2, b, (X1 + a - cut) / 2, 0.35, -1, 6);
  house.block(-a, (BERG_ROOM.cutZ - b) / 2, 0.35, (BERG_ROOM.cutZ + b) / 2, -1, 6);
  for (const side of [-1, 1]) corner.block(side * 1.12, 0, 0.5, 0.3, -1, 6);
  house.finish();
  corner.finish();
}
