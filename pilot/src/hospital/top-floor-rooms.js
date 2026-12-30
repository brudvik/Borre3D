/**
 * @file The fourth floor of Horten sykehus: the kitchen, the lounge of the staff in four rooms in a row, and
 * the rooms for those on duty at night.
 *
 * After what Gjengangeren told on 23 and 24 April 1954. The lounge had wide lamps of brass in a row, patterned
 * curtains and light armchairs; the shapes of the machines in the kitchen are assumed.
 */
import { indoorPaint, lampGlobe } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { hangPicture, placeChair, placeShelves, placeTable, standHere } from '../indoors/furniture.js';
import { placeSofa } from '../indoors/office-furniture.js';
import { hangLithograph } from './hospital-pictures.js';
import { placeArmchair, placeTrolley, wardPaint } from './ward-furniture.js';

/** Turns of things that stand against the west and the east wall of a room. */
const [AT_WEST, AT_EAST] = [Math.PI / 2, -Math.PI / 2];

/** Dark wood of the tables in the lounge. */
const WALNUT = { colour: '#7a5233', seat: '#a5543f' };

/** The drawn pattern of the curtains in the lounge. */
const loungeCloth = [];

/**
 * Curtains with a pattern of leaves on both sides of a window.
 *
 * @param {Object} house - the storey
 * @param {number} X - the middle of the window
 * @param {number} wallZ - the inner face of the wall
 */
function hangLeafCurtains(house, X, wallZ) {
  loungeCloth[0] ??= canvasTexture(128, 512, (g) => {
    g.fillStyle = '#eadfc3';
    g.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = ['#7d8f5a', '#b5654a', '#51707a', '#c9a24c'][i % 4];
      g.beginPath();
      g.ellipse((i * 47) % 128, (i * 83) % 512, 9, 19, i * 0.9, 0, 7);
      g.fill();
    }
  });
  for (const e of [-0.72, 0.72])
    hangPicture(house, X + e, wallZ - 0.04, Math.PI, loungeCloth[0], { width: 0.38, height: 2.2, y: 0.5 });
}

/**
 * One of the rooms of the lounge, towards the fjord. The folding doors between them stand open.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishLounge({ house, x0, x1, wallZ, nearZ, inward, windows }) {
  const { birch } = wardPaint(house);
  const brass = indoorPaint(house.name, '#b0915a', { metalness: 0.6, roughness: 0.35 });
  const { height, floor } = house.look;
  const X = (x0 + x1) / 2;
  const rug = indoorPaint(house.name, ['#7f8a68', '#8c5a48', '#5f7580'][Math.round(x0 / 7.5) % 3], {
    roughness: 1,
  });
  house.inner.box(3.6, 0.015, 2.6, rug, X, floor + 0.005, -1.9);
  placeTable(house, X, -1.9, 0, [1.4, 0.65, 0.55], WALNUT);
  placeArmchair(house, X - 1.5, -1.9, AT_WEST, '#8a9a6a');
  placeArmchair(house, X + 1.5, -1.9, AT_EAST, '#b5854f');
  placeArmchair(house, X - 0.4, -0.85, Math.PI, '#a5543f');
  placeSofa(house, x0 + 2, nearZ - inward * 0.42, 0, 2, '#6d8088');
  hangLithograph(house, x0 + 2, nearZ, 0, Math.round(x0 / 7.5));
  for (const at of windows) hangLeafCurtains(house, at, wallZ);
  // the folded leaves of the doors, by the wall to the next room
  if (x0 > 0)
    for (let i = 0; i < 6; i++)
      for (const [Z, s] of [
        [-0.56, 1],
        [-5.16, -1],
      ])
        house.inner.box(
          0.5,
          2.4,
          0.03,
          birch,
          x0,
          floor + 0.02,
          Z - s * i * 0.05,
          0,
          s * (i % 2 ? 0.1 : -0.1),
        );
  hangBrassLamp(house, X, -1.9, brass, height);
}

/**
 * A wide hanging lamp of brass.
 *
 * @param {Object} house - the storey
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {THREE.Material} brass - its metal
 * @param {number} ceiling - height of the ceiling
 */
function hangBrassLamp(house, X, Z, brass, ceiling) {
  house.inner.box(0.02, 0.6, 0.02, brass, X, ceiling - 0.6, Z);
  house.inner.add(new THREE.CylinderGeometry(0.09, 0.42, 0.18, 32, 1, true), brass, X, ceiling - 0.68, Z);
  house.inner.add(
    new THREE.CylinderGeometry(0.34, 0.34, 0.05, 28),
    lampGlobe(house.name),
    X,
    ceiling - 0.75,
    Z,
  );
}

