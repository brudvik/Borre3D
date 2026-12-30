/**
 * @file What stands against the walls of Horten sykehus: the canopy of the main entrance, the low house by the
 * east gable, the steps up to the yard at the back, and the low cover on the lawn.
 *
 * After Widerøe's colour photo 002570 of 19 July 1960 and Normann's photo of 1959. What the low house and the
 * cover were used for is not known.
 */
import { paint } from '../core/materials.js';
import { lampGlobe } from '../core/indoor-light.js';
import { HOSPITAL_FLOORS, MAIN_BLOCK } from './hospital-plan.js';
import { HOSPITAL_SKIN, blockBetween, flatSlab } from './hospital-shell.js';

/** The canopy at the south-east corner. */
const ENTRANCE_CANOPY = { x0: 22.3, x1: 30.7, z1: 3, top: 2.5 };

/** The low house by the gable: its outline, the open part with two doors, and its roof. */
const SIDE_HOUSE = { x0: 30.3, x1: 39.2, z0: -14.9, z1: -7.9, open: 34, depth: 2.2, top: 2.75 };

/** The steps outside, along the end of the low house. */
const YARD_STEPS = { x0: 39.6, x1: 41.8, z1: -6.8, z0: -13.4, count: 18 };

/** The low cover on the lawn. */
const LAWN_COVER = { x0: 5.4, x1: 11.8, z0: 2, z1: 5.6, top: 0.95 };

/**
 * The canopy, with a low wall and thin posts.
 *
 * @param {Object} house - the basement
 */
function buildCanopy(house) {
  const { plaster, brown, concrete } = HOSPITAL_SKIN;
  const { outer } = house;
  const { x0, x1, z1, top } = ENTRANCE_CANOPY;
  flatSlab(outer, [x0 - 0.2, x1 + 0.2, 0.02, z1 + 0.3], top);
  blockBetween(outer, concrete, [x0, x1, 0.02, z1], -0.6, 0);
  blockBetween(outer, plaster, [x0, x0 + 0.22, 0, z1], 0, 1);
  blockBetween(outer, plaster, [x0, 24.7, z1 - 0.22, z1], 0, 1);
  for (const [X, Z] of [
    [x0 + 0.12, z1 - 0.11],
    [24.6, z1 - 0.11],
    [x1 - 0.2, z1 - 0.11],
  ])
    outer.box(0.13, top, 0.13, brown, X, 0, Z);
  // bars of wood in front of the glass beside the door
  for (let i = 0; i < 5; i++) outer.box(0.06, top - 1, 0.06, brown, x0 + 0.5 + i * 0.42, 1, z1 - 0.11);
  outer.add(new THREE.SphereGeometry(0.16, 16, 12), lampGlobe(house.name), 26.2, top - 0.2, 1.5);
  house.floor(x0, x1, -0.4, z1, 0);
  house.floor(x0, x1, z1, z1 + 0.8, 0, -0.12, 'z');
  house.block(x0 + 0.1, z1 / 2, 0.3, z1 / 2);
  house.block((x0 + 24.7) / 2, z1 - 0.1, 1.2, 0.3);
}

/**
 * The low house by the gable, with two brown doors in an open part.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildSideHouse(build) {
  const { plaster, brown, concrete, edge } = HOSPITAL_SKIN;
  const { x0, x1, z0, z1, open, depth, top } = SIDE_HOUSE;
  blockBetween(build, plaster, [open, x1, z0, z1], -0.6, top);
  blockBetween(build, plaster, [x0, open, z0, z1 - depth], -0.6, top);
  blockBetween(build, concrete, [x0, open, z1 - depth, z1], -0.5, 0.01);
  flatSlab(build, [x0 + 0.01, x1 + 0.5, z0 + 0.05, z1 + 0.5], top);
  for (const X of [x0 + 1.1, x0 + 2.5]) {
    build.box(1.1, 2.15, 0.08, brown, X, 0, z1 - depth + 0.03);
    build.box(0.94, 2.03, 0.05, paint('#7d3f2d'), X, 0.02, z1 - depth + 0.07);
  }
  // the wall towards the yard behind stands higher than the roof
  blockBetween(build, plaster, [x0, x1 + 0.3, z0 - 0.1, z0 + 0.18], 2, top + 1);
  blockBetween(build, edge, [x0, x1 + 0.35, z0 - 0.14, z0 + 0.22], top + 1, top + 1.06);
  for (const X of [35.6, 36.7, 37.8]) build.box(0.22, 0.16, 0.03, edge, X, 2.1, z1 + 0.01);
  build.obstruct((x0 + x1) / 2, (z0 + z1) / 2 - 1.1, (x1 - x0) / 2 + 0.2, (z1 - z0) / 2 - 0.9);
  build.obstruct((open + x1) / 2, z1 - 1, (x1 - open) / 2 + 0.2, 1.2);
}

/**
 * The steps from the lower to the upper yard, between two pillars with lanterns.
 *
 * @param {Object} house - the basement
 */
