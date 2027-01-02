/**
 * @file What stands on the jetty for the hydrofoil boats in Horten, which was built in April 1964: the lamp, the posts
 * with old tyres, the barrier, the bollards and the ropes.
 *
 * The jetty is measured in the aerial photo of 18 May 1964, where the shadows of the posts can be seen. What stands on
 * it is from a printed photo of the 1960s.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { lightOutdoorLamp, outdoorLampGlass } from '../core/outdoor-lamps.js';
import { layBar } from '../karljohansvern/ships/ship-hull.js';
import { QUAY_HEIGHT } from './berths.js';
import { PIPE_RAIL, TARRED_TIMBER } from './quay-parts.js';

/** The jetty: its middle, its direction out from land, and half its length and width. */
export const FOIL_JETTY = { at: [1941.9, 3328.6], angle: -0.635, half: [14.25, 3.2] };

/** Where the bundles of posts stand along the jetty, in metres from its middle. */
const FENDERS = [-9.2, -1.4, 6.5];

/** Where the lamp stands: metres along the jetty and across it. */
const LAMP_PLACE = [-0.4, -2.3];

/**
 * Three posts bound together that reach up over the edge, and the tyres that hang on them.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the jetty
 * @param {number} side - 1 for the side towards the ferry, and -1 for the one where the boat lies
 * @param {number[]} tyres - their heights over the planks
 */
function driveFender(build, X, side, tyres) {
  const [Z, wood] = [side * 3.36, paint('#8b8273', { kind: 1 })];
  for (const along of [-0.34, 0, 0.34])
    build.box(0.28, 5.1 - Math.abs(along) * 0.3, 0.28, wood, X + along, -4.2, Z);
  const rubber = paint('#26272a', { roughness: 0.9 });
  for (const high of tyres)
    build.add(new THREE.TorusGeometry(0.34, 0.13, 10, 24), rubber, X, high, Z + side * 0.26, side * 0.08);
}

/**
 * Raises the lamp: a tall thin post with a frosted globe on top.
 *
 * @param {Object} build - from createBuilder
 */
function raiseGlobeLamp(build) {
  const [X, Z] = LAMP_PLACE;
  build.add(new THREE.CylinderGeometry(0.045, 0.07, 6.2, 12), PIPE_RAIL, X, 3.1, Z);
  build.add(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 14), PIPE_RAIL, X, 0.04, Z);
  build.add(new THREE.SphereGeometry(0.24, 20, 14), outdoorLampGlass(), X, 6.38, Z);
  build.add(new THREE.SphereGeometry(0.25, 20, 6, 0, Math.PI * 2, 0, 1), PIPE_RAIL, X, 6.4, Z);
  build.obstruct(X, Z, 0.15, 0.15);
  const { at, angle } = FOIL_JETTY;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  lightOutdoorLamp([at[0] + cos * X + sin * Z, at[1] + sin * X - cos * Z, QUAY_HEIGHT + 6.3], 2.6);
}

/**
 * A rope that hangs between two points.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X, height and Z
 * @param {number[]} to - X, height and Z
 * @param {number} sag - how far it hangs down in the middle
 */
function hangRope(build, from, to, sag) {
  const middle = from.map((value, n) => (value + to[n]) / 2 - (n == 1 ? 2 * sag : 0));
  const curve = new THREE.QuadraticBezierCurve3(
    ...[from, middle, to].map((point) => new THREE.Vector3(...point)),
  );
  build.add(
    new THREE.TubeGeometry(curve, 14, 0.025, 6, false),
    paint('#b8ad94', { roughness: 0.9 }),
    0,
    0,
    0,
  );
}

/**
 * Furnishes the jetty.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function furnishFoilJetty(parts) {
  const { at, angle, half } = FOIL_JETTY;
  const build = createBuilder(...at, QUAY_HEIGHT, angle, parts);
  FENDERS.forEach((X, i) => {
    driveFender(build, X, 1, i == 1 ? [0.35, -0.55] : [-0.35]);
    driveFender(build, X, -1, []);
  });
  raiseGlobeLamp(build);
  // the barrier that is moved when the boat comes
  const [X, Z] = [LAMP_PLACE[0], LAMP_PLACE[1] + 0.35];
  for (const end of [-0.95, 0.95]) {
    build.box(0.05, 0.98, 0.05, PIPE_RAIL, X + end, 0.02, Z);
    build.box(0.07, 0.05, 0.6, PIPE_RAIL, X + end, 0, Z);
  }
  for (const high of [0.5, 0.98]) layBar(build, PIPE_RAIL, [X - 0.95, high, Z], [X + 0.95, high, Z], 0.045);
  build.obstruct(X, Z, 1, 0.2);
  for (const side of [1, -1])
    for (const along of [-12, -4.5, 2.6, 10.2])
      build.box(0.2, 0.36, 0.2, TARRED_TIMBER, along, 0, side * (half[1] - 0.45));
  // the boat is made fast at the bow and at the stern
  hangRope(build, [-4.5, 0.3, -2.75], [-1.9, 0.72, -5.9], 0.12);
  hangRope(build, [13.9, 0.05, -2.7], [17, -0.05, -4.3], 0.45);
  hangRope(build, [13.9, 0.05, -2.9], [17.6, -0.05, -4.3], 0.75);
}
