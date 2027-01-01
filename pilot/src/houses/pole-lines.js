/**
 * @file The power line and the telephone line at Skoppum: masts or poles with wires between them.
 *
 * Where they stood is read off aerial photos from 1951 and 1956. Which wires they carried is assumed.
 */
import { vec3 } from '../core/helpers.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { raiseTelephonePole } from './garden-details.js';
import { raiseLatticeMast } from './hill-details.js';
import { raiseMastTransformer, raisePowerPoles } from './power-poles.js';

/**
 * What is raised for each kind of post. A `power` line may end in a transformer, and nothing is raised where the post
 * of another line stands.
 */
const POST_RAISERS = {
  mast: raiseLatticeMast,
  power: raisePowerPoles,
  transformer: raiseMastTransformer,
  stands() {},
};

/** Metres from the middle of the post, and down from its top, where each wire hangs. */
const WIRE_PLACES = {
  mast: [
    [-0.75, 0.05],
    [0.75, 0.05],
    [-0.75, 0.95],
    [0.75, 0.95],
  ],
  power: [
    [-1.9, 0.8],
    [0, 0.8],
    [1.9, 0.8],
  ],
  pole: [
    [-0.24, 0.13],
    [0.24, 0.38],
    [-0.24, 0.63],
    [0.24, 0.88],
  ],
};

/** How far a wire hangs down in the middle, as a share of its length. */
const SLACK = 0.014;

/** Straight pieces of one wire between two posts. */
const WIRE_PIECES = 12;

/** Dark, old copper. */
const WIRE_LOOK = new THREE.LineBasicMaterial({ color: '#33363a' });

/**
 * The top of a wire at a post, on the left or the right side of the line.
 *
 * @param {number[]} post - metres east and north, and the height
 * @param {number} angle - direction of the line in radians
 * @param {number[]} place - from WIRE_PLACES
 */
function wireAt([x, y, high], angle, [out, down]) {
  return vec3(x - Math.sin(angle) * out, groundHeight(x, y) + high - down, -(y + Math.cos(angle) * out));
}

/**
 * Raises the posts of a line and hangs the wires between them.
 *
 * @param {Object} line - from data/skoppum-land.json: `kind`, mast, power or pole, and `posts`, metres east and north,
 *   the height, and `transformer` or `stands` where the post is one
 */
export function stringPoleLine({ kind, posts }) {
  const points = [];
  posts.forEach((post, i) => {
    const [before, after] = [posts[Math.max(0, i - 1)], posts[Math.min(posts.length - 1, i + 1)]];
    const along = Math.atan2(after[1] - before[1], after[0] - before[0]);
    const raise = POST_RAISERS[post[3] ?? kind];
    if (raise) raise([post[0], post[1], post[2], along + Math.PI / 2]);
    else raiseTelephonePole(post);
    if (!i) return;
    const angle = Math.atan2(post[1] - before[1], post[0] - before[0]);
    for (const place of WIRE_PLACES[kind]) {
      const [from, to] = [wireAt(posts[i - 1], angle, place), wireAt(post, angle, place)];
      const sag = from.distanceTo(to) * SLACK;
      const hang = (k) => {
        const u = k / WIRE_PIECES;
        const point = from.clone().lerp(to, u);
        point.y -= 4 * u * (1 - u) * sag;
        return point;
      };
      for (let k = 0; k < WIRE_PIECES; k++) points.push(hang(k), hang(k + 1));
    }
  });
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), WIRE_LOOK));
}
