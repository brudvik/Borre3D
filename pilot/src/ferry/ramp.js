/**
 * @file What stands around the ramp: guide towers with a lamp, dolphins, and the stairs up to the passenger deck.
 *
 * The parts follow a photo of the berth in Horten in 1950 (Normann, National Library) and the aerial photo of 1954.
 * Moss has its own towers and stairs in moss-berth.js. That both places had the same ramp is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { signTexture } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { lampGlobe, switchLamps } from '../core/indoor-light.js';
import { obstacles } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { QUAY_HEIGHT, SEA_LEVEL, besideBerth } from './berths.js';
import {
  PIPE_RAIL,
  QUAY_SIDE,
  QUAY_TOP,
  TARRED_TIMBER,
  bendPipe,
  driveDolphin,
  placeBollard,
} from './quay-parts.js';
import { buildRamp } from './ramp-apron.js';
import { DECKS } from './ship-plan.js';

/**
 * The stairs beside the ship: metres out from the ramp to the middle of the gate in her side, the steps, and half the
 * width of the way over to her. It is as wide as the gate.
 */
export const GANGWAY = { out: 29.57, side: 9.3, half: 0.85, long: 9.6, opening: 1.3 };

/** Metres from the middle of the ship to the end of the way over to her. */
const SHIP_SIDE = 6.75;

/** The lamps by the ramps. */
export const BERTH_LAMPS = 'fergekai';

/** White paint of railings and stairs. */
export const STAIR_WHITE = paint('#dcdad0', { roughness: 0.7 });

/**
 * Builds a railing of pipes along X.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X, Y and Z of the foot at one end
 * @param {number[]} to - the other end
 * @param {THREE.Material} [material] - paint
 * @param {number[]} [rows] - heights of the pipes above the floor
 */
export function addPipeRailing(build, from, to, material = PIPE_RAIL, rows = [0.52, 1]) {
  const [dx, dy, dz] = [0, 1, 2].map((i) => to[i] - from[i]);
  const flat = Math.hypot(dx, dz);
  const turn = Math.atan2(-dz, dx);
  const [long, rise] = [Math.hypot(flat, dy), Math.atan2(dy, flat)];
  for (const up of rows)
    build.box(
      long,
      0.05,
      0.05,
      material,
      (from[0] + to[0]) / 2,
      (from[1] + to[1]) / 2 + up,
      (from[2] + to[2]) / 2,
      0,
      turn,
      rise,
    );
  const posts = Math.max(1, Math.round(flat / 1.9));
  for (let i = 0; i <= posts; i++) {
    const u = i / posts;
    build.box(
      0.055,
      rows[rows.length - 1] + 0.02,
      0.055,
      material,
      from[0] + dx * u,
      from[1] + dy * u,
      from[2] + dz * u,
    );
  }
}

/**
 * The two black towers that guide the ship, with a sign on one, and a lamp.
 *
 * @param {Object} build - builder at the tip of the ship
 * @param {string} text - on the sign
 */
function buildGuideTowers(build, text) {
  const black = paint('#23211f', { kind: 1 });
  for (const side of [-1, 1]) {
    build.box(0.9, 8.4, 0.75, black, -0.15, -2.6, side * 3.95);
    build.box(1, 0.1, 0.85, QUAY_SIDE, -0.15, 5.8, side * 3.95);
    build.box(0.2, 7.4, 0.5, TARRED_TIMBER, 0.42, -2.4, side * 3.95);
  }
  // the lamp on a bent pipe beside the right tower
  const at = (X, Y) => [X, Y, 3.72];
  bendPipe(build, [at(-0.72, 2.3), at(-0.72, 5.5), at(-1.25, 5.5), at(-1.25, 5.2)], 0.035, 0.3);
  build.add(new THREE.ConeGeometry(0.2, 0.2, 14, 1, true), paint('#3c4440', { side: 2 }), -1.25, 5.12, 3.72);
  build.add(new THREE.SphereGeometry(0.085, 10, 8), lampGlobe(BERTH_LAMPS), -1.25, 5.04, 3.72);
  switchLamps(BERTH_LAMPS, true);
  const board = standardMaterial({
    map: signTexture(text, '#1d1c1a', '#ece8da', 512, 96, '600 50px Arial,sans-serif', '#ece8da'),
  });
  board.userData.isGlass = 1;
  build.box(0.05, 0.32, 1.75, black, -0.66, 4.2, -3.6);
  build.add(new THREE.PlaneGeometry(1.7, 0.3), board, -0.7, 4.36, -3.6, 0, -Math.PI / 2);
}

