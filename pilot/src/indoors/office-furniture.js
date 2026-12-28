/**
 * @file Things in a Norwegian office about 1960: desks, telephones, typewriters, filing cabinets, counters and sofas.
 *
 * After photos of offices in Oslo by Leif Ørnelund, 1955 and 1958 (DigitaltMuseum, CC BY-SA 4.0), and what the
 * newspapers told about the town hall in October 1959.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { placeChair, placeTable, standHere } from './furniture.js';

/** Teak, as on much of the furniture of the time. */
const TEAK = '#8b5e3a';

/**
 * A desk with a chair, a telephone and papers, and a typewriter if wanted.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians; the one who works there looks towards +Z
 * @param {{width: number, depth: number, colour: string, hasTypewriter: boolean}} [options] - size and looks
 */
export function placeDesk(house, X, Z, turn, options = {}) {
  const { width = 1.55, depth = 0.78, colour = TEAK, hasTypewriter = false } = options;
  placeTable(house, X, Z, turn, [width, depth, 0.75], { colour, hasDrawers: true });
  const { at, box } = standHere(house, X, Z, turn);
  placeChair(house, ...at(0, -depth / 2 - 0.32), turn, { colour, seat: '#4c5a52', hasArms: true });
  const black = indoorPaint(house.name, '#191919', { roughness: 0.3 });
  const paper = indoorPaint(house.name, '#ece7d8');
  box(0.19, 0.09, 0.16, black, -width / 2 + 0.25, 0.75, 0.1);
  box(0.25, 0.04, 0.05, black, -width / 2 + 0.25, 0.86, 0.1);
  box(0.21, 0.025, 0.3, paper, 0.02, 0.75, -0.1);
  box(0.32, 0.05, 0.24, indoorPaint(house.name, '#6f7f86'), width / 2 - 0.3, 0.75, 0.14);
  // the lamp on the desk
  const green = indoorPaint(house.name, '#2f4a3f', { metalness: 0.3, roughness: 0.4 });
  box(0.14, 0.02, 0.14, green, width / 2 - 0.16, 0.75, 0.24);
  box(0.02, 0.36, 0.02, green, width / 2 - 0.16, 0.77, 0.24);
  box(0.24, 0.07, 0.13, green, width / 2 - 0.26, 1.1, 0.16);
  if (hasTypewriter) {
    const grey = indoorPaint(house.name, '#5d6a63', { roughness: 0.5 });
    box(0.36, 0.09, 0.32, grey, 0.02, 0.76, -0.08);
    box(0.32, 0.09, 0.14, grey, 0.02, 0.85, 0.02);
    box(0.42, 0.045, 0.05, black, 0.02, 0.94, 0.04);
    box(0.22, 0.2, 0.004, paper, 0.02, 0.96, 0.06);
  }
}

/**
 * A steel filing cabinet with four drawers.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 */
export function placeCabinet(house, X, Z, turn) {
  const steel = indoorPaint(house.name, '#6b756c', { roughness: 0.55, metalness: 0.2 });
  const { box, block } = standHere(house, X, Z, turn);
  box(0.46, 1.32, 0.6, steel, 0, 0, 0.32);
  const chrome = indoorPaint(house.name, '#b9bab5', { metalness: 0.7, roughness: 0.3 });
  for (let i = 0; i < 4; i++) {
    box(0.42, 0.29, 0.02, steel, 0, 0.05 + i * 0.32, 0.63);
    box(0.13, 0.02, 0.03, chrome, 0, 0.2 + i * 0.32, 0.65);
  }
  block(0.35, 0.5, 0, 0.32);
}

/**
 * A counter towards the public, with a top of teak and dark boards in front.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} area - X0, X1, Z0 and Z1
 */
export function placeCounter(house, [X0, X1, Z0, Z1]) {
  const { floor = 0 } = house.look;
  const [X, Z, width, depth] = [(X0 + X1) / 2, (Z0 + Z1) / 2, X1 - X0, Z1 - Z0];
  const wood = indoorPaint(house.name, TEAK, { roughness: 0.5 });
  house.inner.box(width - 0.1, 1, depth - 0.1, indoorPaint(house.name, '#6b4a31'), X, floor, Z);
  house.inner.box(width + 0.06, 0.05, depth + 0.06, wood, X, floor + 1, Z);
  // grooves between the boards
  const isAlong = width > depth;
  for (let u = -Math.max(width, depth) / 2 + 0.1; u < Math.max(width, depth) / 2; u += 0.16)
    house.inner.box(
      isAlong ? 0.1 : width - 0.07,
      0.9,
      isAlong ? depth - 0.07 : 0.1,
      wood,
      isAlong ? X + u : X,
      floor + 0.06,
      isAlong ? Z : Z + u,
    );
  house.block(X, Z, width / 2 + 0.22, depth / 2 + 0.22, floor);
}

