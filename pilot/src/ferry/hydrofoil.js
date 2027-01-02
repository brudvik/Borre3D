/**
 * @file The hydrofoil boat «Øyfoil» at her jetty in Horten: what stands on her, and the foils below her.
 *
 * She and her sister «Fjordfoil» began to run on 1 May 1964. Drawn after a printed photo of the 1960s and a colour
 * photo by Normann of 1966.
 */
import { createBuilder } from '../core/builder.js';
import { signTexture } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { addFlag } from '../landmarks/flags.js';
import { layBar } from '../karljohansvern/ships/ship-hull.js';
import { TOWN } from '../houses/town-records.js';
import { SEA_LEVEL } from './berths.js';
import { FOIL_PAINT, buildFoilHouse, buildFoilHull, buildFoilSaloon } from './hydrofoil-shape.js';

/** The pole of the flag at the stern: metres along, height of its foot, and height of its top. */
const STERN_FLAG = [-9.55, 1.6, 4.5];

/**
 * Lays a white canister with round ends along the boat, with a life raft in it.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - X, the height of its middle, and Z
 * @param {number} thick - half its thickness
 * @param {number} long - metres between the round ends
 */
function layRaftCase(build, [X, Y, Z], thick, long) {
  const { white } = FOIL_PAINT;
  build.add(new THREE.CylinderGeometry(thick, thick, long, 16), white, X, Y, Z, 0, 0, Math.PI / 2);
  for (const e of [1, -1])
    build.add(new THREE.SphereGeometry(thick, 16, 10), white, X + (e * long) / 2, Y, Z);
}

/**
 * Raises the mast with its stays, and the radar in front of it.
 *
 * @param {Object} build - from createBuilder
 */
function raiseFoilMast(build) {
  const { white, steel, dark } = FOIL_PAINT;
  for (const e of [1, -1])
    build.face(
      white,
      [5.15, 4.75, e * 0.16],
      [4.25, 4.75, e * 0.16],
      [3.98, 6.9, e * 0.05],
      [4.2, 6.9, e * 0.05],
    );
  build.face(white, [5.15, 4.75, -0.16], [5.15, 4.75, 0.16], [4.2, 6.9, 0.05], [4.2, 6.9, -0.05]);
  build.face(white, [4.25, 4.75, 0.16], [4.25, 4.75, -0.16], [3.98, 6.9, -0.05], [3.98, 6.9, 0.05]);
  layBar(build, white, [4.1, 6.7, 0], [3.35, 10, 0], 0.07);
  layBar(build, white, [3.62, 8.8, -0.7], [3.62, 8.8, 0.7], 0.05);
  build.box(0.24, 0.3, 0.24, white, 3.5, 9.2, 0);
  for (const e of [1, -1]) layBar(build, steel, [3.5, 9.3, 0], [2.6, 4.7, e * 1.7], 0.018);
  build.box(0.3, 0.55, 0.3, white, 6.2, 4.75, 0);
  build.box(0.2, 0.55, 0.2, white, 6.2, 5.3, 0);
  build.box(2.1, 0.13, 0.22, white, 6.15, 5.85, 0);
  // the floodlight, and the boxes of the life rafts on the roof
  build.add(new THREE.CylinderGeometry(0.17, 0.12, 0.26, 14), dark, 5.75, 5.3, 0.55, 0, 0, Math.PI / 2);
  for (const [X, Z] of [
    [6.3, 1.1],
    [5.3, -1.1],
    [5.3, 1.1],
    [3, 0.9],
  ])
    layRaftCase(build, [X, 5, Z], 0.24, 0.55);
}

/**
 * Hangs the signs and a lifebuoy on both sides.
 *
 * @param {Object} build - from createBuilder
 */
