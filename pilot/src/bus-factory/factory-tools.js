/**
 * @file Tools and machines in the halls of the bus factory. No photo from the inside before 1964 has been
 * found, so what stands here is what such work needed at the time.
 *
 * Every function takes the house, the place in its coordinates and how far the thing is turned, as in
 * furniture.js.
 */
import { standHere } from '../indoors/furniture.js';

/** Paints that many of the things have in common. */
const toolPaints = ({ paint }) => ({
  wood: paint('#84704f', { roughness: 0.85 }),
  steel: paint('#8b9193', { metalness: 0.4, roughness: 0.5 }),
  dark: paint('#2c2f2f', { roughness: 0.7 }),
  green: paint('#5d7464', { roughness: 0.55 }),
  bare: paint('#b9bfc0', { metalness: 0.5, roughness: 0.42 }),
});

/**
 * A long bench of planks with a vice, drawers, and tools on it and on a board above.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {number} length - metres
 * @param {{hasBoard: boolean}} [look] - with a board of tools on the wall behind
 */
export function placeWorkbench(house, X, Z, turn, length, { hasBoard = true } = {}) {
  const { box, add, block } = standHere(house, X, Z, turn);
  const { wood, steel, dark, green, bare } = toolPaints(house);
  box(length, 0.07, 0.72, wood, 0, 0.83, 0);
  for (let u = -length / 2 + 0.12; u <= length / 2; u += (length - 0.24) / Math.round(length / 1.5))
    for (const v of [-0.28, 0.28]) box(0.09, 0.83, 0.09, wood, u, 0, v);
  box(length - 0.2, 0.03, 0.6, wood, 0, 0.24, 0);
  box(0.5, 0.4, 0.6, green, length / 2 - 0.5, 0.42, 0);
  // the vice, a box of rivets, a drill, and pieces of sheet
  const vice = -length / 2 + 0.5;
  box(0.16, 0.14, 0.2, dark, vice, 0.9, 0.24);
  box(0.18, 0.1, 0.06, steel, vice, 0.99, 0.38);
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), steel, vice, 0.98, 0.5);
  for (const [u, w, h] of [
    [vice + 0.6, 0.3, 0.08],
    [vice + 1.05, 0.22, 0.12],
  ])
    box(w, h, 0.2, dark, u, 0.9, -0.1);
  box(0.8, 0.02, 0.4, bare, 0.3, 0.9, 0.05);
  box(0.34, 0.05, 0.05, green, 0.35, 0.92, 0.1);
  box(length * 0.6, 0.05, 0.1, bare, 0, 0.27, 0.1);
  if (hasBoard) {
    box(Math.min(2.4, length * 0.7), 0.8, 0.03, wood, 0, 1.35, -0.34);
    for (let i = 0; i < 9; i++)
      box(0.03, 0.18 + ((i * 7) % 5) * 0.07, 0.02, i % 3 ? steel : dark, -0.88 + i * 0.22, 1.45, -0.31);
  }
  block(length / 2 + 0.1, 0.5);
}

/**
 * A welding transformer on wheels, with cables and a mask, and two bottles of gas on a trolley.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeWelder(house, X, Z, turn) {
  const { box, add, block } = standHere(house, X, Z, turn);
  const { steel, dark, green } = toolPaints(house);
  box(0.5, 0.62, 0.72, green, 0, 0.14, 0);
  box(0.4, 0.08, 0.6, dark, 0, 0.05, 0);
  for (const u of [-0.1, 0.1]) add(new THREE.TorusGeometry(0.17, 0.022, 6, 18), dark, u + 0.32, 0.4, 0);
  box(0.26, 0.32, 0.05, dark, 0, 0.78, 0.1);
  const bottle = (u, colour, high) => {
    const metal = house.paint(colour, { roughness: 0.5 });
    add(new THREE.CylinderGeometry(0.115, 0.115, high, 14), metal, u, 0.08 + high / 2, -0.72);
    add(new THREE.SphereGeometry(0.115, 14, 8), metal, u, 0.08 + high, -0.72);
    add(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), steel, u, high + 0.24, -0.72);
  };
  bottle(-0.15, '#5a6f86', 1.35);
  bottle(0.13, '#8a3f35', 1.1);
  box(0.62, 0.04, 0.4, dark, 0, 0.03, -0.72);
  box(0.03, 1.1, 0.03, dark, -0.3, 0.05, -0.92);
  block(0.55, 0.95, 0, -0.2);
}

/**
 * Drums of oil and thinner. Blue ones stood inside the open gate on the photo of 14 July 1964.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[][]} places - X and Z of each
 * @param {string} [colour] - CSS colour
 */