/**
 * The stairs up to the open part of the passenger deck, on a frame of timber.
 *
 * @param {Object} build - builder at the tip of the ship
 * @param {Object} berth - from BERTHS
 * @param {number} quay - 1 when the quay is on the right seen from land, otherwise -1
 */
function buildGangway(build, berth, quay) {
  const { out, side, half, long, opening } = GANGWAY;
  const top = DECKS.passengers + SEA_LEVEL;
  const steps = 26;
  const rise = (top - QUAY_HEIGHT) / steps;
  // the platform is no longer than the way over, so that one who comes up cannot walk past it
  const [from, to] = [out - opening - 0.05, out + opening + 0.05];
  const foot = from - long;
  const Z = quay * side;
  for (let i = 0; i < steps; i++)
    build.box(
      long / steps + 0.06,
      0.05,
      2 * half,
      STAIR_WHITE,
      foot + (long * (i + 0.5)) / steps,
      QUAY_HEIGHT + rise * (i + 1) - 0.05,
      Z,
    );
  const tilt = Math.atan2(top - QUAY_HEIGHT, long);
  for (const e of [-1, 1]) {
    build.box(
      Math.hypot(long, top - QUAY_HEIGHT),
      0.26,
      0.07,
      STAIR_WHITE,
      foot + long / 2,
      (top + QUAY_HEIGHT) / 2 - 0.22,
      Z + e * half,
      0,
      0,
      tilt,
    );
    addPipeRailing(
      build,
      [foot + 0.2, QUAY_HEIGHT + 0.1, Z + e * half],
      [foot + long, top, Z + e * half],
      STAIR_WHITE,
    );
  }
  // the platform at the top, and the way over to the ship
  build.box(to - from, 0.12, 2 * half + 0.3, STAIR_WHITE, out, top - 0.12, Z);
  const shipSide = quay * SHIP_SIDE;
  build.box(
    2 * opening + 0.1,
    0.09,
    Math.abs(Z - shipSide) - half,
    STAIR_WHITE,
    out,
    top - 0.1,
    (Z + shipSide) / 2 - (quay * half) / 2,
  );
  for (const X of [from + 0.1, to - 0.1])
    for (const e of [-1, 1])
      build.box(0.2, top - QUAY_HEIGHT, 0.2, TARRED_TIMBER, X, QUAY_HEIGHT - 0.1, Z + e * half);
  for (const e of [-1, 1])
    build.box(3.5, 0.12, 0.12, TARRED_TIMBER, out, QUAY_HEIGHT + 2.6, Z + e * half, 0, 0, e * 0.62);
  addPipeRailing(
    build,
    [from, top, Z + quay * (half + 0.1)],
    [to, top, Z + quay * (half + 0.1)],
    STAIR_WHITE,
  );
  addPipeRailing(build, [to, top, Z + quay * half], [to, top, Z - quay * half], STAIR_WHITE);
  for (const X of [-opening, opening])
    addPipeRailing(
      build,
      [out + X, top, Z - quay * half],
      [out + X, top, shipSide + quay * 0.15],
      STAIR_WHITE,
    );

  const angle = berth.out;
  const floor = (along, across, halves, heights) =>
    addFloor({ at: besideBerth(berth, along, across), angle, half: halves, heights, along: 'x' });
  floor(foot + long / 2, side, [long / 2 + 0.05, half], [QUAY_HEIGHT, top]);
  floor(out, side, [opening + 0.05, half], [top, top]);
  floor(out, (side + 6.6) / 2, [opening, (side - 6.6) / 2 + 0.2], [top, top]);
  const block = (along, across, a, b, low, high) =>
    obstacles.push([...besideBerth(berth, along, across), angle, a, b, low, high]);
  for (const e of [-1, 1])
    block(foot + long / 2 + 0.1, side + e * half, long / 2 - 0.05, 0.08, QUAY_HEIGHT - 1, top + 1);
  // thick, so that one who runs up does not step through them
  block(out, side + half + 0.3, opening + 0.6, 0.35, top - 1, top + 1);
  block(to + 0.25, side, 0.4, half + 0.5, top - 1, top + 1);
  blockCrossing(berth, side - half, top);
}

