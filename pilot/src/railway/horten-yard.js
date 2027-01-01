/**
 * @file The station yard in Horten: the steel gantries that carry the wires over all the tracks, and buffer stops.
 *
 * Places read in the aerial photo of 18 May 1964, and the look from Widerøe's colour photo of 30 September 1964.
 */
import { createBuilder } from '../core/builder.js';
import { vec3 } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { RAILWAY, YARD_TRACKS } from './alignment.js';
import { addRod, CARRIER_HEIGHT, hangWires, lineMaterials, WIRE_HEIGHT } from './overhead-line.js';

/** Both legs of each gantry: metres east and north. */
const GANTRIES = [
  [
    [1672.5, 2961.5],
    [1690.5, 2954.5],
  ],
  [
    [1690.5, 3012.5],
    [1720, 3001],
  ],
  [
    [1708.5, 3063.5],
    [1743, 3049.5],
  ],
  [
    [1737.5, 3118.5],
    [1772.5, 3104.5],
  ],
  [
    [1762, 3173],
    [1797, 3159],
  ],
  [
    [1777.5, 3232],
    [1807, 3220.5],
  ],
];

/** The tracks in the yard that have wires: the run-around track, the third and the fourth. */
const ELECTRIC = [0, 1, 3];

/** Height of the gantries above the rails. */
const GANTRY_HEIGHT = 8.1;

/** Where the main line leaves its wooden masts for the gantries. */
export const YARD_START = [1672, 2943];

/**
 * One gantry: two lattice legs and a lattice beam.
 *
 * @param {number[]} a - the leg on the side of the town
 * @param {number[]} b - the leg on the side of the fjord
 * @param {number} rail - height of the rails
 */
function buildGantry(a, b, rail) {
  const { iron } = lineMaterials;
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const build = createBuilder((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rail, angle);
  for (const [e, foot] of [
    [-1, a],
    [1, b],
  ]) {
    const down = groundHeight(...foot) - rail - 0.3;
    for (const k of [-0.18, 0.18])
      build.box(0.09, GANTRY_HEIGHT - down, 0.3, iron, (e * length) / 2 + k, down, 0);
    for (let h = 0.4; h < GANTRY_HEIGHT; h += 0.7)
      build.box(0.4, 0.05, 0.05, iron, (e * length) / 2, h, 0.1, 0, 0, h % 1.4 < 0.7 ? 0.8 : -0.8);
    obstacles.push([...foot, angle, 0.35, 0.3]);
  }
  for (const h of [GANTRY_HEIGHT - 0.6, GANTRY_HEIGHT]) build.box(length, 0.09, 0.3, iron, 0, h, 0);
  const parts = Math.round(length / 0.9);
  for (let i = 0; i < parts; i++)
    build.box(
      1,
      0.045,
      0.045,
      iron,
      ((i + 0.5) / parts - 0.5) * length,
      GANTRY_HEIGHT - 0.28,
      0,
      0,
      0,
      i % 2 ? 0.6 : -0.6,
    );
  build.finish();
}

/**
 * Hangs the wires of one track from the gantries it passes under.
 *
 * @param {Object} track - from createTrack
 * @param {?THREE.Vector3[]} before - the wires at the support before the yard, for the main track
 */
function wireTrack(track, before) {
  let last = before;
  for (const [a, b] of GANTRIES) {
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = track.distanceAt(...middle);
    if (s < 3 || s > track.length - 3) continue;
    // the gantries stand square to the tracks, so the nearest point is below the beam
    const [x, y, z] = track.at(s);
    const across = Math.hypot(x - middle[0], y - middle[1]);
    if (across > Math.hypot(b[0] - a[0], b[1] - a[1]) / 2) continue;
    const rail = z + 0.375;
    const wires = [vec3(x, rail + WIRE_HEIGHT, -y), vec3(x, rail + CARRIER_HEIGHT, -y)];
    addRod(wires[1], vec3(x, rail + GANTRY_HEIGHT - 0.6, -y), 0.05, lineMaterials.insulator);
    addRod(wires[0], vec3(x + 0.9, rail + GANTRY_HEIGHT - 0.6, -y), 0.02, lineMaterials.iron);
    if (last) hangWires(last, wires);
    last = wires;
  }
}

/**
 * A buffer stop of old rails at the end of a track.
 *
 * @param {Object} track - from createTrack
 */
export function buildBufferStop(track) {
  const [x, y, z, angle] = track.at(track.length - 0.6);
  const build = createBuilder(x, y, z, angle);
  const [rust, wood] = [paint('#5e4030'), paint('#5a4636')];
  for (const e of [-0.75, 0.75]) {
    build.box(0.12, 1.3, 0.12, rust, 0, 0.2, e);
    build.box(1.6, 0.1, 0.1, rust, 0.6, 0.75, e, 0, 0, -0.75);
  }
  build.box(0.24, 0.32, 2.3, wood, -0.1, 1.05, 0);
  build.finish();
  obstacles.push([x, y, angle, 0.5, 1.3]);
}

/**
 * Builds the gantries, the wires and the buffer stops.
 *
 * @param {THREE.Vector3[]} before - the wires of the main line where the yard begins
 */
export function buildHortenYard(before) {
  for (const [a, b] of GANTRIES) {
    const s = RAILWAY.distanceAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    buildGantry(a, b, RAILWAY.at(s)[2] + 0.375);
  }
  wireTrack(RAILWAY, before);
  for (const i of ELECTRIC) wireTrack(YARD_TRACKS[i], null);
  // the run-around track is joined to the main track at both ends, and the others end here
  for (const track of YARD_TRACKS.slice(1)) buildBufferStop(track);
}
