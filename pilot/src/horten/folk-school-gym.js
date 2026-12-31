/**
 * @file The gymnasium of Horten folkeskole, the low house between it and the school, and the open shelter there.
 *
 * The sides to the south and the east follow Widerøe's colour photo of 1960. The sides to the west and the north, and
 * what is behind the shelter, are assumed.
 */
import { glazeSchoolWindow, glazedBoard, inSchool, raiseSchoolWall, wallBoard } from './folk-school-walls.js';

/** Where the walls of the gymnasium end, and the height of its ridge. */
const [GYM_EAVES, GYM_RIDGE] = [10.2, 14.3];

/** The walls of the gymnasium, as in SCHOOL_WALLS. */
const GYM_WALLS = [
  {
    ...{ from: [1365, 3433.3], to: [1375.5, 3433.3], stone: 0, grey: 4.4 },
    rows: [
      [8.95, 0.8, 2, [2.9, 4.03, 5.15, 6.28, 7.4].map((at) => [at, 0.68])],
      [3.75, 0.55, 1, [[7.75, 1.7]]],
    ],
  },
  {
    ...{ from: [1375.5, 3433.3], to: [1375.5, 3455.4], stone: 0, grey: 4.55 },
    rows: [
      [7.4, 2.55, 4, [4.55, 6.95, 9.3].map((at) => [at, 1.6])],
      [2.95, 1.65, 2, [1.65, 4.7, 7, 9.35].map((at) => [at, 1.35])],
    ],
  },
  { from: [1375.5, 3455.4], to: [1365, 3455.4], stone: 0, grey: 4.55 },
  {
    ...{ from: [1365, 3455.4], to: [1365, 3433.3], stone: 0, grey: 5 },
    rows: [[7.4, 2.55, 4, [4.5, 7.8, 11.1, 14.4, 17.7].map((at) => [at, 1.6])]],
  },
];

/** The roof of the gymnasium, one plane for each side, with the two ends of the eaves first. */
const GYM_ROOF = [
  [
    [1364.4, 3432.7, 10.3],
    [1376.1, 3432.7, 10.3],
    [1370.25, 3438.7, GYM_RIDGE],
  ],
  [
    [1376.1, 3432.7, 10.3],
    [1376.1, 3456, 10.3],
    [1370.25, 3450, GYM_RIDGE],
    [1370.25, 3438.7, GYM_RIDGE],
  ],
  [
    [1376.1, 3456, 10.3],
    [1364.4, 3456, 10.3],
    [1370.25, 3450, GYM_RIDGE],
  ],
  [
    [1364.4, 3456, 10.3],
    [1364.4, 3432.7, 10.3],
    [1370.25, 3438.7, GYM_RIDGE],
    [1370.25, 3450, GYM_RIDGE],
  ],
];

/**
 * The orange door in the south side, with its frame and pointed top, and the stairs down to the yard between two low
 * walls.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 * @param {number} ground - height of the yard
 */
function hangGymDoor(build, { ledge, cream, orange, concrete, dark }, ground) {
  const { box, face, add } = wallBoard(build, [1365, 3433.3], [1375.5, 3433.3]);
  const [at, sill, top] = [5.1, 5.1, 7.15];
  box(at - 1.25, at + 1.25, sill, top + 0.25, 0.1, ledge, 0.03);
  box(at - 0.85, at + 0.85, sill, top, 0.08, orange, 0.07);
  box(at - 0.015, at + 0.015, sill, top, 0.05, dark, 0.1);
  for (const side of [-0.43, 0.43])
    for (const [low, high] of [
      [0.2, 0.85],
      [1, 1.85],
    ])
      box(at + side - 0.27, at + side + 0.27, sill + low, sill + high, 0.04, orange, 0.12);
  face(ledge, 0.09, [at - 1.3, top + 0.3], [at + 1.3, top + 0.3], [at, top + 1.05]);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12).rotateX(Math.PI / 2), ledge, at, top + 1.3, 0.06);
  const landing = 1.3;
  box(at - 1.5, at + 1.5, ground - 0.5, sill, landing, concrete, landing / 2);
  const steps = Math.max(2, Math.round((sill - ground) / 0.17));
  for (let i = 1; i < steps; i++) {
    const high = sill - ((sill - ground) * i) / steps;
    box(at - 1.3, at + 1.3, ground - 0.5, high, 0.31, concrete, landing + (i - 0.5) * 0.3);
  }
  const run = landing + (steps - 1) * 0.3;
  for (const side of [-1.42, 1.42]) {
    const lean = new THREE.BoxGeometry(0.24, 0.9, Math.hypot(run - landing, sill - ground));
    lean.rotateX(Math.atan2(sill - ground, run - landing));
    add(lean, cream, at + side, (sill + ground) / 2 + 0.1, (landing + run) / 2);
    box(at + side - 0.12, at + side + 0.12, sill, sill + 0.55, landing, cream, landing / 2);
    box(at + side - 0.2, at + side + 0.2, ground - 0.3, ground + 1.05, 0.4, cream, run + 0.1);
    box(at + side - 0.25, at + side + 0.25, ground + 1.05, ground + 1.15, 0.5, ledge, run + 0.1);
  }
  const [X, , Z] = inSchool([1365 + at, 3433.3 - run / 2, 0]);
  build.obstruct(X, Z, 1.6, run / 2);
}

