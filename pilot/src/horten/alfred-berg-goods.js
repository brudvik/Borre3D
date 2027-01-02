/**
 * @file What one can buy in the shop of Alfred Berg (HORTEN-033): the cold counter with cheese and cured meat, the
 * windows with delicacies, and juice from their own factory. The goods are told of in Borreminne 1998/99, pp. 115–120,
 * and where they stood is assumed.
 */
import { indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { fillShelf } from '../crossroads/grocery-goods.js';
import { raiseWallShelves } from '../crossroads/shop-shelves.js';
import { standHere } from '../indoors/furniture.js';

/** The room: its edges along and across the house, where the cut corner begins, and its height, in metres. */
export const BERG_ROOM = { X0: -7.98, X1: 0.3, Z0: -3.8, Z1: 4.58, cutX: -5.85, cutZ: 2.45, high: 3.02 };

/**
 * A small card with a word, as on a price tag.
 *
 * @param {Object} house - from createOpenHouse
 * @param {string} text - what it says
 */
const bergCard = (house, text) =>
  indoorPicture(
    house.name,
    canvasTexture(256, 96, (c, w, h) => {
      c.fillStyle = '#f2edda';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#7a221c';
      c.font = 'italic 700 40px Georgia,serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, w / 2, h / 2, w - 20);
    }),
  );

/**
 * The cold counter with its sloping glass, full of cheese and cured meat, and what hangs above it.
 *
 * @param {Object} house - from createOpenHouse
 */
export function standColdCounter(house) {
  const { X1 } = BERG_ROOM;
  const { box, add, block } = standHere(house, -1.15, 1.2, -Math.PI / 2);
  const white = house.paint('#edece4', { roughness: 0.25 });
  const steel = house.paint('#b7bbbc', { metalness: 0.7, roughness: 0.3 });
  const glass = house.paint('#dcebea', {
    transparent: true,
    opacity: 0.16,
    roughness: 0.05,
    depthWrite: false,
  });
  box(3.3, 0.72, 0.72, white, 0, 0, 0);
  box(3.3, 0.12, 0.02, steel, 0, 0.1, 0.37);
  box(3.3, 0.03, 0.72, steel, 0, 0.72, 0);
  box(3.3, 0.03, 0.34, steel, 0, 1.22, -0.19);
  box(3.3, 0.5, 0.03, white, 0, 0.73, -0.35);
  for (const u of [-1.64, 1.64]) box(0.02, 0.48, 0.68, glass, u, 0.74, 0);
  const pane = new THREE.BoxGeometry(3.26, 0.6, 0.008).rotateX(-0.62);
  add(pane, glass, 0, 0.99, 0.18);
  block(1.65, 0.55, 0, 0);
  // a whole Swiss cheese with a wedge cut out, and smaller ones
  const swiss = house.paint('#dfbe5c', { roughness: 0.5 });
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.15, 30, 1, false, 0.5, 5.3), swiss, -1.25, 0.83, 0);
  for (const turn of [0.5, 5.8]) {
    const side = new THREE.PlaneGeometry(0.24, 0.15).translate(0.12, 0, 0).rotateY(turn - Math.PI / 2);
    add(side, house.paint('#ecd58a', { side: 2 }), -1.25, 0.83, 0);
  }
  for (const [u, radius, colour] of [
    [-0.82, 0.13, '#a8342a'],
    [-0.52, 0.12, '#b5793a'],
    [-0.24, 0.1, '#e9dfbf'],
  ])
    add(
      new THREE.CylinderGeometry(radius, radius, 0.11, 22),
      house.paint(colour, { roughness: 0.4 }),
      u,
      0.805,
      0.02,
    );
  // slices of ham and sausage on white dishes
  for (const [i, colour] of ['#b9564a', '#8e3b30', '#c98070', '#7a2c26', '#d8a08c'].entries()) {
    const u = 0.1 + i * 0.32;
    add(new THREE.CylinderGeometry(0.15, 0.11, 0.025, 22), white, u, 0.765, 0.03);
    for (let k = 0; k < 7; k++) {
      const slice = new THREE.CylinderGeometry(0.05, 0.05, 0.008, 14).rotateX(0.3).rotateY(k);
      const meat = house.paint(colour, { roughness: 0.4 });
      add(slice, meat, u + Math.cos(k * 0.9) * 0.075, 0.79 + k * 0.003, 0.03 + Math.sin(k * 0.9) * 0.075);
    }
  }
  // hams and sausages on a rail
  box(3.2, 0.025, 0.025, steel, 0, 2.5, -0.3);
  for (const u of [-1.5, 0, 1.5]) box(0.02, BERG_ROOM.high - 2.5, 0.02, steel, u, 2.5, -0.3);
  const ham = new THREE.SphereGeometry(0.13, 14, 12);
  for (let i = 0; i < 13; i++) {
    const u = -1.44 + i * 0.24;
    const string = house.paint('#cbb994');
    box(0.006, 0.12, 0.006, string, u, 2.39, -0.3);
    if (i % 3 == 0) {
      add(ham.clone().scale(0.85, 1.75, 0.6), house.paint('#8a4a30', { roughness: 0.45 }), u, 2.17, -0.3);
      box(0.03, 0.1, 0.03, house.paint('#e0d6bd'), u, 2.34, -0.3);
    } else
      for (const e of [-0.045, 0.045])
        add(
          new THREE.CylinderGeometry(0.032, 0.032, 0.42 + (i % 2) * 0.1, 10),
          house.paint(i % 2 ? '#6e2a20' : '#94473a', { roughness: 0.4 }),
          u + e,
          2.15,
          -0.3,
        );
  }
  const levels = [0.14, 0.52, 0.9, 1.26, 1.62, 1.98];
  raiseWallShelves(house, [X1 - 0.07, 1.2, -Math.PI / 2], 5.6, { seed: 17, levels });
}

