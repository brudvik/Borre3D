/**
 * @file What else stood on the floor of Sande mølle: the old mill stone that leaned on the wall, sacks, the scale, and
 * the small French apparatus like a bell that showed how moist the corn was.
 *
 * These are in Gjengangeren, 18 September 1953. Where they stood is assumed, and so are the barrow and the desk.
 */
import { placeTable } from '../indoors/furniture.js';
import { stackSacks, standSacks } from './mill-sacks.js';

/** The ring of a mill stone: radius of the stone and of its eye, and how thick it is. */
const OLD_STONE = { radius: 0.72, eye: 0.13, thick: 0.28 };

/**
 * The stone of 1200 kilos, leaning on the west wall, with the furrows towards the room.
 *
 * @param {Object} house - from createOpenHouse
 */
function leanMillStone(house) {
  const { radius, eye, thick } = OLD_STONE;
  const shape = new THREE.Shape().absarc(0, 0, radius, 0, Math.PI * 2);
  shape.holes.push(new THREE.Path().absarc(0, 0, eye, 0, Math.PI * 2, true));
  const ring = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 36 });
  const [X, Z, lean] = [-6.62, -2.95, 0.16];
  ring.rotateY(Math.PI / 2);
  house.inner.add(ring, house.paint('#9c968a', { kind: 4, side: 2 }), X, radius + 0.03, Z, 0, 0, lean);
  const groove = house.paint('#6f6a61');
  for (let i = 0; i < 14; i++) {
    const turn = (i * Math.PI * 2) / 14;
    const line = new THREE.BoxGeometry(0.006, radius * 0.72, 0.022).translate(
      thick + 0.002,
      radius * 0.58,
      0.05,
    );
    house.inner.add(line.rotateX(turn), groove, X, radius + 0.03, Z, 0, 0, lean);
  }
  house.block(X + 0.15, Z, 0.45, 0.85);
}

/**
 * A scale for sacks: a platform on the floor, a post, and a beam with a weight.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
function placeSackScale({ inner, paint, block }, X, Z) {
  const [wood, iron] = [paint('#8a6f48', { kind: 1 }), paint('#3c3d3c', { roughness: 0.5, metalness: 0.4 })];
  const brass = paint('#b08f45', { roughness: 0.35, metalness: 0.5 });
  inner.box(0.75, 0.16, 0.95, wood, X, 0.02, Z);
  inner.box(0.79, 0.04, 0.99, iron, X, 0.12, Z);
  inner.box(0.14, 1.05, 0.14, wood, X, 0.05, Z + 0.58);
  inner.box(0.8, 0.05, 0.03, brass, X - 0.1, 1.14, Z + 0.58);
  inner.box(0.07, 0.11, 0.06, iron, X - 0.28, 1.11, Z + 0.58);
  inner.box(0.016, 0.22, 0.016, iron, X - 0.48, 0.93, Z + 0.58);
  inner.add(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16), iron, X - 0.48, 0.93, Z + 0.58);
  block(X, Z + 0.1, 0.55, 0.75);
}

/**
 * The desk by the window, with the apparatus for moisture, a letter scale, a bowl of corn and the book.
 *
 * @param {Object} house - from createOpenHouse
 */
function setMillerDesk(house) {
  const { inner, paint } = house;
  const [X, Z, top] = [6.55, 2.2, 0.82];
  placeTable(house, X, Z, Math.PI / 2, [1.7, 0.7, top], { colour: '#7c6343' });
  const copper = paint('#a8683f', { roughness: 0.35, metalness: 0.5 });
  const iron = paint('#33332f');
  const bell = new THREE.LatheGeometry(
    [
      [0.1, 0],
      [0.095, 0.05],
      [0.07, 0.14],
      [0.05, 0.2],
      [0.015, 0.235],
      [0.012, 0.3],
      [0, 0.3],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    20,
  );
  inner.add(bell, copper, X, top + 0.12, Z - 0.5);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    inner.box(0.012, 0.13, 0.012, iron, X + 0.09 * Math.cos(a), top, Z - 0.5 + 0.09 * Math.sin(a));
  }
  // the small flame below it
  inner.add(new THREE.CylinderGeometry(0.03, 0.035, 0.05, 12), iron, X, top + 0.025, Z - 0.5);
  inner.add(
    new THREE.ConeGeometry(0.012, 0.045, 8),
    paint('#ffb347', { emissive: '#ff9a2e' }),
    X,
    top + 0.075,
    Z - 0.5,
  );
  inner.box(0.2, 0.03, 0.12, iron, X, top, Z - 0.1);
  inner.box(0.016, 0.24, 0.016, copper, X, top, Z - 0.1);
  inner.box(0.01, 0.01, 0.3, copper, X, top + 0.24, Z - 0.1);
  for (const e of [-1, 1])
    inner.add(new THREE.CylinderGeometry(0.055, 0.04, 0.015, 16), copper, X, top + 0.1, Z - 0.1 + e * 0.14);
  inner.add(new THREE.CylinderGeometry(0.1, 0.06, 0.06, 18), paint('#c7b48b'), X - 0.1, top + 0.03, Z + 0.22);
  inner.box(0.26, 0.02, 0.38, paint('#e8e1cd'), X - 0.08, top, Z + 0.56);
  house.block(X, Z, 0.5, 0.95);
}

/**
 * A barrow with two wheels for sacks.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its foot
 */
function leaveSackBarrow({ inner, paint, block }, X, Z) {
  const [wood, iron] = [paint('#7f6a4a', { kind: 1 }), paint('#393a39')];
  const lean = 0.35;
  for (const e of [-1, 1]) {
    inner.box(0.05, 1.35, 0.06, wood, X + e * 0.2, 0.1, Z - 0.24, -lean);
    inner.add(
      new THREE.CylinderGeometry(0.12, 0.12, 0.05, 20).rotateZ(Math.PI / 2),
      iron,
      X + e * 0.27,
      0.12,
      Z,
    );
  }
  for (const v of [0.3, 0.65, 1]) inner.box(0.42, 0.06, 0.03, wood, X, 0.1 + v, Z - v * 0.36, -lean);
  inner.box(0.4, 0.02, 0.2, iron, X, 0.03, Z + 0.1);
  block(X, Z - 0.2, 0.35, 0.4);
}

/**
 * Lays out what stood on the floor.
 *
 * @param {Object} house - from createOpenHouse
 */
export function layMillThings(house) {
  leanMillStone(house);
  placeSackScale(house, -1.3, 3.2);
  setMillerDesk(house);
  leaveSackBarrow(house, -4.3, 3.1);
  stackSacks(house, [2.4, 5.35, 0], { along: 5, layers: 4, cloth: 'flour', seed: 31 });
  stackSacks(house, [5.3, 5.35, 0], { along: 4, layers: 6, cloth: 'jute', seed: 47 });
  stackSacks(house, [5.3, 4.2, 0], { along: 3, layers: 3, cloth: 'flour', seed: 58 });
  standSacks(
    house,
    [
      [-3.4, -3.35, 0],
      [-1.1, -3.35, 0],
      [0.1, 2.9, 0],
      [0.62, 3.05, 0],
      [-0.1, 3.45, 0],
    ],
    'jute',
  );
}