export function placeOilDrums(house, places, colour = '#3b5f86') {
  const metal = house.paint(colour, { roughness: 0.45 });
  const ring = house.paint('#2d4a68', { roughness: 0.5 });
  for (const [X, Z] of places) {
    house.inner.add(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 20), metal, X, 0.44, Z);
    for (const y of [0.3, 0.58, 0.87])
      house.inner.add(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 20), ring, X, y, Z);
    house.block(X, Z, 0.35, 0.35);
  }
}

/**
 * A rack against a wall with long profiles of light metal in several heights.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {number} length - metres
 */
export function placeProfileRack(house, X, Z, turn, length) {
  const { box, block } = standHere(house, X, Z, turn);
  const { dark, bare, steel } = toolPaints(house);
  for (let u = -length / 2 + 0.3; u <= length / 2; u += (length - 0.6) / 3) {
    box(0.08, 2.3, 0.08, dark, u, 0, -0.3);
    for (const y of [0.35, 0.85, 1.35, 1.85]) box(0.06, 0.05, 0.6, dark, u, y, 0);
  }
  [0.4, 0.9, 1.4, 1.9].forEach((y, shelf) => {
    for (let i = 0; i < 6; i++) {
      const long = length * (0.72 + ((i * 5 + shelf * 3) % 7) * 0.045);
      const slip = ((i * 3 + shelf) % 5) * 0.06 - 0.12;
      box(long, 0.04 + (i % 3) * 0.02, 0.05, i % 4 == 3 ? steel : bare, slip, y, -0.22 + i * 0.085);
    }
  });
  block(length / 2, 0.42);
}

/**
 * Sheets of aluminium that lie on bearers, and some that stand against a frame.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeSheetStack(house, X, Z, turn) {
  const { box, block } = standHere(house, X, Z, turn);
  const { wood, bare } = toolPaints(house);
  for (const u of [-1, 0, 1]) box(0.1, 0.12, 1.25, wood, u, 0, 0);
  for (let i = 0; i < 6; i++)
    box(2.5 - (i % 3) * 0.05, 0.018, 1.2, bare, (i % 4) * 0.02, 0.12 + i * 0.024, (i % 3) * 0.02);
  block(1.3, 0.7);
}

/**
 * Shears for sheet metal, worked with the foot: a table with a long blade and a treadle.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeShears(house, X, Z, turn) {
  const { box, block } = standHere(house, X, Z, turn);
  const { steel, dark, green, bare } = toolPaints(house);
  for (const e of [-1, 1]) {
    box(0.16, 1.2, 0.62, green, e * 1.12, 0, 0);
    box(0.05, 0.05, 0.75, dark, e * 0.95, 0.12, 0.6);
  }
  box(2.1, 0.12, 0.8, steel, 0, 0.78, 0.12);
  box(2.1, 0.24, 0.1, green, 0, 1.02, -0.18);
  box(2, 0.05, 0.04, steel, 0, 0.97, -0.13);
  box(1.95, 0.05, 0.06, dark, 0, 0.12, 0.96);
  box(1.4, 0.015, 0.9, bare, 0.1, 0.91, 0.2);
  block(1.3, 0.8, 0, 0.2);
}

/**
 * A pillar drill.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placePillarDrill(house, X, Z, turn) {
  const { box, add, block } = standHere(house, X, Z, turn);
  const { steel, dark, green } = toolPaints(house);
  box(0.5, 0.08, 0.66, dark, 0, 0, 0);
  add(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 14), steel, 0, 0.95, -0.18);
  box(0.42, 0.05, 0.42, steel, 0, 0.92, 0.1);
  box(0.26, 0.36, 0.66, green, 0, 1.5, 0.02);
  add(new THREE.CylinderGeometry(0.035, 0.012, 0.3, 10), steel, 0, 1.36, 0.22);
  for (const e of [-1, 1]) box(0.26, 0.02, 0.02, steel, e * 0.22, 1.56, 0.22);
  block(0.4, 0.45);
}

/**
 * A low scaffold on wheels, to reach the roof of a bus from.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeScaffold(house, X, Z, turn) {
  const { box, block } = standHere(house, X, Z, turn);
  const { wood, steel, dark } = toolPaints(house);
  box(2.4, 0.05, 0.6, wood, 0, 1.3, 0);
  for (const u of [-1.12, 1.12]) {
    for (const v of [-0.27, 0.27]) box(0.045, 1.3, 0.045, steel, u, 0.05, v);
    for (const y of [0.35, 0.67, 0.99]) box(0.035, 0.035, 0.54, steel, u, y, 0);
    for (const v of [-0.27, 0.27]) box(0.12, 0.1, 0.04, dark, u, 0, v);
  }
  box(2.24, 0.03, 0.03, steel, 0, 0.7, -0.27, 0);
  block(1.3, 0.42);
}