function buildYardSteps(house) {
  const { plaster, concrete, edge, steel } = HOSPITAL_SKIN;
  const { outer } = house;
  const { x0, x1, z0, z1, count } = YARD_STEPS;
  const [low, high] = [-0.35, HOSPITAL_FLOORS[1] - 0.12];
  const [run, rise] = [(z0 - z1) / count, (high - low) / count];
  const X = (x0 + x1) / 2;
  for (let i = 0; i < count; i++)
    outer.box(x1 - x0, 0.7, -run + 0.02, concrete, X, low + (i + 1) * rise - 0.7, z1 + (i + 0.5) * run);
  house.floor(x0, x1, z0, z1, high, low, 'z');
  house.floor(x0, x1, z0 - 1.2, z0, high);
  const slope = Math.atan2(high - low, z1 - z0);
  const length = Math.hypot(high - low, z1 - z0);
  for (const e of [x0, x1]) {
    outer.box(0.05, 0.05, length, steel, e, (low + high) / 2 + 0.9, (z0 + z1) / 2, slope);
    for (const q of [0.05, 0.35, 0.65, 0.95])
      outer.box(0.04, 0.95, 0.04, steel, e, low + (high - low) * q, z1 + (z0 - z1) * q);
    const pillar = e == x0 ? e - 0.15 : e + 0.15;
    outer.box(0.62, 2.4, 0.62, plaster, pillar, high - 1, z0 - 0.35);
    outer.box(0.74, 0.08, 0.74, edge, pillar, high + 1.4, z0 - 0.35);
    outer.add(
      new THREE.CylinderGeometry(0.13, 0.1, 0.3, 12),
      lampGlobe(house.name),
      pillar,
      high + 1.65,
      z0 - 0.35,
    );
    outer.add(new THREE.CylinderGeometry(0.05, 0.22, 0.12, 12), edge, pillar, high + 1.86, z0 - 0.35);
    outer.obstruct(pillar, z0 - 0.35, 0.4, 0.4);
  }
  outer.obstruct(x1 + 0.12, (z0 + z1) / 2, 0.12, (z1 - z0) / 2);
}

/**
 * The low cover on the lawn in front of the house, open towards the west.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildLawnCover(build) {
  const { plaster, steel } = HOSPITAL_SKIN;
  const { x0, x1, z0, z1, top } = LAWN_COVER;
  blockBetween(build, plaster, [x0 + 1.4, x1, z0, z1], -0.8, top);
  for (const Z of [z0 + 0.12, z1 - 0.12])
    blockBetween(build, plaster, [x0 - 1.2, x0 + 1.4, Z - 0.12, Z + 0.12], -0.8, top - 0.25);
  blockBetween(build, steel, [x0 + 1.33, x0 + 1.42, z0 + 0.3, z1 - 0.3], -0.6, top - 0.15);
  flatSlab(build, [x0 - 0.1, x1 + 0.3, z0 - 0.25, z1 + 0.25], top);
  build.obstruct((x0 + x1) / 2 - 0.5, (z0 + z1) / 2, (x1 - x0) / 2 + 1, (z1 - z0) / 2 + 0.4);
}

/**
 * Builds the canopy, the low house, the steps and the cover, and the step at the back door.
 *
 * @param {Object[]} storeys - the open houses, from the basement up
 */
export function buildHospitalEntrances(storeys) {
  const build = storeys[0].outer;
  buildCanopy(storeys[0]);
  buildSideHouse(build);
  buildYardSteps(storeys[0]);
  buildLawnCover(build);
  const { z0 } = MAIN_BLOCK;
  const floor = HOSPITAL_FLOORS[1];
  blockBetween(build, HOSPITAL_SKIN.concrete, [22, 24.6, z0 - 1.8, z0], floor - 0.9, floor - 0.02);
  flatSlab(build, [21.6, 25, z0 - 2, z0 - 0.02], floor + 2.6);
  storeys[1].floor(22, 24.6, z0 - 1.8, z0 + 0.4, floor - 0.02);
  storeys[1].floor(22, 24.6, z0 - 2.8, z0 - 1.8, floor - 0.3, floor - 0.02, 'z');
}