/**
 * An adding machine or a cash register on a counter or a table.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {number} height - height above the floor
 */
export function placeMachine(house, X, Z, turn, height) {
  const { box } = standHere(house, X, Z, turn);
  const shell = indoorPaint(house.name, '#7b7f74', { roughness: 0.5 });
  box(0.34, 0.1, 0.4, shell, 0, height, 0);
  box(0.34, 0.12, 0.18, shell, 0, height + 0.1, -0.1);
  box(0.24, 0.02, 0.16, indoorPaint(house.name, '#e7e2d2'), 0, height + 0.1, 0.1);
  box(0.1, 0.14, 0.02, indoorPaint(house.name, '#ece7d8'), 0, height + 0.22, -0.12);
}

/**
 * A light sofa on thin legs, as in the waiting places of the corridors.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 * @param {number} [length] - metres
 * @param {string} [colour] - of the cloth
 */
export function placeSofa(house, X, Z, turn, length = 1.8, colour = '#8c4a35') {
  const cloth = indoorPaint(house.name, colour, { roughness: 0.9 });
  const wood = indoorPaint(house.name, TEAK, { roughness: 0.6 });
  const { box, block } = standHere(house, X, Z, turn);
  box(length, 0.13, 0.56, cloth, 0, 0.31, 0.36);
  box(length, 0.36, 0.1, cloth, 0, 0.44, 0.08, 0);
  box(length + 0.08, 0.04, 0.5, wood, 0, 0.27, 0.35);
  for (const u of [-length / 2 + 0.12, length / 2 - 0.12]) {
    for (const v of [0.14, 0.56]) box(0.035, 0.28, 0.035, wood, u, 0, v);
    box(0.05, 0.03, 0.46, wood, u * 1.08, 0.6, 0.34);
  }
  block(length / 2 + 0.15, 0.45, 0, 0.36);
}

/**
 * Curtains drawn to both sides of a window.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} wall - the wall in the plan
 * @param {Object} pane - the opening in the wall
 * @param {string} colour - of the cloth
 */
export function hangCurtains(house, { side, at, out, thickness }, { at: middle, width, y0, y1 }, colour) {
  const cloth = indoorPaint(house.name, colour, { roughness: 0.95 });
  const inner = at - out * (thickness / 2 + 0.09);
  const box = (w, h, d, u, y, v) =>
    side == 'l' ? house.inner.box(w, h, d, cloth, u, y, v) : house.inner.box(d, h, w, cloth, v, y, u);
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++)
      box(
        0.055,
        y1 - y0 + 0.36,
        0.05,
        middle + e * (width / 2 + 0.06 - i * 0.055),
        y0 - 0.2,
        inner - out * 0.03 * (i % 2),
      );
  box(width + 0.4, 0.05, 0.05, middle, y1 + 0.14, inner);
}

/**
 * A toilet with its cistern high on the wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 */
export function placeToilet(house, X, Z, turn) {
  const white = indoorPaint(house.name, '#efede4', { roughness: 0.2 });
  const { box, add, block } = standHere(house, X, Z, turn);
  add(new THREE.CylinderGeometry(0.2, 0.13, 0.4, 18), white, 0, 0.2, 0.42);
  box(0.24, 0.36, 0.3, white, 0, 0, 0.2);
  add(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 18), indoorPaint(house.name, '#1f1d1b'), 0, 0.415, 0.42);
  box(0.42, 0.32, 0.17, white, 0, 1.75, 0.1);
  box(0.035, 1.4, 0.035, white, 0, 0.36, 0.06);
  block(0.3, 0.4, 0, 0.35);
}

/**
 * A round opal lamp under the ceiling.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} [drop] - metres below the ceiling
 */
export function placeOpalLamp(house, X, Z, drop = 0.35) {
  const glass = indoorPaint(house.name, '#efece2', { roughness: 0.35 });
  const { height } = house.look;
  house.inner.add(new THREE.CylinderGeometry(0.2, 0.15, 0.13, 20), glass, X, height - drop, Z);
  house.inner.box(0.016, drop - 0.06, 0.016, indoorPaint(house.name, '#8d8a80'), X, height - drop + 0.06, Z);
}
