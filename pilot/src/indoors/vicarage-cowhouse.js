/**
 * @file The ground floor of the barn at the vicarage: a cowhouse with stalls on both sides of a feeding passage, and
 * boxes for the horses at the end towards the garden.
 *
 * The doors and the windows are from Widerøe 2608 (1960), 66106 (1954) and 128831 (1959). No picture shows the inside.
 * It is assumed, after how cowhouses of that size were usually arranged. The cows are out on the grass in May.
 */
import { hangLamp, layFloorAndCeiling, standHere } from './furniture.js';
import { hayMaterial } from './hay.js';
import { createOpenHouse } from './open-house.js';

/** Colours inside: whitewash, and a grey band below that takes the dirt. */
const COWHOUSE_LOOK = {
  panel: '#a9a69a',
  paint: '#dedacb',
  trim: '#8b867a',
  door: '#4e6a5c',
  dado: 1.1,
};

/** The stalls: where the first and the last end, width of each, and distances from the middle of the barn. */
const STALLS = { from: -8.9, to: 7.9, width: 1.2, trough: 1.7, front: 2.35, back: 4.45, gutter: 4.7 };

/** The horse boxes: where the first starts, how long each is, and from the middle to their doors. */
const HORSES = { from: 9.6, long: 2.75, count: 3, front: 2.2 };

/** Where the wall to the closed room under the entrance of the hay loft stands. */
const CLOSED_END = -13.3;

/** A window low in the brick wall. */
const cowhouseWindow = (at, width, columns) => ({
  at,
  width,
  y0: 0.95,
  y1: 2,
  kind: 'window',
  look: { columns, crossBars: 2 },
});

/** An open door. */
const openWay = (at, width) => ({ at, width, y0: 0, y1: 2.3, kind: 'gap' });

/**
 * A leaf of upright boards with two boards across.
 *
 * @param {Object} house - from createOpenHouse
 */
const boardedLeaf = (house) => (build, width, height) => {
  const wood = house.paint(COWHOUSE_LOOK.door);
  const boards = Math.round(Math.abs(width) / 0.16);
  const each = width / boards;
  for (let i = 0; i < boards; i++)
    build.box(Math.abs(each) - 0.008, height, 0.032, wood, each * (i + 0.5), 0, 0);
  for (const y of [0.3, height - 0.45]) build.box(Math.abs(width) - 0.06, 0.13, 0.075, wood, width / 2, y, 0);
};

/**
 * Builds the brick walls with their doors and windows, and what is inside.
 *
 * @param {number[]} place - of the barn, for createOpenHouse
 * @param {number[]} half - half length and half width of the barn
 * @param {{wall: THREE.Material, frame: THREE.Material}} materials - of the outside
 * @param {number} height - of the brick walls
 */
export function openCowhouse(place, [halfLength, halfWidth], materials, height) {
  const look = { ...COWHOUSE_LOOK, ...materials, height };
  const house = createOpenHouse('vicarage-cowhouse', place, look, () => true);
  const [X, Z] = [halfLength - 0.11, halfWidth - 0.11];
  const door = (at, width) => ({ ...openWay(at, width), kind: 'door', buildLeaf: boardedLeaf(house) });
  const along = { side: 'l', from: -X, to: X };
  const across = { side: 'g', from: -Z, to: Z };
  house.walls([
    {
      ...along,
      at: Z,
      out: 1,
      openings: [
        openWay(-10.6, 1.9),
        cowhouseWindow(-7.4, 1.5, 2),
        door(-4.3, 2.6),
        ...[8.6, 12.2, 16].map((at) => cowhouseWindow(at, 1.2, 2)),
      ],
    },
    {
      ...along,
      at: -Z,
      out: -1,
      openings: [
        { ...cowhouseWindow(-15, 1.5, 3), isClosed: true },
        openWay(-12.3, 1.6),
        cowhouseWindow(-9.5, 1.5, 3),
        cowhouseWindow(-4, 1.5, 3),
        openWay(2, 1.6),
        cowhouseWindow(8, 1.5, 3),
        openWay(13.5, 1.6),
      ],
    },
    { ...across, at: -X, out: -1, openings: [] },
    {
      ...across,
      at: X,
      out: 1,
      openings: [door(-6.7, 1.05), ...[-4.7, -1.5, 2.4, 6.1].map((at) => cowhouseWindow(at, 1.3, 3))],
    },
    { ...across, at: CLOSED_END, openings: [{ ...door(0, 1), kind: 'shut' }] },
  ]);
  house.floor(CLOSED_END, X, -halfWidth - 0.4, halfWidth + 0.4);
  layFloorAndCeiling(
    house,
    [CLOSED_END, X, -Z, Z],
    { colour: '#8d8a82' },
    { colour: '#cbc6b6', beams: '#b9b3a2', spacing: 2.4 },
  );
  for (const side of [-1, 1]) {
    buildStalls(house, side);
    buildHorseBoxes(house, side, Z);
  }
  layFeed(house);
  leaveMilkCans(house, Z);
  for (const [a, b] of [
    [-11.4, 0],
    [-5, 5.9],
    [3, 5.9],
    [-5, -5.9],
    [3, -5.9],
    [11, 0],
    [16, 0],
  ])
    hangLamp(house, a, b, { drop: 0.45, radius: 0.12 });
  house.finish();
}

