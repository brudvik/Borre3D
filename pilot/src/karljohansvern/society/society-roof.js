/**
 * @file The roof of Sjømilitære Samfund: hipped over the long part, and with a wide gable to each side across it. The
 * slopes are from the laser scan, and the chimneys from the aerial photo.
 */
import { flatWall } from '../../church/rooms/church-shapes.js';
import { paint } from '../../core/materials.js';
import { roofPiece } from '../gothic-walls.js';
import { SOCIETY_BODY, SOCIETY_CROSS } from './society-plan.js';

/** The edges of the long roof, the top, and how high the edges lie. */
const LONG_ROOF = { south: -16.75, north: 17.45, west: -9.25, east: 9.95, eaves: 8.1, ridge: 11.7 };

/** The roof across it: where the edges and the gables end, and the line of its top. */
const CROSS_ROOF = { south: -6.95, north: 7.75, west: -10.65, east: 10.65, middle: 0.4 };

/** The chimneys: X, Z and the top. */
const SOCIETY_CHIMNEYS = [
  [6.75, -5, 12.6],
  [6.1, -1.1, 12.9],
  [-3.25, -4.9, 12.7],
  [-3.7, -0.7, 12.9],
];

/** Thickness of the roof. */
const SOCIETY_ROOF_DEPTH = 0.2;

/**
 * A slope of the roof, with its underside of white boards and the white edge below.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - paints, from `society-shell.js`
 * @param {number[][]} corners - X, Y and Z; the first two are the edge above the wall
 */
function laySlope(build, looks, corners) {
  roofPiece(build, looks.roof, corners);
  const under = corners.map(([X, Y, Z]) => [X, Y - SOCIETY_ROOF_DEPTH, Z]);
  const [a, b, c] = under.map((corner) => new THREE.Vector3(...corner));
  const looksUp = b.clone().sub(a).cross(c.clone().sub(a)).y > 0;
  build.face(looks.white, ...(looksUp ? [...under].reverse() : under));
}

/**
 * The boards along an edge of the roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - their paint
 * @param {number[]} from - X, Y and Z
 * @param {number[]} to - X, Y and Z
 */
function societyEdge(build, material, [x0, y0, z0], [x1, y1, z1]) {
  const length = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const board = new THREE.BoxGeometry(length, SOCIETY_ROOF_DEPTH + 0.06, 0.05);
  const flat = Math.hypot(x1 - x0, z1 - z0);
  const turn = new THREE.Matrix4().makeRotationY(-Math.atan2(z1 - z0, x1 - x0));
  board.applyMatrix4(turn.multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(y1 - y0, flat))));
  build.add(board, material, (x0 + x1) / 2, (y0 + y1) / 2 - SOCIETY_ROOF_DEPTH / 2, (z0 + z1) / 2);
}

/**
 * The gable above the walls of the part across the house, with the woodwork of the Swiss style.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - paints, from `society-shell.js`
 * @param {number} e - -1 for the west and 1 for the east
 */
function buildSocietyGable(build, looks, e) {
  const { south, north } = SOCIETY_CROSS;
  const { middle } = CROSS_ROOF;
  const face = e < 0 ? SOCIETY_CROSS.west - 0.15 : SOCIETY_CROSS.east + 0.15;
  const { eaves, ridge } = LONG_ROOF;
  const slope = (ridge - eaves) / (CROSS_ROOF.north - middle);
  const under = (X) => ridge - SOCIETY_ROOF_DEPTH - slope * Math.abs(X - middle);
  const [a, b] = [south - 0.15, north + 0.15];
  const outline = [
    [a, 7.3],
    [b, 7.3],
    [b, under(b)],
    [middle, under(middle)],
    [a, under(a)],
  ];
  build.add(flatWall('l', face, outline), looks.boards);
  const out = face + e * 0.03;
  // the field in the middle: two hanging posts, and a board with teeth between them
  for (const s of [-1, 1]) {
    build.box(0.24, 2.05, 0.1, looks.white, middle + s * 2.15, 7.45, out + e * 0.03);
    build.box(0.34, 0.1, 0.16, looks.white, middle + s * 2.15, 7.4, out + e * 0.03);
    build.box(0.08, under(middle + s * 2.6) - 6.9, 0.05, looks.white, middle + s * 2.6, 6.9, out);
    build.box(3.2, 0.07, 0.05, looks.white, middle + s * 4.55, 7.72, out);
  }
  build.box(4.9, 0.16, 0.1, looks.white, middle, 9.5, out + e * 0.02);
  for (let i = 0; i < 27; i++)
    build.box(0.09, 0.14, 0.05, looks.white, middle - 2.34 + i * 0.18, 9.37, out + e * 0.03);
  // the beam far out under the roof, with its brackets, and the post above it
  const edge = (e < 0 ? CROSS_ROOF.west : CROSS_ROOF.east) - e * 0.18;
  build.box(5.1, 0.17, 0.15, looks.white, middle, under(middle + 2.5) - 0.17, edge);
  build.box(0.15, 1.1, 0.15, looks.white, middle, under(middle) - 1.1, edge);
  for (const X of [middle - 6.2, middle - 2.4, middle + 2.4, middle + 6.2]) {
    const long = Math.abs(edge - face);
    build.box(0.13, 0.17, long, looks.white, X, under(X) - 0.22, (edge + face) / 2);
    build.box(0.11, 0.11, long * 0.95, looks.white, X, under(X) - 0.6, face + (edge - face) * 0.34, e * 0.75);
  }
}

