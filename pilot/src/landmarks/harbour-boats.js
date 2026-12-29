/**
 * @file The boats in the harbour of Åsgårdstrand: rowing boats and small motor boats along the quay and the piers,
 * sailing boats, two fishing boats, and boats drawn up on land.
 *
 * Places follow the aerial photo of 1960, and colours those of 1960 and 1963. The fishing boats are from 1958.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { hullPoint } from './boat-hull.js';
import { boatShape, buildBoat, draught } from './boat-model.js';
import { createFleet, tone } from './fleet.js';

/** Trestles under the boats on land. */
const TRESTLE = paint('#8a7354', { kind: 1 });

/** Colours of the buoys. */
const BUOYS = ['#e4e0d2', '#e4e0d2', '#c9622c', '#b3322c'];

/** Boats on the water, as for buildBoat. The first fifteen lie along the quay, with the stem towards it. */
const AFLOAT = [
  [430.5, -3557.5, 205, 4.4, 0],
  [431.8, -3561, 205, 4.2, 1],
  [433.8, -3566, 208, 4.6, 0],
  [436.6, -3567.6, 205, 4.2, 5],
  [437.2, -3572, 205, 4.4, 0],
  [440.5, -3579, 210, 5.4, 0],
  [443.2, -3591.6, 200, 3.6, 0],
  [447.2, -3601.5, 100, 5, 1],
  [452.8, -3607.6, 205, 5.6, 1, 'mast'],
  [458.8, -3621.4, 208, 5, 0],
  [465.6, -3631, 183, 9.2, 0, 'cabin'],
  [467.3, -3636.8, 240, 5.6, 2],
  [468.6, -3643, 205, 5, 0],
  [469.8, -3646.6, 135, 5, 1],
  [471.6, -3651, 205, 4.4, 3],
  [478.7, -3656.8, 70, 4.6, 0],
  [482.6, -3653.9, 100, 5, 1],
  [484.8, -3653.4, 100, 4.6, 6],
  [488, -3651.6, 95, 5.4, 2],
  [491.2, -3649.8, 95, 4.8, 1],
  [494.2, -3648.4, 100, 5.4, 0, 'cabin'],
  [497.4, -3646.6, 100, 5, 1],
  [500.8, -3645.6, 100, 6, 0, 'cabin'],
  [506, -3643.6, 105, 6.2, 1, 'cabin'],
  [509, -3642.2, 105, 6.4, 0, 'mast'],
  [512.2, -3640.8, 90, 5, 4],
  [514.4, -3639.8, 95, 5.8, 1],
  [516.6, -3639, 95, 5.2, 0],
  [519.4, -3637, 100, 6.8, 0, 'cabin'],
  [521.6, -3636.2, 95, 6, 1],
  [525, -3634.6, 95, 5, 7],
  [529.5, -3607.9, 178, 7, 0, 'cabin'],
  [458.3, -3537.4, 100, 5.4, 0],
  [460.4, -3537, 95, 5.2, 1],
  [462.8, -3536.6, 85, 5.4, 0],
  [468, -3536.3, 90, 6.8, 2, 'cabin'],
  [475.6, -3533.4, 95, 7, 0, 'mast'],
  [478.6, -3533, 95, 6, 0],
  [483.8, -3529.8, 90, 5, 1],
  // fishing boats, which lay in the harbour in 1958
  [531.2, -3577.3, 113, 11.2, 0, 'cutter'],
  [497.5, -3588.5, 32, 10.4, 2, 'cutter'],
];

/** Boats on land, some of them upside down or under a cover. */
const ASHORE = [
  [416.4, -3566, 20, 6, 0],
  [421.4, -3562, 25, 4.6, 5],
  [419.2, -3573.4, 15, 6.4, 4],
  [426.6, -3575.6, 22, 5.6, 0],
  [420.4, -3578.2, 18, 5.8, 1],
  [423.4, -3591.4, 25, 6.2, 2],
  [428.4, -3589, 25, 6, 1],
  [433.4, -3593.4, 30, 5.6, 1],
];

/**
 * An end of a boat at the gunwale, in metres east and north and height.
 *
 * @param {Array} boat - as for buildBoat
 * @param {number} u - 1 at the stem and -1 at the stern
 */
function boatEnd(boat, u) {
  const [x, y, degrees] = boat;
  const [X, Y] = hullPoint(boatShape(boat), u, 1);
  const angle = (degrees * Math.PI) / 180;
  return [x + Math.cos(angle) * X, y + Math.sin(angle) * X, SEA_LEVEL - draught(boat) + Y];
}

