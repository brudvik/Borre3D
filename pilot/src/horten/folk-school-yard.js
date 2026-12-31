/**
 * @file What stands in the yards of Horten folkeskole: the shed with masses of bicycles, the wall with wire netting
 * towards the open place, the gateposts, the railings in front of the basement windows, the stairs, the sign at the
 * gate, and the kerb of the sidewalk.
 *
 * All of it is seen in Widerøe's colour photo of 1960, and the shed, the wall and the kerb in the aerial photo of
 * 18 May 1964, too.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { parkBicycles } from '../outdoors/bicycles.js';
import { slopeAlong } from '../outdoors/fences.js';
import { wireNetting } from '../outdoors/wire-netting.js';
import { STONE } from '../shading/masonry.js';
import { inSchool, wallBoard } from './folk-school-walls.js';

/** The shed for bicycles: west, south, east and north, the height of its eaves and of its ridge. */
const BICYCLE_SHED = { west: 1420.5, south: 3474.4, east: 1427.4, north: 3489.4, eaves: 3.55, ridge: 5.6 };

/** Rows of bicycles, in the shed and outside it, where they stood in 1960. */
const BICYCLE_ROWS = [
  [
    [1422.4, 3475.6],
    [1422.4, 3488.6],
  ],
  [
    [1425.4, 3488.6],
    [1425.4, 3475.6],
  ],
  [
    [1429, 3486.4],
    [1429, 3475.6],
  ],
  [
    [1431.4, 3458.6],
    [1427.6, 3473.2],
  ],
  [
    [1429, 3458.6],
    [1425.2, 3473.2],
  ],
  [
    [1426.6, 3458.6],
    [1422.8, 3472.8],
  ],
];

/** Lengths of the wall towards the place, each level on top, with the gate between the fifth and the sixth. */
const WALL_LENGTHS = [
  [1432.2, 1435.4],
  [1435.4, 1438.8],
  [1438.8, 1442.2],
  [1442.2, 1445.3],
  [1448.9, 1452.6],
  [1452.6, 1456.4],
  [1456.4, 1460],
  [1460, 1463.4],
];

/** Where the wall stands, in metres north. */
const SCHOOL_WALL_AT = 3436.9;

/** The kerb between the sidewalk and the street. */
const SIDEWALK_KERB = [
  [1433.4, 3432.4],
  [1446, 3432.6],
  [1474.4, 3433.2],
  [1475.8, 3434.8],
  [1475.9, 3446],
  [1475.6, 3470],
  [1474.4, 3496],
  [1473.6, 3513],
];

/** Railings in front of the windows of the basements. */
const CELLAR_RAILINGS = [
  [
    [1432.1, 3437.5],
    [1433.2, 3437.5],
    [1433.2, 3445.6],
    [1432.1, 3445.6],
  ],
  [
    [1432.1, 3449.9],
    [1433.2, 3449.9],
    [1433.2, 3457.2],
    [1432.1, 3457.2],
  ],
  [
    [1375.6, 3433.9],
    [1376.7, 3433.9],
    [1376.7, 3443],
    [1379.9, 3443],
    [1379.9, 3443.9],
  ],
];

