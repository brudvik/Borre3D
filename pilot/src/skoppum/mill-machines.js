/**
 * @file The machines of Sande mølle: three pairs of stones for feed along the north wall, two double roller mills below
 * hoppers from the loft, the elevators, and the shaft under the ceiling that drives them with belts.
 *
 * What there was is from Gjengangeren, 18 September 1953. How the machines looked is assumed, after mills of the time.
 */
import { MILL_LOFT } from './mill-plan.js';

/** Where the three pairs of stones are along the north wall, and how far from the middle. */
const GRINDERS = { along: [-3.4, -1.1, 1.2], across: -4.55 };

/** The two roller mills: along and across the house. */
const ROLLERS = [
  [0.9, 0.2],
  [3.3, 0.2],
];

/** The shaft under the ceiling: how far across the house, its height, and from where to where. */
const SHAFT = { Z: -2.55, y: 3.35, from: -5.2, to: 6.4 };

/** The elevators: where each pair of casings stands. */
const ELEVATORS = [
  [6.1, -3.9],
  [6.1, -0.3],
  [-5, -3.4],
];

/**
 * A wheel for a belt, which turns around X.
 *
 * @param {number} radius - metres
 * @param {number} wide - metres
 */
const beltWheel = (radius, wide) => new THREE.CylinderGeometry(radius, radius, wide, 28).rotateZ(Math.PI / 2);

/**
 * A hopper that gets narrower downwards.
 *
 * @param {number} top - width at the top
 * @param {number} foot - width at the bottom
 * @param {number} high - metres
 */
const hopperShape = (top, foot, high) =>
  new THREE.CylinderGeometry(top * Math.SQRT1_2, foot * Math.SQRT1_2, high, 4).rotateY(Math.PI / 4);

/**
 * A belt between two wheels, as two thin strips.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - where it runs
 * @param {number[]} upper - Z, height and radius of the wheel above
 * @param {number[]} lower - the same for the wheel below
 */
function runBelt(house, X, [z0, y0, r0], [z1, y1, r1]) {
  const leather = house.paint('#6a4b31', { roughness: 0.8, side: 2 });
  const way = new THREE.Vector2(z1 - z0, y1 - y0);
  const long = way.length();
  const out = new THREE.Vector2(way.y, -way.x).normalize();
  for (const e of [-1, 1]) {
    const from = [z0 + out.x * r0 * e, y0 + out.y * r0 * e];
    const to = [z1 + out.x * r1 * e, y1 + out.y * r1 * e];
    const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    const tilt = Math.atan2(to[0] - from[0], to[1] - from[1]);
    house.inner.box(0.13, long, 0.012, leather, X, middle[1] - long / 2, middle[0], tilt);
  }
}

/**
 * One pair of stones in a round casing of wood on a strong bench, with a hopper and a spout for the sack.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 */
function raiseGrinder(house, X) {
  const { inner, paint } = house;
  const Z = GRINDERS.across;
  const wood = paint('#8d7449', { kind: 1 });
  const dark = paint('#665238', { kind: 1 });
  const iron = paint('#3f403f', { roughness: 0.5, metalness: 0.4 });
  for (const u of [-0.72, 0.72])
    for (const v of [-0.6, 0.6]) inner.box(0.16, 0.72, 0.16, dark, X + u, 0, Z + v);
  inner.box(1.75, 0.16, 1.5, dark, X, 0.72, Z);
  inner.add(new THREE.CylinderGeometry(0.72, 0.72, 0.58, 36), wood, X, 1.17, Z);
  for (const y of [0.98, 1.36]) inner.add(new THREE.CylinderGeometry(0.73, 0.73, 0.04, 36), iron, X, y, Z);
  for (const u of [-0.42, 0.42])
    for (const v of [-0.42, 0.42]) inner.box(0.07, 0.5, 0.07, dark, X + u, 1.46, Z + v);
  inner.add(hopperShape(1.05, 0.22, 0.62), paint('#9b8458', { kind: 1, side: 2 }), X, 2.06, Z);
  // the pipe from the bin in the loft
  inner.add(new THREE.CylinderGeometry(0.09, 0.09, MILL_LOFT - 2.3, 14), iron, X, (MILL_LOFT + 2.3) / 2, Z);
  // the spout in front, where the sack hangs
  inner.box(0.24, 0.55, 0.2, wood, X, 0.62, Z + 0.82, 0.5);
  inner.box(0.4, 0.03, 0.05, iron, X, 0.72, Z + 1.05);
  // the wheel that sets the distance between the stones
  inner.add(new THREE.TorusGeometry(0.15, 0.018, 8, 24), iron, X + 0.55, 0.82, Z + 0.8);
  inner.add(beltWheel(0.3, 0.16), iron, X - 1, 0.5, Z + 0.1);
  inner.add(
    new THREE.CylinderGeometry(0.035, 0.035, 1, 10).rotateZ(Math.PI / 2),
    iron,
    X - 0.6,
    0.5,
    Z + 0.1,
  );
  inner.add(beltWheel(0.36, 0.16), paint('#7a6a4c', { kind: 1 }), X - 1, SHAFT.y, SHAFT.Z);
  runBelt(house, X - 1, [SHAFT.Z, SHAFT.y, 0.36], [Z + 0.1, 0.5, 0.3]);
  house.block(X - 0.1, Z - 0.1, 1.15, 1.05);
}

/**
 * A double roller mill: a painted case of cast iron with two pairs of rollers, below a hopper with a pipe of glass.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X and Z of its middle
 */
