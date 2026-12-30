/**
 * @file What one sees through the windows of Harald Wivestad's shop (BORRE-066): a long counter, and shelves up to the
 * ceiling behind it, for here the customers were still served.
 *
 * That they were served over the counter is told in Borreminne 2020, p. 155. Coffee, fruit, tins and sweets are in the
 * advertisement of 13 December 1963, and frozen fish and vegetables were shown here in 1954. How the room looked is
 * assumed. One cannot go in.
 */
import { hangClock, hangLamp, layFloorAndCeiling, standHere } from '../indoors/furniture.js';
import { fillShelf } from './grocery-goods.js';
import { WIVESTAD_DISPLAYS } from './wivestad-parts.js';

/** The room: its ends, and its rear wall. */
const SERVED_ROOM = { west: -1.1, east: 6.58, front: -4.63, rear: -0.3 };

/** Turned so that the goods are seen from the road. */
const FACING_ROAD = Math.PI;

/**
 * Shelves behind the counter, with drawers for flour, sugar and peas below them.
 *
 * @param {Object} house - from createOpenHouse
 */
function raiseHighShelves(house) {
  const { west, east, rear } = SERVED_ROOM;
  const long = east - west - 0.3;
  const thing = standHere(house, (east + west) / 2, rear - 0.05, FACING_ROAD);
  const [wood, pale] = [house.paint('#8a6a44', { roughness: 0.6 }), house.paint('#e8e1cd')];
  const knob = house.paint('#c9a65a', { metalness: 0.5, roughness: 0.4 });
  thing.box(long, 0.92, 0.42, wood, 0, 0, 0.21);
  const drawers = 16;
  for (let i = 0; i < drawers; i++)
    for (const y of [0.1, 0.37, 0.64]) {
      const u = -long / 2 + ((i + 0.5) * long) / drawers;
      thing.box(long / drawers - 0.03, 0.24, 0.02, pale, u, y, 0.43);
      thing.box(0.05, 0.025, 0.03, knob, u, y + 0.11, 0.45);
    }
  for (const [row, y] of [0.98, 1.34, 1.7, 2.06, 2.42].entries()) {
    thing.box(long, 0.025, 0.28, wood, 0, y - 0.025, 0.14);
    fillShelf(thing, house.name, {
      from: -long / 2 + 0.05,
      to: long / 2 - 0.05,
      y,
      v: 0.17,
      high: 0.33,
      seed: 41 + row * 9,
    });
  }
  for (let i = 0; i <= 5; i++) thing.box(0.03, 1.85, 0.28, wood, (i / 5 - 0.5) * long, 0.92, 0.14);
}

/**
 * The counter with scales, a till, a coffee grinder and jars of sweets.
 *
 * @param {Object} house - from createOpenHouse
 */
function placeLongCounter(house) {
  const { box, add } = standHere(house, 3.1, SERVED_ROOM.rear - 1.35, FACING_ROAD);
  const [wood, top] = [
    house.paint('#9a7a50', { roughness: 0.6 }),
    house.paint('#6b4a2e', { roughness: 0.4 }),
  ];
  const [white, red] = [
    house.paint('#eceade', { roughness: 0.3 }),
    house.paint('#9c2f26', { roughness: 0.4 }),
  ];
  const metal = house.paint('#7b8180', { metalness: 0.5, roughness: 0.4 });
  box(5.4, 0.86, 0.55, wood, 0, 0, 0);
  for (let u = -2.5; u < 2.6; u += 0.5) box(0.42, 0.62, 0.02, house.paint('#a98a5e'), u, 0.12, 0.28);
  box(5.5, 0.045, 0.68, top, 0, 0.86, 0);
  // scales with a round face
  box(0.34, 0.12, 0.3, white, -1.5, 0.905, 0);
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 22).rotateX(Math.PI / 2), white, -1.5, 1.24, 0);
  // the till
  box(0.44, 0.2, 0.42, metal, 1.3, 0.905, 0);
  box(0.4, 0.22, 0.22, metal, 1.3, 1.1, -0.05);
  // a red coffee grinder with a funnel
  box(0.24, 0.42, 0.26, red, 0.1, 0.905, -0.05);
  add(new THREE.CylinderGeometry(0.15, 0.07, 0.24, 18), metal, 0.1, 1.44, -0.05);
  // sweets in jars
  const sweets = ['#c8483a', '#e3b84a', '#6d9a5a', '#d98aa0', '#7a4a2c'];
  for (const [i, colour] of sweets.entries()) {
    const jar = new THREE.CylinderGeometry(0.075, 0.075, 0.2, 14);
    add(jar, house.paint(colour, { roughness: 0.25 }), 0.45 + i * 0.17, 1.005, 0.17);
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), metal, 0.45 + i * 0.17, 1.12, 0.17);
  }
}

