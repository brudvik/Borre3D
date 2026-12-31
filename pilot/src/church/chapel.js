/**
 * @file The burial chapel in the churchyard (BORRE-035), from the 1930s: white plaster under a steep hipped roof with
 * red tiles, and an open hall with pillars in front of the door.
 *
 * The place and the outline of the roof are from the aerial photo of 18 May 1964, the heights and the red tiles from
 * Widerøe 141623 and 115415 (1963). Trees hide the walls in all the old photos, so the hall, the door, the window and
 * the pilasters are drawn after a photo of 2020 (Lokalhistoriewiki), and are taken to be as they were built. What it
 * looked like inside is not known, so the door is shut. X runs east, away from the hall, and Z south.
 */
import { createBuilder } from '../core/builder.js';
import { vec3 } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { TOWN } from '../houses/town-records.js';
import { STONE } from '../shading/masonry.js';

/** White plaster, grey cement, red tiles, the brown door, black iron, and the slate on the floor of the hall. */
const CHAPEL_PAINT = {
  plaster: paint('#e9e7df', { kind: 5, side: 2 }),
  cement: paint('#8f8d86', { kind: 5 }),
  tiles: paint('#7c4b3d', { kind: 3, side: 2 }),
  door: paint('#35261f'),
  iron: paint('#1d1e1f'),
  pane: paint('#39434a'),
  slate: paint('#7e827f', { kind: STONE.granite }),
};

/** Half the length and half the width of the walls, how far the roof reaches outside them, and half the ridge. */
const CHAPEL_SIZE = { X: 7.1, Z: 4.85, over: 0.4, ridge: 2.6 };

/** Where the hall ends and the wall with the door stands. */
const HALL_END = -3.5;

/** The window high up on each long side: from and to along the wall, lower and upper edge. */
const CHAPEL_WINDOW = [4.1, 5.95, 1.55, 2.5];

/**
 * The four slopes, with the row of tiles along the ridge and the hips, and the gutters.
 *
 * @param {Object} build - builder of the chapel
 * @param {number} eaves - metres above the floor
 * @param {number} top - height of the ridge
 */
function roofChapel(build, eaves, top) {
  const { tiles, iron, plaster } = CHAPEL_PAINT;
  const [X, Z] = [CHAPEL_SIZE.X + CHAPEL_SIZE.over, CHAPEL_SIZE.Z + CHAPEL_SIZE.over];
  const ends = [-1, 1].map((e) => [e * CHAPEL_SIZE.ridge, top, 0]);
  const row = (a, b) => {
    const line = new THREE.LineCurve3(vec3(...a), vec3(...b));
    build.add(new THREE.TubeGeometry(line, 1, 0.12, 7), tiles, 0, 0.02, 0);
  };
  for (const e of [-1, 1]) {
    build.face(tiles, [-X, eaves, e * Z], [X, eaves, e * Z], ends[1], ends[0]);
    const ridgeEnd = ends[(e + 1) / 2];
    build.face(tiles, [e * X, eaves, -Z], [e * X, eaves, Z], ridgeEnd);
    for (const s of [-1, 1]) row([e * X, eaves, s * Z], ridgeEnd);
    build.box(2 * X + 0.2, 0.13, 0.13, iron, 0, eaves - 0.1, e * (Z + 0.05));
    build.box(0.13, 0.13, 2 * Z + 0.2, iron, e * (X + 0.05), eaves - 0.1, 0);
  }
  row(...ends);
  build.box(2 * X - 0.06, 0.06, 2 * Z - 0.06, plaster, 0, eaves - 0.12, 0);
}

/**
 * The open hall: four pillars in front, a floor of slate, and a lantern before the door.
 *
 * @param {Object} build - builder of the chapel
 * @param {number} height - up to the ceiling
 */
function openHall(build, height) {
  const { plaster, cement, slate, iron, pane } = CHAPEL_PAINT;
  const { X, Z } = CHAPEL_SIZE;
  const middle = (HALL_END - X) / 2;
  build.box(HALL_END + X + 0.3, 0.6, 2 * Z + 0.3, slate, middle - 0.15, -0.57, 0);
  for (const b of [-1, -1 / 3, 1 / 3, 1]) {
    const at = b * (Z - 0.2);
    build.box(0.4, height, 0.4, plaster, 0.2 - X, 0, at);
    build.box(0.52, 0.7, 0.52, cement, 0.2 - X, -0.5, at);
    build.obstruct(0.2 - X, at, 0.26, 0.26);
  }
  // the beam that the roof rests on
  build.box(0.4, 0.22, 2 * Z, plaster, 0.2 - X, height - 0.22, 0);
  for (const e of [-1, 1])
    build.box(HALL_END + X, 0.22, 0.36, plaster, middle, height - 0.22, e * (Z - 0.18));
  build.box(0.03, 0.2, 0.03, iron, middle - 0.6, height - 0.2, 0);
  build.box(0.3, 0.3, 0.3, pane, middle - 0.6, height - 0.5, 0);
  for (const Y of [height - 0.52, height - 0.22]) build.box(0.36, 0.04, 0.36, iron, middle - 0.6, Y, 0);
}

