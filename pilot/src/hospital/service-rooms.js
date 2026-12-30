/**
 * @file The basement of Horten sykehus: boilers, laundry, stores, cloakrooms and chapel.
 *
 * Which rooms there were is told in Gjengangeren of 23 April 1954, and that the boilers were seen in a photo
 * there the day after. The shapes of the machines are assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { hangBasin, placeBench, placeShelves, placeTable, standHere } from '../indoors/furniture.js';
import { placeLocker } from './operating-rooms.js';
import { hangLithograph } from './hospital-pictures.js';
import { placeTrolley, wardPaint } from './ward-furniture.js';

/** Turns of things that stand against the west and the east wall of a room. */
const [BY_WEST, BY_EAST] = [Math.PI / 2, -Math.PI / 2];

/** A matrix that lays a cylinder down along Z. */
const lyingDown = () => new THREE.Matrix4().makeRotationX(Math.PI / 2);

/**
 * The boilers, which burned oil, with their pipes.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishBoilers({ house, x0, x1, wallZ, inward }) {
  const { steel, rubber } = wardPaint(house);
  const shell = indoorPaint(house.name, '#4f6a63', { roughness: 0.5 });
  const lagging = indoorPaint(house.name, '#d8d2c0', { roughness: 0.95 });
  const Z = wallZ + inward * 1.6;
  [x0 + 2.2, x0 + 5].forEach((X) => {
    const { box, add, block } = standHere(house, X, Z, 0);
    box(1.6, 0.15, 2, rubber, 0, 0, 0);
    box(1.5, 1.6, 1.8, shell, 0, 0.15, 0);
    for (const u of [-0.5, 0, 0.5]) box(0.03, 1.5, 1.84, steel, u, 0.2, 0);
    box(0.6, 0.5, 0.06, rubber, 0, 0.55, 0.93);
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.4, 18).applyMatrix4(lyingDown()), steel, 0, 0.8, 1.1);
    for (const u of [-0.35, 0.35]) {
      add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 18).applyMatrix4(lyingDown()), steel, u, 1.45, 0.94);
      box(0.13, 1, 0.13, lagging, u, 1.75, -0.4);
    }
    add(new THREE.CylinderGeometry(0.2, 0.2, 1, 18), rubber, 0, 2.25, -0.6);
    block(1, 1.35, 0, 0.15);
  });
  const { floor, height } = house.look;
  for (const v of [-0.25, 0.1])
    house.inner.box(x1 - x0 - 1, 0.16, 0.16, lagging, (x0 + x1) / 2, height - 0.35, Z + v);
  const tank = standHere(house, x1 - 1.6, wallZ + inward * 1.1, 0);
  tank.add(new THREE.CylinderGeometry(0.55, 0.55, 1.8, 24), lagging, 0, 1.05, 0);
  tank.block(0.75, 0.75);
  house.inner.box(0.5, 0.8, 0.2, steel, x0 + 0.2, floor + 1.1, wallZ + inward * 3.4);
}

/**
 * The laundry: washing machines, a spin dryer, a mangle and ironing tables.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishLaundry({ house, x0, wallZ, nearZ, inward, outTurn }) {
  const { steel, enamel, linen, rubber } = wardPaint(house);
  [x0 + 1.4, x0 + 3.3].forEach((X) => {
    const { box, add, block } = standHere(house, X, nearZ, outTurn);
    for (const u of [-0.62, 0.62]) box(0.1, 1.4, 1, enamel, u, 0, 0.6);
    const drum = new THREE.CylinderGeometry(0.55, 0.55, 1.16, 28);
    add(drum.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2)), steel, 0, 0.85, 0.6);
    box(0.6, 0.4, 0.04, enamel, 0, 0.75, 1.15);
    box(0.1, 0.03, 0.05, rubber, 0, 0.98, 1.18);
    block(0.85, 0.8, 0, 0.6);
  });
  const spin = standHere(house, x0 + 5.2, nearZ - inward * 0.7, 0);
  spin.add(new THREE.CylinderGeometry(0.5, 0.5, 0.8, 28), enamel, 0, 0.45, 0);
  spin.add(new THREE.CylinderGeometry(0.38, 0.52, 0.12, 28), steel, 0, 0.9, 0);
  spin.block(0.7, 0.7);
  // the mangle, with two rollers and a sheet between them
  const mangle = standHere(house, x0 + 8.2, wallZ + inward * 1.9, 0);
  for (const u of [-1.2, 1.2]) mangle.box(0.12, 1.25, 0.7, enamel, u, 0, 0);
  for (const y of [0.88, 1.12]) {
    const roller = new THREE.CylinderGeometry(0.12, 0.12, 2.3, 20);
    mangle.add(
      roller.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2)),
      y > 1 ? steel : linen,
      0,
      y,
      0,
    );
  }
  mangle.box(1.9, 0.015, 0.75, linen, 0, 0.98, 0.35);
  mangle.block(1.45, 0.7);
  for (const X of [x0 + 2, x0 + 4.6]) {
    placeTable(house, X, wallZ + inward * 1.5, 0, [1.9, 0.75, 0.86], { colour: '#d8cfba' });
    const table = standHere(house, X, wallZ + inward * 1.5, 0);
    for (let i = 0; i < 3; i++) table.box(0.42, 0.1 + 0.06 * (i % 2), 0.4, linen, -0.6 + i * 0.6, 0.86, 0);
  }
  placeTrolley(house, x0 + 11.8, wallZ + inward * 1, 0, { length: 1.1, load: 'linen' });
}

/**
 * Shelves along the walls, with linen or with stores.
 *
 * @param {Object} room - from hospital-rooms.js
 * @param {string[]} papers - colours of what lies on them
 */