/**
 * Builds the roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - paints, from `society-shell.js`
 */
export function buildSocietyRoof(build, looks) {
  const { south, north, west, east, eaves, ridge } = LONG_ROOF;
  const middle = (west + east) / 2;
  const half = (east - west) / 2;
  const top = [
    [south + half, ridge, middle],
    [north - half, ridge, middle],
  ];
  const corner = (X, Z) => [X, eaves, Z];
  // each long side is in two pieces, which end where the roof across it begins
  const crossing = [CROSS_ROOF.middle, ridge, middle];
  for (const Z of [west, east]) {
    laySlope(build, looks, [corner(south, Z), corner(CROSS_ROOF.south, Z), crossing, top[0]]);
    laySlope(build, looks, [corner(CROSS_ROOF.north, Z), corner(north, Z), top[1], crossing]);
  }
  laySlope(build, looks, [corner(south, east), corner(south, west), top[0]]);
  laySlope(build, looks, [corner(north, west), corner(north, east), top[1]]);
  const lines = [
    [corner(south, west), corner(CROSS_ROOF.south, west)],
    [corner(CROSS_ROOF.north, west), corner(north, west)],
    [corner(south, east), corner(CROSS_ROOF.south, east)],
    [corner(CROSS_ROOF.north, east), corner(north, east)],
    [corner(south, west), corner(south, east)],
    [corner(north, west), corner(north, east)],
  ];
  for (const e of [-1, 1]) {
    const Z = e < 0 ? CROSS_ROOF.west : CROSS_ROOF.east;
    const peak = [CROSS_ROOF.middle, ridge + 0.02, Z];
    const back = [CROSS_ROOF.middle, ridge + 0.02, middle];
    for (const X of [CROSS_ROOF.south, CROSS_ROOF.north]) {
      const foot = [X, eaves, Z];
      laySlope(build, looks, [foot, [X, eaves, middle], back, peak]);
      lines.push([foot, peak], [foot, [X, eaves, e < 0 ? west : east]]);
    }
    buildSocietyGable(build, looks, e);
  }
  for (const [from, to] of lines) societyEdge(build, looks.white, from, to);
  // gutters of zinc, and pipes at the corners
  for (const [[x0, y, z0], [x1, y1, z1]] of lines)
    if (y == y1)
      build.box(
        Math.abs(x1 - x0) + 0.1,
        0.09,
        Math.abs(z1 - z0) + 0.1,
        looks.zinc,
        (x0 + x1) / 2,
        y - 0.02,
        (z0 + z1) / 2,
      );
  // the caps on the ridges and the hips
  const caps = [
    [top[0], top[1]],
    [corner(south, west), top[0]],
    [corner(south, east), top[0]],
    [corner(north, west), top[1]],
    [corner(north, east), top[1]],
    [
      [CROSS_ROOF.middle, ridge, CROSS_ROOF.west],
      [CROSS_ROOF.middle, ridge, CROSS_ROOF.east],
    ],
  ];
  for (const [from, to] of caps) {
    const [a, b] = [from, to].map(([X, Y, Z]) => new THREE.Vector3(X, Y + 0.02, Z));
    const line = new THREE.LineCurve3(a, b);
    build.add(new THREE.TubeGeometry(line, 1, 0.09, 6), looks.roof, 0, 0, 0);
  }
  for (const [X, Z, high] of SOCIETY_CHIMNEYS) {
    build.box(0.72, high - 9, 0.72, looks.brick, X, 9, Z);
    build.box(0.86, 0.1, 0.86, looks.cap, X, high - 0.12, Z);
  }
  // the low part by the east side, which is seen on the aerial photo
  const { south: end, east: wall } = SOCIETY_BODY;
  const [x0, x1, deep] = [end + 2.7, SOCIETY_CROSS.south - 0.15, 2.1];
  const [X, Z] = [(x0 + x1) / 2, wall + 0.15 + deep / 2];
  build.box(x1 - x0, 4.7, deep, looks.boards, X, -1.2, Z);
  build.box(x1 - x0 + 0.5, 0.16, deep + 0.4, looks.roof, X, 3.5, Z + 0.1, 0.1);
  for (const u of [-2.4, 0, 2.4])
    build.window('l', X + u, 1.4, 2.4, 0.8, wall + 0.16 + deep, { trim: looks.white });
  build.obstruct(X, Z, (x1 - x0) / 2, deep / 2, -1, 3.5);
}

/** Grey plates on the roof. That they were of metal is assumed from how the roof shines on the aerial photo. */
export const SOCIETY_PLATES = paint('#85898a', { kind: 4, side: 2 });