/**
 * One row of stalls: a trough in front, low walls between, posts, chains, straw, and the gutter behind.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} side - 1 towards the yard, and -1 towards the field
 */
function buildStalls(house, side) {
  const { from, to, width, trough, front, back, gutter } = STALLS;
  const [length, middle] = [to - from, (from + to) / 2];
  const { inner } = house;
  const wood = house.paint('#8d7554');
  const iron = house.paint('#4d4b48', { metalness: 0.5, roughness: 0.5 });
  const concrete = house.paint('#98958c');
  const box = (w, h, d, material, X, y, Z) => inner.box(w, h, d, material, X, y, side * Z);
  // the trough, and the raised floor that the cows stand on
  for (const Z of [trough, front]) box(length, 0.42, 0.09, concrete, middle, 0, Z);
  box(length, 0.16, front - trough, concrete, middle, 0, (trough + front) / 2);
  box(length, 0.12, back - front, concrete, middle, 0, (front + back) / 2);
  box(length, 0.05, back - front - 0.35, hayMaterial(house.name), middle, 0.12, (front + back) / 2 - 0.1);
  box(length, 0.012, 0.42, house.paint('#5a5148'), middle, 0, gutter);
  box(length, 0.05, 0.05, iron, middle, 1.32, front);
  const count = Math.round(length / width);
  for (let i = 0; i <= count; i++) {
    const X = from + i * width;
    box(0.09, 3 - 0.16, 0.09, i % 2 ? iron : wood, X, i % 2 ? -1.6 : 0.12, front);
    for (const [y, long] of [
      [0.4, 1.5],
      [0.66, 1.5],
      [0.92, 1.25],
    ])
      box(0.045, 0.2, long, wood, X, y, front + long / 2);
    box(0.08, 1.02, 0.08, wood, X, 0.12, front + 1.5);
    if (i == count) continue;
    // the chain, a bowl for water, and a plate for the name of the cow
    box(0.02, 0.5, 0.02, iron, X + width / 2, 0.55, front + 0.02);
    if (i % 2 == 0) box(0.2, 0.12, 0.2, iron, X + width, 0.62, front - 0.12);
    box(0.34, 0.2, 0.02, house.paint('#2e2d2a'), X + width / 2, 1.42, front);
  }
  house.block(middle, (side * (trough + front + 1.55)) / 2, length / 2 + 0.05, (front + 1.55 - trough) / 2);
}

/**
 * Boxes for the horses along one side.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} side - 1 towards the yard, and -1 towards the field
 * @param {number} Z - half width to the middle of the outer walls
 */
