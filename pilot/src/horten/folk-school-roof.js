/**
 * @file The roofs of Horten folkeskole: red tiles with a wide edge of dark red metal, the lantern on the pyramid, the
 * vents, the chimneys, the round dormer and the hatches. All of it is seen in Widerøe's colour photo of 1960.
 */
import { DOWNPIPES, SCHOOL_EAVES, SCHOOL_ROOFS, SCHOOL_VALLEY, TOWER_ROOF } from './folk-school-plan.js';
import { inSchool } from './folk-school-walls.js';

/** How far up the roof the edge of metal goes, measured straight up. */
const METAL_EDGE = 0.95;

/** Hatches in the roof, by the place of their middle, and which way the roof falls there. */
const ROOF_HATCHES = [
  [1426.2, 3422, 20.75, 'east'],
  [1426.4, 3432.8, 20.6, 'east'],
  [1415.6, 3414, 20.55, 'south'],
  [1420.5, 3414.7, 21.1, 'south'],
  [1405.2, 3442.4, 19.1, 'south'],
];

/** The place between two others, by the share of the way. */
const partWay = (a, b, share) => a.map((value, i) => value + (b[i] - value) * share);

/**
 * One plane of tiles, with its edge of metal and its gutter.
 *
 * @param {Object} build - the builder of the school
 * @param {number[][]} plane - from SCHOOL_ROOFS
 * @param {Object} paints - the materials
 */
function layRoofPlane(build, plane, { tiles, metal, gutter }) {
  build.face(tiles, ...plane.map(inSchool));
  const [a, b, above] = plane;
  const last = plane.at(-1);
  const lift = ([x, y, Y]) => inSchool([x, y, Y + 0.045]);
  const share = (from, to) => METAL_EDGE / (to[2] - from[2]);
  build.face(
    metal,
    ...[a, b, partWay(b, above, share(b, above)), partWay(a, last, share(a, last))].map(lift),
  );
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (long < 1) return;
  const [X, Y, Z] = inSchool(partWay(a, b, 0.5));
  build.box(long + 0.1, 0.17, 0.13, gutter, X, Y - 0.14, Z, 0, Math.atan2(b[1] - a[1], b[0] - a[0]), 0);
}

/**
 * A square vent of metal with a low pointed top.
 *
 * @param {Object} build - the builder of the school
 * @param {number[]} place - metres east and north, where it begins, how wide and how high
 * @param {THREE.Material} lead - of the sides and the top
 */
function raiseRoofVent(build, [x, y, low, wide, high], lead) {
  const [X, , Z] = inSchool([x, y, 0]);
  build.box(wide, high, wide, lead, X, low, Z);
  build.box(wide + 0.3, 0.1, wide + 0.3, lead, X, low + high, Z);
  const top = new THREE.ConeGeometry((wide / 2 + 0.15) * Math.SQRT2, 0.6, 4, 1).rotateY(Math.PI / 4);
  build.add(top, lead, X, low + high + 0.4, Z);
}

