/**
 * @file The galleries from 1928 along the north side and the west end, on marbled columns with Ionic capitals.
 */
import { churchPaint, gilding, paintedMarble } from './church-paint.js';
import { GALLERY, NAVE } from './church-plan.js';
import { archOutline, flatWall, rectangle, reveal } from './church-shapes.js';
import { ionicColumn, marblePanel } from './church-panels.js';

/** Where the columns under the north gallery stand along the church. */
const COLUMN_PLACES = [7.8, 5.22, 2.64, 0.06, -2.52];

/** Edges of the panels in the rail: north side along X, and west side along Z. */
const RAIL_BAYS = {
  north: [8.15, 7.8, 5.22, 2.64, 0.06, -2.52, -4.45],
  westNorth: [-2.7, -1.5],
  westSouth: [1.5, 2.87, 4.24, 5.6],
};

/** The front of the galleries: north side across the church, and west end along it. */
const FRONT = { north: -NAVE.half + GALLERY.depth, west: NAVE.west + GALLERY.depth };

/**
 * The front of a gallery: the beam on the columns, the carved edge, the panels, and the rail with gilded beads.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` along X, and `g` along Z
 * @param {number} at - its face
 * @param {number} out - 1 or -1: the direction it faces
 * @param {number[]} bays - edges between the panels
 */
function galleryFront(build, side, at, out, bays) {
  const [from, to] = [Math.min(...bays), Math.max(...bays)];
  const [red, green, white] = [churchPaint('red'), churchPaint('green'), churchPaint('white')];
  const gold = gilding();
  const bar = (material, y, h, depth, more = 0, u = (from + to) / 2, length = to - from) => {
    const middle = at + out * (more - depth / 2);
    if (side == 'l') build.box(length, h, depth, material, u, y, middle);
    else build.box(depth, h, length, material, middle, y, u);
  };
  const { under, rail } = GALLERY;
  bar(white, under, 0.14, 0.34, 0.02);
  bar(red, under + 0.14, 0.03, 0.34, 0.04);
  bar(green, under + 0.17, 0.05, 0.34, 0.06);
  bar(paintedMarble('carved'), under + 0.22, 0.08, 0.36, 0.09);
  bar(white, under + 0.3, 0.035, 0.36, 0.12);
  bar(red, under + 0.33, rail - under - 0.5, 0.07, 0);
  bar(green, rail - 0.2, 0.05, 0.1, 0.03);
  bar(gold, rail - 0.15, 0.015, 0.1, 0.04);
  bar(churchPaint('#643b30'), rail - 0.135, 0.075, 0.12, 0.05);
  bar(paintedMarble('carved'), rail - 0.06, 0.06, 0.22, 0.11);
  const count = Math.round((to - from) / 0.115);
  for (let i = 0; i < count; i++) {
    const u = from + ((i + 0.5) * (to - from)) / count;
    const middle = at + out * 0.06;
    const bead = new THREE.SphereGeometry(0.024, 6, 5);
    build.add(bead, gold, side == 'l' ? u : middle, rail - 0.1, side == 'l' ? middle : u);
  }
  const [low, high] = [under + 0.41, rail - 0.25];
  const edges = [...bays].sort((a, b) => a - b);
  for (let i = 0; i < edges.length; i++) {
    const u = edges[i];
    if (u > from && u < to) {
      bar(churchPaint('#8b6f63'), under + 0.34, rail - under - 0.54, 0.05, 0.05, u, 0.17);
      bar(churchPaint('#34435a'), under + 0.44, rail - under - 0.78, 0.05, 0.058, u, 0.09);
      bar(gold, rail - 0.21, 0.15, 0.1, 0.13, u, 0.1);
      bar(churchPaint('#1d1f1e'), rail - 0.08, 0.1, 0.12, 0.17, u, 0.07);
    }
    if (i == edges.length - 1) break;
    const [a, b] = [edges[i] + 0.13, edges[i + 1] - 0.13];
    const width = b - a;
    if (width < 0.3) continue;
    // long parts have an oval between two others
    if (width > 2.1) {
      const third = width * 0.27;
      marblePanel(build, side, at, out, [a + third / 2, third, low, high]);
      marblePanel(build, side, at, out, [b - third / 2, third, low, high]);
      marblePanel(build, side, at, out, [(a + b) / 2, width * 0.27, low, high, 0.09]);
    } else if (width > 1.4) {
      marblePanel(build, side, at, out, [a + width * 0.24, width * 0.42, low, high]);
      marblePanel(build, side, at, out, [b - width * 0.24, width * 0.42, low, high]);
    } else marblePanel(build, side, at, out, [(a + b) / 2, width * 0.88, low, high]);
  }
}

