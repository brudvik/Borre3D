/**
 * @file The two oldest fire engines in Horten, from 1936 and 1940 (Jan Ingar Hansen, Borreminne 1993, pp. 42–46).
 *
 * They are drawn after a photo from around 1940 by Olaff, where both are on their way out of the station by Torget.
 * The van in it is taken to be the one from 1940. The red colour is assumed, for the photo is grey, and so is it that
 * both were still in use in 1964.
 */
import { pressSheet } from '../ferry/lorry-model.js';
import {
  ENGINE,
  drawEngineDoor,
  fitBlueLamp,
  fitEngineBumper,
  fitEngineWheel,
  fitHeadlamp,
  fitSidePanes,
  fitWindscreen,
  fitWing,
  layHoseRoll,
  layLadder,
} from './fire-engine-parts.js';

/**
 * The engine from 1936: a long, closed body, an upright grille with a bar across, and a searchlight, a ladder and
 * rolled hoses on the roof.
 *
 * @param {Object} build - from createBuilder
 */
export function buildOldEngine(build) {
  const { red, chrome, under } = ENGINE;
  const half = 0.95;
  pressSheet(
    build,
    [
      [-2.95, 0.66],
      [-3.0, 1.55],
      [-2.84, 1.98],
      [-2.5, 2.12],
      [0.72, 2.12],
      [0.98, 2.0],
      [1.2, 1.42],
      [1.2, 0.66],
    ],
    2 * half,
    red,
  );
  pressSheet(
    build,
    [
      [1.1, 0.72],
      [1.1, 1.4],
      [2.36, 1.3],
      [2.42, 1.2],
      [2.42, 0.72],
    ],
    0.92,
    red,
  );
  build.box(5.4, 0.22, 0.85, under, -0.2, 0.46, 0);
  // the grille: a frame, thin bars, and one across
  build.box(0.05, 0.72, 0.74, chrome, 2.49, 0.64, 0);
  build.box(0.06, 0.62, 0.62, under, 2.495, 0.69, 0);
  for (let i = -5; i <= 5; i++) build.box(0.012, 0.62, 0.012, chrome, 2.53, 0.69, i * 0.055);
  build.box(0.016, 0.8, 0.045, chrome, 2.54, 0.6, 0, 0.78, 0, 0);
  build.add(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), chrome, 2.45, 1.4, 0);
  for (const side of [-1, 1]) {
    fitEngineWheel(build, 1.95, side * 0.82, 0.44, 0.2);
    fitEngineWheel(build, -1.75, side * 0.78, 0.44, 0.34);
    fitWing(build, 1.95, side * 0.84, 0.44, 0.13);
    fitHeadlamp(build, [2.32, 1.06, side * 0.58], 0.125);
    build.box(0.05, 0.3, 0.05, under, 2.2, 0.72, side * 0.58);
    build.box(2.4, 0.045, 0.3, under, 0.25, 0.47, side * 0.92);
    // the vents in the bonnet
    for (let i = 0; i < 7; i++)
      build.box(0.02, 0.28, 0.012, under, 1.45 + i * 0.09, 0.92, side * 0.465, 0, 0, 0.12);
  }
  fitWindscreen(build, [1.1, 1.72], [0.44, 0.74], 0.36);
  fitSidePanes(
    build,
    [
      [0.2, 0.86, 1.45, 1.9],
      [-0.75, -0.05, 1.45, 1.9],
      [-1.7, -1.0, 1.45, 1.9],
    ],
    half,
  );
  drawEngineDoor(build, [0.1, 1.05, 0.72, 2.0], half + 0.003);
  drawEngineDoor(build, [-0.85, 0.05, 0.72, 2.0], half + 0.003);
  fitEngineBumper(build, 2.68, 0.88, chrome);
  // the rack on the roof
  for (const side of [-1, 1]) {
    build.box(3.1, 0.03, 0.03, chrome, -1.2, 2.34, side * 0.8);
    for (let i = 0; i < 5; i++) build.box(0.025, 0.2, 0.025, chrome, -2.7 + i * 0.75, 2.15, side * 0.8);
  }
  layLadder(build, [-2.8, 1.25], 2.28, -0.4);
  layLadder(build, [-2.6, 1.1], 2.39, -0.4, 0.34);
  for (const X of [-2.4, -1.9, -1.4, -0.9]) layHoseRoll(build, [X, 2.37, 0.35], 0.21);
  fitHeadlamp(build, [0.85, 2.36, 0.3], 0.14);
  build.box(0.04, 0.2, 0.04, chrome, 0.78, 2.12, 0.3);
}

/**
 * The van from 1940, with two doors on each side, a rounded grille and a broad bumper of chrome.
 *
 * @param {Object} build - from createBuilder
 */
export function buildCrewVan(build) {
  const { red, chrome, under } = ENGINE;
  const half = 0.92;
  pressSheet(
    build,
    [
      [-2.62, 0.52],
      [-2.68, 1.35],
      [-2.5, 1.74],
      [-2.1, 1.88],
      [0.35, 1.87],
      [0.62, 1.76],
      [0.98, 1.26],
      [0.98, 0.52],
    ],
    2 * half,
    red,
  );
  pressSheet(
    build,
    [
      [0.9, 0.62],
      [0.9, 1.25],
      [1.7, 1.17],
      [2.1, 1.02],
      [2.24, 0.8],
      [2.24, 0.6],
    ],
    1,
    red,
  );
  build.box(4.7, 0.2, 0.85, under, -0.2, 0.36, 0);
  // two fields of thin bars that meet in an edge
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const wide = 0.25 - i * 0.012;
      build.box(0.02, 0.018, wide, chrome, 2.33 - i * 0.012, 0.56 + i * 0.05, side * 0.16, 0, side * 0.35, 0);
    }
    fitEngineWheel(build, 1.5, side * 0.78, 0.38, 0.19);
    fitEngineWheel(build, -1.55, side * 0.78, 0.38, 0.19);
    fitWing(build, 1.5, side * 0.78, 0.38, 0.17);
    fitWing(build, -1.55, side * 0.8, 0.38, 0.14);
    fitHeadlamp(build, [1.92, 0.86, side * 0.66], 0.115, red);
    build.box(1.9, 0.04, 0.2, under, 0, 0.4, side * 0.9);
  }
  build.box(0.03, 0.5, 0.035, chrome, 2.35, 0.55, 0, 0, 0, 0.16);
  fitWindscreen(build, [0.86, 1.52], [0.36, 0.72], 0.62);
  fitSidePanes(
    build,
    [
      [-0.05, 0.52, 1.28, 1.64],
      [-0.8, -0.2, 1.28, 1.64],
    ],
    half,
  );
  drawEngineDoor(build, [-0.12, 0.72, 0.58, 1.72], half + 0.003);
  drawEngineDoor(build, [-0.92, -0.16, 0.58, 1.72], half + 0.003);
  fitEngineBumper(build, 2.46, 0.86, chrome);
  fitBlueLamp(build, 0.3, 1.9);
}
