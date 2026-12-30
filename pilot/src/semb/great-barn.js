/**
 * @file The great barn at Semb, SEMB-002, as it was rebuilt after the fire in 1936: a masonry ground floor with
 * a long row of small windows, a boarded loft, eight ventilators and a bell turret on the ridge, and two low
 * side houses that close the yard. It is closed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { raiseBarnTurret, raiseVentilator } from './barn-turret.js';

/** Middle of the barn, height of the yard, and direction: X runs east along the barn, and Z south. */
const SEMB_BARN = [-368.1, 1936.9, 25, -0.147];

/** Half the length and half the width, how far north the ends reach, and how far the roof stands out. */
const BARN_BODY = { x: 26.6, z: 6.25, north: -12.9, out: 0.6 };

/** Heights above the yard: top of the masonry, the eaves and the ridge. */
const BARN_LEVELS = { foot: -0.6, masonry: 5.95, eaves: 10.65, ridge: 14.55 };

/** The side houses: where they are along the barn, half their width, and their southern end. */
const SIDE_HOUSES = [
  { X: -19.6, half: 4.5, south: 31.6 },
  { X: 19.75, half: 4.5, south: 31.2 },
];

/** Metres between the windows in the long row. There are 21 of them. */
const WINDOW_STEP = 2.29;

/** Paint of the barn. The photos are in black and white: the red and the green are assumed. */
const BARN_PAINT = {
  wall: paint('#e6e1d2', { kind: 5 }),
  boards: paint('#63291f', { kind: 1 }),
  roof: paint('#96735f', { kind: 3, side: 2 }),
  dark: paint('#2c3a34', { kind: 1 }),
  pane: paint('#39434a', { roughness: 0.12 }),
  white: paint('#ece8dc'),
  zinc: paint('#8b8d8c', { metalness: 0.3, roughness: 0.6 }),
};

/**
 * Boxes along a wall, whichever way it looks.
 *
 * @param {Object} build - builder
 * @param {'l'|'g'} side - along the barn, or across it
 * @param {number} at - where the wall is
 * @param {number} out - 1 or -1: the way it looks
 */
const alongBarn = (build, side, at, out) => (w, h, d, material, u, y, v) =>
  side == 'l'
    ? build.box(w, h, d, material, u, y, at + out * v)
    : build.box(d, h, w, material, at + out * v, y, u);

/**
 * A small window with two leaves in a dark frame.
 *
 * @param {Function} box - from alongBarn
 * @param {number} u - its middle
 * @param {number} y - its lower edge
 * @param {number[]} [size] - width and height
 */
function setBarnWindow(box, u, y, [width, height] = [1.3, 1.35]) {
  const { dark, pane, wall } = BARN_PAINT;
  box(width, height, 0.06, dark, u, y, 0);
  for (const e of [-1, 1])
    for (const row of [0, 1])
      box(
        width / 2 - 0.13,
        height / 2 - 0.11,
        0.05,
        pane,
        u + (e * width) / 4,
        y + 0.07 + (row * height) / 2,
        0.015,
      );
  box(width + 0.16, 0.07, 0.16, wall, u, y - 0.07, 0.06);
}

/**
 * A pair of doors with boards in the form of an arrow, below a low arch.
 *
 * @param {Function} box - from alongBarn
 * @param {number} u - its middle
 * @param {number} y - its foot
 * @param {number[]} [size] - width and height
 */
function hangBarnDoors(box, u, y, [width, height] = [2.5, 2.75]) {
  const { dark, zinc, wall } = BARN_PAINT;
  box(width + 0.1, height, 0.06, dark, u, y, 0);
  box(width * 0.7, 0.14, 0.06, dark, u, y + height, 0);
  for (const e of [-1, 1]) {
    box(width / 2 - 0.05, height - 0.12, 0.06, dark, u + (e * width) / 4, y + 0.06, 0.03);
    for (const at of [0.35, height - 0.55])
      box(width / 2 - 0.25, 0.06, 0.03, zinc, u + e * (width / 4 + 0.06), y + at, 0.07);
  }
  box(0.05, height - 0.1, 0.05, zinc, u, y + 0.05, 0.05);
  box(width + 0.5, 0.12, 0.9, wall, u, y - 0.1, 0.4);
}

/**
 * The walls of the barn itself, with its windows and doors.
 *
 * @param {Object} build - builder
 */