/**
 * The gymnasium with its roof, the lantern on the ridge and the chimney.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 * @param {number} ground - height of the yard
 */
export function buildSchoolGym(build, paints, ground) {
  const { tiles, brown, lead, pipe, ochre, frame, dark, ledge } = paints;
  for (const wall of GYM_WALLS) raiseSchoolWall(build, wall, GYM_EAVES, { ...paints, cream: ochre });
  for (const plane of GYM_ROOF) {
    build.face(tiles, ...plane.map(inSchool));
    const [a, b] = plane;
    const [X, , Z] = inSchool([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]);
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    build.box(long, 0.24, 0.1, brown, X, 10.08, Z, 0, a[1] == b[1] ? 0 : Math.PI / 2, 0);
  }
  const corners = [
    [1364.5, 3432.8, 10.1],
    [1376, 3432.8, 10.1],
    [1376, 3455.9, 10.1],
    [1364.5, 3455.9, 10.1],
  ];
  build.face(brown, ...corners.map(inSchool));
  const [X, , Z] = inSchool([1370.25, 3444.35, 0]);
  build.box(0.26, 0.1, 11.4, tiles, X, GYM_RIDGE - 0.03, Z);
  // the lantern: a brown foot, louvres between white boards, and a pointed top
  const lantern = Z + 0.6;
  build.box(1.5, 1.1, 1.5, brown, X, GYM_RIDGE - 0.6, lantern);
  build.box(1.3, 0.55, 1.3, dark, X, GYM_RIDGE + 0.5, lantern);
  for (const low of [0.5, 0.78, 1]) build.box(1.5, 0.08, 1.5, frame, X, GYM_RIDGE + low, lantern);
  build.add(new THREE.ConeGeometry(1.3, 0.75, 4, 1).rotateY(Math.PI / 4), lead, X, GYM_RIDGE + 1.45, lantern);
  // the chimney stands against the wall, and ends in a black pipe
  const board = wallBoard(build, [1375.5, 3433.3], [1375.5, 3455.4]);
  board.box(10.75, 11.55, 2, 10.6, 0.5, ledge, 0.2);
  board.add(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 10), dark, 11.15, 12.4, -0.9);
  board.box(10.45, 10.55, 2.5, 10.1, 0.1, pipe, 0.07);
  // a small window under a hood
  board.box(1.3, 2.2, 6.25, 7.2, 0.06, paints.plainGlass, 0.02);
  board.box(1.15, 2.35, 7.2, 7.32, 0.35, brown, 0.16);
  hangGymDoor(build, paints, ground);
  build.obstruct(X, Z, 5.35, 11.15);
}

