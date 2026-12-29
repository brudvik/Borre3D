/**
 * @file What is below and around the coaches: trucks with springs, brakes, tanks and boxes, couplings,
 * tail lamps and signs.
 */
import { canvasTexture, linearColour, paint, standardMaterial } from '../core/materials.js';
import { tubeMaker } from './locomotive-roof.js';

/** Radius of the wheels of the coaches in metres. */
export const COACH_WHEEL = 0.48;

/** Half the distance between the axles of a truck, and from the end of a coach to the middle of its truck. */
export const TRUCK = { half: 1.1, fromEnd: 3 };

/**
 * A pack of leaf springs that hangs in its links.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} steel - of the springs
 * @param {number[]} place - X, height of the longest leaf, and Z
 * @param {number} length - of the longest leaf
 */
export function addLeafSpring(build, steel, [X, Y, Z], length) {
  for (let i = 0; i < 6; i++) build.box(length * (1 - i * 0.14), 0.016, 0.075, steel, X, Y - i * 0.018, Z);
  build.box(0.07, 0.15, 0.095, steel, X, Y - 0.11, Z);
  for (const e of [-1, 1]) build.box(0.025, 0.16, 0.05, steel, X + (e * length) / 2, Y, Z);
}

/**
 * An axle box with its lid, and the guides on both sides of it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - of the axle
 * @param {number} R - height of the axle
 * @param {number} side - 1 for the right side and -1 for the left one
 * @param {number} Z - of the frame
 * @param {{blackMat: THREE.Material, steel: THREE.Material}} materials - of the parts
 */
export function addAxleBox(build, X, R, side, Z, { blackMat, steel }) {
  build.box(0.24, 0.26, 0.2, blackMat, X, R - 0.14, side * Z);
  build.box(0.17, 0.17, 0.03, steel, X, R - 0.1, side * (Z + 0.11));
  for (const k of [-0.17, 0.17]) build.box(0.05, 0.42, 0.09, blackMat, X + k, R - 0.16, side * Z);
  build.box(0.4, 0.035, 0.06, blackMat, X, R - 0.2, side * Z);
}

/**
 * One truck: two side frames, a cross beam on springs, and brake blocks at every wheel.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle
 * @param {{blackMat: THREE.Material, steel: THREE.Material}} materials - of the parts
 */
export function addCoachTruck(build, X, materials) {
  const { blackMat, steel } = materials;
  const Z = 0.99;
  build.box(0.36, 0.2, 2.2, blackMat, X, 0.6, 0);
  build.add(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 16), blackMat, X, 0.86, 0);
  for (const q of [-1, 1]) {
    build.box(3.1, 0.13, 0.05, blackMat, X, 0.68, q * Z);
    build.box(3.1, 0.03, 0.1, blackMat, X, 0.8, q * Z);
    build.box(1.2, 0.05, 0.05, blackMat, X, 0.28, q * Z);
    for (const e of [-1, 1]) {
      build.box(0.62, 0.05, 0.05, blackMat, X + e * 0.76, 0.42, q * Z, 0, 0, e * 0.6);
      addAxleBox(build, X + e * TRUCK.half, COACH_WHEEL, q, Z, materials);
      for (const k of [-1, 1]) {
        const at = X + e * TRUCK.half + k * (COACH_WHEEL + 0.05);
        build.box(0.07, 0.3, 0.1, blackMat, at, 0.34, q * 0.755);
        build.box(0.025, 0.4, 0.025, blackMat, at + k * 0.03, 0.5, q * 0.72);
      }
    }
    addLeafSpring(build, steel, [X, 0.56, q * (Z + 0.01)], 0.95);
  }
  for (const e of [-1, 1]) build.box(0.09, 0.12, 2, blackMat, X + e * 1.55, 0.68, 0);
}

/**
 * Buffers, hook, screw coupling and hoses at one end of a vehicle.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} e - 1 for the end towards Horten, and -1 for the other
 * @param {number} face - metres from the middle to the outer side of the end beam
 * @param {{blackMat: THREE.Material, metalMat: THREE.Material}} materials - of the parts
 */
export function addCoupling(build, e, face, { blackMat, metalMat }) {
  const tube = tubeMaker(build, blackMat, 0.022);
  const at = (X, Y, Z) => [e * (face + X), Y, Z];
  const lying = (r0, r1, depth, material, X, Z) =>
    build.add(
      new THREE.CylinderGeometry(r0, r1, depth, 16),
      material,
      e * (face + X),
      1.04,
      Z,
      0,
      0,
      (-e * Math.PI) / 2,
    );
  for (const q of [-0.88, 0.88]) {
    lying(0.15, 0.17, 0.06, blackMat, 0.03, q);
    lying(0.09, 0.12, 0.3, blackMat, 0.2, q);
    lying(0.055, 0.055, 0.3, metalMat, 0.3, q);
    lying(0.245, 0.235, 0.035, blackMat, 0.44, q);
  }
  build.box(0.3, 0.09, 0.05, metalMat, e * (face + 0.13), 1.0, 0);
  build.box(0.06, 0.16, 0.05, metalMat, e * (face + 0.27), 1.0, 0);
  for (const q of [-0.05, 0.05]) tube(at(0.2, 1.03, q), at(0.17, 0.62, q), 0.015);
  build.add(
    new THREE.TorusGeometry(0.06, 0.017, 6, 12),
    metalMat,
    e * (face + 0.17),
    0.58,
    0,
    0,
    Math.PI / 2,
  );
  const hose = [
    [0.02, 0.95],
    [0.14, 0.82],
    [0.16, 0.6],
    [0.1, 0.42],
  ];
  for (const q of [-0.36, 0.36])
    for (let i = 1; i < hose.length; i++)
      tube(at(...hose[i - 1], q * (1 - (i - 1) * 0.05)), at(...hose[i], q * (1 - i * 0.05)), 0.026);
}

