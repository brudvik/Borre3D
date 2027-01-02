/**
 * @file The street lights along Falkenstensveien, from the shop to what was the border of Horten.
 *
 * Borre municipality granted fourteen lamps for this stretch (Gjengangeren, April 1963). That they were up in May 1964,
 * where each one stood, and what they looked like, is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour, paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';

/** Where the posts stand: metres east and north, and the direction towards the road in radians. */
const ROAD_LAMPS = [
  [-902.6, 6688.0, -1.99],
  [-849.7, 6650.0, -2.23],
  [-800.0, 6606.9, -2.37],
  [-756.9, 6559.2, -2.42],
  [-714.1, 6510.3, -2.42],
  [-672.6, 6461.9, -2.38],
  [-625.5, 6418.3, -2.24],
  [-571.0, 6388.5, -1.94],
  [-509.0, 6372.2, -1.79],
  [-446.5, 6358.8, -1.77],
  [-382.5, 6345.6, -1.82],
  [-320.4, 6331.9, -1.75],
  [-256.5, 6319.5, -1.77],
  [-193.9, 6306.3, -1.76],
];

/** Height of the post and length of the arm, in metres. */
const [LAMP_POST_HIGH, LAMP_ARM] = [7.2, 1.3];

/** Sets up the posts with their lamps. */
export function raiseStreetLights() {
  const wood = paint('#6b5d4d', { kind: 1 });
  const iron = paint('#5c6163', { metalness: 0.3 });
  const shade = paint('#dfe0da', { side: 2 });
  const bulb = paint('#f6f1de', { emissive: linearColour('#ffd9a0'), emissiveIntensity: 0.4 });
  for (const [x, y, angle] of ROAD_LAMPS) {
    const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
    const post = new THREE.CylinderGeometry(0.09, 0.13, LAMP_POST_HIGH + 0.4, 9);
    build.add(post, wood, 0, LAMP_POST_HIGH / 2 - 0.2, 0);
    build.box(LAMP_ARM, 0.05, 0.05, iron, LAMP_ARM / 2, LAMP_POST_HIGH - 0.35, 0);
    build.box(0.9, 0.03, 0.03, iron, 0.4, LAMP_POST_HIGH - 0.62, 0, 0, 0, 0.6);
    build.add(new THREE.ConeGeometry(0.24, 0.16, 16, 1, true), shade, LAMP_ARM, LAMP_POST_HIGH - 0.42, 0);
    build.add(new THREE.SphereGeometry(0.1, 12, 8), bulb, LAMP_ARM, LAMP_POST_HIGH - 0.5, 0);
    obstacles.push([x, y, angle, 0.2, 0.2]);
  }
}