/**
 * The low house beside the gymnasium, with a gable that rises above the shelter.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
function buildLinkHouse(build, paints) {
  const { ochre, grey, tiles, lead, frame, pipe } = paints;
  const [west, east, south, ridge, north] = [1375.5, 1380, 3444, 3448.4, 3452.8];
  const front = glazedBoard(build, [west, south], [east, south], paints.plainGlass, paints.glazing);
  const sheet = (board, mat, low, high) =>
    board.face(mat, 0, [0, low], [board.long, low], [board.long, high], [0, high]);
  const back = wallBoard(build, [east, north], [west, north]);
  const side = wallBoard(build, [east, south], [east, north]);
  for (const board of [front, back, side]) {
    sheet(board, grey, -1, 4.4);
    sheet(board, ochre, 4.4, 7.9);
  }
  side.face(ochre, 0, [0, 7.9], [side.long, 7.9], [side.long / 2, 10.4]);
  glazeSchoolWindow(front, [2.05, 6.15, 1.4, 1.35, 3], paints);
  for (const at of [1.12, 2.98]) front.box(at - 0.2, at + 0.2, 6.1, 7.55, 0.05, ochre, 0.05);
  glazeSchoolWindow(front, [2.05, 2.9, 1.3, 1.45, 2], paints);
  for (const [low, y] of [
    [south - 0.3, 1],
    [north + 0.3, -1],
  ]) {
    build.face(
      tiles,
      ...[
        [west, low, 7.85],
        [east + 0.1, low, 7.85],
        [east + 0.1, ridge, 10.5],
        [west, ridge, 10.5],
      ].map(inSchool),
    );
    // the edge of the gable is covered with metal
    const run = Math.abs(ridge - low);
    const [X, Y, Z] = inSchool([east + 0.05, (low + ridge) / 2, 9.2]);
    build.box(0.32, 0.1, Math.hypot(run, 2.65), lead, X, Y, Z, y * Math.atan2(2.65, run));
  }
  front.box(-0.05, front.long + 0.15, 7.72, 7.88, 0.12, paints.gutter, 0.36);
  front.box(4.25, 4.36, 2.5, 7.7, 0.1, pipe, 0.06);
  const [X, , Z] = inSchool([1378.6, 3446.2, 0]);
  build.box(0.25, 0.8, 0.25, frame, X, 9, Z);
  const [U, , V] = inSchool([1377.75, 3448.4, 0]);
  build.obstruct(U, V, 2.3, 4.45);
}

/**
 * The shelter between the low house and the school, open to the yard.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
function buildSchoolShelter(build, { tiles, gutter, ochre, grey, dark }) {
  const [west, east, south, ridge, north] = [1380, 1394.1, 3444, 3448.4, 3452.8];
  for (const [low, inner] of [
    [south - 0.35, ridge],
    [north + 0.3, ridge],
  ]) {
    const plane = [
      [west, low, 6.15],
      [east, low, 6.15],
      [east, inner, 8.45],
      [west, inner, 8.45],
    ];
    build.face(tiles, ...plane.map(inSchool));
    build.face(dark, ...plane.map(([x, y, Y]) => inSchool([x, y, Y - 0.12])));
  }
  const front = wallBoard(build, [west, south], [east, south]);
  front.box(0, front.long, 5.85, 6.15, 0.16, gutter, 0.28);
  // the plaster at the end of the low house curves out to carry the beam
  front.box(0, 0.35, 2, 5.9, 0.4, ochre, -0.2);
  front.box(0.35, 0.75, 2, 4, 0.4, ochre, -0.2);
  for (const at of [5.2, 10]) {
    front.box(at - 0.11, at + 0.11, 2, 5.9, 0.22, gutter, -0.1);
    const [X, , Z] = inSchool([west + at, south, 0]);
    build.obstruct(X, Z, 0.2, 0.2);
  }
  const back = wallBoard(build, [west, north - 0.2], [east, north - 0.2]);
  back.box(0, back.long, 1.5, 4.4, 0.2, grey, 0);
  back.box(0, back.long, 4.4, 6.2, 0.2, ochre, 0);
  back.box(0.3, back.long - 0.3, 2.9, 3, 0.4, dark, 0.35);
  const [X, , Z] = inSchool([(west + east) / 2, north - 0.2, 0]);
  build.obstruct(X, Z, back.long / 2, 0.25);
}

/**
 * Builds what stands between the gymnasium and the school.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
export function buildSchoolPassage(build, paints) {
  buildLinkHouse(build, paints);
  buildSchoolShelter(build, paints);
}