/**
 * The door in two leaves with a ring on each, in a frame of plaster, and a step in front.
 *
 * @param {Object} build - builder of the chapel
 */
function chapelDoor(build) {
  const { plaster, door, iron, slate } = CHAPEL_PAINT;
  const wall = HALL_END;
  build.box(0.12, 2.5, 2, plaster, wall - 0.05, 0, 0);
  build.box(0.06, 2.2, 1.5, iron, wall - 0.1, 0.06, 0);
  for (const e of [-1, 1]) {
    build.box(0.06, 2.16, 0.73, door, wall - 0.13, 0.08, e * 0.375);
    for (const Y of [0.3, 1.25]) build.box(0.03, 0.75, 0.45, door, wall - 0.17, Y, e * 0.375);
    build.add(new THREE.TorusGeometry(0.09, 0.013, 5, 16), iron, wall - 0.2, 1.1, e * 0.2, 0, Math.PI / 2);
  }
  build.box(0.4, 0.1, 1.9, slate, wall - 0.2, -0.02, 0);
}

/**
 * The pilasters, the barred window, the air holes and the pipe on one of the long sides.
 *
 * @param {Object} build - builder of the chapel
 * @param {number} side - 1 is south, and -1 north
 * @param {number} height - up to the eaves
 */
function chapelSide(build, side, height) {
  const { plaster, iron, pane } = CHAPEL_PAINT;
  const { X, Z } = CHAPEL_SIZE;
  const [from, to, low, high] = CHAPEL_WINDOW;
  const middle = (from + to) / 2;
  build.box(X - HALL_END, 0.12, 0.08, plaster, (HALL_END + X) / 2, height - 0.42, side * Z);
  for (const [a, width] of [
    [HALL_END + 0.2, 0.4],
    [from - 0.35, 0.5],
    [to + 0.2, 0.3],
  ])
    build.box(width, height, 0.24, plaster, a, 0, side * (Z + 0.02));
  build.box(to - from, high - low, 0.04, pane, middle, low, side * (Z + 0.01));
  for (let i = 0; i <= 8; i++)
    build.box(0.03, high - low, 0.04, iron, from + ((to - from) * i) / 8, low, side * (Z + 0.05));
  for (let i = 0; i <= 4; i++)
    build.box(to - from, 0.03, 0.04, iron, middle, low + ((high - low - 0.03) * i) / 4, side * (Z + 0.05));
  build.box(to - from + 0.1, 0.08, 0.22, plaster, middle, low - 0.09, side * (Z + 0.05));
  for (const a of [-1.6, 3.1]) build.box(0.16, 0.2, 0.03, iron, a, height - 0.75, side * (Z + 0.01));
  build.box(0.09, height - 0.2, 0.09, iron, HALL_END + 0.6, 0, side * (Z + 0.1));
}

/**
 * Builds the burial chapel.
 */
export function buildChapel() {
  const [{ box, base }] = TOWN.find(({ id }) => id == 'BORRE-035').buildings;
  const [x, y, angle, , , eaves, ridge] = box;
  const build = createBuilder(x, y, base, angle);
  const { X, Z } = CHAPEL_SIZE;
  const { plaster, cement } = CHAPEL_PAINT;
  const [length, middle] = [X - HALL_END, (X + HALL_END) / 2];
  build.box(length, eaves - 0.06, 2 * Z, plaster, middle, 0, 0);
  build.box(length + 0.1, 0.85, 2 * Z + 0.1, cement, middle, -0.6, 0);
  build.obstruct(middle, 0, length / 2 + 0.3, Z + 0.3);
  roofChapel(build, eaves, ridge);
  openHall(build, eaves - 0.12);
  chapelDoor(build);
  for (const side of [-1, 1]) chapelSide(build, side, eaves - 0.12);
  build.finish();
}
