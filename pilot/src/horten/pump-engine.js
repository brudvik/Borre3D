/**
 * @file The fire engine that Horten bought in 1956, modern then, with a water tank and a high-pressure pump in front
 * (Jan Ingar Hansen, Borreminne 1993, pp. 42–46). No photo of it is known, so the shape and the colour are assumed.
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
  layLadder,
  letterEngine,
} from './fire-engine-parts.js';

/**
 * The high-pressure pump in front of the grille: the case, the intake with its lid, two outlets and the gauges.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - its back
 */
function fitFrontPump(build, X) {
  const along = (radius, long) => new THREE.CylinderGeometry(radius, radius, long, 20).rotateZ(Math.PI / 2);
  const across = (radius, long) => new THREE.CylinderGeometry(radius, radius, long, 14).rotateX(Math.PI / 2);
  build.add(along(0.25, 0.26), ENGINE.steel, X + 0.13, 0.78, 0);
  build.add(along(0.19, 0.12), ENGINE.red, X + 0.32, 0.78, 0);
  build.add(along(0.1, 0.16), ENGINE.brass, X + 0.45, 0.78, 0);
  build.add(along(0.125, 0.05), ENGINE.brass, X + 0.55, 0.78, 0);
  for (const side of [-1, 1]) {
    build.add(across(0.055, 0.34), ENGINE.brass, X + 0.16, 0.98, side * 0.27);
    build.add(across(0.08, 0.06), ENGINE.brass, X + 0.16, 0.98, side * 0.46);
    // the hand wheel of the valve
    build.add(
      new THREE.TorusGeometry(0.065, 0.011, 6, 16).rotateX(Math.PI / 2),
      ENGINE.red,
      X + 0.16,
      1.13,
      side * 0.27,
    );
    build.box(0.02, 0.12, 0.02, ENGINE.steel, X + 0.16, 1.01, side * 0.27);
    build.add(along(0.06, 0.05), ENGINE.chrome, X + 0.1, 1.2, side * 0.1);
  }
  build.box(0.06, 0.24, 0.4, ENGINE.steel, X + 0.04, 1.06, 0);
}

/**
 * The engine from 1956, with a cab for the whole crew, lockers behind, and the pump in front.
 *
 * @param {Object} build - from createBuilder
 */
export function buildPumpEngine(build) {
  const { red, chrome, steel, under, rubber } = ENGINE;
  const half = 1.08;
  pressSheet(
    build,
    [
      [1.5, 0.72],
      [1.5, 1.6],
      [2.35, 1.53],
      [2.72, 1.4],
      [2.84, 1.15],
      [2.84, 0.72],
    ],
    1.3,
    red,
  );
  pressSheet(
    build,
    [
      [-0.95, 0.66],
      [-0.95, 2.14],
      [-0.84, 2.3],
      [1.0, 2.27],
      [1.2, 2.13],
      [1.52, 1.5],
      [1.52, 0.66],
    ],
    2 * half - 0.06,
    red,
  );
  // the body with the tank and the lockers
  build.box(2.5, 1.4, 2 * half, red, -2.25, 0.72, 0);
  build.box(6.1, 0.24, 0.9, under, -0.4, 0.46, 0);
  build.box(2.54, 0.05, 2 * half + 0.05, steel, -2.25, 2.12, 0);
  for (const side of [-1, 1]) {
    for (const [X, wide, low] of [
      [-1.5, 0.84, 0.84],
      [-2.25, 0.56, 1.22],
      [-3.02, 0.8, 0.84],
    ]) {
      build.box(wide, 1.98 - low, 0.02, steel, X, low, side * (half + 0.005));
      // the slats of the shutter
      for (let Y = low + 0.09; Y < 1.95; Y += 0.09)
        build.box(wide - 0.02, 0.012, 0.012, under, X, Y, side * (half + 0.014));
      build.box(0.2, 0.03, 0.03, chrome, X, low + 0.05, side * (half + 0.03));
    }
    fitEngineWheel(build, 2.02, side * 0.9, 0.46);
    fitEngineWheel(build, -2.25, side * 0.84, 0.46, 0.46);
    fitWing(build, 2.02, side * 0.9, 0.46);
    build.add(
      new THREE.TorusGeometry(0.53, 0.03, 6, 20, Math.PI),
      rubber,
      -2.25,
      0.46,
      side * (half + 0.005),
    );
    fitHeadlamp(build, [2.72, 1.1, side * 0.82], 0.125, red);
    build.box(1.5, 0.05, 0.3, under, 0.4, 0.5, side * 0.96);
    build.box(0.02, 0.24, 0.02, chrome, 1.48, 1.55, side * 1.16);
    build.box(0.02, 0.2, 0.14, chrome, 1.48, 1.7, side * 1.2);
    build.box(0.03, 0.14, 0.1, ENGINE.tail, -3.52, 0.86, side * 0.92);
  }
  for (let i = 0; i < 6; i++) build.box(0.03, 0.035, 0.9, chrome, 2.93, 0.8 + i * 0.085, 0);
  fitWindscreen(build, [1.4, 1.85], [0.52, 0.84], 0.47);
  fitSidePanes(
    build,
    [
      [0.35, 1.12, 1.55, 2.05],
      [-0.72, 0.15, 1.55, 2.05],
    ],
    half - 0.03,
  );
  drawEngineDoor(build, [0.28, 1.36, 0.76, 2.12], half - 0.027);
  drawEngineDoor(build, [-0.82, 0.22, 0.76, 2.12], half - 0.027);
  letterEngine(build, 'HORTEN BRANNVESEN', [0.27, 1.3], [1.7, 0.16], half - 0.015);
  // the strip on the bonnet, and the vents on its sides
  build.box(1.2, 0.02, 0.035, chrome, 1.95, 1.63, 0, 0, 0, -0.08);
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) build.box(0.8, 0.03, 0.014, chrome, 2.1, 1.14 + i * 0.1, side * 0.655);
  fitFrontPump(build, 2.94);
  fitEngineBumper(build, 3.12, 1.02, chrome);
  // on the roof: the lamp, the horn, two ladders, and the suction hoses along the side
  fitBlueLamp(build, 0.75, 2.31);
  for (const X of [-3.2, -1.2]) build.box(0.05, 0.2, 1.7, steel, X, 2.15, 0);
  layLadder(build, [-3.6, 0.3], 2.36, 0.42);
  layLadder(build, [-3.4, 0.1], 2.47, 0.42, 0.34);
  for (const Z of [-0.35, -0.6]) {
    const hose = new THREE.CylinderGeometry(0.07, 0.07, 2.3, 12).rotateZ(Math.PI / 2);
    build.add(hose, rubber, -2.2, 2.43, Z);
  }
  build.box(0.05, 1.1, 1.3, steel, -3.52, 0.85, 0);
  build.box(0.35, 0.06, 2, under, -3.62, 0.5, 0);
}
