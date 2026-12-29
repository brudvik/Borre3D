/**
 * @file The lower part of the locomotive: frame, trucks, buffers, lamps, steps and rails. From photos of El 1 no. 2001.
 */
import { linearColour, paint } from '../core/materials.js';
import { addCoupling, steadyLamp } from './coach-frame.js';
import { tubeMaker } from './locomotive-roof.js';

/** Where the axles are, from the middle, and the shaft of the motor between them. */
export const DRIVEN = { axles: [2.35, 5], shaft: 3.67, radius: 0.72, crank: 0.3 };

/** Height of the top of the frame above the rails, and half its length to the red beams. */
export const FRAME_TOP = 1.62;

/** Metres from the middle of the locomotive to the face of the red beam. */
const BEAM = 5.86;

/**
 * A lamp in front: a black case with a rim of brass.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X of the glass, height and Z
 * @param {number} radius - of the glass
 * @param {number} e - 1 for the end towards Horten, and -1 for the other
 * @param {THREE.Material} glass - of the lamp
 */
export function addLamp(build, [X, Y, Z], radius, e, glass) {
  const brass = paint('#a88a4c', { metalness: 0.65, roughness: 0.35 });
  const black = paint('#23221f');
  const round = (r0, r1, depth, material, x) =>
    build.add(new THREE.CylinderGeometry(r0, r1, depth, 24), material, x, Y, Z, 0, 0, (-e * Math.PI) / 2);
  round(radius * 1.12, radius * 0.75, radius * 0.95, black, X - e * radius * 0.52);
  build.add(new THREE.TorusGeometry(radius * 1.08, radius * 0.11, 8, 28), brass, X, Y, Z, 0, Math.PI / 2);
  round(radius, radius, 0.012, glass, X - e * 0.004);
}

/**
 * The trucks: plates between the wheels, springs, brakes, motors and sand pipes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} e - 1 for the truck towards Horten, and -1 for the other
 * @param {THREE.Material} black - of the frame
 * @param {THREE.Material} steel - of the springs
 */
function addTruck(build, e, black, steel) {
  const { axles, shaft, radius } = DRIVEN;
  for (const q of [-1, 1]) {
    build.box(4.3, 0.5, 0.05, black, e * shaft, 0.72, q * 0.6);
    for (const X of axles) {
      build.box(0.34, 0.4, 0.14, black, e * X, radius - 0.2, q * 0.62);
      // leaf springs above the axles
      for (let i = 0; i < 5; i++)
        build.box(0.95 - i * 0.16, 0.022, 0.09, steel, e * X, 1.42 - i * 0.026, q * 0.62);
      for (const k of [-1, 1]) {
        // brake blocks and their hangers
        const at = e * X + k * (radius + 0.06);
        build.box(0.09, 0.42, 0.12, black, at, 0.55, q * 0.755, 0, 0, k * 0.1);
        build.box(0.035, 0.75, 0.035, black, at + k * 0.03, 0.72, q * 0.69);
      }
    }
    const tube = tubeMaker(build, black, 0.02);
    for (const X of [axles[0] - 0.95, axles[1] + 0.85])
      tube([e * X, 1.45, q * 0.8], [e * (X + (X < 3 ? 0.18 : -0.12)), 0.16, q * 0.76]);
  }
  build.add(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 20), black, e * shaft, 0.95, 0, Math.PI / 2);
  build.box(1.1, 0.5, 1.15, black, e * shaft, 0.95, 0);
}

/**
 * One end: red beam, buffers, coupling, hoses, steps, lamps, rails and the red guard above the track.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} e - 1 for the end towards Horten, and -1 for the other
 * @param {Object} materials - blackMat, metalMat and the glass `lamp`
 */
