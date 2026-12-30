/**
 * @file The staircase in the hall at Semb, from beside the front door up to the living hall on the first floor.
 * That the main stairs led there is told of; its shape is assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { MANOR_FLOORS, MANOR_STAIRS } from './manor-plan.js';

/**
 * Builds the steps, the panels under them and the banisters, and keeps the visitor from falling.
 *
 * @param {Object[]} storeys - the open houses
 */
export function buildManorStairs([ground, upper]) {
  const { x0, x1, foot, top, hole, steps } = MANOR_STAIRS;
  const high = MANOR_FLOORS[1];
  const [deep, rise] = [(foot - top) / steps, high / steps];
  const [X, wide] = [(x0 + x1) / 2, x1 - x0];
  const oak = indoorPaint(ground.name, '#7d5a38', { roughness: 0.5 });
  const white = indoorPaint(ground.name, '#ece7d9', { roughness: 0.6 });
  const carpet = indoorPaint(ground.name, '#7b3a34', { roughness: 1 });
  const { inner } = ground;
  for (let i = 0; i < steps; i++) {
    const [Y, Z] = [(i + 1) * rise, foot - (i + 0.5) * deep];
    inner.box(wide, 0.035, deep + 0.03, oak, X, Y - 0.035, Z + 0.01);
    inner.box(wide - 0.05, rise, 0.02, white, X, Y - rise, Z + deep / 2);
    inner.box(wide * 0.62, 0.012, deep + 0.035, carpet, X, Y, Z + 0.01);
    inner.box(wide * 0.62, rise, 0.012, carpet, X, Y - rise, Z + deep / 2 + 0.014);
    // the panel under each step, down to the floor
    inner.box(0.05, Y - 0.035, deep, white, x0, 0, Z);
    for (const q of [-0.25, 0.25]) inner.box(0.028, 0.84, 0.028, white, x0, Y, Z + q * deep);
  }
  const slope = Math.atan2(high, foot - top);
  const long = Math.hypot(high, foot - top);
  inner.box(0.065, 0.05, long, oak, x0, high / 2 + rise / 2 + 0.84, (foot + top) / 2, slope);
  const newel = (house, Z, floor) => {
    house.inner.box(0.12, 1.08, 0.12, white, x0, floor, Z);
    house.inner.add(new THREE.SphereGeometry(0.085, 14, 10), oak, x0, floor + 1.14, Z);
  };
  newel(ground, foot + 0.05, 0);
  newel(upper, top - 0.05, high);
  newel(upper, hole + 0.05, high);
  // around the hole in the floor above
  const railing = (a, b, isAlong) => {
    const length = b - a;
    const at = (u) => (isAlong ? [x0, u] : [u, hole + 0.05]);
    for (let u = a + 0.12; u < b - 0.04; u += 0.13)
      upper.inner.box(0.028, 0.86, 0.028, white, at(u)[0], high, at(u)[1]);
    const [RX, RZ] = at((a + b) / 2);
    upper.inner.box(isAlong ? 0.065 : length, 0.05, isAlong ? length : 0.065, oak, RX, high + 0.86, RZ);
  };
  railing(top, hole, true);
  railing(x0, x1, false);
  // the edge of the floor around the hole
  upper.inner.box(0.04, 0.34, hole - top, white, x0 - 0.02, high - 0.34, (hole + top) / 2);
  upper.inner.box(wide, 0.34, 0.04, white, X, high - 0.34, hole + 0.02);
  ground.floor(x0, x1 + 0.1, top, foot, high, 0, 'z');
  ground.block(x0, (foot + top) / 2, 0.1, (foot - top) / 2, 0, 2.1);
  upper.block(x0, (hole + top) / 2 + 0.1, 0.12, (hole - top) / 2 - 0.05, high, 2);
  upper.block(X, hole + 0.08, wide / 2, 0.14, high, 2);
}