/**
 * Keeps people on the way over to the ship: rails on both sides, and nothing but air at the end when she is away.
 *
 * @param {Object} berth - from BERTHS
 * @param {number} near - metres from the middle of the ship to the platform
 * @param {number} floor - height of the platform
 */
export function blockCrossing(berth, near, floor) {
  const { out, opening } = GANGWAY;
  const block = (along, across, a, b) =>
    obstacles.push([...besideBerth(berth, along, across), berth.out, a, b, floor - 1, floor + 1]);
  for (const e of [-1, 1]) block(out + e * (opening + 0.12), (near + 6.4) / 2, 0.12, (near - 6.4) / 2);
  block(out, 6.35, opening, 0.25);
}

/**
 * Builds the berth.
 *
 * @param {Object} berth - from BERTHS
 * @param {Map} parts - materials and geometries of the harbour
 * @param {Object} looks - the `text` on the guide tower, where the railing by the water goes on `beyond` the ramp in
 *   metres out from the ship and to the side, and `raiseTowers` and `raiseStairs` when the berth has its own
 */
export function buildBerth(berth, parts, { text, beyond, raiseTowers, raiseStairs }) {
  const { tip, out: angle, name } = berth;
  const quay = name == 'Horten' ? 1 : -1;
  const build = createBuilder(...tip, 0, angle, parts);
  buildRamp(build, berth, quay, beyond);
  if (raiseTowers) raiseTowers(build);
  else buildGuideTowers(build, text);
  if (raiseStairs) {
    raiseStairs(build, berth, parts);
    return;
  }
  buildGangway(build, berth, quay);
  for (const [out, side] of [
    [6.5, 7.6],
    [13.5, 7.8],
    [55, 7.7],
  ])
    driveDolphin(besideBerth(berth, out, side), 3.6, parts);
  // rough blocks of concrete at the foot of the dolphins, and drums by the stairs
  for (const [X, long] of [
    [5, 2.6],
    [10, 4.2],
  ])
    build.box(long, 0.42, 1, QUAY_TOP, X, QUAY_HEIGHT - 0.06, quay * 8.75, 0, X * 0.006);
  const drum = paint('#c9c6bc', { roughness: 0.6 });
  for (const [X, Z] of [
    [13.8, 9.1],
    [14.5, 9.2],
    [15.1, 9],
    [14.1, 9.8],
    [14.8, 9.9],
  ]) {
    build.add(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 16), drum, X, QUAY_HEIGHT + 0.44, quay * Z);
    for (const up of [0.29, 0.59, 0.87])
      build.add(new THREE.CylinderGeometry(0.305, 0.305, 0.03, 16), drum, X, QUAY_HEIGHT + up, quay * Z);
  }
  obstacles.push([...besideBerth(berth, 14.5, 9.4), angle, 1.1, 0.75]);
  // the middle one stands between the stairs and the water, so that nobody walks into it on the steps
  for (const [out, side] of [
    [7, 9.2],
    [21, 7.95],
    [47, 9.2],
  ])
    placeBollard(besideBerth(berth, out, side), parts);
}
