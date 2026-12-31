/**
 * @file Things in T. Braathen's grocery (GRANLY-001): what stands in the window, sweets by the till, fruit and
 * potatoes, milk, frozen food and beer, and the store. All of it is assumed. Beer is there because the council gave
 * twelve shops in Borre leave to sell it in March 1964, and this was the first on the list.
 */
import { signTexture } from '../core/building-parts.js';
import { indoorPicture } from '../core/indoor-light.js';
import { fillShelf } from '../crossroads/grocery-goods.js';
import { raiseWallShelves } from '../crossroads/shop-shelves.js';
import { hangPicture, placeChair, placeTable, standHere } from '../indoors/furniture.js';

/** Glass of brown and of clear bottles, milk, and the wood of crates. */
const GOODS_COLOURS = {
  brown: ['#4a2a16', { roughness: 0.25 }],
  clear: ['#a9c3b4', { roughness: 0.2 }],
  milk: ['#f0eee4', { roughness: 0.3 }],
  crate: ['#b8935c', { kind: 1 }],
  enamel: ['#eeece2', { roughness: 0.3 }],
};

/** Paint of one of those. */
const shelfWare = (house, name) => house.paint(...GOODS_COLOURS[name]);

/**
 * A crate with rows of bottles.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 * @param {number[]} at - along the thing, height, and across it
 * @param {string} glass - which bottles, or an empty text for an empty crate
 */
export function stackCrate(house, thing, [u, y, v], glass) {
  const wood = shelfWare(house, 'crate');
  thing.box(0.5, 0.02, 0.36, wood, u, y, v);
  for (const e of [-1, 1]) {
    thing.box(0.5, 0.22, 0.018, wood, u, y, v + e * 0.175);
    thing.box(0.018, 0.26, 0.36, wood, u + e * 0.245, y, v);
  }
  if (!glass) return;
  const bottle = shelfWare(house, glass);
  for (let i = 0; i < 20; i++) {
    const [a, b] = [u - 0.18 + (i % 5) * 0.09, v - 0.125 + Math.floor(i / 5) * 0.083];
    thing.add(new THREE.CylinderGeometry(0.014, 0.034, 0.27, 7), bottle, a, y + 0.16, b);
  }
}

/**
 * A white rack behind a shop window, with goods on two boards, and price tags.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} opening - from, to, lower and upper edge
 * @param {number} Z - the middle of the rack
 */
export function showInWindow(house, [from, to], Z) {
  const thing = standHere(house, (from + to) / 2, Z, 0);
  const white = house.paint('#eeebe0');
  const half = (to - from) / 2 - 0.08;
  for (const [k, y] of [0.5, 0.94].entries()) {
    thing.box(2 * half, 0.03, 0.46, white, 0, y, 0);
    const shelf = { from: -half + 0.04, to: half - 0.04, y: y + 0.03, v: 0.08 };
    fillShelf(thing, house.name, { ...shelf, high: 0.36, seed: 7 + k * 6 });
  }
  for (const u of [-half, -half / 3, half / 3, half]) thing.box(0.035, 0.97, 0.44, white, u, 0, 0);
  thing.block(half, 0.3);
}

/**
 * Jars with sweets, and a stand with chocolate, on a small table at the end of the till.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeSweets(house, X, Z) {
  const { box, add } = standHere(house, X, Z, 0);
  box(0.6, 0.86, 0.6, house.paint('#a07a4e', { roughness: 0.6 }), 0, 0, 0);
  const lid = house.paint('#b7bbbc', { metalness: 0.6, roughness: 0.35 });
  for (const [i, colour] of ['#c8483a', '#e3b84a', '#6d9a5a', '#d98aa0', '#7a4a2c', '#e8e0c8'].entries()) {
    const [u, v] = [-0.18 + (i % 3) * 0.18, i < 3 ? 0.18 : -0.02];
    const [y, sweets] = [0.96 + (i < 3 ? 0 : 0.08), house.paint(colour, { roughness: 0.25 })];
    add(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 14), sweets, u, y, v);
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), lid, u, y + 0.115, v);
  }
  for (let i = 0; i < 12; i++) {
    const bar = house.paint(['#e8c43a', '#7a2620', '#2f5a8c', '#c9bfa4'][i % 4]);
    box(0.13, 0.07, 0.03, bar, -0.21 + (i % 4) * 0.14, 0.87 + Math.floor(i / 4) * 0.09, -0.24);
  }
}

/**
 * Fruit in leaning crates along the south wall, below the window, and sacks of potatoes in the corner.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the crates
 */
export function placeFruit(house, X) {
  const thing = standHere(house, X, 1.1, Math.PI / 2);
  const wood = shelfWare(house, 'crate');
  thing.box(3.6, 0.42, 0.7, house.paint('#8a6a44', { roughness: 0.6 }), 0, 0, 0);
  const fruit = ['#b9382c', '#d9822b', '#c9b13c', '#7f9a45', '#c8652e', '#b8a06a'];
  for (const [k, colour] of fruit.entries()) {
    const u = -1.5 + k * 0.6;
    thing.box(0.54, 0.04, 0.62, wood, u, 0.42, 0);
    for (const e of [-1, 1]) thing.box(0.54, 0.16, 0.02, wood, u, 0.42, e * 0.31);
    for (const e of [-1, 1]) thing.box(0.02, 0.16, 0.62, wood, u + e * 0.26, 0.42, 0);
    const skin = house.paint(colour, { roughness: 0.45 });
    for (let n = 0; n < 35; n++) {
      const ball = new THREE.SphereGeometry(0.05, 8, 6);
      thing.add(
        ball,
        skin,
        u - 0.2 + (n % 5) * 0.1,
        0.52 + (n % 3) * 0.02,
        -0.25 + Math.floor(n / 5) * 0.085,
      );
    }
  }
  thing.block(1.85, 0.4);
  const sack = house.paint('#a68b5f', { roughness: 1 });
  for (const [x, z] of [
    [X, -1.6],
    [X + 0.55, -1.9],
    [X, -2.3],
  ])
    house.inner.add(new THREE.SphereGeometry(0.3, 12, 9).scale(0.95, 1.25, 0.85), sack, x, 0.36, z);
  house.block(X + 0.2, -1.95, 0.6, 0.7);
}

