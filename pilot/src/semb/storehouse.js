/**
 * @file The storehouse on pillars at Semb, SEMB-003: dark boards, a tiled roof, and a white bell turret on its western
 * gable. It is closed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';

/** Middle, height of the ground below its lowest corner, and direction: X runs east along the ridge, and Z south. */
const STOREHOUSE = [-342.8, 1888.7, 24.7, -0.121];

/** Half the length and width, how far the roof stands out, and heights above the ground. */
const STORE_BODY = { x: 4.45, z: 3.95, gable: 0.85, out: 0.75, floor: 1.35, eaves: 6.55, ridge: 9.65 };

/** Paint of the storehouse. The dark red is assumed: the photos are in black and white. */
const STORE_PAINT = {
  boards: paint('#552a22', { kind: 1 }),
  roof: paint('#96735f', { kind: 3, side: 2 }),
  white: paint('#efece2'),
  pillar: paint('#dedacd', { kind: 5 }),
  dark: paint('#2b2724', { kind: 1 }),
  zinc: paint('#8b8d8c', { metalness: 0.3, roughness: 0.6 }),
};

/**
 * The house itself on its pillars.
 *
 * @param {Object} build - builder
 */
function raiseStorehouse(build) {
  const { x, z, gable, out, floor, eaves, ridge } = STORE_BODY;
  const { boards, roof, white, pillar, dark } = STORE_PAINT;
  for (const u of [-1, -0.34, 0.34, 1])
    for (const v of [-1, 0, 1]) {
      build.box(0.5, floor - 0.2, 0.5, pillar, u * (x - 0.35), -0.5, v * (z - 0.35));
      build.box(0.66, 0.1, 0.66, pillar, u * (x - 0.35), floor - 0.32, v * (z - 0.35));
    }
  build.box(2 * x + 0.16, 0.26, 2 * z + 0.16, dark, 0, floor - 0.22, 0);
  build.box(2 * x, eaves - floor, 2 * z, boards, 0, floor, 0);
  const slope = (ridge - eaves) / z;
  const [X, Z, low] = [x + gable, z + out, eaves - out * slope];
  for (const e of [-1, 1]) {
    const gableWall = [
      [e * x, eaves, -z],
      [e * x, eaves, z],
      [e * x, ridge, 0],
    ];
    build.face(boards, ...(e > 0 ? gableWall.reverse() : gableWall));
    build.face(
      roof,
      [-X, low + 0.12, e * Z],
      [X, low + 0.12, e * Z],
      [X, ridge + 0.12, 0],
      [-X, ridge + 0.12, 0],
    );
    build.box(2 * X, 0.16, 0.05, white, 0, low - 0.04, e * (Z - 0.03));
    // white boards along the gables
    const long = Math.hypot(Z, ridge - low);
    for (const u of [-X, X])
      build.box(0.06, 0.2, long, white, u, (ridge + low) / 2 - 0.08, (e * Z) / 2, e * Math.atan(slope));
  }
  // light boards under the roof where it stands out
  for (const e of [-1, 1]) build.box(0.14, 0.14, 2 * z + 1.2, dark, e * (x + gable - 0.2), eaves - 0.2, 0);
  build.box(2 * X, 0.1, 0.24, roof, 0, ridge + 0.08, 0);
  // the way in is on the gable towards the yard, up a few steps
  for (const [y, high, wide] of [
    [floor, 2.05, 1.25],
    [floor + 2.75, 1.7, 1.1],
    [eaves + 0.35, 1.3, 0.9],
  ]) {
    build.box(0.08, high + 0.14, wide + 0.28, white, -x - 0.02, y, 0);
    build.box(0.08, high, wide, dark, -x - 0.05, y, 0);
    build.box(0.05, high - 0.1, 0.04, white, -x - 0.08, y + 0.04, 0);
  }
  for (let i = 0; i < 4; i++)
    build.box(0.34, 0.1, 1.5, pillar, -x - 0.45 - i * 0.32, floor - 0.36 - i * 0.28, 0);
  for (const v of [-0.7, 0.7]) build.box(1.7, 0.12, 0.1, dark, -x - 0.95, floor - 0.92, v, 0, 0, 0.72);
  // the hoist above the loft door
  build.box(1.1, 0.14, 0.14, dark, -x - 0.5, ridge - 0.75, 0);
}

/**
 * The bell turret, which stands astride the ridge.
 *
 * @param {Object} build - builder
 */
function raiseStoreTurret(build) {
  const { x, ridge } = STORE_BODY;
  const { white, roof, dark, zinc } = STORE_PAINT;
  const [X, half, foot, top] = [-x + 0.15, 0.66, ridge - 0.5, ridge + 1.95];
  const open = 0.26;
  build.box(2 * half, 1.05, 2 * half, white, X, foot, 0);
  for (const e of [-1, 1])
    for (const v of [-1, 1]) {
      const wide = half - open;
      build.box(
        wide,
        top - foot - 1.05,
        wide,
        white,
        X + e * (half - wide / 2),
        foot + 1.05,
        v * (half - wide / 2),
      );
    }
  build.box(2 * half, 0.42, 2 * half, white, X, top - 0.42, 0);
  build.box(2 * half + 0.1, 0.07, 2 * half + 0.1, white, X, foot + 1, 0);
  for (const turn of [0, Math.PI / 2]) {
    const arch = new THREE.CylinderGeometry(open, open, 2 * half + 0.02, 14, 1, false, -Math.PI / 2, Math.PI);
    arch.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
    build.add(arch, dark, X, top - 0.44, 0, 0, turn);
  }
  const hat = new THREE.ConeGeometry((half + 0.36) * Math.SQRT2, 0.62, 4);
  build.add(hat, roof, X, top + 0.34, 0, 0, Math.PI / 4);
  build.box(2 * half + 0.68, 0.07, 2 * half + 0.68, white, X, top - 0.02, 0);
  build.add(new THREE.SphereGeometry(0.11, 12, 10), zinc, X, top + 0.76, 0);
  build.add(new THREE.CylinderGeometry(0.015, 0.03, 0.5, 8), zinc, X, top + 1.05, 0);
  build.add(new THREE.CylinderGeometry(0.1, 0.21, 0.32, 14), dark, X, foot + 1.35, 0);
}

/**
 * Builds the storehouse.
 */
export function buildSembStorehouse() {
  if (!isStanding('SEMB-003')) return;
  const build = createBuilder(...STOREHOUSE);
  raiseStorehouse(build);
  raiseStoreTurret(build);
  build.obstruct(0, 0, STORE_BODY.x + 0.25, STORE_BODY.z + 0.25);
  build.finish();
}
