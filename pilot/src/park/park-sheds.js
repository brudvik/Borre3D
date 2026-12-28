/**
 * @file Two dark sheds on Widerøe's photos from March 1954: the farmer's hut in the field, and the tall one by the sea.
 *
 * Place, size and shape are measured in photos 66106 and 103105. What they were used for is remembered, not certain.
 */
import { createBuilder } from '../core/builder.js';
import { plinthStone, registerBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';

/**
 * The hut in the field between the vicarage and the park: a steep roof, and a chimney or hatch on one slope.
 */
export function buildFieldHut() {
  const [x, y, angle, length, width, , ridge] = registerBox('jorde_hytte'),
    build = createBuilder(x, y, groundHeight(x, y) + 0.15, angle),
    boards = paint('#5c4c3e', { kind: 1, side: 2 }),
    roofMat = paint('#45403c', { kind: 3, side: 2 }),
    trim = paint('#3c2f26'),
    [X, Z, eaves] = [length / 2, width / 2, 2.6];
  build.box(length, 0.9, width, plinthStone, 0, -0.9, 0);
  for (const e of [-1, 1]) {
    build.face(boards, [-X, 0, e * Z], [X, 0, e * Z], [X, eaves, e * Z], [-X, eaves, e * Z]);
    build.face(
      boards,
      [e * X, 0, -Z],
      [e * X, 0, Z],
      [e * X, eaves, Z],
      [e * X, ridge, 0],
      [e * X, eaves, -Z],
    );
    build.bargeboards(trim, e * (X + 0.25), 0, Z, eaves + 0.1, ridge + 0.1, 0.3);
  }
  build.gableRoof(roofMat, -X, X, 0, Z, eaves + 0.05, ridge + 0.05, 0.3, 0.25);
  build.box(0.4, 1.1, 0.4, trim, 1, 3.3, -1.1);
  // wide doors for the tools, in the long wall that no photo shows
  for (const e of [-1, 1]) build.box(1.15, 2.1, 0.07, trim, e * 0.6, 0.05, Z + 0.03);
  build.finish();
  build.obstruct(0, 0, X + 0.3, Z + 0.3);
}

/**
 * The tall shed by the sea: a flat top, and darker boards on the upper half than on the lower.
 */
export function buildShoreShed() {
  const [x, y, angle, length, width, , height] = registerBox('park_redskap'),
    build = createBuilder(x, y, groundHeight(x, y) + 0.2, angle),
    upper = paint('#2f2621', { kind: 1 }),
    lower = paint('#4a3c31', { kind: 1 }),
    trim = paint('#241d19'),
    middle = height * 0.52;
  build.box(length, 1.4, width, plinthStone, 0, -1.4, 0);
  build.box(length - 0.12, middle, width - 0.12, lower, 0, 0, 0);
  build.box(length, height - middle, width, upper, 0, middle, 0);
  build.box(length + 0.3, 0.12, width + 0.3, trim, 0, height, 0);
  // the door is assumed, on the side towards the park
  build.box(1.1, 2.1, 0.08, trim, 0.4, 0.03, -width / 2 + 0.04);
  build.finish();
  build.obstruct(0, 0, length / 2 + 0.3, width / 2 + 0.3);
}
