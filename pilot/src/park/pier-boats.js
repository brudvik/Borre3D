/**
 * @file The boats at Steinbrygga: rowing boats and small motor boats inside the southern arm, and boats drawn up on the
 * grass between the road and the beach.
 *
 * Places, directions and lengths follow the aerial photo of 18 May 1964. Colours are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { buildBoat } from '../landmarks/harbour-boats.js';

/** Planks of the small landing stages and of the trestles. */
const STAGE_PLANKS = paint('#8d8372', { kind: 1 });

/** Boats on the water: x, y, direction in degrees, length, colour (see harbour-boats.js), and `cabin` or `mast`. */
const MOORED = [
  [584, -555, 215, 4.2, 0],
  [592, -563, 230, 3.4, 3],
  [597, -567.5, 210, 4.2, 0],
  [600.6, -571.2, 235, 4.2, 1],
  [603.2, -572.4, 225, 5, 0],
  [607, -575, 255, 5, 2],
  [609.4, -577.6, 225, 4.4, 5],
  [612, -577.8, 240, 4.2, 1],
  [614.2, -579.6, 240, 4.5, 3],
  [616.3, -580.8, 235, 4.6, 0],
  [618.6, -582.6, 235, 4.4, 4],
  [626.2, -588, 230, 5, 0],
  [630.2, -592.5, 235, 5.2, 1],
  [637.4, -601, 245, 5, 0],
  [645.6, -601, -52, 5, 0],
  [648.6, -599, -50, 5, 2],
  [663.2, -591.4, -68, 6, 1],
  [667, -590, -57, 6.6, 1, 'cabin'],
  [670.2, -589.4, -62, 6, 0],
  [672.8, -587.4, -62, 6.6, 0, 'cabin'],
  [676.2, -585.8, -62, 6.6, 2, 'mast'],
  [679, -582.8, -72, 5.6, 1],
  [681.7, -580, -60, 6, 0, 'cabin'],
  [686.3, -578.4, -62, 6.6, 1],
  [734, -545, -50, 5.4, 0],
];

/** Boats on land. */
const LAID_UP = [
  [535.8, -519.2, -40, 7, 0, 'cabin'],
  [549.6, -519.4, -40, 7.6, 0, 'mast'],
  [552.4, -515.8, -30, 5, 3],
  [558.6, -518, -45, 4.2, 0],
  [545.6, -527.4, -40, 5.6, 2],
  [563.6, -511.4, -50, 3.6, 0],
  [563.2, -504.8, -65, 3.8, 1],
  [556.4, -502.6, -50, 3.8, 3],
  [560.6, -495.6, -45, 5.6, 0],
  [565, -492.4, 60, 5, 5],
];

/** Small landing stages between the outer arm and its boats: x and y. */
const STAGES = [
  [656.6, -603],
  [660.4, -600.6],
  [664, -597.4],
  [669.8, -594.2],
  [673.6, -592],
  [676.8, -590],
  [682.4, -586.4],
  [687.6, -583.4],
];

/**
 * Puts the boats and the landing stages in place.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function moorSteinbryggaBoats(parts) {
  for (const boat of MOORED) buildBoat(boat, boat[5] ? 0.02 : 0.17, parts);
  for (const [x, y] of STAGES) {
    const build = createBuilder(x, y, 0, 0.56, parts);
    build.box(1.5, 0.12, 2.2, STAGE_PLANKS, 0, 0.75, -0.2);
    for (const X of [-0.6, 0.6]) build.box(0.14, 2.2, 0.14, STAGE_PLANKS, X, -1.45, -1.15);
  }
  for (const boat of LAID_UP) {
    const [x, y, degrees, long] = boat;
    const [ground, angle] = [groundHeight(x, y), (degrees * Math.PI) / 180];
    buildBoat(boat, ground + 0.28, parts);
    const build = createBuilder(x, y, ground, angle, parts);
    for (const X of [-long / 4, long / 4]) build.box(0.2, 0.3, 1.5, STAGE_PLANKS, X, 0, 0);
    obstacles.push([x, y, angle, long / 2, long * 0.17]);
  }
}