/**
 * The outline of an opening in the wall under the west gallery, with a curved upper edge.
 *
 * @param {number} middle - its middle across the church
 * @param {number} half - half its width
 */
function curvedOpening(middle, half) {
  const top = [];
  for (let i = 0; i <= 16; i++) {
    const u = 1 - i / 8;
    const x = Math.abs(u);
    // a flat piece in the middle, and a round shoulder on each side
    const y =
      x < 0.2 ? 2.17 : x < 0.32 ? 2.17 - ((x - 0.2) / 0.12) * 0.07 : 2.1 - Math.max(0, x - 0.55) ** 2 * 0.75;
    top.push([middle + u * half, y]);
  }
  return [[middle - half, 1.02], [middle + half, 1.02], ...top];
}

/**
 * The wall with openings under the west gallery.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildScreen(build) {
  const X = FRONT.west - 0.05;
  const red = churchPaint('red', { side: 2 });
  const green = churchPaint('green', { side: 2 });
  for (const [from, to, count] of [
    [1.5, 5.6, 3],
    [-2.7, -1.5, 1],
    [-5.6, -2.7, 2],
  ]) {
    const pitch = (to - from) / count;
    const holes = [];
    for (let i = 0; i < count; i++) holes.push(curvedOpening(from + (i + 0.5) * pitch, pitch / 2 - 0.13));
    for (const at of [X, X - 0.08])
      build.add(flatWall('g', at, rectangle(from, to, NAVE.floor, GALLERY.under), holes), red, 0, 0, 0);
    for (const hole of holes) {
      build.add(reveal('g', X + 0.025, hole, X - 0.105, hole), green, 0, 0, 0);
      const middle = hole.reduce((sum, [u]) => sum + u, 0) / hole.length;
      const wider = hole.map(([u, y]) => [middle + (u - middle) * 1.06, y + (y > 1.5 ? 0.03 : -0.035)]);
      build.add(reveal('g', X + 0.025, hole, X + 0.022, wider), green, 0, 0, 0);
      build.add(reveal('g', X + 0.022, wider, X, wider), green, 0, 0, 0);
    }
  }
}

/**
 * What is underneath the galleries: boards and beams.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildUnderside(build) {
  const [boards, beam] = [churchPaint('#cfd0c6'), churchPaint('#7f8a84')];
  const { west, east, half } = NAVE;
  const y = GALLERY.under;
  const north = [(FRONT.west + east) / 2, east - FRONT.west];
  build.box(north[1], 0.14, GALLERY.depth, boards, north[0], y + 0.06, -half + GALLERY.depth / 2);
  for (const e of [-1, 1]) {
    const [from, to] = e < 0 ? [-half, -1.5] : [1.5, half];
    build.box(GALLERY.depth, 0.14, to - from, boards, west + GALLERY.depth / 2, y + 0.06, (from + to) / 2);
  }
  for (const X of COLUMN_PLACES)
    build.box(0.2, 0.13, GALLERY.depth - 0.2, beam, X, y - 0.02, -half + GALLERY.depth / 2);
  build.box(east - FRONT.west, 0.12, 0.16, beam, north[0], y - 0.01, -half + GALLERY.depth / 2);
}

/**
 * A plain bench with a back, as they stand on the gallery and under it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X and Z of its middle, and height of the floor
 * @param {number} turn - radians: 0 faces east, and a quarter turn faces south
 * @param {number} length - metres
 */
