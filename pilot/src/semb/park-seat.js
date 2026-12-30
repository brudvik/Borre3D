/**
 * @file Small things in the park at Semb: the open summerhouse at the paved seat in the south, and the tall vase in the
 * middle of the oval lawn in front of the house.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { carvePedestal } from './stone-figures.js';
import { shapeUrn } from './urns.js';

/** Middle and direction of the summerhouse, and where the vase stands. */
const [SUMMERHOUSE, YARD_VASE] = [
  [-485.7, 1834.4, 1.24],
  [-427.5, 1882.3],
];

/** White posts, the pale roof, the boards of the bench, and stone. */
const SEAT_PAINT = {
  white: paint('#ece9df'),
  roof: paint('#c9c5b8', { roughness: 0.9 }),
  boards: paint('#dcd8cb', { kind: 1 }),
  stone: paint('#cfcabd', { kind: STONE.granite }),
};

/** The summerhouse: open towards the paved seat, with a wall of boards and a bench at the back. */
function buildSummerhouse() {
  const { white, roof, boards } = SEAT_PAINT;
  const [x, y, angle] = SUMMERHOUSE;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  for (const X of [-2.4, 0, 2.4])
    for (const Z of [-0.95, 0.95]) build.box(0.12, Z < 0 ? 2.2 : 2.45, 0.12, white, X, -0.1, Z);
  build.box(4.8, 2.1, 0.05, boards, 0, 0, -0.95);
  for (const X of [-2.4, 2.4]) build.box(0.05, 0.95, 1.8, boards, X, 0, 0);
  // the roof falls backwards
  build.box(5.4, 0.09, 2.6, roof, 0, 2.23, 0, -0.12);
  build.box(4.9, 0.14, 0.08, white, 0, 2.22, 0.95);
  build.box(4.6, 0.05, 0.45, white, 0, 0.42, -0.66);
  for (const X of [-2, 0, 2]) build.box(0.06, 0.42, 0.4, white, X, 0, -0.66);
  build.obstruct(0, -0.8, 2.4, 0.3);
  for (const X of [-2.4, 2.4]) build.obstruct(X, 0, 0.1, 0.95);
  build.finish();
}

/** Builds both. */
export function furnishPark() {
  buildSummerhouse();
  const [x, y] = YARD_VASE;
  const build = createBuilder(x, y, groundHeight(x, y), 0);
  const { stone } = SEAT_PAINT;
  carvePedestal(build, stone, [0, -0.1, 0], [0.72, 1, 0.72]);
  shapeUrn(build, stone, [0, 0.9, 0], 1.35, true);
  build.obstruct(0, 0, 0.45, 0.45);
  build.finish();
}