function hangFoilSigns(build) {
  const sign = (text) =>
    standardMaterial({ map: signTexture(text, '#1f2a33', '#eceadf', 512, 96, '600 62px Arial,sans-serif') });
  const [name, route] = [sign('ØYFOIL'), sign('OSLO – HORTEN')];
  const red = paint('#b2362b', { roughness: 0.6 });
  for (const e of [1, -1]) {
    const turn = e > 0 ? 0 : Math.PI;
    build.add(new THREE.PlaneGeometry(0.95, 0.22), name, 4.9, 2.95, e * 2.25, 0, turn + e * 0.17);
    build.box(1.5, 0.3, 0.1, FOIL_PAINT.dark, 5.5, 4.66, e * 1.55);
    build.add(new THREE.PlaneGeometry(1.44, 0.27), route, 5.5, 4.81, e * 1.61, 0, turn);
    build.add(new THREE.TorusGeometry(0.3, 0.07, 10, 30), FOIL_PAINT.white, 4.15, 2.45, e * 2.36);
    for (let i = 0; i < 4; i++) {
      const band = new THREE.TorusGeometry(0.3, 0.074, 10, 6, 0.5).rotateZ((i * Math.PI) / 2 + 0.5);
      build.add(band, red, 4.15, 2.45, e * 2.36);
    }
    // the way in, which stands open towards the jetty
    build.box(0.85, 1.65, 0.04, FOIL_PAINT.dark, 3.45, 1.62, e * 2.42);
  }
}

/**
 * Sets up the rail round the foredeck, the locker, and what lies at the stern.
 *
 * @param {Object} build - from createBuilder
 */
function fitOutDecks(build) {
  const { white, dark, steel } = FOIL_PAINT;
  const rail = [
    [7.5, 1.9, 1.75],
    [8.5, 2.02, 1.28],
    [9.5, 2.16, 0.68],
    [10.2, 2.28, 0.15],
  ];
  for (const e of [1, -1])
    rail.forEach(([X, Y, Z], i) => {
      build.box(0.04, 0.85, 0.04, white, X, Y, e * Z);
      const next = rail[i + 1];
      if (!next) return;
      for (const up of [0.42, 0.84])
        layBar(build, white, [X, Y + up, e * Z], [next[0], next[1] + up, e * next[2]], 0.035);
    });
  build.box(0.8, 0.6, 1, white, 8.35, 2.02, 0);
  build.box(0.12, 0.5, 0.12, dark, 9.35, 2.15, 0);
  for (const Z of [-1.55, -0.55, 0.55, 1.55]) {
    layRaftCase(build, [-9.1, 1.98, Z], 0.31, 0.62);
    build.box(0.05, 0.66, 0.66, steel, -9.1, 1.65, Z);
  }
  layBar(build, white, [STERN_FLAG[0], STERN_FLAG[1], 0], [STERN_FLAG[0] - 0.15, STERN_FLAG[2], 0], 0.045);
  for (const e of [1, -1])
    for (let i = 0; i < 4; i++) build.box(0.05, 0.06, 1.3, dark, -10.12, 0.62 + i * 0.17, e * 1.1);
}

/**
 * The foils, with their struts, and the bars that guard the ones at the stern from the quay.
 *
 * @param {Object} build - from createBuilder
 */
function layFoils(build) {
  const { steel, white, hull } = FOIL_PAINT;
  for (const e of [1, -1]) {
    const tilt = e * -0.62;
    build.box(1, 0.07, 3.6, steel, 4.6, -1, e * 2.35, tilt);
    build.box(0.7, 1.3, 0.09, steel, 4.6, -1.5, e * 1.2);
    build.box(0.8, 0.06, 2.8, steel, -9.7, -1.1, e * 1.9, e * -0.3);
    build.box(0.5, 1.5, 0.12, hull, -10.2, -1, e * 1.25);
    layBar(build, white, [-6.3, 1, e * 2.5], [-8.6, 0.62, e * 3.35], 0.07);
    layBar(build, white, [-8.6, 0.62, e * 3.35], [-10.9, 0.72, e * 2.9], 0.07);
    layBar(build, white, [-10.9, 0.72, e * 2.9], [-10.1, 0.9, e * 2.1], 0.07);
    layBar(build, white, [-8.6, 0.62, e * 3.35], [-8.2, 1.4, e * 2.4], 0.05);
  }
}

/** Lays the boat at the jetty. */
export function moorHydrofoil() {
  const [x, y, angle, long, wide] = TOWN.find(({ id }) => id == 'HORTEN-646').buildings[0].box;
  const build = createBuilder(x, y, SEA_LEVEL, angle);
  buildFoilHull(build);
  buildFoilHouse(build);
  buildFoilSaloon(build);
  raiseFoilMast(build);
  hangFoilSigns(build);
  fitOutDecks(build);
  layFoils(build);
  build.obstruct(0, 0, long / 2 - 0.5, wide / 2 - 0.1);
  build.finish();
  const along = STERN_FLAG[0] - 0.14;
  addFlag(x + Math.cos(angle) * along, y + Math.sin(angle) * along, SEA_LEVEL + STERN_FLAG[2] - 0.05, 3.2);
}
