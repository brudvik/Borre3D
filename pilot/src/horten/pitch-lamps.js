/**
 * @file The lamp posts around the gravel pitch in Lystlunden, with wires between them.
 *
 * Every post is placed where its foot is in the aerial photo of 18 May 1964. The wires are seen on a photo of 1970. How
 * the lamps looked is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { stringPoleLine } from '../houses/pole-lines.js';

/** Height of a post in metres. */
const POST_HEIGHT = 10.5;

/** The middle of the pitch. */
const PITCH_MIDDLE = [2044.9, 3804.4];

/** The posts, in the order that the wires go. */
const PITCH_POSTS = [
  [
    [2001.4, 3822.6],
    [1997.4, 3836.4],
    [1991.9, 3871.4],
  ],
  [
    [2056.4, 3890],
    [2070.7, 3859.3],
    [2075, 3843.6],
    [2079.3, 3828.6],
    [2082.9, 3817.9],
    [2086.7, 3803.3],
    [2090.3, 3790.7],
    [2094.3, 3777.9],
    [2097.9, 3765],
    [2097.9, 3732.9],
    [2072.9, 3714],
    [2037.9, 3719.3],
    [2024.6, 3744.6],
  ],
];

/**
 * Raises the posts, strings the wires and hangs a lamp on an arm towards the pitch from each post.
 */
export function lightGravelPitch() {
  const iron = paint('#5b605c', { metalness: 0.3, roughness: 0.6 });
  const shade = paint('#e3e2da', { side: 2, roughness: 0.4 });
  for (const row of PITCH_POSTS) {
    stringPoleLine({ kind: 'pole', posts: row.map((post) => [...post, POST_HEIGHT]) });
    for (const [x, y] of row) {
      const angle = Math.atan2(PITCH_MIDDLE[1] - y, PITCH_MIDDLE[0] - x);
      const build = createBuilder(x, y, groundHeight(x, y) + POST_HEIGHT, angle, sharedTile(x, y));
      build.box(1.3, 0.05, 0.05, iron, 0.65, -1.35, 0);
      build.add(new THREE.ConeGeometry(0.27, 0.22, 16, 1, true), shade, 1.25, -1.5, 0);
      build.add(new THREE.SphereGeometry(0.09, 10, 8), shade, 1.25, -1.6, 0);
    }
  }
}
