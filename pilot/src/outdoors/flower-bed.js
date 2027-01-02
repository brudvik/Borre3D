/**
 * @file A bed of flowers that stands by a house, with each flower drawn.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';

/**
 * Flowers in a bed: tulips and pansies between green leaves.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} bed - from and to along the front, the height of the soil, and the front and back edge
 * @param {number} seed - of the random numbers
 * @param {number} [perMetre] - flowers on a square metre
 */
export function plantFlowerBed(build, [from, to, low, front, back], seed, perMetre = 70) {
  const random = createRandom(seed);
  const colours = ['#c23b32', '#e8dfc8', '#d9a93c', '#b75b8a', '#7d4f93'].map((colour) => paint(colour));
  const leaves = ['#4c6a35', '#5c7d40'].map((colour) => paint(colour, { side: 2 }));
  build.box(to - from, 0.14, back - front, paint('#4b3a2b'), (from + to) / 2, low - 0.12, (front + back) / 2);
  const count = Math.round((to - from) * (back - front) * perMetre);
  for (let i = 0; i < count; i++) {
    const [X, Z] = [from + random() * (to - from), front + 0.04 + random() * (back - front - 0.08)];
    const high = 0.09 + random() * 0.11;
    const turn = random() * 3;
    for (let k = 0; k < 4; k++) {
      const [a, lean] = [turn + k * 1.6, 0.05 + random() * 0.04];
      const [dx, dz] = [Math.cos(a), Math.sin(a)];
      build.face(
        leaves[k % 2],
        [X - dz * 0.014, low, Z + dx * 0.014],
        [X + dz * 0.014, low, Z - dx * 0.014],
        [X + dx * lean, low + high * 0.85, Z + dz * lean],
      );
    }
    const blossom = new THREE.ConeGeometry(0.026 + random() * 0.012, 0.05, 5).rotateX(Math.PI);
    build.add(blossom, colours[Math.floor(random() * 5)], X, low + high, Z);
  }
}
