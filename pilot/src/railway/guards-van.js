/**
 * @file The guard's van: sliding doors for luggage and goods, small windows, steps and lamps. From photos of the last
 * regular passenger train in 1967.
 */
import { addAxleBox, addLeafSpring } from './coach-frame.js';
import { tubeMaker } from './locomotive-roof.js';
import { arch, extrudeProfile } from './vehicle-parts.js';

/** Half the width of the van, the radius of its wheels, and how far from the middle the axles are, in metres. */
export const GUARDS_VAN = { half: 1.5, wheel: 0.5, axle: 2.9 };

/**
 * A sliding door on its rail, with cross braces, handle and bar.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} q - 1 for the right side and -1 for the left one
 * @param {{boards: THREE.Material, trim: THREE.Material, blackMat: THREE.Material}} materials - of the parts
 */
function addSlidingDoor(build, q, { boards, trim, blackMat }) {
  const [X, wall] = [-0.3, GUARDS_VAN.half];
  build.box(2.0, 2.05, 0.05, boards, X, 1.28, q * (wall + 0.05));
  for (const k of [-0.95, 0, 0.95]) build.box(0.09, 2.05, 0.03, trim, X + k, 1.28, q * (wall + 0.085));
  for (const y of [1.28, 2.22, 3.24]) build.box(2.0, 0.09, 0.03, trim, X, y, q * (wall + 0.085));
  for (const e of [-1, 1])
    build.box(1.22, 0.07, 0.02, trim, X + e * 0.475, 1.73, q * (wall + 0.083), 0, 0, e * 0.78);
  build.box(4.4, 0.07, 0.04, blackMat, 0.4, 3.35, q * (wall + 0.11));
  for (const k of [-0.75, 0.75]) {
    build.box(0.06, 0.16, 0.04, blackMat, X + k, 3.24, q * (wall + 0.12));
    build.add(
      new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12),
      blackMat,
      X + k,
      3.43,
      q * (wall + 0.11),
      Math.PI / 2,
    );
  }
  build.box(4.4, 0.04, 0.05, blackMat, 0.4, 1.22, q * (wall + 0.07));
  build.box(0.04, 0.34, 0.04, blackMat, X + 0.82, 2.0, q * (wall + 0.13));
  build.box(0.5, 0.05, 0.02, blackMat, X + 0.95, 1.9, q * (wall + 0.11));
}

/**
 * Builds the van.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} length - its length
 * @param {Object} materials - boards, trim, roof, blackMat, metalMat, steel and glass
 */
export function addVan(build, length, materials) {
  const { boards, trim, roof, blackMat, metalMat, steel, glass } = materials;
  const [half, w] = [length / 2, GUARDS_VAN.half];
  const tube = tubeMaker(build, blackMat, 0.016);
  build.box(length, 0.2, 2.5, blackMat, 0, 0.98, 0);
  build.box(length, 2.28, 2 * w, boards, 0, 1.2, 0);
  extrudeProfile(build, arch(w + 0.08, 3.46, 3.98), -half - 0.12, half + 0.12, roof);
  for (const X of [-half + 0.8, -1.6, 1.6, half - 0.8])
    extrudeProfile(build, arch(w + 0.085, 3.462, 3.99), X - 0.02, X + 0.02, roof);
  for (const q of [-1, 1]) {
    build.box(length + 0.2, 0.09, 0.05, trim, 0, 3.42, q * (w + 0.06));
    for (const [Y, height] of [
      [1.98, 0.07],
      [1.18, 0.1],
    ])
      build.box(length, height, 0.05, trim, 0, Y, q * (w + 0.015));
    for (const X of [-half + 0.05, -half + 1.75, half - 1.85, half - 0.05])
      build.box(0.09, 2.2, 0.04, trim, X, 1.24, q * (w + 0.012));
    addSlidingDoor(build, q, materials);
    for (const X of [-half + 0.9, half - 1.0]) {
      build.box(0.72, 0.7, 0.05, trim, X, 2.3, q * (w + 0.012));
      build.box(0.58, 0.56, 0.04, glass, X, 2.37, q * (w + 0.03));
      // bars that keep the luggage from the glass
      for (let i = 1; i < 5; i++)
        build.box(0.016, 0.56, 0.012, blackMat, X - 0.29 + i * 0.116, 2.37, q * (w + 0.058));
    }
    // steps below the doors, and rails to hold on to
    for (const X of [-0.3, half - 1.85]) {
      build.box(1.0, 0.035, 0.28, blackMat, X, 0.52, q * (w + 0.05));
      for (const k of [-0.42, 0.42]) build.box(0.03, 0.48, 0.03, blackMat, X + k, 0.52, q * (w - 0.02));
    }
    for (const X of [-1.5, 0.95]) {
      tube([X, 1.5, q * (w + 0.09)], [X, 2.5, q * (w + 0.09)]);
      for (const y of [1.5, 2.5]) tube([X, y, q * w], [X, y, q * (w + 0.09)]);
    }
    for (const e of [-1, 1]) {
      const X = e * GUARDS_VAN.axle;
      build.box(1.5, 0.3, 0.05, blackMat, X, 0.7, q * 0.99);
      addAxleBox(build, X, GUARDS_VAN.wheel, q, 1.0, { blackMat, steel });
      addLeafSpring(build, steel, [X, 0.86, q * 1.05], 1.25);
      for (const k of [-1, 1])
        build.box(0.08, 0.32, 0.1, blackMat, X + k * (GUARDS_VAN.wheel + 0.05), 0.36, q * 0.755);
    }
    build.box(2 * GUARDS_VAN.axle, 0.05, 0.05, blackMat, 0, 0.36, q * 0.98);
  }
  build.box(1.4, 0.4, 0.7, blackMat, 0.3, 0.56, -0.7);
  build.add(new THREE.CylinderGeometry(0.17, 0.17, 1.1, 16), blackMat, 0.2, 0.72, 0.6, 0, 0, Math.PI / 2);
  for (const e of [-1, 1]) {
    const X = e * half;
    build.box(0.1, 2.1, 0.95, trim, X + e * 0.03, 1.24, 0);
    build.box(0.05, 0.8, 0.5, glass, X + e * 0.09, 2.25, 0);
    build.box(0.5, 0.06, 1.1, blackMat, X + e * 0.25, 1.14, 0);
    build.box(0.05, 0.035, 0.12, metalMat, X + e * 0.11, 2.05, 0.36);
    for (const q of [-1, 1]) {
      build.box(0.04, 2.2, 0.09, trim, X + e * 0.012, 1.24, q * 1.45);
      tube([X + e * 0.12, 1.4, q * 0.62], [X + e * 0.12, 2.6, q * 0.62]);
    }
    // the ladder to the roof
    for (const q of [0.95, 1.25]) tube([X + e * 0.08, 1.35, e * q], [X + e * 0.08, 3.6, e * q]);
    for (let i = 0; i < 8; i++)
      tube([X + e * 0.08, 1.5 + i * 0.27, e * 0.95], [X + e * 0.08, 1.5 + i * 0.27, e * 1.25]);
    build.add(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10), blackMat, e * (half - 1.4), 3.98, e * 0.45);
    build.add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 12), blackMat, e * (half - 1.4), 4.12, e * 0.45);
  }
  // the chimney of the stove
  build.add(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 10), blackMat, half - 2.3, 4.05, -0.6);
  build.add(new THREE.ConeGeometry(0.12, 0.08, 12), blackMat, half - 2.3, 4.32, -0.6);
}