export function plainPew(house, [X, Z, floor], turn, length) {
  const build = house.inner;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const part = (material, forward, y, w, h) =>
    build.box(w, h, length, material, X + cos * forward, floor + y, Z + sin * forward, 0, -turn);
  part(churchPaint('pale'), 0, 0.1, 0.04, 0.78);
  part(churchPaint('#643b30'), 0, 0.88, 0.08, 0.045);
  part(churchPaint('pale'), 0.22, 0.42, 0.38, 0.04);
  part(churchPaint('dark'), 0.36, 0, 0.03, 0.42);
  const isAcross = Math.abs(sin) > 0.5;
  house.block(
    X + cos * 0.15,
    Z + sin * 0.15,
    isAcross ? length / 2 : 0.2,
    isAcross ? 0.2 : length / 2,
    floor,
    1,
  );
}

/**
 * Builds the galleries, and what the visitor can stand on there.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildChurchGallery(house) {
  const build = house.inner;
  const { west, east, half } = NAVE;
  const floor = GALLERY.floor;
  galleryFront(build, 'l', FRONT.north, 1, RAIL_BAYS.north);
  galleryFront(build, 'g', FRONT.west, 1, RAIL_BAYS.westNorth);
  galleryFront(build, 'g', FRONT.west, 1, RAIL_BAYS.westSouth);
  buildUnderside(build);
  buildScreen(build);
  for (const X of COLUMN_PLACES) {
    ionicColumn(build, X, FRONT.north - 0.17, NAVE.floor);
    house.block(X, FRONT.north - 0.17, 0.3, 0.3, 0, 1.5);
  }
  // the visitor sees the inside of the rail from up here
  house.floor(west, FRONT.west, -half, half, floor);
  house.floor(FRONT.west, east, -half, FRONT.north, floor);
  house.block((FRONT.west + east) / 2, FRONT.north, (east - FRONT.west) / 2 + 0.2, 0.25, floor, 1.5);
  for (const [from, to] of [
    [FRONT.north, -1.5],
    [1.5, half],
  ]) {
    house.block(FRONT.west, (from + to) / 2, 0.25, (to - from) / 2 + 0.2, floor, 1.5);
    house.block(FRONT.west, (from + to) / 2, 0.25, (to - from) / 2, 0, 1.5);
  }
  house.block(FRONT.west, -4.15, 0.25, 1.5, 0, 1.5);

  const boards = churchPaint('floor');
  build.box(FRONT.west - west, 0.03, 2 * half, boards, (west + FRONT.west) / 2, floor - 0.03, 0);
  build.box(
    east - FRONT.west,
    0.03,
    GALLERY.depth - 0.1,
    boards,
    (FRONT.west + east) / 2,
    floor - 0.03,
    -4.2,
  );
  // three rows, each higher than the one in front
  for (let i = 0; i < 3; i++) {
    const Z = -3.75 - 0.78 * i;
    const height = floor + 0.17 * i;
    if (i) {
      build.box(11, 0.17, 5.6 + Z + 0.55, boards, 2.6, height - 0.17, (-5.6 + Z + 0.55) / 2);
      house.floor(-2.9, 8.1, -5.6, Z + 0.55, height);
    }
    plainPew(house, [2.7, Z, height], Math.PI / 2, 10.6);
  }
  for (const X of [-5.75, -6.6]) plainPew(house, [X, 4.35, floor], 0, 2.2);
  for (const X of [-5.45, -6.25, -7.05])
    for (const e of [-1, 1]) plainPew(house, [X, e * 3.6, NAVE.floor + 0.08], 0, 3.7);
}

/** The outline of the vault under the organ, which rests on the columns. */
export const vaultOutline = () => archOutline(0, 0.9, GALLERY.under + 0.32, GALLERY.under + 0.33, 3.5, 20);