/**
 * The part to the west: a glazed cupboard with milk and butter, a chest with frozen food, and crates of beer and
 * mineral water.
 *
 * @param {Object} house - from createOpenHouse
 */
export function placeColdCorner(house) {
  const enamel = shelfWare(house, 'enamel');
  const steel = house.paint('#b7bbbc', { metalness: 0.6, roughness: 0.35 });
  const cupboard = standHere(house, 1.6, -6.42, 0);
  cupboard.box(1.9, 0.35, 0.6, enamel, 0, 0, 0);
  cupboard.box(1.9, 0.22, 0.6, enamel, 0, 1.75, 0);
  cupboard.box(1.9, 1.4, 0.04, enamel, 0, 0.35, -0.28);
  for (const u of [-0.93, 0, 0.93]) cupboard.box(0.04, 1.4, 0.58, enamel, u, 0.35, 0);
  for (const y of [0.4, 0.86, 1.32]) {
    cupboard.box(1.84, 0.015, 0.5, steel, 0, y, 0);
    for (let i = 0; i < 32; i++) {
      const [u, v] = [-0.84 + (i % 16) * 0.112 + (i % 16 > 7 ? 0.04 : 0), 0.16 - Math.floor(i / 16) * 0.13];
      if (y > 1.3)
        cupboard.box(
          0.09,
          0.06 + (i % 3) * 0.02,
          0.1,
          house.paint(['#e8d58a', '#dfe6ea'][i % 2]),
          u,
          y + 0.02,
          v,
        );
      else {
        const milk = shelfWare(house, 'milk');
        cupboard.add(new THREE.CylinderGeometry(0.02, 0.04, 0.25, 9), milk, u, y + 0.14, v);
      }
    }
  }
  cupboard.block(0.95, 0.35);
  const chest = standHere(house, 3.35, -5.7, -Math.PI / 2);
  chest.box(1.5, 0.84, 0.7, enamel, 0, 0.03, 0);
  chest.box(1.52, 0.06, 0.72, steel, 0, 0.87, 0);
  chest.box(1.3, 0.3, 0.02, house.paint('#2f6a9c'), 0, 0.35, 0.36);
  chest.block(0.75, 0.4);
  const crates = standHere(house, 0.45, -5.6, Math.PI / 2);
  for (const [k, glass] of ['brown', 'brown', 'clear', 'clear'].entries())
    stackCrate(house, crates, [k % 2 ? 0.3 : -0.3, 0.02 + (k >> 1) * 0.29, 0], glass);
  crates.block(0.6, 0.2);
  const frozen = signTexture('DYPFRYST', '#2f6a9c', '#f2f1ea', 512, 128, '700 84px Arial,sans-serif');
  hangPicture(house, 3.9, -5.7, -Math.PI / 2, frozen, { width: 1.1, height: 0.28, y: 1.7 });
}

/**
 * The store behind the shop: shelves, sacks, crates, and a small desk with the telephone.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishStore(house) {
  raiseWallShelves(house, [7.95, -1.2, -Math.PI / 2], 4.4, {
    seed: 23,
    levels: [0.14, 0.55, 0.96, 1.37, 1.78],
  });
  house.block(7.75, -1.2, 0.3, 2.3);
  const sacks = house.paint('#b7a27a', { roughness: 1 });
  for (let i = 0; i < 8; i++) {
    const sack = new THREE.SphereGeometry(0.5, 12, 8).scale(0.9, 0.26, 0.56);
    house.inner.add(sack, sacks, 4.72 + (i % 3) * 0.04, 0.12 + (i >> 1) * 0.2, 1.1 + (i % 2) * 0.55);
  }
  house.block(4.75, 1.4, 0.5, 0.6);
  const stack = standHere(house, 6, -6.4, 0);
  for (let i = 0; i < 12; i++)
    stackCrate(
      house,
      stack,
      [-0.85 + (i % 4) * 0.55, 0.01 + Math.floor(i / 4) * 0.28, 0],
      i > 7 ? '' : 'brown',
    );
  stack.block(1.1, 0.25);
  placeTable(house, 6.9, 3.9, Math.PI, [1.3, 0.65, 0.76], { colour: '#8a6a44', hasDrawers: true });
  placeChair(house, 6.9, 3.2, 0, { colour: '#6b4a2e' });
  const telephone = house.paint('#1c1b1a', { roughness: 0.3 });
  house.inner.box(0.2, 0.09, 0.2, telephone, 7.3, 0.77, 3.95);
  house.inner.box(0.24, 0.05, 0.06, telephone, 7.3, 0.88, 3.95);
  const paper = indoorPicture(
    house.name,
    signTexture('7197', '#efe9d6', '#3a3a38', 128, 64, '700 40px Arial'),
  );
  house.inner.box(0.3, 0.01, 0.22, paper, 6.8, 0.77, 3.9);
}