/**
 * The lantern on top of the pyramid: a wide drum with eight sides, a skirt, a narrow drum with louvres, and a hood.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
function raiseSchoolLantern(build, { lead, dark }) {
  const [X, , Z] = inSchool([1421.5, 3446.8, 0]);
  const drum = (top, foot, low, high, mat) =>
    build.add(
      new THREE.CylinderGeometry(top, foot, high - low, 8, 1).rotateY(Math.PI / 8),
      mat,
      X,
      (low + high) / 2,
      Z,
    );
  drum(1.7, 1.75, 23.2, 26.1, lead);
  drum(0.85, 1.95, 26.1, 27.1, lead);
  drum(0.72, 0.72, 27.1, 28.9, lead);
  for (let i = 0; i < 8; i++) {
    const turn = (i / 8) * Math.PI * 2;
    const [east, south] = [Math.sin(turn), Math.cos(turn)];
    for (let row = 0; row < 5; row++)
      build.box(0.4, 0.12, 0.05, dark, X + east * 0.67, 27.4 + row * 0.24, Z + south * 0.67, 0, turn, 0);
  }
  drum(0.12, 0.98, 28.9, 29.8, lead);
  build.add(new THREE.SphereGeometry(0.16, 8, 6), lead, X, 29.95, Z);
}

/**
 * The dormer on the pyramid, half a cylinder that lies down, with a fan of glass in front.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
function layRoundDormer(build, { lead, frame, dark }) {
  const [X, Y, Z] = inSchool([1430.6, 3446.4, 18.35]);
  const half = new THREE.CylinderGeometry(0.62, 0.62, 2, 16, 1, false, 0, Math.PI);
  build.add(half.rotateZ(Math.PI / 2), lead, X - 1, Y, Z);
  build.add(new THREE.CircleGeometry(0.5, 16, 0, Math.PI).rotateY(Math.PI / 2), dark, X + 0.02, Y, Z);
  for (const turn of [0.25, 0.5, 0.75]) {
    const bar = new THREE.BoxGeometry(0.03, 0.05, 0.5).translate(0, 0, 0.25);
    build.add(bar.rotateX(-turn * Math.PI), frame, X + 0.03, Y, Z);
  }
}

/**
 * Lays all the roofs of the school, with what stands on them.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
export function roofSchool(build, paints) {
  const { metal, lead, brick, cream, dark, pipe } = paints;
  for (const plane of SCHOOL_ROOFS) layRoofPlane(build, plane, paints);
  build.face(metal, ...SCHOOL_VALLEY.map(inSchool));
  for (const plane of TOWER_ROOF) build.face(metal, ...plane.map(inSchool));
  // the underside of the eaves, just above the walls
  for (const [west, south, east, north] of [
    [1410, 3410, 1431.7, 3437],
    [1410.6, 3436.2, 1432.4, 3457.4],
    [1393.7, 3439, 1411, 3451],
    [1393.7, 3451, 1406.4, 3455.6],
  ])
    build.face(
      cream,
      ...[
        [west, south, SCHOOL_EAVES],
        [east, south, SCHOOL_EAVES],
        [east, north, SCHOOL_EAVES],
        [west, north, SCHOOL_EAVES],
      ].map(inSchool),
    );
  // ridges
  for (const [a, b] of [
    [
      [1420.85, 3418.4, 24.12],
      [1420.85, 3445.4, 24.12],
    ],
    [
      [1398.6, 3445, 20.52],
      [1415.2, 3445, 20.52],
    ],
    [
      [1409.9, 3415.5, 21.87],
      [1417.3, 3415.5, 21.87],
    ],
  ]) {
    const [X, Y, Z] = inSchool(partWay(a, b, 0.5));
    const isAcross = a[1] == b[1];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    build.box(isAcross ? long : 0.26, 0.1, isAcross ? 0.26 : long, paints.tiles, X, Y - 0.02, Z);
  }
  raiseSchoolLantern(build, paints);
  layRoundDormer(build, paints);
  raiseRoofVent(build, [1420.85, 3416.9, 22.4, 2, 2.5], lead);
  raiseRoofVent(build, [1398.7, 3444.9, 20, 1.5, 1.3], lead);
  const chimneys = [
    [1414.2, 3445, 19.4, 1.3, 3.5, brick],
    [1400, 3450.2, 19.8, 0.8, 2, cream],
  ];
  for (const [x, y, low, wide, high, mat] of chimneys) {
    const [X, , Z] = inSchool([x, y, 0]);
    build.box(wide, high, wide, mat, X, low, Z);
    build.box(wide + 0.16, 0.16, wide + 0.16, dark, X, low + high, Z);
  }
  for (const [x, y, Y, falls] of ROOF_HATCHES) {
    const [X, , Z] = inSchool([x, y, 0]);
    const lean = falls == 'east' ? [0, 0, -0.57] : [0.69, 0, 0];
    build.box(0.75, 0.16, 0.75, lead, X, Y - 0.02, Z, ...lean);
  }
  for (const [x, y] of DOWNPIPES) {
    const [X, , Z] = inSchool([x, y, 0]);
    build.box(0.11, 18, 0.11, pipe, X, -1, Z);
  }
}