function raiseBarnWalls(build) {
  const { x, z, north } = BARN_BODY;
  const { foot, masonry, eaves } = BARN_LEVELS;
  const { wall, boards, white } = BARN_PAINT;
  const storey = (low, high, material, grow) => {
    build.box(2 * x + grow, high - low, 2 * z + grow, material, 0, low, 0);
    for (const e of [-1, 1])
      build.box(2 * z + grow, high - low, z - north + grow, material, e * (x - z), low, (z + north) / 2);
  };
  storey(foot, masonry, wall, 0);
  storey(masonry, eaves, boards, 0.12);
  const south = alongBarn(build, 'l', z, 1);
  for (let i = -10; i <= 10; i++) setBarnWindow(south, i * WINDOW_STEP, 4.35);
  // openings that let air into the hay
  for (let i = -10; i <= 10; i += 2) {
    south(1.3, 0.34, 0.05, white, i * WINDOW_STEP, eaves - 1, 0.07);
    for (let k = 0; k < 4; k++)
      south(1.2, 0.025, 0.05, boards, i * WINDOW_STEP, eaves - 0.94 + k * 0.075, 0.09);
  }
  for (const i of [-3, 0, 3]) hangBarnDoors(south, i * WINDOW_STEP, 0);
  for (const i of [-5, 5]) setBarnWindow(south, i * WINDOW_STEP, 1.35, [1.2, 0.95]);
  for (const e of [-1, 1]) {
    const end = alongBarn(build, 'g', e * x, e);
    for (let i = 0; i < 7; i++) for (const y of [1.35, 4.35]) setBarnWindow(end, 4.2 - i * 2.4, y);
    south(0.12, eaves - 0.2, 0.12, BARN_PAINT.zinc, e * 6.5 * WINDOW_STEP, 0, 0.12);
  }
  // the way in for the hay, from the high ground in the north
  const back = alongBarn(build, 'l', -z, -1);
  for (const at of [-5.4, 5.4]) hangBarnDoors(back, at, 3.2, [3.4, 3.6]);
  for (const at of [-10.6, 0, 10.6]) setBarnWindow(back, at, 4.6);
}

/**
 * The roof, which goes around the corners to the ends towards the north.
 *
 * @param {Object} build - builder
 */
function raiseBarnRoof(build) {
  const { x, z, north, out } = BARN_BODY;
  const { eaves, ridge } = BARN_LEVELS;
  const { roof, white } = BARN_PAINT;
  const [X, Z, N] = [x + out, z + out, north - out];
  const [top, inner] = [X - Z, X - 2 * Z];
  const at = (u, v) => [u, eaves, v];
  const high = (u, v) => [u, ridge, v];
  build.face(roof, at(-X, Z), at(X, Z), high(top, 0), high(-top, 0));
  build.face(roof, at(inner, -Z), at(-inner, -Z), high(-top, 0), high(top, 0));
  for (const e of [-1, 1]) {
    build.face(roof, at(e * X, Z), at(e * X, N), high(e * top, N + Z), high(e * top, 0));
    build.face(roof, at(e * X, N), at(e * inner, N), high(e * top, N + Z));
    build.face(roof, at(e * inner, N), at(e * inner, -Z), high(e * top, 0), high(e * top, N + Z));
    build.box(0.14, 0.2, Z - N, white, e * X, eaves - 0.14, (Z + N) / 2);
    build.box(2 * Z, 0.2, 0.14, white, e * top, eaves - 0.14, N);
    build.box(0.14, 0.2, -Z - N, white, e * inner, eaves - 0.14, (N - Z) / 2);
    // below the part of the roof that stands out
    build.box(out, 0.08, Z - N, white, e * (x + out / 2), eaves - 0.1, (Z + N) / 2);
    build.box(0.26, 0.12, -N - Z, roof, e * top, ridge - 0.05, (N + Z) / 2);
  }
  build.box(2 * X, 0.2, 0.16, white, 0, eaves - 0.14, Z);
  build.box(2 * X, 0.08, out, white, 0, eaves - 0.1, z + out / 2);
  build.box(2 * inner, 0.2, 0.14, white, 0, eaves - 0.14, -Z);
  build.box(2 * top, 0.12, 0.26, roof, 0, ridge - 0.05, 0);
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++) raiseVentilator(build, BARN_PAINT, e * (3.45 + i * 2 * WINDOW_STEP), ridge);
  raiseBarnTurret(build, BARN_PAINT, ridge);
}

