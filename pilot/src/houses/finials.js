/**
 * @file The spires on the tops of the gables of old houses in the Swiss style.
 */
import { FRONT_OVERHANG } from './wings.js';

/** The parts of a spire from below: how thick at the bottom and the top, in metres, and share of the height. */
const SPIRE_PARTS = [
  [0.07, 0.07, 0.4],
  [0.13, 0.13, 0.12],
  [0.08, 0.015, 0.48],
];

/**
 * Sets a spire on every gable of a house and its wings.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Array} wings - from house-parts.json
 * @param {number} height - how far a spire rises above the ridge, in metres
 */
export function addFinials(house, wings, height) {
  const { build, length, halfWidth, ridge, overhang, photoSide, boards } = house;
  const tops = [-1, 1].map((end) => [end * (length / 2 + overhang), ridge, 0]);
  for (const wing of wings) {
    const side = wing.back ? -photoSide : photoSide;
    const out = halfWidth + (wing.out ?? 0) + FRONT_OVERHANG;
    if (wing.shape != 'hip') tops.push([(side * (wing.from + wing.to)) / 2, wing.ridge, side * out]);
  }
  for (const [x, top, z] of tops) {
    let foot = top - 0.1;
    for (const [below, above, share] of SPIRE_PARTS) {
      const high = share * (height + 0.1);
      build.add(new THREE.CylinderGeometry(above, below, high, 8), boards, x, foot + high / 2, z);
      foot += high;
    }
  }
}
