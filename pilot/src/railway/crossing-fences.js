/**
 * @file The wire fences along the line at the level crossing, and the thick pole beside the road.
 *
 * The printed photo of the 1960s shows thin wooden posts, many of them leaning, with wire between them,
 * beyond the road to the park and on both sides of Raveien towards Horten. How far they went is assumed.
 */
import { vec3 } from '../core/helpers.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { addRod, lineMaterials } from './overhead-line.js';
import { RAVEIEN_CROSSING } from './crossings.js';

/** Lines of the fences: metres along the road towards Horten from the middle of the crossing, and to the right. */
const CROSSING_FENCES = [
  [
    [-10.9, 5.6],
    [-4.6, 9],
    [2.3, 11.4],
    [10.2, 14.4],
    [18, 18.2],
  ],
  [
    [15.9, 4.9],
    [25, 9],
    [34, 13.2],
  ],
  [
    [11.3, -5.3],
    [5, -5.7],
    [-4.6, -7.4],
    [-18.7, -16.8],
  ],
];

/** The pole beside the right-hand signal, in the same way, and its height. The photo does not show its top. */
const ROAD_POLE = { at: [11.3, -4.15], tall: 7.5, radius: 0.12 };

/** Metres between the posts, and their height. */
const [POST_GAP, POST_TALL] = [1.9, 1.15];

/** Heights of the three wires, as a share of the posts. */
const WIRES_AT = [0.35, 0.65, 0.93];

/**
 * Sets up the posts of a fence, and strings the wires.
 *
 * @param {number[][]} line - from CROSSING_FENCES
 * @param {number} seed - makes each fence lean in its own way
 */
function stringFence(line, seed) {
  const { at, heading } = RAVEIEN_CROSSING;
  const [cos, sin] = [Math.cos(heading), Math.sin(heading)];
  const onMap = ([along, right]) => [at[0] + along * cos + right * sin, at[1] + along * sin - right * cos];
  const posts = [];
  for (let i = 1; i < line.length; i++) {
    const [[x0, y0], [x1, y1]] = [onMap(line[i - 1]), onMap(line[i])];
    const long = Math.hypot(x1 - x0, y1 - y0);
    const count = Math.max(1, Math.round(long / POST_GAP));
    for (let k = i > 1 ? 1 : 0; k <= count; k++)
      posts.push([x0 + ((x1 - x0) * k) / count, y0 + ((y1 - y0) * k) / count]);
    obstacles.push([(x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), long / 2, 0.12]);
  }
  const ends = posts.map(([x, y], i) => {
    const z = groundHeight(x, y);
    const lean = (shift) => 0.09 * Math.sin(i * 2.7 + seed + shift);
    return [vec3(x, z - 0.2, -y), vec3(x + lean(0), z + POST_TALL + lean(3) * 1.5, -y + lean(5))];
  });
  ends.forEach(([foot, top], i) => {
    addRod(foot, top, 0.036, lineMaterials.wood);
    if (i)
      for (const share of WIRES_AT)
        addRod(
          ends[i - 1][0].clone().lerp(ends[i - 1][1], share),
          foot.clone().lerp(top, share),
          0.004,
          lineMaterials.iron,
        );
  });
  // the first post is held by a strut, as in the photo
  const [foot, top] = ends[0];
  const strut = foot.clone().lerp(ends[1][0], 0.75);
  addRod(strut, foot.clone().lerp(top, 0.85), 0.03, lineMaterials.wood);
}

/**
 * Fences the line at the crossing, and raises the pole.
 */
export function fenceCrossing() {
  CROSSING_FENCES.forEach((line, i) => stringFence(line, i * 1.7));
  const { at, heading } = RAVEIEN_CROSSING;
  const [along, right] = ROAD_POLE.at;
  const x = at[0] + along * Math.cos(heading) + right * Math.sin(heading);
  const y = at[1] + along * Math.sin(heading) - right * Math.cos(heading);
  const z = groundHeight(x, y);
  addRod(vec3(x, z - 0.3, -y), vec3(x, z + ROAD_POLE.tall, -y), ROAD_POLE.radius, lineMaterials.wood);
  obstacles.push([x, y, 0, 0.15, 0.15]);
}
