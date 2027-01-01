/**
 * @file Poles of a power line on the countryside: two tarred poles with a cross arm and three hanging insulators, and a
 * transformer high up on a mast of steel lattice. Drawn after Widerøe's photos of Sande from 1950 and 1956.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { raiseLatticeMast } from './hill-details.js';
import { sharedTile } from './house-types.js';

/** Tarred wood, and the grey iron of the transformer. */
const POWER_LOOK = {
  tar: paint('#4a3f36', { kind: 1 }),
  iron: paint('#5f6563', { metalness: 0.3, roughness: 0.55 }),
};

/** Half the way between the two poles, and the half length of the arm. */
const [POLE_HALF, ARM_HALF] = [0.95, 1.9];

/**
 * Raises two poles with an arm across.
 *
 * @param {number[]} post - metres east and north, the height, and the direction of the arm in radians
 */
export function raisePowerPoles([x, y, high, angle = 0]) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const { tar } = POWER_LOOK;
  for (const e of [-1, 1]) {
    build.add(new THREE.CylinderGeometry(0.1, 0.16, high + 0.9, 10), tar, e * POLE_HALF, (high - 0.5) / 2, 0);
    build.obstruct(e * POLE_HALF, 0, 0.22, 0.22);
  }
  build.box(ARM_HALF * 2 + 0.3, 0.16, 0.14, tar, 0, high - 0.35, 0);
  build.box(POLE_HALF * 2, 0.1, 0.1, tar, 0, high - 1.7, 0);
  for (const X of [-ARM_HALF, 0, ARM_HALF]) {
    const insulator = new THREE.CylinderGeometry(0.06, 0.09, 0.42, 10);
    build.add(insulator, whitePaint, X, high - 0.58, 0);
  }
}

/**
 * Raises a mast of steel with a transformer on a platform, and arms for the thin wires at the top.
 *
 * @param {number[]} mast - metres east and north, the height, and the direction of the arms in radians
 */
export function raiseMastTransformer([x, y, high, angle = 0]) {
  raiseLatticeMast([x, y, high, angle]);
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const { iron, tar } = POWER_LOOK;
  const low = high * 0.42;
  build.box(1.7, 0.09, 1.2, tar, 0, low - 0.1, 0);
  build.box(0.95, 1.15, 0.7, iron, 0, low, 0);
  for (let i = -3; i <= 3; i++) build.box(0.03, 0.9, 0.9, iron, i * 0.13, low + 0.1, 0);
  for (const X of [-0.28, 0, 0.28])
    build.add(new THREE.CylinderGeometry(0.04, 0.06, 0.28, 10), whitePaint, X, low + 1.28, 0);
  for (const y1 of [low + 2, high - 2.1]) {
    build.box(2.1, 0.1, 0.1, tar, 0, y1, 0);
    for (const X of [-0.95, 0.95])
      build.add(new THREE.CylinderGeometry(0.05, 0.07, 0.2, 10), whitePaint, X, y1 + 0.2, 0);
  }
}