function raiseRollers(house, [X, Z]) {
  const { inner, paint } = house;
  const green = paint('#40574a', { roughness: 0.45 });
  const iron = paint('#3a3b3b', { roughness: 0.45, metalness: 0.4 });
  const brass = paint('#a98742', { roughness: 0.35, metalness: 0.5 });
  const glass = paint('#cfdedb', { transparent: true, opacity: 0.32, roughness: 0.05, depthWrite: false });
  inner.box(1.5, 0.14, 1.35, iron, X, 0, Z);
  inner.box(1.3, 0.86, 0.72, green, X, 0.14, Z);
  // the case slopes inwards over the rollers on both sides
  for (const e of [-1, 1]) {
    inner.box(1.3, 0.78, 0.1, green, X, 0.3, Z + e * 0.5, e * -0.32);
    inner.box(1.1, 0.24, 0.03, glass, X, 1.08, Z + e * 0.42, e * -0.5);
    for (const u of [-0.48, 0.48]) {
      inner.add(new THREE.TorusGeometry(0.13, 0.017, 8, 24), brass, X + u, 0.72, Z + e * 0.66);
      inner.box(0.03, 0.03, 0.14, brass, X + u, 0.7, Z + e * 0.59);
    }
  }
  inner.box(1.3, 0.36, 0.6, green, X, 1, Z);
  inner.box(1.38, 0.05, 0.68, iron, X, 1.36, Z);
  inner.box(0.5, 0.1, 0.01, brass, X, 0.52, Z + 0.6);
  // corn slides through the pipe of glass, so that the miller sees it
  inner.add(new THREE.CylinderGeometry(0.13, 0.13, 0.62, 18), glass, X, 1.72, Z);
  inner.add(
    new THREE.CylinderGeometry(0.085, 0.085, 0.6, 12),
    paint('#c9a860', { roughness: 1 }),
    X,
    1.71,
    Z,
  );
  for (const y of [1.42, 2.02]) inner.add(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 18), brass, X, y, Z);
  inner.add(hopperShape(2, 0.3, 2.2), paint('#a08c66', { kind: 1, side: 2 }), X, MILL_LOFT - 1.27, Z);
  for (const e of [-1, 1]) {
    inner.add(beltWheel(0.34, 0.15), iron, X + e * 0.78, 0.62, Z - 0.1);
  }
  inner.add(beltWheel(0.42, 0.17), paint('#7a6a4c', { kind: 1 }), X - 0.78, SHAFT.y, SHAFT.Z);
  runBelt(house, X - 0.78, [SHAFT.Z, SHAFT.y, 0.42], [Z - 0.1, 0.62, 0.34]);
  house.block(X, Z - 0.2, 1, 1.05);
}

/**
 * The shaft with its bearings, and the electric motor that drives it.
 *
 * @param {Object} house - from createOpenHouse
 */
function hangShaft(house) {
  const { inner, paint } = house;
  const { Z, y, from, to } = SHAFT;
  const iron = paint('#4b4c4b', { roughness: 0.4, metalness: 0.5 });
  inner.add(
    new THREE.CylinderGeometry(0.04, 0.04, to - from, 14).rotateZ(Math.PI / 2),
    iron,
    (from + to) / 2,
    y,
    Z,
  );
  for (const X of [-5.1, -2.05, 1.65, 5.35]) {
    inner.box(0.1, MILL_LOFT - 0.3 - y, 0.08, iron, X, y, Z);
    inner.box(0.16, 0.14, 0.2, iron, X, y - 0.07, Z);
  }
  const motor = [4.9, -5.1];
  const grey = paint('#5d6b70', { roughness: 0.5 });
  inner.box(0.9, 0.22, 0.6, paint('#8f8b82'), motor[0], 0, motor[1]);
  inner.add(
    new THREE.CylinderGeometry(0.27, 0.27, 0.7, 24).rotateZ(Math.PI / 2),
    grey,
    motor[0],
    0.5,
    motor[1],
  );
  inner.add(beltWheel(0.14, 0.16), iron, motor[0] + 0.5, 0.5, motor[1]);
  inner.add(beltWheel(0.5, 0.17), paint('#7a6a4c', { kind: 1 }), motor[0] + 0.5, y, Z);
  runBelt(house, motor[0] + 0.5, [Z, y, 0.5], [motor[1], 0.5, 0.14]);
  house.block(...motor, 0.7, 0.5);
}

/**
 * Two casings of boards side by side, where a belt with small cups lifts the flour up to the sieve.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X and Z of its middle
 */
function raiseCups(house, [X, Z]) {
  const { inner, paint } = house;
  const wood = paint('#a8946c', { kind: 1 });
  const dark = paint('#6f5f48', { kind: 1 });
  inner.box(0.5, 0.55, 0.95, dark, X, 0, Z);
  for (const e of [-1, 1]) inner.box(0.26, 7.1, 0.26, wood, X, 0.5, Z + e * 0.26);
  for (const y of [1.4, 2.9, 5.6]) inner.box(0.3, 0.06, 0.82, dark, X, y, Z);
  inner.box(0.42, 0.6, 1, dark, X, 7.3, Z);
  for (const floor of [0, MILL_LOFT]) house.block(X, Z, 0.45, 0.65, floor);
}

/**
 * Sets up all the machines.
 *
 * @param {Object} house - from createOpenHouse
 */
export function raiseMillMachines(house) {
  for (const X of GRINDERS.along) raiseGrinder(house, X);
  for (const place of ROLLERS) raiseRollers(house, place);
  for (const place of ELEVATORS) raiseCups(house, place);
  hangShaft(house);
}
