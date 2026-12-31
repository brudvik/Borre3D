/**
 * @file The bed at the stone for Ole Rasmussen Apeness, as Torolf Hoff photographed it on the day it was unveiled.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';

/** What grows in the bed: earth, juniper, leaves, and pansies in two colours with a dark eye. */
const BED_PAINTS = {
  earth: ['#43342a', {}],
  juniper: ['#3c5240', { side: 2 }],
  leaf: ['#4d7038', { side: 2 }],
  pale: ['#f1eee2', { side: 2 }],
  dark: ['#4a3566', { side: 2 }],
};

/** The paints of a bed, by name. */
export const bedPaint = (name) => paint(...BED_PAINTS[name]);

/**
 * One plant with five leaves and three flowers, all in the same colour.
 *
 * @param {Object} build - builder of the monument
 * @param {Function} random - from createRandom
 * @param {number[]} spot - X, height of the earth, and Z
 * @param {number} turn - which way it looks, in radians
 */
export function plantPansy(build, random, [X, Y, Z], turn) {
  for (let k = 0; k < 5; k++) {
    const leaf = new THREE.CircleGeometry(0.035, 5).rotateX(-1.1).translate(0, 0.05, 0.045);
    build.add(leaf.rotateY(k * 1.26 + turn), bedPaint('leaf'), X, Y + 0.03, Z);
  }
  const colour = random() < 0.72 ? 'pale' : 'dark';
  for (let k = 0; k < 3; k++) {
    const [aside, ahead, high] = [random() * 0.1 - 0.05, random() * 0.1 - 0.05, 0.13 + random() * 0.05];
    const flower = new THREE.CircleGeometry(0.031, 7).rotateX(-0.75).rotateY(turn + random() - 0.5);
    build.add(flower, bedPaint(colour), X + aside, Y + high, Z + ahead);
  }
}

/**
 * The round bed at the foot, with juniper at the sides and pansies in front.
 *
 * @param {Object} build - builder of the monument
 * @param {Function} level - the height of the ground at X and Z
 */
export function plantPansies(build, level) {
  const random = createRandom(1958);
  const radius = 1.45;
  const dome = new THREE.RingGeometry(0.05, radius, 30, 9).rotateX(-Math.PI / 2);
  const points = dome.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const [X, Z] = [points.getX(i), points.getZ(i)];
    const out = Math.hypot(X, Z) / radius;
    // the edge goes down into the ground
    points.setY(i, level(X, Z) + (out > 0.99 ? -0.2 : 0.09 - out * out * 0.075));
  }
  dome.computeVertexNormals();
  build.add(dome, bedPaint('earth'), 0, 0, 0);
  for (const [X, Z, size] of [
    [-0.72, 0.12, 1],
    [-0.6, -0.42, 0.9],
    [0.7, 0.08, 0.95],
    [0.62, -0.45, 1.05],
    [0.02, -0.62, 0.9],
  ])
    for (let i = 0; i < 46; i++) {
      // twigs that reach outwards and up from the middle of the bush
      const [turn, rise, long] = [random() * 6.28, 0.25 + random() * 0.95, (0.2 + random() * 0.17) * size];
      const twig = new THREE.ConeGeometry(0.035 * size, long, 5).translate(0, long / 2, 0);
      twig
        .rotateX(Math.PI / 2 - rise)
        .translate(0, 0.05 * random(), 0.05)
        .rotateY(turn);
      build.add(twig, bedPaint('juniper'), X, level(X, Z) + 0.05, Z);
    }
  for (let i = 0; i < 170; i++) {
    const [turn, out] = [random() * 6.28, 0.62 + random() * 0.66];
    const [X, Z] = [Math.sin(turn) * out, Math.cos(turn) * out];
    if (Z < -0.25 || (Math.abs(X) < 0.35 && Z < 0.55)) continue;
    plantPansy(build, random, [X, level(X, Z), Z], turn);
  }
}