/**
 * Builds boats that lie on the water, and draws them as one mesh with those on land.
 *
 * @param {Array[]} afloat - as for buildBoat
 * @param {Array[]} [ashore] - as for buildBoat
 * @param {Function} [tieUp] - called with the fleet, each boat afloat and its place
 */
export function launchBoats(afloat, ashore = [], tieUp) {
  const fleet = createFleet();
  for (const boat of afloat) {
    const [x, y, degrees, , , kind] = boat;
    const place = [x, y, (degrees * Math.PI) / 180];
    fleet.add(buildBoat(boat, SEA_LEVEL - draught(boat)), place, kind == 'cutter' ? 0.45 : kind ? 0.75 : 1);
    if (tieUp) tieUp(fleet, boat, place);
  }
  for (const boat of ashore) {
    const [x, y, degrees, long] = boat;
    const [ground, angle] = [groundHeight(x, y), (degrees * Math.PI) / 180];
    fleet.add(buildBoat(boat, ground + 0.36), [x, y, angle], 0);
    obstacles.push([x, y, angle, long / 2, long * 0.17]);
  }
  fleet.finish();
}

/**
 * Trestles under boats on land.
 *
 * @param {Array[]} ashore - as for buildBoat
 * @param {Map} parts - parts by material
 */
export function placeTrestles(ashore, parts) {
  for (const [x, y, degrees, long] of ashore) {
    const build = createBuilder(x, y, groundHeight(x, y), (degrees * Math.PI) / 180, parts);
    for (const X of [-long / 4, long / 4]) {
      build.box(0.16, 0.14, 1.5, TRESTLE, X, 0.24, 0);
      for (const e of [-1, 1]) {
        build.box(0.1, 0.36, 0.1, TRESTLE, X, -0.05, e * 0.6);
        // props against the sides
        build.box(0.07, 0.75, 0.07, TRESTLE, X, 0.02, e * long * 0.16, e * 0.35);
      }
    }
  }
}

/**
 * The point in a list that is nearest to another, and how far it is.
 *
 * @param {number[][]} points - metres east and north
 * @param {number[]} place - metres east and north
 */
function nearest(points, place) {
  const [x, y] = place;
  let [found, least] = [null, Infinity];
  for (const point of points) {
    const far = Math.hypot(point[0] - x, point[1] - y);
    if (far < least) [found, least] = [point, far];
  }
  return [found, least];
}

/**
 * Puts all boats in place, and ties them to the posts of the quay and to buoys.
 *
 * @param {Map} parts - parts of the harbour by material
 * @param {number[][]} posts - where ropes can be tied: metres east and north, and height
 * @param {number[][]} line - points of the rope between the poles in the harbour
 */
export function moorBoats(parts, posts, line) {
  launchBoats(AFLOAT, ASHORE, (fleet, boat, place) => {
    const ends = [boatEnd(boat, 0.99), boatEnd(boat, -0.99)];
    const near = ends.map((end) => nearest(posts, end));
    const inner = near[0][1] < near[1][1] ? 0 : 1;
    const [post, far] = near[inner];
    if (far < 9) fleet.tie(place, ends[inner], post, 0.05 + far * 0.07);
    const outer = ends[1 - inner];
    const [pole, reach] = nearest(line, outer);
    if (boat[5] == 'cutter' && far < 9) {
      fleet.tie(place, outer, near[1 - inner][0], 0.3);
      return;
    }
    if (reach < 11) {
      fleet.tie(place, outer, pole, 0.05 + reach * 0.05);
      return;
    }
    // a buoy with an anchor
    const [dx, dy] = [outer[0] - place[0], outer[1] - place[1]];
    const away = 1 + 2.2 / Math.hypot(dx, dy);
    const buoy = [place[0] + dx * away, place[1] + dy * away, SEA_LEVEL + 0.06];
    fleet.tie(place, outer, buoy, 0.12);
    const colour = tone(BUOYS[Math.floor(Math.abs(place[0] * 7 + place[1] * 3)) % BUOYS.length]);
    const float = new Map([
      [colour, [new THREE.SphereGeometry(0.16, 10, 8).translate(buoy[0], buoy[2], -buoy[1])]],
    ]);
    fleet.add(float, [...buoy.slice(0, 2), place[2]], 0.8);
  });
  placeTrestles(ASHORE, parts);
}
