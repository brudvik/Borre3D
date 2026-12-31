/**
 * @file The concrete roads at Langgrunn: from the crossing by the railway down to the pier, and through the camp. The
 * photos from July 1966 show slabs with a joint along the middle and joints across. The length of a slab is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';

/** Middle lines in metres east and north, and the width. The land is levelled for them in the step `langgrunn`. */
const CONCRETE_ROADS = [
  [
    [
      [888, 980.6],
      [920, 980.3],
      [1000, 980],
      [1100, 979.8],
      [1200, 979.6],
      [1261, 979.4],
    ],
    5.8,
  ],
  [
    [
      [955.7, 983.4],
      [955.7, 1062.5],
    ],
    5.4,
  ],
  [
    [
      [955.9, 976.6],
      [956.2, 930],
      [956.4, 890],
      [957.2, 850],
      [957.8, 820],
      [958, 790],
      [957.8, 763],
    ],
    5.6,
  ],
];

/** Colours of the concrete, which was never cast all on one day. */
const ROAD_CONCRETE = ['#918c80', '#8b867a', '#979286', '#878276'];

/** Length of a slab, and how far it is above the ground at the edges, in metres. */
const [SLAB_LONG, SLAB_ABOVE] = [5, 0.035];

/**
 * Casts the slabs, two beside each other. Each is laid in pieces that follow the ground.
 */
export function castConcreteRoads() {
  const random = createRandom(1941);
  const shades = ROAD_CONCRETE.map((colour) => paint(colour, { kind: 4 }));
  const build = createBuilder(0, 0, 0, 0);
  for (const [line, wide] of CONCRETE_ROADS)
    walkAlong(
      line,
      (x, y, long, angle) => {
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        const corner = (along, across) => {
          const [a, b] = [x + cos * along - sin * across, y + sin * along + cos * across];
          return [a, groundHeight(a, b) + SLAB_ABOVE, -b];
        };
        const half = long / 2 - 0.012;
        for (const [near, far] of [
          [-wide / 2, -0.012],
          [0.012, wide / 2],
        ]) {
          const shade = shades[Math.floor(random() * shades.length)];
          for (const [a, b] of [
            [-half, 0],
            [0, half],
          ])
            build.face(shade, corner(a, near), corner(b, near), corner(b, far), corner(a, far));
        }
      },
      SLAB_LONG,
    );
  build.finish();
}
