/**
 * @file The storehouse of the vicarage: ochre boards, on posts, from the colour photo of 19 July 1960.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, registerBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { groundHeight } from '../core/terrain.js';

/** Height of the floor above the ground, in metres. */
const STOREHOUSE_FLOOR = 0.65;

/**
 * Builds the storehouse, which was gone by May 1964. The side with the door is towards the main house.
 */
export function buildStorehouse() {
  if (!isStanding('BORRE-205')) return;
  const [x, y, angle, length, width, , ridge] = registerBox('prest_stabbur'),
    build = createBuilder(x, y, groundHeight(x, y), angle),
    wallMat = paint('#a08a5e', { kind: 1, side: 2 }),
    roofMat = paint('#6d5850', { kind: 3, side: 2 }),
    dark = paint('#3c2d28'),
    doorMat = paint('#5f3631', { kind: 1 }),
    X = length / 2,
    Z = width / 2,
    floor = STOREHOUSE_FLOOR,
    eaves = 3.5;
  for (const a of [-X + 0.2, 0, X - 0.2])
    for (const b of [-Z + 0.2, 0, Z - 0.2]) {
      build.box(0.42, 0.7, 0.42, foundationStone, a, -0.5, b);
      build.box(0.24, floor - 0.2, 0.24, dark, a, 0.2, b);
    }
  build.box(length, 0.16, width, dark, 0, floor - 0.1, 0);
  for (const e of [-1, 1]) {
    build.face(wallMat, [-X, floor, e * Z], [X, floor, e * Z], [X, eaves, e * Z], [-X, eaves, e * Z]);
    build.face(
      wallMat,
      [e * X, floor, -Z],
      [e * X, floor, Z],
      [e * X, eaves, Z],
      [e * X, ridge, 0],
      [e * X, eaves, -Z],
    );
    build.bargeboards(dark, e * (X + 0.75), 0, Z, eaves + 0.08, ridge + 0.08, 0.55);
    for (const f of [-1, 1])
      build.box(0.16, eaves - floor, 0.16, wallMat, e * (X - 0.05), floor, f * (Z - 0.05));
  }
  build.gableRoof(roofMat, -X, X, 0, Z, eaves, ridge, 0.55, 0.75);
  build.gableRoof(dark, -X, X, 0, Z, eaves - 0.12, ridge - 0.12, 0.55, 0.72);
  // the door towards the yard, with steps, and a small opening beside it
  build.box(0.95, 1.85, 0.08, doorMat, -0.4, floor + 0.05, Z + 0.02);
  build.box(0.5, 0.2, 0.06, dark, 0.65, eaves - 0.65, Z + 0.02);
  for (let i = 0; i < 3; i++)
    build.box(1.2, 0.2, 0.34, foundationStone, -0.4, 0.42 - i * 0.2, Z + 0.35 + i * 0.32);
  // the gable towards the road has one door above the other
  build.box(0.08, 1.8, 0.9, doorMat, -X - 0.02, floor + 0.05, 0.1);
  build.box(0.08, 1.15, 0.8, doorMat, -X - 0.02, eaves - 0.3, 0.1);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.finish();
}
