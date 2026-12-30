/**
 * @file The figures in the park at Semb: two pairs of children by the stairs, the sphinxes on the lawn, the child in
 * the fountain and the women on pedestals by the box garden. Faces and small folds are left out.
 */
import { carveHere } from './stone-figures.js';

/**
 * A child who stands and bends its head over a smaller one, who kneels with a bunch of grapes.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} stone - what it is carved in
 * @param {number[]} place - X, Y and Z of its foot
 * @param {number} turn - radians; without a turn the standing child looks along +Z
 * @param {number} side - 1 or -1: which way the small one looks
 */
export function carveChildren(build, stone, place, turn, side) {
  const { ball, limb, box } = carveHere(build, stone, place, turn);
  box(0.5, 0.08, 0.66, 0, 0, 0.1);
  // the one who stands
  for (const e of [-1, 1]) {
    limb([e * 0.075, 0.08, -0.08], [e * 0.07, 0.36, -0.08], 0.042, 0.055);
    limb([e * 0.07, 0.36, -0.08], [e * 0.065, 0.6, -0.1], 0.058, 0.085);
    ball([e * 0.075, 0.11, -0.03], [0.045, 0.035, 0.09]);
    ball([e * 0.06, 0.63, -0.14], [0.085, 0.09, 0.085]);
    limb([e * 0.15, 0.98, -0.08], [e * 0.15, 0.78, 0.04], 0.042, 0.036);
    limb([e * 0.15, 0.78, 0.04], [e * 0.06, 0.8, 0.22], 0.038, 0.03);
  }
  ball([0, 0.72, -0.09], [0.125, 0.16, 0.1]);
  ball([0, 0.9, -0.08], [0.15, 0.17, 0.1], 0.08);
  limb([0, 1.02, -0.06], [0, 1.13, 0], 0.05);
  ball([0, 1.2, 0.03], [0.105, 0.125, 0.115], 0.3);
  ball([0, 1.235, 0.005], [0.12, 0.11, 0.125], 0.3);
  // the one who kneels, and looks up
  ball([0, 0.36, 0.3], [0.115, 0.18, 0.1], -0.1);
  ball([0, 0.2, 0.32], [0.13, 0.11, 0.12]);
  ball([0, 0.63, 0.29], [0.1, 0.115, 0.105], -0.4);
  ball([0, 0.65, 0.315], [0.112, 0.1, 0.105], -0.4);
  limb([side * 0.08, 0.2, 0.3], [side * 0.2, 0.3, 0.16], 0.06, 0.05);
  limb([side * 0.2, 0.3, 0.16], [side * 0.2, 0.1, 0.12], 0.045, 0.035);
  limb([-side * 0.09, 0.14, 0.32], [-side * 0.1, 0.12, 0.08], 0.06, 0.05);
  for (const e of [-1, 1]) limb([e * 0.12, 0.47, 0.29], [e * 0.1, 0.36, 0.13], 0.036, 0.03);
  for (let i = 0; i < 16; i++) {
    const [angle, high] = [i * 2.4, i / 16];
    const wide = 0.085 * Math.sin(Math.PI * (0.2 + high * 0.7));
    ball([Math.cos(angle) * wide, 0.24 + high * 0.24, 0.14 + Math.sin(angle) * wide], [0.034, 0.034, 0.034]);
  }
}

/**
 * A sphinx that lies on its plinth.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} stone - what it is carved in
 * @param {number[]} place - X, Y and Z of its foot
 * @param {number} turn - radians; without a turn it looks along +Z
 */
