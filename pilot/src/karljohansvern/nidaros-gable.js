/**
 * @file The gable of the barracks Nidaros, KARLJOHANSVERN-057, that faces the school: the round window, the slit above
 * it, and the balcony of pale boards.
 *
 * From a printed photo without a year, of the corps marching past (photographer unknown, used for comparison).
 */
import { paint } from '../core/materials.js';
import { startHouse } from '../horten/drawn-house.js';
import { windowMaterial } from '../core/window-glass.js';

/** The face of the gable, and the middle of the round window above the floor with its radius, in metres. */
const GABLE_FACE = { X: -32, round: 10.15, radius: 0.5 };

/**
 * Draws the gable.
 */
export function dressNidarosGable() {
  const { build } = startHouse('KARLJOHANSVERN-057');
  const { X, round, radius } = GABLE_FACE;
  const white = paint('#e9e6db', { roughness: 0.7 });
  const pane = new THREE.CircleGeometry(radius, 28);
  build.add(pane, windowMaterial(), X - 0.05, round, 0, 0, -Math.PI / 2);
  const ring = new THREE.RingGeometry(radius - 0.02, radius + 0.17, 32);
  build.add(ring, white, X - 0.07, round, 0, 0, -Math.PI / 2);
  build.box(0.06, 0.55, 0.22, paint('#3a3632'), X - 0.01, 11, 0);
  // the balcony: a slab, and boards in front and at the sides
  build.box(0.75, 0.14, 2.2, paint('#b6b1a5', { kind: 5 }), X - 0.37, 5.82, 0);
  build.box(0.06, 1, 2.1, paint('#dcd8cb', { kind: 1 }), X - 0.68, 5.96, 0);
  for (const e of [-1, 1]) build.box(0.68, 1, 0.05, paint('#dcd8cb', { kind: 1 }), X - 0.34, 5.96, e * 1.03);
}