/**
 * The parts below the floor between the trucks: trusses, air tank, battery box, brake cylinder with rods, and pipes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} length - of the coach
 * @param {{blackMat: THREE.Material, steel: THREE.Material}} materials - of the parts
 */
export function addUnderfloor(build, length, { blackMat, steel }) {
  const tube = tubeMaker(build, blackMat, 0.028);
  const reach = length / 2 - TRUCK.fromEnd - 1.7;
  for (const q of [-1, 1]) {
    // iron channels along the edges, and trusses that hold the middle up
    build.box(length, 0.2, 0.07, blackMat, 0, 0.98, q * 1.22);
    build.box(length, 0.03, 0.14, blackMat, 0, 0.98, q * 1.2);
    tube([-1.4, 0.42, q * 1.02], [1.4, 0.42, q * 1.02]);
    for (const e of [-1, 1]) {
      tube([e * 1.4, 0.42, q * 1.02], [e * reach, 0.98, q * 1.1]);
      build.box(0.08, 0.56, 0.08, blackMat, e * 1.4, 0.42, q * 1.02);
      build.box(0.16, 0.05, 0.1, blackMat, e * 1.4, 0.4, q * 1.02);
    }
  }
  build.add(new THREE.CylinderGeometry(0.2, 0.2, 1.5, 18), blackMat, -0.35, 0.74, -0.55, 0, 0, Math.PI / 2);
  for (const X of [-0.85, 0.15])
    build.add(new THREE.TorusGeometry(0.206, 0.014, 6, 18), steel, X, 0.74, -0.55, 0, Math.PI / 2);
  build.box(1.25, 0.44, 0.55, blackMat, 0.5, 0.54, 0.78);
  build.box(1.1, 0.36, 0.02, steel, 0.5, 0.58, 1.06);
  for (const X of [0.14, 0.5, 0.86]) build.box(0.03, 0.36, 0.03, blackMat, X, 0.58, 1.07);
  build.add(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 16), steel, -1.15, 0.74, 0.3, 0, 0, Math.PI / 2);
  tube([-1.35, 0.74, 0.3], [-reach - 0.4, 0.6, 0.15], 0.018);
  tube([-0.9, 0.7, 0.3], [reach + 0.4, 0.6, 0.15], 0.018);
  tube([-length / 2 + 0.2, 0.93, 0.36], [length / 2 - 0.2, 0.93, 0.36], 0.024);
}

/**
 * Glass of a lamp that is lit by the train, and not by the time of day.
 *
 * @param {Object} options - for standardMaterial
 */
export function steadyLamp(options) {
  const material = standardMaterial({ ...options, glows: 1 });
  material.userData.followsRoom = true;
  return material;
}

/** Red glass of the lamps at the end of the train. */
const tailGlass = () =>
  steadyLamp({ color: linearColour('#7d1712'), emissive: linearColour('#e0281c'), roughness: 0.25 });

/**
 * Two red lamps on the end of a vehicle, in their brackets.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - of the end wall
 * @returns {THREE.Material} the glass, for those who light them
 */
export function addTailLamps(build, X) {
  const [glass, e] = [tailGlass(), Math.sign(X)];
  const black = paint('#23221f');
  for (const q of [-1.12, 1.12]) {
    build.box(0.16, 0.24, 0.17, black, X + e * 0.1, 1.72, q);
    build.box(0.1, 0.05, 0.1, black, X + e * 0.1, 1.96, q);
    build.add(
      new THREE.CylinderGeometry(0.065, 0.065, 0.02, 18),
      glass,
      X + e * 0.185,
      1.83,
      q,
      0,
      0,
      Math.PI / 2,
    );
    build.box(0.04, 0.05, 0.05, black, X + e * 0.02, 1.68, q);
  }
  return glass;
}

/**
 * A white sign on both sides that tells where the train goes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle
 * @param {number} Z - of the wall
 */
export function addRouteSign(build, X, Z) {
  const map = canvasTexture(768, 96, (c, w, h) => {
    c.fillStyle = '#ece7d8';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = '#1c1b19';
    c.lineWidth = 6;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.font = '700 54px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('HORTEN – SKOPPUM', w / 2, h / 2 + 3, w - 60);
  });
  const material = standardMaterial({ map, roughness: 0.35 });
  material.userData.isGlass = 1;
  const black = paint('#23221f');
  for (const q of [-1, 1]) {
    build.box(1.4, 0.185, 0.015, black, X, 1.785, q * (Z + 0.024));
    build.add(
      new THREE.PlaneGeometry(1.38, 0.172),
      material,
      X,
      1.877,
      q * (Z + 0.034),
      0,
      q > 0 ? 0 : Math.PI,
    );
    for (const k of [-0.72, 0.72]) build.box(0.03, 0.24, 0.03, black, X + k, 1.76, q * (Z + 0.02));
  }
}