/**
 * The two low houses towards the road, with doors in their ends and in the yard.
 *
 * @param {Object} build - builder
 */
function raiseSideHouses(build) {
  const { wall, roof, white, dark } = BARN_PAINT;
  const { z } = BARN_BODY;
  const [eaves, ridge] = [3.15, 5.75];
  for (const { X, half, south } of SIDE_HOUSES) {
    const long = south - z;
    build.box(2 * half, eaves + 0.6, long, wall, X, -0.6, z + long / 2);
    build.obstruct(X, z + long / 2, half + 0.25, long / 2 + 0.25);
    const [w, end] = [half + 0.5, south + 0.5];
    const [low, top] = [[-1, 1].map((e) => [X + e * w, eaves, end]), [X, ridge, end - w]];
    build.face(roof, low[0], low[1], top);
    for (const [i, e] of [-1, 1].entries()) {
      build.face(roof, low[i], [X + e * w, eaves, z], [X, ridge, z], top);
      build.box(0.12, 0.16, end - z, white, X + e * w, eaves - 0.12, (end + z) / 2);
    }
    build.box(2 * w, 0.16, 0.12, white, X, eaves - 0.12, end);
    build.box(2 * w - 0.1, 0.06, end - z, white, X, eaves - 0.06, (end + z) / 2);
    build.box(0.24, 0.1, end - w - z, roof, X, ridge - 0.04, (end - w + z) / 2);
    const front = alongBarn(build, 'l', south, 1);
    hangBarnDoors(front, X - 0.6, 0, [2.6, 2.4]);
    const e = -Math.sign(X);
    const yard = alongBarn(build, 'g', X + e * half, e);
    for (const at of [z + 6.5, z + 9.4, z + 15, z + 18.5]) setBarnWindow(yard, at, 1.15, [1, 1.2]);
    yard(1.2, 2.25, 0.08, dark, z + 2.6, 0, 0.02);
    yard(1.2, 2.25, 0.08, dark, z + 21.4, 0, 0.02);
    const away = alongBarn(build, 'g', X - e * half, -e);
    for (const at of [z + 5, z + 11, z + 17]) setBarnWindow(away, at, 1.4, [1, 0.8]);
  }
}

/**
 * The white wall between the side houses, with an opening and white gates that stand open.
 *
 * @param {Object} build - builder
 */
function closeBarnYard(build) {
  const { wall, white, zinc } = BARN_PAINT;
  const [Z, gate] = [30.2, 2.3];
  const reach = SIDE_HOUSES[1].X - SIDE_HOUSES[1].half;
  for (const e of [-1, 1]) {
    const long = reach - gate;
    build.box(long, 2.2, 0.3, wall, e * (gate + long / 2), -0.4, Z);
    build.box(long + 0.1, 0.1, 0.46, white, e * (gate + long / 2), 1.8, Z);
    build.box(0.55, 2.7, 0.55, wall, e * gate, -0.4, Z);
    build.box(0.72, 0.12, 0.72, white, e * gate, 2.3, Z);
    build.obstruct(e * (gate + long / 2), Z, long / 2, 0.35);
    // a gate of flat bars, swung into the yard
    for (let i = 0; i < 6; i++) build.box(0.04, 0.09, 2, white, e * (gate - 0.2), 0.2 + i * 0.24, Z - 1.3);
    for (const v of [0.35, 1.3, 2.25]) build.box(0.05, 1.45, 0.08, white, e * (gate - 0.22), 0.12, Z - v);
  }
  // the trough by the eastern side house, which is seen from the air
  build.box(0.8, 0.55, 2, wall, 12.6, 0, 20.2);
  build.box(0.56, 0.02, 1.76, zinc, 12.6, 0.55, 20.2);
  build.obstruct(12.6, 20.2, 0.6, 1.2);
}

/**
 * Builds the barn, the side houses and the wall of the yard.
 */
export function buildGreatBarn() {
  if (!isStanding('SEMB-002')) return;
  const build = createBuilder(...SEMB_BARN);
  raiseBarnWalls(build);
  raiseBarnRoof(build);
  raiseSideHouses(build);
  closeBarnYard(build);
  const { x, z, north } = BARN_BODY;
  build.obstruct(0, 0, x + 0.25, z + 0.25);
  for (const e of [-1, 1]) build.obstruct(e * (x - z), (north - z) / 2, z + 0.25, (-north - z) / 2 + 0.3);
  build.finish();
}
