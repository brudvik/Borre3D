/**
 * @file The outside of Sjømilitære Samfund: white boards with white woodwork, as on a photo from about 1965, with the
 * veranda towards the lawn and the porch in front of the door.
 */
import { canvasTexture, paint, standardMaterial } from '../../core/materials.js';
import { oneWayPane } from '../../core/open-walls.js';
import { roofPiece } from '../gothic-walls.js';
import { hangNavyBadge } from './navy-badge.js';
import { SOCIETY_BODY, SOCIETY_CROSS, SOCIETY_WALL } from './society-plan.js';
import { SOCIETY_PLATES } from './society-roof.js';

/** The ground beside the house, below the ground floor, on the side of the door and towards the lawn. */
const [EAST_GROUND, WEST_GROUND] = [-0.48, -0.78];

/** The veranda: from south to north, its front, the beam above, the floor above that, and the top of the boards. */
const LAWN_VERANDA = { south: -4.9, north: 5.85, front: -11.9, beam: 3.15, deck: 4.2, top: 5.55 };

/** The porch in front of the door. */
const DOOR_PORCH = { south: -0.3, north: 4.1, front: 11.3, roof: 3.1 };

/**
 * Narrow upright boards with fresh paint, as on the photo from about 1965: ten for each metre.
 */
