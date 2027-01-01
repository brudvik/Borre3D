/**
 * @file Sacks of corn and flour, lying in stacks or standing in rows.
 */
import { createRandom } from '../core/random.js';

/** Jute, and the white cotton of the flour sacks. */
const SACK_CLOTH = { jute: ['#a08a62', '#94805b', '#ab966f'], flour: ['#d8d0bb', '#cdc4ae', '#dfd8c6'] };

/** How boxy a sack is: less is boxier. */
const SACK_POWER = 0.42;

/**
 * One sack as a shape, lying along X.
 *
 * @param {number[]} size - length, height and width
 */
function sackShape([long, high, wide]) {
  const shape = new THREE.SphereGeometry(1, 14, 10);
  const at = shape.attributes.position;
  const swell = (v) => Math.sign(v) * Math.abs(v) ** SACK_POWER;
  for (let i = 0; i < at.count; i++) {
    const [x, y, z] = [swell(at.getX(i)), swell(at.getY(i)), swell(at.getZ(i))];
    // pinched towards the seams at the ends
    const end = 1 - 0.55 * Math.abs(x) ** 8;
    at.setXYZ(i, (x * long) / 2, (y * end * high) / 2, (z * (0.94 + 0.06 * end) * wide) / 2);
  }
  shape.computeVertexNormals();
  return shape;
}

/** Radius of a standing sack at some heights, up to the string and the frill above it. */
const SACK_OUTLINE = [
  [0, 0],
  [0.19, 0],
  [0.235, 0.05],
  [0.25, 0.2],
  [0.245, 0.45],
  [0.235, 0.65],
  [0.2, 0.79],
  [0.12, 0.88],
  [0.045, 0.94],
  [0.07, 1],
  [0.1, 1.06],
];

/** A sack that stands on the floor, flatter one way than the other, and a little crooked. */
function standingSack() {
  const shape = new THREE.LatheGeometry(
    SACK_OUTLINE.map(([r, y]) => new THREE.Vector2(r, y)),
    16,
  );
  const at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)];
    const fold = 1 + 0.05 * Math.sin(Math.atan2(z, x) * 5 + y * 4);
    at.setXYZ(i, x * fold * 1.08 + 0.03 * y * y, y, z * fold * 0.82);
  }
  shape.computeVertexNormals();
  return shape;
}

/**
 * A stack of sacks that lie across each other.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} at - X and Z of its middle, and the height of the floor
 * @param {{along: number, layers: number, cloth: string, seed: number, turn: number}} stack - sacks side by side,
 *   layers, `jute` or `flour`, the number that makes it, and 1 when the sacks lie along Z
 */
export function stackSacks(house, [X, Z, floor], { along, layers, cloth, seed, turn = 0 }) {
  const random = createRandom(seed);
  const [long, high, wide] = [0.92, 0.25, 0.5];
  for (let layer = 0; layer < layers; layer++) {
    const count = Math.max(1, along - (layer > 2 ? layer - 2 : 0));
    for (let i = 0; i < count; i++) {
      const colours = SACK_CLOTH[cloth];
      const u = (i - (count - 1) / 2) * (wide + 0.02) + (random() - 0.5) * 0.06;
      const v = (random() - 0.5) * 0.1;
      const angle = (turn ? 0 : Math.PI / 2) + (random() - 0.5) * 0.12;
      const [x, z] = turn ? [X + v, Z + u] : [X + u, Z + v];
      const shape = sackShape([long, high * 1.08, wide]);
      house.inner.add(
        shape,
        house.paint(colours[Math.floor(random() * 3)], { roughness: 1 }),
        x,
        floor + high * (layer + 0.52),
        z,
        0,
        angle,
      );
    }
  }
  const half = [(along * (wide + 0.02)) / 2 + 0.15, long / 2 + 0.15];
  house.block(X, Z, turn ? half[1] : half[0], turn ? half[0] : half[1], floor);
}

/**
 * Sacks that stand in a row, tied at the top.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[][]} places - X, Z and the height of the floor of each
 * @param {string} cloth - `jute` or `flour`
 */
export function standSacks(house, places, cloth) {
  for (const [i, [X, Z, floor]] of places.entries()) {
    const look = house.paint(SACK_CLOTH[cloth][i % 3], { roughness: 1 });
    house.inner.add(standingSack(), look, X, floor, Z, 0, i * 1.9);
    house.inner.add(
      new THREE.CylinderGeometry(0.052, 0.052, 0.03, 10),
      house.paint('#6b5738'),
      X,
      floor + 0.93,
      Z,
    );
    house.block(X, Z, 0.3, 0.3, floor);
  }
}
