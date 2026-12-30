/**
 * @file What stands in a hay loft: a wagon with rails, forks, rakes, a ladder and sacks. The shapes are assumed, after
 * what was usual on farms at the time.
 */
import { standHere } from './furniture.js';

/**
 * A hay wagon with rails, drawn in and left on the floor.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function leaveWagon(house, X, Z) {
  const { box, add, block } = standHere(house, X, Z, Math.PI / 2);
  const wood = house.paint('#7f7058');
  const red = house.paint('#8c4a35');
  const iron = house.paint('#45423e', { metalness: 0.5, roughness: 0.5 });
  box(3.9, 0.07, 1.5, wood, 0, 0.92, 0);
  for (const v of [-0.4, 0.4]) box(4, 0.13, 0.1, red, 0, 0.79, v);
  for (const u of [-1.85, 1.85]) {
    for (const v of [-0.62, 0.62]) box(0.06, 1.05, 0.06, wood, u, 0.95, v);
    for (const y of [1.3, 1.6, 1.9]) box(0.04, 0.08, 1.4, wood, u, y, 0);
  }
  for (const [u, r] of [
    [-1.25, 0.46],
    [1.25, 0.4],
  ]) {
    box(0.09, 0.09, 1.7, iron, u, r - 0.045, 0);
    box(0.12, 0.8 - r, 1, red, u, r, 0);
    for (const v of [-0.84, 0.84]) {
      add(new THREE.TorusGeometry(r - 0.035, 0.035, 8, 30), iron, u, r, v);
      add(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 12).rotateX(Math.PI / 2), red, u, r, v);
      for (let i = 0; i < 6; i++)
        add(new THREE.BoxGeometry(2 * r - 0.08, 0.05, 0.035).rotateZ((i * Math.PI) / 6), red, u, r, v);
    }
  }
  box(2.3, 0.08, 0.09, wood, 2.95, 0.42, 0);
  block(2.1, 1);
}

/**
 * Forks, rakes and a ladder.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} inside - half length and half width between the walls
 * @param {number} passage - half width of the passage between the hay
 */
export function leaveForks(house, [X, Z], passage) {
  const wood = house.paint('#a08a62');
  const iron = house.paint('#55524d', { metalness: 0.5, roughness: 0.5 });
  const wall = -X + 0.06;
  for (const v of [1.2, 1.7, 2.2]) {
    house.inner.box(0.035, 1.75, 0.035, wood, wall + 0.12, 0.25, v, 0, 0, 0.06);
    if (v > 2)
      for (const u of [-0.1, 0, 0.1]) house.inner.box(0.012, 0.34, 0.012, iron, wall + 0.08, 1.95, v + u);
    else {
      house.inner.box(0.04, 0.05, 0.66, wood, wall + 0.07, 1.98, v);
      for (let i = 0; i < 9; i++)
        house.inner.box(0.1, 0.015, 0.015, wood, wall + 0.13, 1.98, v - 0.3 + i * 0.075);
    }
  }
  // the ladder up to the beams
  const lean = 0.2;
  for (const e of [-1, 1])
    house.inner.box(0.06, 3.9, 0.08, wood, -12.3 + e * 0.22, 0, -passage - 0.55, -lean);
  for (let i = 1; i < 12; i++)
    house.inner.box(
      0.44,
      0.035,
      0.04,
      wood,
      -12.3,
      i * 0.32,
      -passage - 0.55 - (i * 0.32 - 1.95) * Math.tan(lean),
    );
  // sacks by the wall
  const sack = house.paint('#a18f6b');
  for (const [a, b] of [
    [-14.1, 0.7],
    [-14.75, 0.62],
    [-14.4, 1.25],
  ]) {
    const geometry = new THREE.SphereGeometry(0.4, 14, 10);
    geometry.scale(0.85, 1, 0.6);
    house.inner.add(geometry, sack, a, 0.36, -Z + b);
  }
}