export function carveSphinx(build, stone, place, turn) {
  const { ball, limb, box } = carveHere(build, stone, place, turn);
  box(0.62, 0.16, 1.62, 0, 0, 0);
  box(0.54, 0.08, 1.54, 0, 0.16, 0);
  ball([0, 0.46, -0.16], [0.21, 0.2, 0.52]);
  ball([0, 0.46, -0.5], [0.25, 0.23, 0.25]);
  ball([0, 0.54, 0.24], [0.2, 0.26, 0.2]);
  for (const e of [-1, 1]) {
    ball([e * 0.2, 0.38, -0.45], [0.1, 0.17, 0.24]);
    limb([e * 0.22, 0.29, -0.42], [e * 0.23, 0.28, -0.12], 0.06, 0.05);
    limb([e * 0.14, 0.34, 0.2], [e * 0.14, 0.3, 0.66], 0.075, 0.06);
    ball([e * 0.14, 0.29, 0.69], [0.07, 0.05, 0.09]);
    // the cloth that hangs down beside the face
    limb([e * 0.12, 0.62, 0.27], [e * 0.1, 0.94, 0.2], 0.075, 0.07);
  }
  limb([0, 0.6, 0.22], [0, 0.82, 0.25], 0.1, 0.075);
  ball([0, 0.93, 0.27], [0.095, 0.13, 0.11]);
  ball([0, 0.97, 0.21], [0.15, 0.14, 0.13]);
  ball([0, 0.8, 0.12], [0.14, 0.24, 0.07], 0.25);
}

/**
 * The child who sits in the fountain with a fish in its arms.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} stone - what it is carved in
 * @param {number[]} place - X, Y and Z of its foot
 * @param {number} turn - radians; without a turn it looks along +Z
 */
export function carveFountainChild(build, stone, place, turn) {
  const { ball, limb } = carveHere(build, stone, place, turn);
  ball([0, 0.06, 0], [0.24, 0.08, 0.22]);
  ball([0, 0.2, -0.02], [0.13, 0.12, 0.12]);
  ball([0, 0.34, -0.01], [0.115, 0.15, 0.1]);
  ball([0, 0.55, 0.01], [0.095, 0.105, 0.1]);
  ball([0, 0.58, -0.015], [0.105, 0.09, 0.105]);
  for (const e of [-1, 1]) {
    limb([e * 0.08, 0.17, 0.05], [e * 0.2, 0.24, 0.17], 0.06, 0.045);
    limb([e * 0.2, 0.24, 0.17], [e * 0.17, 0.08, 0.22], 0.042, 0.032);
    limb([e * 0.12, 0.42, 0], [e * 0.22, 0.3, 0.09], 0.036, 0.03);
    // the head and the tail of the fish
    ball([e * 0.24, 0.27, 0.06], [0.1, 0.075, 0.06], 0, e * 0.7);
    ball([e * 0.3, 0.38, 0.04], [0.045, 0.08, 0.035], 0, -e * 0.4);
  }
}

/**
 * A woman in a long robe, with one arm across her breast.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} stone - what it is carved in
 * @param {number[]} place - X, Y and Z of its foot
 * @param {number} turn - radians; without a turn it looks along +Z
 */
export function carveRobedWoman(build, stone, place, turn) {
  const { put, ball, limb, box } = carveHere(build, stone, place, turn);
  box(0.4, 0.07, 0.36, 0, 0, 0);
  const robe = [
    [0.17, 0],
    [0.165, 0.12],
    [0.14, 0.4],
    [0.145, 0.62],
    [0.105, 0.82],
    [0.13, 0.98],
    [0.12, 1.08],
    [0.045, 1.14],
    [0.042, 1.22],
  ];
  const outline = robe.map(([radius, high]) => new THREE.Vector2(radius, high));
  put(new THREE.LatheGeometry(outline, 18), 0, 0.07, 0);
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const [u, v] = [Math.cos(angle), Math.sin(angle)];
    limb([u * 0.17, 0.08, v * 0.17], [u * 0.125, 0.7, v * 0.125], 0.022, 0.014);
  }
  ball([0, 1.37, 0.01], [0.075, 0.1, 0.085]);
  ball([0, 1.4, -0.03], [0.085, 0.085, 0.085]);
  limb([-0.14, 1.1, 0], [-0.17, 0.86, 0.05], 0.036, 0.03);
  limb([-0.17, 0.86, 0.05], [0.02, 0.96, 0.13], 0.03, 0.024);
  limb([0.14, 1.1, 0], [0.17, 0.84, 0.01], 0.036, 0.03);
  limb([0.17, 0.84, 0.01], [0.15, 0.62, 0.08], 0.03, 0.024);
}