/**
 * What stands in the display windows: boxes and tins in one, and fruit in crates in the other.
 *
 * @param {Object} house - from createOpenHouse
 */
function fillDisplays(house) {
  const cloth = house.paint('#e4dcc6');
  const depth = 0.55;
  for (const [i, [from, to, low]] of WIVESTAD_DISPLAYS.entries()) {
    const thing = standHere(house, (from + to) / 2, SERVED_ROOM.front + depth / 2, FACING_ROAD);
    const half = (to - from) / 2;
    thing.box(2 * half, low, depth, cloth, 0, 0, 0);
    if (i == 0) {
      const shelf = { from: -half + 0.05, to: half - 0.05 };
      fillShelf(thing, house.name, { ...shelf, y: low, v: 0.12, high: 0.5, seed: 5 });
      thing.box(2 * half - 0.06, 0.2, 0.2, cloth, 0, low, -0.14);
      fillShelf(thing, house.name, { ...shelf, y: low + 0.2, v: -0.14, high: 0.62, seed: 12 });
      continue;
    }
    const crate = house.paint('#b8935c', { kind: 1 });
    for (const [k, colour] of ['#b9382c', '#d9822b', '#c9b13c'].entries()) {
      const u = -half + 0.17 + k * 0.29;
      thing.box(0.27, 0.12, 0.4, crate, u, low + 0.02, 0);
      const fruit = house.paint(colour, { roughness: 0.4 });
      for (let n = 0; n < 12; n++) {
        const ball = new THREE.SphereGeometry(0.042, 8, 6);
        thing.add(ball, fruit, u - 0.08 + (n % 3) * 0.08, low + 0.16, -0.14 + Math.floor(n / 3) * 0.09);
      }
    }
  }
}

/**
 * Furnishes the shop.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishWivestad(house) {
  const { west, east, front, rear } = SERVED_ROOM;
  const wall = house.paint(house.look.paint);
  layFloorAndCeiling(house, [west, east, front, rear], { colour: '#8a6f50' }, { colour: '#efe9d8' });
  house.inner.box(east - west, house.look.height, 0.06, wall, (east + west) / 2, 0, rear);
  for (const X of [west, east])
    house.inner.box(0.06, house.look.height, rear - front, wall, X, 0, (rear + front) / 2);
  raiseHighShelves(house);
  placeLongCounter(house);
  fillDisplays(house);
  // the chest with frozen food, by the wall to the west
  const chest = standHere(house, west + 0.4, -2.9, Math.PI / 2);
  chest.box(1.3, 0.84, 0.62, house.paint('#eeece2', { roughness: 0.3 }), 0, 0.03, 0);
  chest.box(1.32, 0.06, 0.64, house.paint('#c9ccca', { roughness: 0.3 }), 0, 0.87, 0);
  hangClock(house, west + 0.05, -1.9, Math.PI / 2, 2.2);
  for (const X of [0.6, 3, 5.2]) hangLamp(house, X, -2.7, { drop: 0.5, radius: 0.15 });
}