/**
 * Ledges inside the windows with goods, and the well known window with delicacies, each with its card.
 *
 * @param {Object} house - from createOpenHouse
 */
export function fillBergWindows(house) {
  const { X0, Z1 } = BERG_ROOM;
  const wood = house.paint('#d8d2bf');
  for (const [i, [X, Z, turn, long]] of [
    [-4.1, Z1 - 0.3, Math.PI, 2.3],
    [-1.2, Z1 - 0.3, Math.PI, 2.3],
    [X0 + 0.3, 1.25, Math.PI / 2, 1.5],
    [X0 + 0.3, -2.78, Math.PI / 2, 1.4],
  ].entries()) {
    const thing = standHere(house, X, Z, turn);
    thing.box(long, 0.44, 0.56, wood, 0, 0, 0);
    thing.block(long / 2, 0.45, 0, 0);
    if (i) {
      fillShelf(thing, house.name, {
        from: -long / 2 + 0.05,
        to: long / 2 - 0.05,
        y: 0.44,
        v: -0.05,
        high: 0.34,
        seed: 3 + i * 4,
      });
      continue;
    }
    for (const [k, word] of ['Snegler', 'Maur i sjokolade', 'Blekksprut', 'Gåselever'].entries()) {
      const u = -0.84 + k * 0.56;
      const colour = ['#3e5a3c', '#5a2f1c', '#2c4a66', '#7a6226'][k];
      for (let n = 0; n < 6; n++) {
        const [row, place] = n < 3 ? [0, n - 1] : n < 5 ? [1, n - 3.5] : [2, 0];
        const tin = new THREE.CylinderGeometry(0.055, 0.055, 0.075, 16);
        thing.add(tin, house.paint(colour, { roughness: 0.3 }), u + place * 0.12, 0.48 + row * 0.078, -0.06);
      }
      const card = new THREE.PlaneGeometry(0.3, 0.11).rotateX(-0.3);
      thing.add(card, bergCard(house, word), u, 0.5, 0.17);
    }
  }
}

/**
 * In the middle of the floor: crates with juice from their own factory, and baskets with fruit.
 *
 * @param {Object} house - from createOpenHouse
 */
export function standBergJuice(house) {
  const { box, add, block } = standHere(house, -4.3, 1.5, 0.12);
  const wood = house.paint('#a98a5c', { roughness: 0.7 });
  for (const [u, y, v] of [
    [-0.3, 0, 0],
    [0.3, 0, 0],
    [0, 0.34, 0],
  ]) {
    box(0.56, 0.03, 0.4, wood, u, y, v);
    for (const e of [-1, 1]) {
      box(0.56, 0.2, 0.02, wood, u, y + 0.03, v + e * 0.19);
      box(0.02, 0.24, 0.4, wood, u + e * 0.27, y + 0.03, v);
    }
    for (let i = 0; i < 12; i++) {
      const [a, b] = [u - 0.19 + (i % 4) * 0.127, v - 0.12 + Math.floor(i / 4) * 0.12];
      const juice = house.paint(['#5e1626', '#8f2a24', '#3c1a36'][(i + Math.round(y * 9)) % 3], {
        roughness: 0.15,
      });
      add(new THREE.CylinderGeometry(0.038, 0.038, 0.2, 12), juice, a, y + 0.135, b);
      add(new THREE.CylinderGeometry(0.014, 0.03, 0.09, 10), juice, a, y + 0.28, b);
      add(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 10), house.paint('#d9c27a'), a, y + 0.333, b);
    }
  }
  add(new THREE.PlaneGeometry(0.44, 0.16), bergCard(house, 'Egen saft'), 0, 0.47, 0.215);
  block(0.6, 0.25, 0, 0);
}
