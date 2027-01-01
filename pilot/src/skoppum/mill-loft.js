/**
 * @file The loft of Sande mølle: the bins that the corn is poured into, the sieve with its cloth of silk, and sacks.
 *
 * Gjengangeren, 18 September 1953, tells of the hoppers, the sieve with silk and the elevators up here. How they looked
 * and where they stood is assumed.
 */
import { MILL_LOFT } from './mill-plan.js';
import { stackSacks, standSacks } from './mill-sacks.js';

/** The open bins: X, Z, length and width. The first two are over the roller mills, the long one over the stones. */
const LOFT_BINS = [
  [0.9, 0.2, 1.95, 1.95],
  [3.3, 0.2, 1.95, 1.95],
  [-1.1, -4.3, 6.2, 1.3],
];

/**
 * A bin of boards, half full of corn.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} bin - one of LOFT_BINS
 */
function buildBin({ inner, paint, block }, [X, Z, long, wide]) {
  const [wood, post] = [paint('#9c8a68', { kind: 1 }), paint('#77674e', { kind: 1 })];
  const high = 0.95;
  for (const e of [-1, 1]) {
    inner.box(long, high, 0.05, wood, X, MILL_LOFT, Z + (e * wide) / 2);
    inner.box(0.05, high, wide, wood, X + (e * long) / 2, MILL_LOFT, Z);
    for (const f of [-1, 1])
      inner.box(0.1, high + 0.08, 0.1, post, X + (e * long) / 2, MILL_LOFT, Z + (f * wide) / 2);
  }
  // the corn sinks where it runs out below
  const corn = paint('#c6a765', { roughness: 1, side: 2 });
  const [a, b, rim, pit] = [long / 2 - 0.03, wide / 2 - 0.03, MILL_LOFT + 0.7, MILL_LOFT + 0.4];
  const corners = [
    [-a, -b],
    [-a, b],
    [a, b],
    [a, -b],
  ];
  corners.forEach(([u, v], i) => {
    const [p, q] = corners[(i + 1) % 4];
    inner.face(corn, [X + u, rim, Z + v], [X + p, rim, Z + q], [X, pit, Z]);
  });
  block(X, Z, long / 2 + 0.2, wide / 2 + 0.2, MILL_LOFT);
}

/**
 * The sieve: a long case with a drum that has six sides and cloth of silk. One of its doors is open.
 *
 * @param {Object} house - from createOpenHouse
 */
function raiseSieve({ inner, paint, block }) {
  const [X, Z, long] = [1.2, 3.55, 4.4];
  const floor = MILL_LOFT;
  const [wood, dark] = [paint('#a18d67', { kind: 1 }), paint('#6f5f48', { kind: 1 })];
  const silk = paint('#e6dfca', { side: 2, roughness: 0.6 });
  for (const e of [-1, 1])
    for (const f of [-1, 1]) inner.box(0.1, 1.75, 0.1, dark, X + (e * long) / 2, floor, Z + f * 0.55);
  inner.box(long, 0.05, 1.15, wood, X, floor + 1.72, Z);
  inner.box(long, 0.5, 1.1, wood, X, floor + 0.12, Z);
  inner.box(long, 1.1, 0.04, wood, X, floor + 0.62, Z + 0.55);
  for (const e of [-1, 1]) inner.box(0.04, 1.1, 1.1, wood, X + (e * long) / 2, floor + 0.62, Z);
  for (const u of [-1.65, 1.65]) inner.box(1.05, 1.05, 0.03, wood, X + u, floor + 0.64, Z - 0.56);
  inner.box(0.03, 1.05, 1.05, wood, X + 1.1, floor + 0.64, Z - 1.05);
  inner.add(
    new THREE.CylinderGeometry(0.42, 0.42, long - 0.3, 6, 1, true).rotateZ(Math.PI / 2),
    silk,
    X,
    floor + 1.16,
    Z,
  );
  inner.add(
    new THREE.CylinderGeometry(0.03, 0.03, long + 0.5, 10).rotateZ(Math.PI / 2),
    dark,
    X,
    floor + 1.16,
    Z,
  );
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    inner.box(long - 0.3, 0.04, 0.04, dark, X, floor + 1.14 + 0.43 * Math.sin(a), Z + 0.43 * Math.cos(a));
  }
  inner.add(
    new THREE.CylinderGeometry(0.3, 0.3, 0.12, 24).rotateZ(Math.PI / 2),
    dark,
    X + long / 2 + 0.2,
    floor + 1.16,
    Z,
  );
  block(X, Z - 0.1, long / 2 + 0.35, 0.95, floor);
}

/**
 * Furnishes the loft.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishMillLoft(house) {
  for (const bin of LOFT_BINS) buildBin(house, bin);
  raiseSieve(house);
  stackSacks(house, [-3.2, 4.2, MILL_LOFT], { along: 4, layers: 4, cloth: 'jute', seed: 77 });
  stackSacks(house, [-4.6, -3.1, MILL_LOFT], { along: 2, layers: 3, cloth: 'jute', seed: 83, turn: 1 });
  standSacks(
    house,
    [
      [4.9, -2.5, MILL_LOFT],
      [4.4, -3, MILL_LOFT],
      [3.9, -2.6, MILL_LOFT],
    ],
    'jute',
  );
}