function paintedBoards() {
  const map = canvasTexture(256, 64, (c, w, h) => {
    c.fillStyle = '#e9e6db';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) {
      const x = (i * w) / 10;
      c.fillStyle = `rgba(120, 112, 95, ${0.03 + ((i * 7) % 5) * 0.012})`;
      c.fillRect(x, 0, w / 10, h);
      c.fillStyle = 'rgba(70, 66, 58, .5)';
      c.fillRect(x, 0, 2.4, h);
      c.fillStyle = 'rgba(255, 255, 255, .5)';
      c.fillRect(x + 3, 0, 2, h);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return standardMaterial({ map, side: 2, roughness: 0.75 });
}

/** The paints of the outside. */
export function societyLooks() {
  const white = paint('#ebe8dd');
  return {
    white,
    boards: paintedBoards(),
    roof: SOCIETY_PLATES,
    stone: paint('#8d8a82', { kind: 4 }),
    plaster: paint('#a9a69c', { kind: 5 }),
    zinc: paint('#8b8e8f', { metalness: 0.3, roughness: 0.6 }),
    brick: paint('#8f6a58', { kind: 6 }),
    cap: paint('#8a8780'),
    floor: paint('#8c8a80', { kind: 1 }),
  };
}

/**
 * The bands around the house between the storeys, the corbels under them, the corners, and the foot of the walls.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from societyLooks
 * @param {Object[]} walls - the outer walls of a storey
 */
function trimSociety(build, looks, walls) {
  const half = SOCIETY_WALL / 2;
  for (const { side, at, out, from, to } of walls) {
    const [length, middle] = [to - from + SOCIETY_WALL, (from + to) / 2];
    const bar = (w, h, d, u, y, material = looks.white, off = 0) => {
      const place = at + out * (half + d / 2 - 0.02 + off);
      if (side == 'l') build.box(w, h, d, material, u, y, place);
      else build.box(d, h, w, material, place, y, u);
    };
    bar(length + 0.1, 0.09, 0.09, middle, 4.95);
    bar(length + 0.1, 0.12, 0.1, middle, 4.22);
    const count = Math.max(1, Math.round(length / 0.95));
    for (let i = 0; i < count; i++) bar(0.13, 0.15, 0.17, from - half + ((i + 0.5) * length) / count, 4.08);
    bar(length + 0.06, 0.08, 0.06, middle, 0.28);
    bar(length + 0.08, 0.12, 0.07, middle, 7.72);
    for (const u of [from - half + 0.07, to + half - 0.07]) bar(0.15, 7.9, 0.05, u, 0);
    bar(length + 0.1, 1.5, 0.06, middle, -1.55, looks.stone);
    // the wall goes on between the ceilings and the floors above, and under the ground floor
    for (const [low, high] of [
      [3.95, 4.3],
      [7.35, SOCIETY_BODY.top],
      [-1.5, 0],
    ]) {
      const size = [length, high - low, SOCIETY_WALL];
      if (side == 'l') build.box(...size, looks.boards, middle, low, at);
      else build.box(size[2], size[1], size[0], looks.boards, at, low, middle);
    }
  }
}

/**
 * The frames around the windows outside, with a small roof over each, and the bars between the panes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from societyLooks
 * @param {Object[]} walls - the outer walls of a storey
 */
function frameSocietyWindows(build, looks, walls) {
  for (const { side, at, out, openings } of walls)
    for (const { at: u, width, y0, y1, kind, rows, columns } of openings) {
      const face = at + out * (SOCIETY_WALL / 2);
      const bar = (w, h, d, a, y, off = 0) => {
        const place = face + out * (d / 2 + off);
        if (side == 'l') build.box(w, h, d, looks.white, a, y, place);
        else build.box(d, h, w, looks.white, place, y, a);
      };
      for (const s of [-1, 1]) bar(0.13, y1 - y0 + 0.1, 0.05, u + s * (width / 2 + 0.05), y0 - 0.05);
      bar(width + 0.24, 0.3, 0.05, u, y1);
      bar(width + 0.5, 0.06, 0.15, u, y1 + 0.3);
      for (const s of [-1, 1]) bar(0.07, 0.24, 0.1, u + s * (width / 2 + 0.14), y1 + 0.08);
      if (kind != 'window') continue;
      bar(width + 0.36, 0.06, 0.13, u, y0 - 0.08);
      bar(0.11, y1 - y0, 0.06, u, y0, -0.05);
      for (let i = 1; i < columns; i++)
        if (i != columns / 2) bar(0.03, y1 - y0, 0.035, u - width / 2 + (i * width) / columns, y0, -0.04);
      for (let i = 1; i < rows; i++) bar(width, 0.03, 0.035, u, y0 + ((y1 - y0) * i) / rows, -0.04);
    }
}

/**
 * Steps of stone down to the ground. The visitor can walk on them.
 *
 * @param {Object} house - from createOpenHouse
 * @param {THREE.Material} stone - their material
 * @param {number[]} area - from and to along X, and where they start and which way they go along Z
 * @param {number} ground - height of the ground
 */
function layEntranceSteps(house, stone, [X0, X1, Z, e], ground) {
  const count = Math.ceil(-ground / 0.17);
  for (let i = 0; i < count; i++) {
    const y = (ground * i) / count;
    const from = Z + e * i * 0.32;
    house.outer.box(X1 - X0, 1, 0.34, stone, (X0 + X1) / 2, y - 1, from + e * 0.16);
    house.floor(X0, X1, Math.min(from, from + e * 0.33), Math.max(from, from + e * 0.33), y);
  }
}

/**
 * The veranda towards the lawn, with the balcony above it.
 *
 * @param {Object} house - the ground floor, from createOpenHouse
 * @param {Object} looks - from societyLooks
 */
function buildSocietyVeranda(house, looks) {
  const { outer: build } = house;
  const { south, north, front, beam, deck, top } = LAWN_VERANDA;
  const back = SOCIETY_CROSS.west - SOCIETY_WALL / 2;
  const [X, wide, Z, deep] = [(south + north) / 2, north - south, (front + back) / 2, back - front];
  build.box(wide, 0.1, deep, looks.floor, X, -0.1, Z);
  build.box(wide - 0.1, 1.4, deep - 0.1, looks.stone, X, -1.5, Z);
  house.floor(south, north, front, back, 0);
  const posts = [south + 0.09, south + wide / 3, north - wide / 3, north - 0.09];
  for (const post of posts) build.box(0.18, beam, 0.18, looks.white, post, 0, front + 0.1);
  // a low wall in front, with an opening in the middle
  for (const i of [0, 2]) {
    const [a, b] = [posts[i], posts[i + 1]];
    build.box(b - a + 0.18, 1.45, 0.16, looks.plaster, (a + b) / 2, -0.75, front + 0.1);
    build.box(b - a + 0.24, 0.05, 0.26, looks.white, (a + b) / 2, 0.7, front + 0.1);
    build.obstruct((a + b) / 2, front + 0.1, (b - a) / 2 + 0.1, 0.14, house.base - 1.5, house.base + 2);
    // flowers in boxes
    for (const u of [0.25, 0.75]) {
      const at = a + (b - a) * u;
      build.box(0.8, 0.17, 0.2, looks.white, at, 0.75, front + 0.1);
      for (let k = 0; k < 16; k++) {
        const colour = ['#9c3b34', '#4f6b36', '#5c7a40'][k % 3];
        const ball = new THREE.IcosahedronGeometry(k % 3 ? 0.07 : 0.032, k % 3 ? 0 : 1);
        build.add(
          ball,
          paint(colour),
          at - 0.36 + k * 0.048,
          0.95 + ((k * 5) % 4) * 0.025,
          front + 0.06 + (k % 2) * 0.07,
        );
      }
    }
  }
  layEntranceSteps(house, looks.stone, [posts[1] + 0.15, posts[2] - 0.15, front, -1], WEST_GROUND);
  // screens of glass with small panes at both ends
  for (const s of [-1, 1]) {
    const at = s < 0 ? south + 0.09 : north - 0.09;
    build.box(0.08, 0.75, deep, looks.boards, at, 0, Z);
    for (let i = 0; i <= 4; i++)
      build.box(0.06, beam - 0.7, i % 4 ? 0.035 : 0.1, looks.white, at, 0.7, back - (deep * i) / 4);
    for (let i = 0; i <= 5; i++)
      build.box(0.06, i % 5 ? 0.035 : 0.1, deep, looks.white, at, 0.7 + ((beam - 0.8) * i) / 5, Z);
    for (const e of [-1, 1])
      oneWayPane(build, 'g', Z, 0.75, [deep, beam - 0.8], at + e * 0.005, e, house.look.glass);
    build.obstruct(at, Z, 0.14, deep / 2, house.base - 1.5, house.base + 2);
  }
  // the balcony, with boards all the way down to the beam
  build.box(wide, 0.14, deep, looks.floor, X, deck, Z);
  build.box(wide - 0.1, 0.05, deep - 0.1, looks.white, X, beam + 0.15, Z);
  build.box(wide + 0.1, top - beam, 0.12, looks.boards, X, beam, front);
  build.box(wide + 0.24, 0.07, 0.24, looks.white, X, top, front);
  build.box(wide + 0.14, 0.14, 0.16, looks.white, X, beam - 0.02, front);
  for (const at of [south, north]) {
    build.box(0.12, top - beam, deep, looks.boards, at, beam, Z);
    build.box(0.24, 0.07, deep, looks.white, at, top, Z);
  }
  hangNavyBadge(build, [0.5, 3.45, front - 0.07]);
}

/**
 * The porch in front of the door, with a low roof on posts.
 *
 * @param {Object} house - the ground floor, from createOpenHouse
 * @param {Object} looks - from societyLooks
 */
function buildDoorPorch(house, looks) {
  const { outer: build } = house;
  const { south, north, front, roof } = DOOR_PORCH;
  const back = SOCIETY_CROSS.east + SOCIETY_WALL / 2;
  const [X, wide, Z, deep] = [(south + north) / 2, north - south, (front + back) / 2, front - back];
  build.box(wide, 1.3, deep, looks.stone, X, -1.3, Z);
  house.floor(south, north, back, front, 0);
  layEntranceSteps(house, looks.stone, [X - 1.1, X + 1.1, front, 1], EAST_GROUND);
  for (const u of [south + 0.15, X - 1.15, X + 1.15, north - 0.15]) {
    build.box(0.16, roof - 0.1, 0.16, looks.white, u, 0, front - 0.14);
    build.box(0.26, 0.1, 0.26, looks.white, u, roof - 0.3, front - 0.14);
  }
  for (const s of [-1, 1]) {
    const inner = X + s * 1.15;
    const outer = s < 0 ? south + 0.15 : north - 0.15;
    for (const y of [0.15, 0.9]) {
      build.box(Math.abs(outer - inner), 0.07, 0.07, looks.white, (outer + inner) / 2, y, front - 0.14);
      build.box(0.07, 0.07, deep, looks.white, outer, y, Z);
    }
    for (let i = 1; i < 7; i++)
      build.box(0.04, 0.72, 0.04, looks.white, inner + ((outer - inner) * i) / 7, 0.2, front - 0.14);
    for (let i = 1; i < 13; i++) build.box(0.04, 0.72, 0.04, looks.white, outer, 0.2, back + (deep * i) / 13);
    build.obstruct(
      (outer + inner) / 2,
      front - 0.14,
      Math.abs(outer - inner) / 2,
      0.1,
      house.base - 1,
      house.base + 2,
    );
    build.obstruct(outer, Z, 0.1, deep / 2, house.base - 1, house.base + 2);
  }
  build.box(wide + 0.3, 0.16, deep + 0.2, looks.white, X, roof - 0.16, Z + 0.1);
  const [a, b, low, high] = [south - 0.35, north + 0.35, roof + 0.02, roof + 0.55];
  const out = front + 0.35;
  roofPiece(build, looks.roof, [
    [a, low, out],
    [b, low, out],
    [b - 0.5, high, back],
    [a + 0.5, high, back],
  ]);
  for (const [edge, inwards] of [
    [a, 0.5],
    [b, -0.5],
  ])
    roofPiece(build, looks.roof, [
      [edge, low, out],
      [edge, low, back],
      [edge + inwards, high, back],
    ]);
}

/**
 * Builds what is outside, except the roof.
 *
 * @param {Object[]} storeys - the open houses
 * @param {Object[][]} walls - of the two storeys
 * @param {Object} looks - from societyLooks
 */
export function dressSociety(storeys, walls, looks) {
  const [ground] = storeys;
  const outer = walls.map((list) => list.filter(({ out }) => out));
  trimSociety(ground.outer, looks, outer[0]);
  for (const list of outer) frameSocietyWindows(ground.outer, looks, list);
  buildSocietyVeranda(ground, looks);
  buildDoorPorch(ground, looks);
}