function addEnd(build, e, { blackMat, metalMat, lamp }) {
  const red = paint('#9c2f22', { roughness: 0.6 });
  const tube = tubeMaker(build, blackMat, 0.02);
  const at = (X, Y, Z) => [e * X, Y, Z];
  build.box(0.1, 0.46, 2.62, red, e * (BEAM - 0.05), 0.83, 0);
  build.box(0.72, 0.05, 2.62, blackMat, e * 5.62, 1.36, 0);
  for (const q of [-0.88, 0.88]) {
    addLamp(build, at(BEAM + 0.12, 1.55, q * 1.08), 0.13, e, lamp);
    build.box(0.05, 0.12, 0.05, blackMat, e * (BEAM - 0.02), 1.38, q * 1.08);
  }
  addCoupling(build, e, BEAM, { blackMat, metalMat });
  // the plate one walks on to the next vehicle over, folded up, and the rails beside it
  build.box(
    0.03,
    0.5,
    0.86,
    paint('#3c3e3a', { metalness: 0.4, roughness: 0.5 }),
    e * (BEAM + 0.02),
    1.42,
    0,
    0,
    0,
    e * 0.12,
  );
  for (const q of [-1, 1]) {
    tube(at(BEAM, 1.4, q * 1.27), at(BEAM - 0.18, 2.42, q * 1.2));
    tube(at(BEAM - 0.18, 2.42, q * 1.2), at(BEAM - 0.18, 2.42, q * 0.62));
    tube(at(BEAM - 0.18, 2.42, q * 0.62), at(BEAM, 1.4, q * 0.56));
    tube(at(BEAM - 0.09, 1.92, q * 1.235), at(BEAM - 0.09, 1.92, q * 0.59), 0.014);
    // steps up to the plate
    for (const [y, out] of [
      [0.42, 1.32],
      [0.82, 1.3],
    ])
      build.box(0.42, 0.035, 0.24, blackMat, e * 5.5, y, q * (out - 0.04));
    for (const k of [-0.2, 0.2]) build.box(0.035, 1, 0.035, blackMat, e * 5.5 + k, 0.42, q * 1.38);
  }
  // the guard that clears the rails
  build.box(0.05, 0.42, 2.2, red, e * (BEAM - 0.12), 0.2, 0, 0, 0, e * -0.2);
  for (const q of [-0.8, 0.8]) build.box(0.05, 0.4, 0.06, blackMat, e * (BEAM - 0.2), 0.52, q);
}

/**
 * Builds the frame of the locomotive with everything below and in front.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} materials - blackMat, metalMat and darkSteel
 * @returns {Object} the glass of the lamps in front, by end
 */
export function addLocomotiveFrame(build, { blackMat, metalMat, darkSteel }) {
  const lampGlass = () =>
    steadyLamp({ color: linearColour('#f4ecd2'), emissive: linearColour('#ffe2a8'), roughness: 0.2 });
  const lamps = { 1: lampGlass(), [-1]: lampGlass() };
  const { shaft } = DRIVEN;
  build.box(2 * BEAM - 0.7, 0.24, 2.5, blackMat, 0, FRAME_TOP - 0.24, 0);
  for (const q of [-1, 1]) {
    build.box(2 * BEAM - 0.7, 0.05, 0.12, blackMat, 0, FRAME_TOP - 0.05, q * 1.3);
    build.box(2 * BEAM - 0.7, 0.04, 0.1, blackMat, 0, FRAME_TOP - 0.26, q * 1.27);
    // the long air tank below the cab, with its straps
    build.add(
      new THREE.CylinderGeometry(0.17, 0.17, 2.7, 16),
      darkSteel,
      0,
      1.2,
      q * 1.08,
      0,
      0,
      Math.PI / 2,
    );
    for (const X of [-0.95, 0, 0.95])
      build.add(new THREE.TorusGeometry(0.178, 0.014, 6, 18), blackMat, X, 1.2, q * 1.08, 0, Math.PI / 2);
    build.box(1.5, 0.5, 0.5, blackMat, 0, 0.5, q * 0.85);
    for (let i = 0; i < 5; i++) build.box(1.36, 0.02, 0.03, darkSteel, 0, 0.58 + i * 0.085, q * 1.105);
  }
  for (const e of [-1, 1]) {
    addTruck(build, e, blackMat, darkSteel);
    addEnd(build, e, { blackMat, metalMat, lamp: lamps[e] });
    build.box(0.2, 0.3, 1.9, blackMat, e * shaft, 1.2, 0);
  }
  return lamps;
}

/**
 * The bright rods between the wheels and the shaft of the motor. They swing as the wheels turn.
 *
 * @param {THREE.Group} group - the locomotive
 * @param {THREE.Material} metal - of the rods
 * @returns {function(number): void} moves the rods, from the metres rolled towards Horten
 */
export function addRods(group, metal) {
  const { axles, shaft, radius, crank } = DRIVEN;
  const rods = [];
  for (const e of [-1, 1])
    for (const q of [-1, 1]) {
      const rod = new THREE.Group();
      const parts = [
        [new THREE.BoxGeometry(axles[1] - axles[0], 0.1, 0.045), (axles[0] + axles[1]) / 2],
        ...[...axles, shaft].map((X) => [
          new THREE.CylinderGeometry(0.105, 0.105, 0.08, 16).rotateX(Math.PI / 2),
          X,
        ]),
      ];
      for (const [geometry, X] of parts) {
        const part = new THREE.Mesh(geometry, metal);
        part.position.set(e * X, 0, 0);
        part.castShadow = true;
        rod.add(part);
      }
      group.add(rod);
      rods.push({ rod, q });
    }
  return (rolled) => {
    for (const { rod, q } of rods) {
      const angle = -rolled / radius + (q > 0 ? 0 : Math.PI / 2);
      rod.position.set(crank * Math.cos(angle), radius + crank * Math.sin(angle), q * 0.96);
    }
  };
}
