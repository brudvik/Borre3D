/**
 * @file The steel coaches of the main line, in the same red as the locomotive.
 *
 * They are drawn after the photo of a train on the Bergen line in 1964 (Leif Ørnelund), where the coaches are of the
 * kind B3. Nobody can get on, so the benches are only painted on the glass. The measures are estimated.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { bareGlass, makeGlass } from '../core/window-glass.js';
import { coachGlassOptions } from '../shading/coach-interior.js';
import {
  addCoachTruck,
  addCoupling,
  addTailLamps,
  addUnderfloor,
  COACH_WHEEL,
  TRUCK,
} from './coach-frame.js';
import { RAILWAY_RED } from './el11.js';
import { arch, extrudeProfile } from './vehicle-parts.js';

/** Length, half the width, and the heights of floor, windows and eaves above the rails, in metres. */
export const STEEL_COACH = {
  length: 21,
  width: 1.52,
  bottom: 1.05,
  sill: 2.02,
  top: 2.94,
  eaves: 3.42,
  crown: 4.02,
};

/** Windows on each side of a coach, and the width of one. */
const PANES = { count: 10, width: 1.18 };

/** Length of the room with the benches in metres. */
const STEEL_SALOON = STEEL_COACH.length - 4.4;

/** Metres from the end of a coach to the middle of its doors. */
const END_DOOR = 0.75;

/**
 * Small letters in cream on the side.
 */
function coachLettering() {
  const map = canvasTexture(512, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#dcc382';
    c.font = '700 40px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('N S B          2', w / 2, h / 2);
  });
  const material = standardMaterial({ map, transparent: true, depthWrite: false });
  material.userData.isGlass = 1;
  return material;
}

/**
 * The materials that all coaches share.
 *
 * @param {Object} materials - blackMat, metalMat and steel
 */
export const steelCoachPaints = (materials) => ({
  ...materials,
  body: paint(RAILWAY_RED, { roughness: 0.45, envMapIntensity: 0.6 }),
  roof: paint('#7f807c', { roughness: 0.75, side: 2 }),
  frame: paint('#a9a59c', { roughness: 0.4, metalness: 0.5 }),
  bellows: paint('#2a2826', { roughness: 0.95 }),
  glass: bareGlass(),
  saloonGlass: makeGlass(
    0.5,
    coachGlassOptions(STEEL_SALOON / PANES.count, STEEL_SALOON / 2, STEEL_COACH.sill),
  ),
  letters: coachLettering(),
});

/**
 * Builds one coach, with X forwards.
 *
 * @param {THREE.Group} group - gets the parts
 * @param {function(number, number): void} addWheels - takes the place of an axle and the radius of its wheels
 * @param {Object} paints - from steelCoachPaints
 * @param {boolean} isLast - has it the red lamps behind?
 * @returns {?THREE.Material} the glass of the red lamps, on the last coach
 */
export function buildSteelCoach(group, addWheels, paints, isLast) {
  const build = createBuilder(0, 0, 0, 0);
  const { length, width, bottom, sill, top, eaves, crown } = STEEL_COACH;
  const { body, roof, frame, bellows, glass, letters, blackMat } = paints;
  const half = length / 2;
  build.box(length, eaves - bottom, 2 * width, body, 0, bottom, 0);
  extrudeProfile(build, arch(width + 0.03, eaves - 0.02, crown), -half, half, roof);
  for (const X of [-7, -3.5, 0, 3.5, 7]) build.box(0.34, 0.16, 0.3, roof, X, crown - 0.06, 0);
  for (const q of [-1, 1]) {
    const face = q * width;
    for (let i = 0; i < PANES.count; i++) {
      const X = ((i + 0.5) / PANES.count - 0.5) * STEEL_SALOON;
      build.box(PANES.width + 0.07, top - sill + 0.07, 0.03, frame, X, sill - 0.035, face);
      build.box(PANES.width, top - sill, 0.045, paints.saloonGlass, X, sill, face);
      build.box(PANES.width, 0.03, 0.055, frame, X, top - 0.27, face);
    }
    for (const e of [-1, 1]) {
      const X = e * (half - END_DOOR);
      for (const k of [-0.42, 0.42]) build.box(0.03, 2.05, 0.03, blackMat, X + k, 1.2, face);
      build.box(0.5, 0.8, 0.045, glass, X, 2.1, face);
      build.box(0.03, 0.9, 0.04, frame, X + e * 0.5, 1.5, face + q * 0.04);
      for (const Y of [0.5, 0.82]) build.box(0.8, 0.04, 0.24, blackMat, X, Y, face - q * 0.1);
    }
    for (const Y of [1.92, 1.1]) build.box(length - 0.1, 0.03, 0.03, body, 0, Y, face);
    build.add(
      new THREE.PlaneGeometry(2.6, 0.32),
      letters,
      ...[0, 1.5, face + q * 0.012, 0, q > 0 ? 0 : Math.PI],
    );
  }
  for (const e of [-1, 1]) {
    build.box(0.5, 2.2, 1.1, bellows, e * (half + 0.24), 1.2, 0);
    addCoupling(build, e, half + 0.05, paints);
    addCoachTruck(build, e * (half - TRUCK.fromEnd), paints);
    for (const k of [-1, 1]) addWheels(e * (half - TRUCK.fromEnd) + k * TRUCK.half, COACH_WHEEL);
  }
  addUnderfloor(build, length, paints);
  const lamps = isLast ? addTailLamps(build, -half) : null;
  build.finish(group);
  return lamps;
}
