/**
 * @file Fishing gear: crates, barrels, coils of rope, and nets in a heap or on a rail. It is imagined, after what was
 * common on the coast around 1960.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { DRIFTWOOD, UPRIGHT } from './harbour-quay.js';

/** Hemp rope. */
export const HEMP = paint('#8f8060', { side: 2 });

/** Fish crates, and the barrels. */
const [CRATE_WOOD, BARREL_WOOD] = [paint('#a58d64', { kind: 2 }), paint('#6f5638', { kind: 1 })];

/** Iron hoops and fittings. */
export const HOOP = paint('#4a443e');

/** Tarred nets in a heap, and the cork floats on them. */
const [NET_HEAP, CORK] = [paint('#4b3a2b', { kind: 4 }), paint('#b08a57')];

/** Hanging net: the thread is drawn, and the holes are open. */
const HANGING_NET = standardMaterial({
  map: canvasTexture(128, 128, (draw) => {
    draw.clearRect(0, 0, 128, 128);
    draw.strokeStyle = '#75624a';
    draw.lineWidth = 2.6;
    for (let i = -128; i <= 256; i += 32)
      for (const way of [-1, 1]) {
        draw.beginPath();
        draw.moveTo(i, way > 0 ? 0 : 128);
        draw.lineTo(i + 128, way > 0 ? 128 : 0);
        draw.stroke();
      }
  }),
  alphaTest: 0.04,
  transparent: true,
  side: 2,
});
HANGING_NET.map.wrapS = HANGING_NET.map.wrapT = THREE.RepeatWrapping;

/** Disorder that does not disturb the rest of the village. */
const mess = createRandom(1958);

/**
 * An open crate for fish.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} Y - height of the underside
 * @param {number} Z - to the side
 * @param {number} turn - direction in radians
 */
export function addCrate(build, X, Y, Z, turn) {
  const parts = [
    [0.78, 0.025, 0.46, 0, 0, 0],
    [0.78, 0.19, 0.02, 0, 0, 0.22],
    [0.78, 0.19, 0.02, 0, 0, -0.22],
    [0.025, 0.21, 0.46, 0.38, 0, 0],
    [0.025, 0.21, 0.46, -0.38, 0, 0],
  ];
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  for (const [w, h, d, x, y, z] of parts)
    build.box(w, h, d, CRATE_WOOD, X + cos * x + sin * z, Y + y, Z - sin * x + cos * z, 0, turn);
}

/**
 * A barrel of staves with hoops.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} Y - height of the underside
 * @param {number} Z - to the side
 */
export function addBarrel(build, X, Y, Z) {
  const profile = [
    [0, 0],
    [0.23, 0],
    [0.28, 0.2],
    [0.295, 0.4],
    [0.28, 0.62],
    [0.23, 0.82],
    [0.21, 0.79],
    [0, 0.79],
  ].map(([radius, height]) => new THREE.Vector2(radius, height));
  build.add(new THREE.LatheGeometry(profile, 14), BARREL_WOOD, X, Y, Z);
  for (const [height, radius] of [
    [0.1, 0.262],
    [0.27, 0.292],
    [0.55, 0.292],
    [0.73, 0.258],
  ])
    build.add(new THREE.CylinderGeometry(radius, radius, 0.035, 14, 1, true), HOOP, X, Y + height, Z);
}

/**
 * A coil of rope.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} Y - height of the underside
 * @param {number} Z - to the side
 * @param {number} size - radius in metres
 */
export function addCoil(build, X, Y, Z, size) {
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.TorusGeometry(size - (i % 2) * 0.03, 0.022, 5, 18);
    build.add(ring, HEMP, X + (mess() - 0.5) * 0.03, Y + 0.02 + i * 0.036, Z, Math.PI / 2);
  }
}

/**
 * A heap of nets with cork floats.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} Y - height of the underside
 * @param {number} Z - to the side
 * @param {number} size - radius in metres
 */
export function addNetHeap(build, X, Y, Z, size) {
  const heap = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const { position } = heap.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const fold =
      1 + 0.13 * Math.sin(x * 7 + z * 3) + 0.09 * Math.sin(z * 11 - x * 4) + 0.05 * Math.sin(x * 19);
    position.setXYZ(i, x * size * fold, y * size * 0.42 * fold, z * size * 0.8 * fold);
  }
  heap.computeVertexNormals();
  build.add(heap, NET_HEAP, X, Y - 0.02, Z);
  for (let i = 0; i < 22; i++) {
    const [turn, out] = [mess() * 6.28, Math.sqrt(mess()) * 0.85];
    const [x, z] = [Math.cos(turn) * out, Math.sin(turn) * out];
    const up = Math.sqrt(1 - out * out) * size * 0.42;
    build.add(
      new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8),
      CORK,
      X + x * size,
      Y + up + 0.03,
      Z + z * size * 0.8,
      mess() * 3,
      0,
      mess() * 3,
    );
  }
}

/**
 * Nets that dry over a rail between two posts.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} Y - height of the underside
 * @param {number} Z - to the side
 * @param {number} long - length in metres
 */
export function addNetRack(build, X, Y, Z, long) {
  for (const e of [-1, 0, 1]) build.box(0.09, 1.85, 0.09, UPRIGHT, X + (e * long) / 2, Y, Z);
  build.box(long + 0.4, 0.08, 0.08, DRIFTWOOD, X, Y + 1.8, Z);
  for (const side of [-1, 1]) {
    const net = new THREE.PlaneGeometry(long - 0.2, 1.5, 24, 6);
    const { position, uv } = net.attributes;
    for (let i = 0; i < position.count; i++) {
      const [x, down] = [position.getX(i), 0.75 - position.getY(i)];
      uv.setXY(i, x * 3.2, position.getY(i) * 3.2);
      // folds, and a lower edge that is not even
      const low = down * (0.86 + 0.14 * Math.sin(x * 2.3 + side));
      position.setXYZ(i, x, 0.75 - low, side * (0.05 + low * 0.1) + 0.05 * Math.sin(x * 9 + side) * low);
    }
    net.computeVertexNormals();
    build.add(net, HANGING_NET, X, Y + 1.13, Z);
  }
  for (let x = -long / 2 + 0.2; x < long / 2; x += 0.33)
    build.add(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 8), CORK, X + x, Y + 1.9, Z, 0, 0, Math.PI / 2);
}