function buildHorseBoxes(house, side, Z) {
  const { from, long, count, front } = HORSES;
  const wood = house.paint('#7d6446');
  const iron = house.paint('#3d3b39', { metalness: 0.5, roughness: 0.5 });
  // towards the field, a door takes the place of the box in the middle
  const isBox = (i) => side > 0 || i == 0;
  for (let i = 0; i < count; i++) {
    if (!isBox(i)) continue;
    const [a, b] = [from + i * long, from + (i + 1) * long];
    const back = side > 0 ? Z - 0.12 : Z - 0.12;
    const middle = (a + b) / 2;
    for (const X of [a, b]) {
      house.inner.box(0.08, 1.5, back - front, wood, X, 0, (side * (front + back)) / 2);
      house.inner.box(0.12, 2.98, 0.12, wood, X, 0, side * front);
    }
    house.inner.box(long, 1.2, 0.06, wood, middle, 0, side * front);
    house.inner.box(long, 0.07, 0.07, iron, middle, 2.05, side * front);
    for (let k = 1; k < 16; k++)
      house.inner.box(0.022, 0.86, 0.022, iron, a + (k * long) / 16, 1.2, side * front);
    house.inner.box(
      long - 0.1,
      0.1,
      back - front - 0.1,
      hayMaterial(house.name),
      middle,
      0,
      (side * (front + back)) / 2,
    );
    house.inner.box(0.7, 0.35, 0.4, wood, a + 0.45, 0.75, side * (back - 0.25));
    house.block(middle, (side * (front + back)) / 2, long / 2 + 0.2, (back - front) / 2 + 0.25);
  }
}

/**
 * Hay in the troughs and in the passage between them.
 *
 * @param {Object} house - from createOpenHouse
 */
function layFeed(house) {
  const heap = (X, y, Z, size, i) => {
    const geometry = new THREE.SphereGeometry(1, 14, 8);
    geometry.scale(...size);
    house.inner.add(geometry, hayMaterial(house.name), X, y, Z, 0, i * 1.7);
  };
  for (let i = 0; i < 28; i++) {
    const X = STALLS.from + 0.6 + (i >> 1) * STALLS.width;
    if (i % 5 != 3) heap(X, 0.2, (i % 2 ? 1 : -1) * 2.02, [0.27, 0.09 + (i % 3) * 0.04, 0.26], i);
  }
  for (const [X, Z, size] of [
    [5.9, 0.5, 0.8],
    [6.7, -0.1, 0.65],
    [5.3, -0.3, 0.5],
  ])
    heap(X, 0.05, Z, [size, size * 0.6, size * 0.8], Math.round(X * 7));
  house.block(6, 0.1, 1.1, 0.7);
}

/**
 * Milk cans, pails, stools and what one cleans with.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} Z - half width to the middle of the outer walls
 */
function leaveMilkCans(house, Z) {
  const tin = house.paint('#a9adae', { metalness: 0.65, roughness: 0.4 });
  const wood = house.paint('#8f7752');
  const can = (X, z) => {
    house.inner.add(new THREE.CylinderGeometry(0.17, 0.18, 0.5, 16), tin, X, 0.25, z);
    house.inner.add(new THREE.CylinderGeometry(0.1, 0.17, 0.12, 16), tin, X, 0.56, z);
    house.inner.add(new THREE.CylinderGeometry(0.115, 0.115, 0.07, 16), tin, X, 0.655, z);
  };
  for (const [X, z] of [
    [-1.9, 0.35],
    [-1.45, 0.35],
    [-1, 0.33],
    [-1.7, 0.75],
  ])
    can(X, Z - z);
  house.block(-1.45, Z - 0.5, 0.75, 0.4);
  for (const X of [0.1, 0.55])
    house.inner.add(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 16, 1, true), tin, X, 0.14, Z - 0.35);
  for (const [X, z] of [
    [-6.3, 5.3],
    [1.2, -5.4],
  ]) {
    const { box } = standHere(house, X, z, 0.6);
    box(0.34, 0.04, 0.26, wood, 0, 0.3, 0);
    for (const u of [-0.12, 0.12]) box(0.04, 0.3, 0.2, wood, u, 0, 0);
  }
  // a broom, a shovel and a fork against the wall
  for (const [X, head] of [
    [5.2, [0.34, 0.14, 0.07]],
    [5.6, [0.24, 0.32, 0.03]],
    [5.95, [0.2, 0.3, 0.02]],
  ]) {
    house.inner.box(0.03, 1.45, 0.03, wood, X, 0.2, Z - 0.28, -0.12);
    house.inner.box(...head, X < 5.3 ? wood : tin, X, 0.02, Z - 0.38);
  }
}