/**
 * The open shed: thick square posts, a hipped roof of brown tiles, and walls of boards behind.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
function buildBicycleShed(build, { brownTiles, gutter, post, wood }) {
  const { west, south, east, north, eaves, ridge } = BICYCLE_SHED;
  const middle = (west + east) / 2;
  const out = 0.6;
  const [w, s, e, n] = [west - out, south - out, east + out, north + out];
  const run = middle - w;
  const [low, high] = [
    [middle, s + run, ridge],
    [middle, n - run, ridge],
  ];
  const at = (x, y) => [x, y, eaves];
  for (const plane of [
    [at(w, s), at(e, s), low],
    [at(e, s), at(e, n), high, low],
    [at(e, n), at(w, n), high],
    [at(w, n), at(w, s), low, high],
  ]) {
    build.face(brownTiles, ...plane.map(inSchool));
    build.face(wood, ...plane.map(([x, y, Y]) => inSchool([x, y, Y - 0.1])));
    const board = wallBoard(build, plane[0].slice(0, 2), plane[1].slice(0, 2));
    board.box(0, board.long, eaves - 0.24, eaves - 0.02, 0.1, gutter, -0.05);
  }
  const posts = [
    [west, south],
    [east, south],
    [east, south + 5],
    [east, south + 10],
    [east, north],
  ];
  for (const [x, y] of posts) {
    const [X, , Z] = inSchool([x, y, 0]);
    build.box(0.55, eaves + 0.6, 0.55, post, X, -0.7, Z);
    build.obstruct(X, Z, 0.35, 0.35);
  }
  for (const [from, to] of [
    [
      [west, north],
      [west, south],
    ],
    [
      [east, north],
      [west, north],
    ],
  ]) {
    const board = wallBoard(build, from, to);
    board.box(0, board.long, -0.5, eaves - 0.1, 0.1, wood, 0);
    const [X, , Z] = inSchool([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0]);
    build.obstruct(X, Z, Math.abs(from[0] - to[0]) / 2 + 0.1, Math.abs(from[1] - to[1]) / 2 + 0.1);
  }
  for (const row of BICYCLE_ROWS) parkBicycles(...row);
}

/** The wall towards the open place, with wire netting on iron posts, and the gateposts. */
function raiseSchoolWallAndGate() {
  const [plaster, iron, cap] = [
    paint('#cbc7b8', { kind: 5 }),
    paint('#7c7d79'),
    paint('#d9d5c8', { kind: 5 }),
  ];
  const netting = wireNetting();
  for (const [west, east] of WALL_LENGTHS) {
    const [x, long] = [(west + east) / 2, east - west];
    const top = groundHeight(x, SCHOOL_WALL_AT + 1.7) + 0.35;
    const build = createBuilder(x, SCHOOL_WALL_AT, top, 0, sharedTile(x, SCHOOL_WALL_AT));
    build.box(long, 2.2, 0.3, plaster, 0, -2.2, 0);
    build.box(long + 0.02, 0.07, 0.38, cap, 0, 0, 0);
    build.box(0.05, 1.25, 0.05, iron, -long / 2 + 0.05, 0, 0);
    build.box(0.05, 1.25, 0.05, iron, long / 2 - 0.05, 0, 0);
    build.box(long, 0.04, 0.04, iron, 0, 1.2, 0);
    build.face(netting, [-long / 2, 0.07, 0], [long / 2, 0.07, 0], [long / 2, 1.2, 0], [-long / 2, 1.2, 0]);
    obstacles.push([x, SCHOOL_WALL_AT, 0, long / 2, 0.3]);
  }
  for (const [x, y, high] of [
    [1445.6, SCHOOL_WALL_AT, 2],
    [1448.6, SCHOOL_WALL_AT, 2],
    // at the corner of the school, and by the way in to the yard in the west
    [1430.2, 3409, 1.5],
    [1420.6, 3388.2, 1.5],
    [1418.2, 3381.4, 1.5],
  ]) {
    const build = createBuilder(x, y, groundHeight(x, y), 0, sharedTile(x, y));
    build.box(0.55, high + 0.6, 0.55, plaster, 0, -0.6, 0);
    build.box(0.7, 0.12, 0.7, cap, 0, high, 0);
    obstacles.push([x, y, 0, 0.4, 0.4]);
  }
}

/** The round sign at the gate that no one may drive in: white with a red edge, on a post with red bands. */
function hangSchoolSign() {
  const [x, y] = [1448.1, 3436.2];
  const build = createBuilder(x, y, groundHeight(x, y), 0, sharedTile(x, y));
  const [red, white] = [paint('#b8322c'), paint('#f2f0ea')];
  for (let i = 0; i < 9; i++)
    build.add(new THREE.CylinderGeometry(0.04, 0.04, 0.25, 8), i % 2 ? red : white, 0, 0.125 + i * 0.25, 0);
  const disc = (radius, deep, mat, out) =>
    build.add(new THREE.CylinderGeometry(radius, radius, deep, 28).rotateX(Math.PI / 2), mat, 0, 2.3, out);
  disc(0.31, 0.03, red, 0.055);
  disc(0.22, 0.03, white, 0.065);
}

/** Iron railings on the ground in front of the basement windows. */
function raiseCellarRailings() {
  const iron = paint('#3c3e3f', { roughness: 0.6 });
  for (const line of CELLAR_RAILINGS)
    walkAlong(
      line,
      (x, y, long, angle) => {
        const { middle, rise } = slopeAlong(x, y, long, angle);
        const build = createBuilder(x, y, middle, angle, sharedTile(x, y));
        const lean = Math.atan2(rise, long);
        for (const high of [0.12, 1]) build.box(long + 0.03, 0.045, 0.045, iron, 0, high, 0, 0, 0, lean);
        const count = Math.max(1, Math.round(long / 0.14));
        for (let i = 0; i < count; i++)
          build.box(0.018, 0.95, 0.018, iron, ((i + 0.5) / count - 0.5) * long, 0.1, 0);
        build.box(0.05, 1.4, 0.05, iron, -long / 2, -0.35, 0);
        obstacles.push([x, y, angle, long / 2 + 0.05, 0.15]);
      },
      1.6,
    );
}

/** The kerb of granite between the sidewalk and the street. */
function layKerb() {
  const granite = paint('#a5a39c', { kind: STONE.granite });
  walkAlong(
    SIDEWALK_KERB,
    (x, y, long, angle) => {
      const { middle, rise } = slopeAlong(x, y, long, angle);
      createBuilder(x, y, middle, angle, sharedTile(x, y)).box(
        long - 0.015,
        0.4,
        0.16,
        granite,
        0,
        -0.31,
        0,
        0,
        0,
        Math.atan2(rise, long),
      );
    },
    1.1,
  );
}

/**
 * Builds what stands around the school.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
export function furnishSchoolYards(build, paints) {
  buildBicycleShed(build, paints);
  raiseSchoolWallAndGate();
  hangSchoolSign();
  raiseCellarRailings();
  layKerb();
}
