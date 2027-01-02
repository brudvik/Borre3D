/**
 * @file The two red telephone boxes below the chestnuts on Torget (HORTEN-645), and one like them in Selvikveien
 * (FALKENSTEN-203).
 *
 * They are from a colour photo of the market from 1966. The place is worked out from it, and the insides are assumed.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { startHouse } from './drawn-house.js';

/** Thin glass that one sees through, without an imagined room behind it. */
export const PLAIN_PANE = paint('#cfdde0', {
  roughness: 0.08,
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
});

/** The board above the doors. */
const phoneSign = () =>
  standardMaterial({
    roughness: 0.5,
    map: canvasTexture(256, 48, (c, w, h) => {
      c.fillStyle = '#a3222a';
      c.fillRect(0, 0, 256, 48);
      c.fillStyle = '#f1ece0';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 32px Arial,sans-serif';
      c.fillText('TELEFON', w / 2, h / 2 + 2);
    }),
  });

/**
 * The telephone on the back wall: a grey case with a dial, the receiver, and a shelf with two directories.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - the middle of the box
 * @param {number} back - Z of the back wall
 */
function hangCoinPhone(build, X, back) {
  const grey = paint('#5d6466', { roughness: 0.4 });
  const black = paint('#161616', { roughness: 0.35 });
  const pale = paint('#d9d6cb', { roughness: 0.5 });
  build.box(0.27, 0.42, 0.15, grey, X, 1.2, back + 0.1);
  build.add(
    new THREE.CylinderGeometry(0.08, 0.08, 0.02, 20).rotateX(Math.PI / 2),
    pale,
    X,
    1.42,
    back + 0.185,
  );
  build.add(
    new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14).rotateX(Math.PI / 2),
    black,
    X,
    1.42,
    back + 0.19,
  );
  build.box(0.1, 0.05, 0.03, pale, X, 1.24, back + 0.18);
  build.box(0.045, 0.24, 0.05, black, X - 0.18, 1.3, back + 0.12);
  for (const high of [1.28, 1.5]) build.box(0.06, 0.07, 0.09, black, X - 0.18, high, back + 0.14);
  build.box(0.62, 0.03, 0.24, paint('#8a6a45', { kind: 1 }), X, 1.02, back + 0.16);
  build.box(0.2, 0.05, 0.19, paint('#c9a63d'), X + 0.17, 1.05, back + 0.16);
  build.box(0.2, 0.04, 0.19, paint('#b9b5aa'), X + 0.17, 1.1, back + 0.16);
}

/** Builds the boxes on Torget and the one in Selvikveien. */
export function buildPhoneBoxes() {
  standPhoneBoxes('HORTEN-645', [-1, 1]);
  standPhoneBoxes('FALKENSTEN-203', [0]);
}

/**
 * Builds boxes side by side: a red frame, glass in three sides, and a pale roof.
 *
 * @param {string} id - number of the house
 * @param {number[]} places - for each box: -1 or 1 for one of two, and 0 for a single one
 */
function standPhoneBoxes(id, places) {
  const { build, length, width, eaves, deep } = startHouse(id);
  const red = paint('#a3222a', { roughness: 0.4 });
  const [a, b] = [length / 2, width / 2];
  const post = 0.07;
  build.box(length + 0.1, deep + 0.08, width + 0.1, paint('#9a978e', { kind: 5 }), 0, -deep, 0);
  build.box(length + 0.1, deep - 0.1, 0.4, paint('#8d8a82', { kind: 5 }), 0, -deep, b + 0.24);
  build.box(length + 0.12, 0.09, width + 0.12, paint('#d5d1c4'), 0, eaves, 0);
  build.box(length, 0.24, width, red, 0, eaves - 0.24, 0);
  build.box(length, eaves - 0.3, 0.05, red, 0, 0.08, -b + 0.025);
  build.box(length - 0.1, 0.02, width - 0.1, paint('#e9e5d8'), 0, eaves - 0.26, 0);
  for (const X of (places.length > 1 ? [-a, 0, a] : [-a, a]).map((at) => at - (Math.sign(at) * post) / 2)) {
    build.box(post, eaves - 0.3, post, red, X, 0.08, b - post / 2);
    build.box(post, eaves - 0.3, post, red, X, 0.08, -b + post / 2);
    // the sides: a panel below and glass above
    build.box(0.04, 0.6, width - 0.1, red, X, 0.08, 0);
    build.box(0.012, eaves - 0.95, width - 2 * post, PLAIN_PANE, X, 0.68, 0);
    build.box(0.045, 0.05, width - 0.1, red, X, 1.35, 0);
  }
  for (const middle of places.map((side) => (side * a) / 2)) {
    const wide = length / places.length - post * 1.5;
    build.add(new THREE.PlaneGeometry(wide, 0.17), phoneSign(), middle, eaves - 0.12, b + 0.006);
    // the door: a frame, a panel below and three panes
    for (const side of [-1, 1])
      build.box(0.07, eaves - 0.34, 0.045, red, middle + side * (wide / 2 - 0.035), 0.09, b - 0.03);
    for (const [low, high] of [
      [0.09, 0.5],
      [1.02, 0.05],
      [1.5, 0.05],
      [eaves - 0.34, 0.09],
    ])
      build.box(wide, high, 0.045, red, middle, low, b - 0.03);
    build.box(wide - 0.14, eaves - 0.9, 0.012, PLAIN_PANE, middle, 0.58, b - 0.03);
    build.box(
      0.03,
      0.22,
      0.05,
      paint('#c9cbc9', { metalness: 0.6, roughness: 0.3 }),
      middle + wide / 2 - 0.04,
      1,
      b + 0.02,
    );
    hangCoinPhone(build, middle, -b + 0.05);
  }
  build.obstruct(0, 0, a + 0.1, b + 0.1);
}
