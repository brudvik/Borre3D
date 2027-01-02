/**
 * @file The spires on the tops of the gables of old houses in the Swiss style, and the open woodwork below them.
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

/** One gable: a place from metres to the side and up, half the width, the heights of ridge and eaves, the turn. */
const GABLE_STRUTS = [
  [-0.68, 0.24],
  [-0.24, 0.68],
  [-0.4, 0.4],
];

/**
 * Sets open woodwork in the gables, just inside the bargeboards: two struts that cross below the ridge, and a tie.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Array} wings - from house-parts.json
 */
export function addGableWoodwork(house, wings) {
  const { build, length, halfWidth, eaves, ridge, overhang, photoSide, boards } = house;
  /** One gable: a place from how far to the side and how high, half the width, and the heights of ridge and eaves. */
  const fill = (place, half, top, low, turn) => {
    for (const [a, b] of GABLE_STRUTS) {
      const [from, to] = [a, b].map((share) => [share * half, top - 0.12 - Math.abs(share) * (top - low)]);
      const [across, up] = [to[0] - from[0], to[1] - from[1]];
      const strut = new THREE.BoxGeometry(Math.hypot(across, up), 0.11, 0.06);
      strut.rotateZ(Math.atan2(up, across)).rotateY(turn);
      build.add(strut, boards, ...place((from[0] + to[0]) / 2, (from[1] + to[1]) / 2));
    }
  };
  const out = length / 2 + overhang - 0.06;
  for (const end of [-1, 1]) fill((side, Y) => [end * out, Y, -side], halfWidth, ridge, eaves, Math.PI / 2);
  for (const wing of wings.filter(({ shape }) => shape != 'hip')) {
    const side = wing.back ? -photoSide : photoSide;
    const Z = side * (halfWidth + (wing.out ?? 0) + FRONT_OVERHANG - 0.06);
    const middle = (side * (wing.from + wing.to)) / 2;
    fill((across, Y) => [middle + across, Y, Z], (wing.to - wing.from) / 2, wing.ridge, wing.eave, 0);
  }
}