/**
 * The dining room of the staff.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishDining({ house, x0, x1, wallZ, windows }) {
  const brass = indoorPaint(house.name, '#b0915a', { metalness: 0.6, roughness: 0.35 });
  for (const at of windows) hangLeafCurtains(house, at, wallZ);
  for (const X of [x0 + 2.2, x1 - 1.9])
    for (const Z of [-1.6, -4]) {
      placeTable(house, X, Z, 0, [1.3, 0.8, 0.74], WALNUT);
      for (const u of [-0.32, 0.32]) {
        placeChair(house, X + u, Z - 0.65, 0, WALNUT);
        placeChair(house, X + u, Z + 0.65, Math.PI, WALNUT);
      }
      hangBrassLamp(house, X, Z, brass, house.look.height);
    }
}

/**
 * The kitchen: an electric range in the middle, boiling pans, benches of steel and the trolleys that kept food warm.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishKitchen({ house, x0, x1, wallZ, nearZ, inward, outTurn }) {
  const { steel, enamel, rubber } = wardPaint(house);
  const Z = wallZ + inward * 2.9;
  const X = x0 + 6;
  const range = standHere(house, X, Z, 0);
  range.box(2.6, 0.82, 1.3, enamel, 0, 0.06, 0);
  range.box(2.66, 0.04, 1.36, steel, 0, 0.88, 0);
  for (const u of [-0.95, -0.32, 0.32, 0.95])
    for (const v of [-0.33, 0.33])
      range.add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24), rubber, u, 0.93, v);
  for (const v of [-0.665, 0.665])
    for (const u of [-0.65, 0.65]) range.box(0.8, 0.5, 0.02, steel, u, 0.18, v);
  range.block(1.5, 0.85);
  for (const [u, v, r] of [
    [-0.95, -0.33, 0.17],
    [0.32, 0.33, 0.2],
    [0.95, -0.33, 0.14],
  ])
    range.add(new THREE.CylinderGeometry(r, r, 0.26, 24), steel, u, 1.08, v);
  // the hood over it, with its duct to the roof
  house.inner.box(3, 0.22, 1.7, enamel, X, house.look.height - 0.62, Z);
  house.inner.box(3.04, 0.04, 1.74, steel, X, house.look.height - 0.64, Z);
  house.inner.box(0.9, 0.42, 0.7, enamel, X, house.look.height - 0.42, Z);
  // three pans that were tipped to empty them
  for (let i = 0; i < 3; i++) {
    const pan = standHere(house, x0 + 9.6 + i * 1.25, wallZ + inward * 0.8, 0);
    pan.add(new THREE.CylinderGeometry(0.44, 0.34, 0.66, 28), steel, 0, 0.62, 0);
    pan.add(new THREE.SphereGeometry(0.45, 24, 8, 0, 7, 0, 1.2), steel, 0, 0.76, 0);
    for (const u of [-0.52, 0.52]) pan.box(0.09, 0.8, 0.24, enamel, u, 0, 0);
    pan.block(0.7, 0.6);
  }
  // benches with sinks along the window wall, and the wash-up in the east
  const bench = (at, along, turn, length) => {
    const { box, block } = standHere(house, at, along, turn);
    box(length, 0.05, 0.66, steel, 0, 0.86, 0.36);
    for (const u of [-0.5, 0, 0.5])
      for (const v of [0.08, 0.62]) box(0.04, 0.86, 0.04, steel, u * (length - 0.1), 0, v);
    box(length - 0.1, 0.03, 0.55, steel, 0, 0.3, 0.36);
    for (const u of [-0.25, 0.25]) box(0.5, 0.02, 0.42, rubber, u * length, 0.9, 0.38);
    block(length / 2 + 0.1, 0.5, 0, 0.34);
  };
  bench(x0 + 4.4, wallZ, 0, 5.4);
  bench(x1 - 0.08, wallZ + inward * 3, AT_EAST, 4);
  bench(x0 + 6.6, nearZ, outTurn, 3);
  placeShelves(house, x0 + 10.6, nearZ, outTurn, [3, 1.9, 0.45], {
    ...{ columns: 6, rows: 5, colour: '#d8dcd6', papers: ['#efede4', '#c8cdc9', '#b9c6b0'] },
  });
  for (const at of [x0 + 11.2, x0 + 12.9])
    placeTrolley(house, at, Z + 0.7, 0, { length: 1.1, load: 'dishes' });
}

/**
 * A room where someone on duty slept at night.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishNightRoom({ house, x0, x1, wallZ, inward, inTurn }) {
  const { floor } = house.look;
  const cover = indoorPaint(house.name, '#6d8088', { roughness: 0.95 });
  const wood = indoorPaint(house.name, WALNUT.colour);
  const Z = wallZ + inward * 1.35;
  house.inner.box(0.9, 0.3, 2, wood, x1 - 0.6, floor + 0.05, Z);
  house.inner.box(0.86, 0.18, 1.94, cover, x1 - 0.6, floor + 0.35, Z);
  house.inner.box(0.6, 0.12, 0.36, wardPaint(house).linen, x1 - 0.6, floor + 0.52, wallZ + inward * 0.65);
  house.block(x1 - 0.6, Z, 0.65, 1.15, floor);
  placeTable(house, x0 + 0.55, wallZ + inward * 0.9, AT_WEST, [1, 0.6, 0.74], WALNUT);
  placeChair(house, x0 + 1.2, wallZ + inward * 0.9, AT_EAST, WALNUT);
  hangLithograph(house, x0 + 0.09, wallZ + inward * 2.4, AT_WEST, inTurn ? 1 : 2);
}