export function furnishStores({ house, x0, x1, nearZ, inward, outTurn, door }, papers) {
  const shelves = (X, Z, turn, length) =>
    placeShelves(house, X, Z, turn, [length, 2.1, 0.5], {
      columns: Math.round(length * 1.7),
      rows: 5,
      colour: '#b99a70',
      papers,
    });
  shelves(x0 + 0.08, -3.1, BY_WEST, 4);
  shelves(x1 - 0.08, -2.6, BY_EAST, 3.2);
  const isDoorEast = door > (x0 + x1) / 2;
  shelves(isDoorEast ? x0 + 3 : x1 - 3, nearZ, outTurn, 3.4);
  placeTable(house, (x0 + x1) / 2, nearZ - inward * 3, 0, [2, 0.9, 0.86], { colour: '#b99a70' });
}

/**
 * The cloakroom of the staff.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishCloakroom({ house, x0, x1, wallZ, nearZ, inward }) {
  for (let i = 0; i < 8; i++) {
    const Z = wallZ + inward * (0.6 + i * 0.5);
    placeLocker(house, x1 - 0.08, Z, BY_EAST);
    if (i < 6) placeLocker(house, x0 + 0.08, Z, BY_WEST);
  }
  placeBench(house, (x0 + x1) / 2, wallZ + inward * 2.2, BY_WEST, 2.4);
  hangBasin(house, x1 - 0.08, nearZ - inward * 0.75, BY_EAST);
}

/**
 * The chapel, which the Sanitetsforening decorated: benches, a table with a cross, and candles.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishHospitalChapel({ house, x0, x1, wallZ, nearZ }) {
  const { linen } = wardPaint(house);
  const brass = indoorPaint(house.name, '#b0915a', { metalness: 0.6, roughness: 0.35 });
  const Z = (wallZ + nearZ) / 2;
  placeTable(house, x0 + 0.75, Z, BY_WEST, [1.7, 0.7, 0.92], { colour: '#7a5233' });
  const altar = standHere(house, x0 + 0.75, Z, BY_WEST);
  altar.box(1.8, 0.015, 0.76, linen, 0, 0.92, 0);
  altar.box(1.8, 0.3, 0.012, linen, 0, 0.63, 0.38);
  altar.box(0.05, 0.62, 0.05, brass, 0, 0.94, -0.1);
  altar.box(0.36, 0.05, 0.05, brass, 0, 1.3, -0.1);
  for (const u of [-0.55, 0.55]) {
    altar.add(new THREE.CylinderGeometry(0.035, 0.06, 0.2, 12), brass, u, 1.03, -0.05);
    altar.add(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 10), linen, u, 1.24, -0.05);
  }
  const cloth = indoorPaint(house.name, '#6e2f35', { roughness: 0.95 });
  house.inner.box(0.03, 2.3, 2.6, cloth, x0 + 0.1, house.look.floor + 0.3, Z);
  for (const X of [x0 + 2.8, x0 + 3.9, x0 + 5]) placeBench(house, X, Z, BY_EAST, 2.6, { hasBack: true });
  hangLithograph(house, x1 - 0.09, Z, BY_EAST, 3);
}
