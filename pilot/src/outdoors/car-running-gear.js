/**
 * @file The wheels and the wings of a car, and what is seen through its windows: seats, steering wheel and wipers.
 */
import { WHEEL, WHEEL_ARCH } from './car-shapes.js';
import { sheetOf } from './car-surfaces.js';

/** A round thing seen from the side of the car. */
const disc = (radius, depth, parts = 22) =>
  new THREE.CylinderGeometry(radius, radius, depth, parts).rotateX(Math.PI / 2);

/** The side of a tyre: distance from the hub and across. */
const TYRE_SIDE = [
  [0.2, -0.07],
  [0.265, -0.085],
  [0.3, -0.075],
  [WHEEL, -0.05],
  [WHEEL, 0.05],
  [0.3, 0.075],
  [0.265, 0.085],
  [0.2, 0.07],
];

/**
 * The four wheels, with rims in the colour of the car and domed hubcaps.
 *
 * @param {Object} build - from createBuilder
 * @param {Object} shape - from CAR_SHAPES
 * @param {number[]} tracks - distance from the middle to the rear and front wheels
 * @param {Object} paints - materials
 */
export function fitWheels(build, { wheels }, tracks, { rubber, lacquer, chrome, under }) {
  for (const side of [-1, 1])
    wheels.forEach((hub, i) => {
      const at = [hub, WHEEL, side * tracks[i]];
      const out = (depth) => [hub, WHEEL, side * (tracks[i] + depth)];
      const tyre = new THREE.LatheGeometry(
        TYRE_SIDE.map(([r, v]) => new THREE.Vector2(r, v)),
        20,
      );
      build.add(tyre.rotateX(Math.PI / 2), rubber, ...at);
      build.add(disc(0.21, 0.1), under, ...at);
      build.add(new THREE.TorusGeometry(0.195, 0.014, 4, 18), lacquer, ...out(0.066));
      build.add(disc(0.19, 0.012), lacquer, ...out(0.052));
      const cap = new THREE.SphereGeometry(0.125, 14, 4, 0, 2 * Math.PI, 0, Math.PI / 2);
      build.add(cap.scale(1, 0.42, 1).rotateX((side * Math.PI) / 2), chrome, ...out(0.056));
    });
}

/**
 * Rounded lips along the openings for the wheels.
 *
 * @param {Object} build - from createBuilder
 * @param {number} hub - metres ahead of the middle
 * @param {number} z - half the width there
 * @param {THREE.Material} lacquer - the painted metal
 */
export function edgeArch(build, hub, z, lacquer) {
  for (const side of [-1, 1])
    build.add(new THREE.TorusGeometry(WHEEL_ARCH, 0.016, 4, 16, Math.PI), lacquer, hub, WHEEL, side * z);
}

/**
 * Wings that stand free from the body, with running boards between them.
 *
 * @param {Object} build - from createBuilder
 * @param {Object} shape - from CAR_SHAPES
 * @param {Object} paints - materials
 */
export function fitFreeWings(build, { wheels, freeWings: { inner, outer } }, { lacquer, rubber, chrome }) {
  for (const side of [-1, 1]) {
    wheels.forEach((hub, k) => {
      const rows = [];
      for (let j = 0; j <= 7; j++) {
        const bend = ((j / 7) * Math.PI) / 2;
        const [reach, z] = [
          WHEEL_ARCH + 0.115 * Math.cos(bend) ** 0.8,
          inner + (outer - inner) * Math.sin(bend) ** 0.8,
        ];
        const row = [];
        for (let i = 0; i <= 18; i++) {
          const turn = -0.12 + (i / 18) * (Math.PI + 0.24);
          // the wing reaches farther away from the doors
          const stretch = Math.cos(turn) * (k ? 1 : -1) > 0 ? 1.16 : 1.04;
          row.push([hub + Math.cos(turn) * reach * stretch, WHEEL + Math.sin(turn) * reach, side * z]);
        }
        rows.push(side > 0 ? row : row.reverse());
      }
      build.add(sheetOf(rows), lacquer, 0, 0, 0);
    });
    const [from, to] = [wheels[0] + 0.42, wheels[1] - 0.42];
    const middle = side * (outer - 0.08);
    build.box(to - from, 0.035, 0.2, rubber, (from + to) / 2, 0.29, middle);
    build.box(to - from, 0.022, 0.014, chrome, (from + to) / 2, 0.3, side * (outer + 0.025));
  }
}

/**
 * What is seen through the windows, and what sits around them: a dark floor, seats, the steering wheel, wipers and a
 * mirror.
 *
 * @param {Object} build - from createBuilder
 * @param {Object} cabin - from CAR_SHAPES
 * @param {number} seats - rows of seats
 * @param {Object} paints - materials
 */
export function fitInside(build, { low, front, back, half, bow }, seats, { under, seat, chrome, rubber }) {
  const [ahead, behind] = [front[0] - bow - 0.1, back[0] + 0.28];
  build.box(ahead - behind, 0.012, 2 * half[0] - 0.12, under, (ahead + behind) / 2, low + 0.04, 0);
  build.box(0.2, 0.09, 2 * half[0] - 0.36, under, ahead - 0.1, low + 0.045, 0);
  for (let i = 0; i < seats; i++) {
    const cushion = new THREE.SphereGeometry(1, 14, 8);
    const at = cushion.attributes.position;
    // from a ball to a cushion with a flat top and round edges
    const puff = (v) => Math.sign(v) * Math.abs(v) ** 0.45;
    for (let k = 0; k < at.count; k++) at.setXYZ(k, puff(at.getX(k)), puff(at.getY(k)), puff(at.getZ(k)));
    cushion.scale(0.075, 0.2, half[0] - 0.13).computeVertexNormals();
    // the last seat stands clear of the rear window
    const x = Math.max(front[0] - 1.02 - i * 0.78, (back[0] + back[1]) / 2 + 0.2);
    build.add(cushion, seat, x, low - (i ? 0.05 : 0), 0, 0, 0, 0.16);
  }
  const wheel = new THREE.TorusGeometry(0.17, 0.011, 4, 18).rotateY(Math.PI / 2).rotateZ(0.5);
  build.add(wheel, seats > 2 ? rubber : seat, front[0] - 0.5, low + 0.11, -half[0] * 0.47);
  // the wipers rest on the windscreen
  const onScreen = (t, z) => [
    front[0] + (front[1] - front[0]) * t - bow * (z / half[0]) ** 2 + 0.03,
    low + 0.455 * t,
    z,
  ];
  for (const z of [-0.44, 0.06]) {
    const ends = [onScreen(0.03, z), onScreen(0.13, z + 0.36)].map((p) => new THREE.Vector3(...p));
    build.add(new THREE.TubeGeometry(new THREE.LineCurve3(...ends), 1, 0.006, 5), rubber, 0, 0, 0);
  }
  build.add(
    new THREE.SphereGeometry(0.055, 10, 6).scale(0.45, 0.8, 1.1),
    chrome,
    front[0] - 0.28,
    low + 0.13,
    -half[0] - 0.1,
  );
  build.box(0.014, 0.014, 0.12, chrome, front[0] - 0.27, low + 0.1, -half[0] - 0.04);
}
