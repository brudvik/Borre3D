/**
 * @file The pale pilasters and the band under the eaves on the long garage of brick by Nedre vei, number 086, and the
 * clothes lines in the garden of Vollveien 2, number 037. The houses themselves are in `data/karljohansvern`. The
 * garage is drawn after a photo by Jensens from 2007 (Wikimedia Commons, public domain), and the clothes lines after
 * light strips in the aerial photo.
 */
import { createFront } from '../bastoy/brickwork.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';

/** The middle of the garage, its floor above the sea, and the direction northwards along the road. */
const LONG_GARAGE_AT = [2084.2, 4777.8, 4.97, (88.1 * Math.PI) / 180];

/** The two walls to the road: both ends along the road, how far out they are, and how many bays they have. */
const GARAGE_WALLS = [
  { from: 3.45, to: 30.95, out: 5.4, bays: 10 },
  { from: -31.4, to: 3.2, out: 4.8, bays: 12 },
];

/** The band under the eaves: lower and upper edge, and how wide the pilasters are. */
const GARAGE_BAND = { low: 2.75, top: 3.6, pilaster: 0.72 };

/** Lines with clothes: both ends in metres east and north, and how much of the line is used. */
const CLOTHES_LINES = [
  [
    [2262.9, 4631],
    [2263.9, 4638.2],
  ],
  [
    [2262, 4632.6],
    [2262.6, 4638],
  ],
  [
    [2263, 4623.8],
    [2263.1, 4629.6],
  ],
  [
    [2266.4, 4636.6],
    [2266.9, 4643],
  ],
  [
    [2265.7, 4610.2],
    [2265.8, 4614.2],
  ],
];

/**
 * The pilasters and the band of plaster on the walls to the road and on the northern end.
 *
 * @param {Map} parts - what the builders share
 */
export function plasterLongGarage(parts) {
  const build = createBuilder(...LONG_GARAGE_AT, parts);
  const plaster = paint('#d3c397', { kind: 5 });
  const { low, top, pilaster } = GARAGE_BAND;
  for (const { from, to, out, bays } of GARAGE_WALLS) {
    const wall = createFront(build, 'l', out, 1);
    wall.box(plaster, (from + to) / 2, low, to - from + 0.1, top - low, 0.12);
    for (let i = 0; i <= bays; i++) {
      const inside = Math.max(
        from + pilaster / 2,
        Math.min(to - pilaster / 2, from + ((to - from) * i) / bays),
      );
      wall.box(plaster, inside, -0.3, pilaster, low + 0.3, 0.2);
    }
  }
  const [{ to, out }] = GARAGE_WALLS;
  const end = createFront(build, 'g', to, 1);
  end.box(plaster, 0, low, 2 * out + 0.1, top - low, 0.12);
  for (const side of [-1, 1]) end.box(plaster, side * (out - pilaster / 2), -0.3, pilaster, low + 0.3, 0.2);
}

/**
 * Posts, cords and white clothes.
 *
 * @param {Map} parts - what the builders share
 */
export function hangClothes(parts) {
  const post = paint('#8b8578', { kind: 1 });
  const cord = paint('#cfcabd');
  const cloths = ['#f2f0ea', '#e9ecef', '#ede7da'].map((colour) => paint(colour, { side: 2 }));
  for (const [[x0, y0], [x1, y1]] of CLOTHES_LINES) {
    const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const long = Math.hypot(x1 - x0, y1 - y0);
    const build = createBuilder(x, y, groundHeight(x, y), Math.atan2(y1 - y0, x1 - x0), parts);
    for (const side of [-1, 1]) build.box(0.09, 2.1, 0.09, post, (side * long) / 2, -0.15, 0);
    build.box(long, 0.02, 0.02, cord, 0, 1.86, 0);
    for (let X = -long / 2 + 0.35, i = 0; X < long / 2 - 0.9; i++) {
      const wide = [1.35, 0.8, 1.5, 0.6][i % 4];
      const high = [1.2, 0.75, 1.3, 0.9][i % 4];
      build.box(wide, high, 0.02, cloths[i % 3], X + wide / 2, 1.86 - high, 0, i % 2 ? 0.05 : -0.06);
      X += wide + 0.12;
    }
  }
}
