/**
 * @file The toilets in Borreparken: four privies under one roof, by the edge of the wood north of the gate.
 *
 * Place and size are from aerial photos (1954 and 1964). The brown colour, the four rooms
 * and the side of the doors are remembered.
 */
import { createBuilder } from '../core/builder.js';
import { plinthStone, registerBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';

/** Number of rooms, each with its own door. */
const TOILET_ROOMS = 4;

/** Height of the eaves, in metres. */
const TOILET_EAVES = 2.35;

/**
 * Builds the toilets. The doors are on the long side towards the vicarage, as remembered.
 */
export function buildToilets() {
  const [x, y, angle, length, width, , ridge] = registerBox('park_do'),
    build = createBuilder(x, y, groundHeight(x, y) + 0.3, angle),
    boards = paint('#54402f', { kind: 1, side: 2 }),
    roofMat = paint('#4d4a46', { kind: 3, side: 2 }),
    trim = paint('#3b271b'),
    doorMat = paint('#5f4430', { kind: 1 }),
    darkMat = paint('#1d1916'),
    iron = paint('#2b2b2b'),
    X = length / 2,
    Z = width / 2,
    // the wall with the doors stands back under the roof
    front = Z - 1.1,
    room = length / TOILET_ROOMS,
    slope = (ridge - TOILET_EAVES) / Z,
    frontTop = TOILET_EAVES + 1.1 * slope;
  build.box(length + 0.1, 1.4, width + 0.1, plinthStone, 0, -1.4, 0);
  build.face(boards, [-X, 0, -Z], [X, 0, -Z], [X, TOILET_EAVES, -Z], [-X, TOILET_EAVES, -Z]);
  build.face(boards, [-X, 0, front], [X, 0, front], [X, frontTop, front], [-X, frontTop, front]);
  for (const e of [-1, 1]) {
    build.face(
      boards,
      [e * X, 0, -Z],
      [e * X, 0, Z],
      [e * X, TOILET_EAVES, Z],
      [e * X, ridge, 0],
      [e * X, TOILET_EAVES, -Z],
    );
    build.bargeboards(trim, e * (X + 0.35), 0, Z, TOILET_EAVES + 0.1, ridge + 0.1, 0.35);
    build.box(length + 0.7, 0.14, 0.06, trim, 0, TOILET_EAVES - 0.35 * slope, e * (Z + 0.35));
  }
  build.gableRoof(roofMat, -X, X, 0, Z, TOILET_EAVES + 0.05, ridge + 0.05, 0.35, 0.35);
  for (let i = 0; i < TOILET_ROOMS; i++) {
    const a = -X + (i + 0.5) * room;
    build.box(1, 2.05, 0.05, trim, a, 0.02, front + 0.02);
    build.box(0.84, 1.95, 0.07, doorMat, a, 0.04, front + 0.04);
    for (const Y of [0.35, 1.6]) build.box(0.5, 0.05, 0.03, iron, a - 0.15, Y, front + 0.08);
    build.box(0.05, 0.14, 0.09, iron, a + 0.32, 1, front + 0.08);
    // a small opening for air above the door, and one in the back wall
    build.box(0.36, 0.14, 0.05, darkMat, a, 2.18, front + 0.02);
    build.box(0.5, 0.22, 0.05, darkMat, a, 1.9, -Z - 0.01);
    if (i) build.box(0.12, TOILET_EAVES, 0.12, trim, -X + i * room, 0, Z - 0.1);
  }
  build.finish();
  build.obstruct(0, (front - Z) / 2, X + 0.3, (front + Z) / 2 + 0.3);
}
