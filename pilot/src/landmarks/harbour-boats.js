/**
 * @file The boats in the harbour of Åsgårdstrand: rowing boats and small motor boats along the quay and the piers,
 * sailing boats, a fishing boat, and boats drawn up on land. Where they lay is in `harbour-berths.js`.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { hullPoint } from './boat-hull.js';
import { boatShape, buildBoat, draught } from './boat-model.js';
import { createFleet, tone } from './fleet.js';
import { AFLOAT, ASHORE } from './harbour-berths.js';

/** Trestles under the boats on land. */
const TRESTLE = paint('#8a7354', { kind: 1 });

/** Colours of the buoys. */
const BUOYS = ['#e4e0d2', '#e4e0d2', '#c9622c', '#b3322c'];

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
 * @returns {THREE.Mesh} all of them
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
  return fleet.finish();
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
 * @param {Array[]} [afloat] - as for buildBoat; the boats of Åsgårdstrand unless others are given
 * @param {Array[]} [ashore] - as for buildBoat
 */
export function moorBoats(parts, posts, line, afloat = AFLOAT, ashore = ASHORE) {
  launchBoats(afloat, ashore, (fleet, boat, place) => {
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
  placeTrestles(ashore, parts);
}
