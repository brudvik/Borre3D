/**
 * @file The two rooms of «Den underjordiske» (HORTEN-056), one for men and one for women.
 *
 * The newspaper tells of one department for each, but no photo from inside is known. So everything here is assumed, and
 * which side was for whom.
 */
import { indoorPicture, lampGlobe } from '../core/indoor-light.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { openWall } from '../core/open-walls.js';
import { hangBasin, layFloorAndCeiling, standHere } from '../indoors/furniture.js';
import { placeToilet } from '../indoors/office-furniture.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { TOILET_FLOOR, TOILET_PLASTER } from './toilet-yards.js';

/**
 * Thickness of the outer walls, and of the solid concrete behind the rooms that holds up the street. Then the height of
 * the rooms and of the tiles, and where the wall between the rooms is.
 */
const TOILET_ROOM = { wall: 0.22, behind: 0.45, high: 2.72, tiled: 1.56, between: -0.5 };

/** The two doors: their middle from the left end as seen from the square, and the word on the sign. */
const TOILET_DOORS = [
  { from: 3.5, width: 0.9, word: 'HERRER' },
  { from: 8.32, width: 0.9, word: 'DAMER' },
];

/** Depth and width of a stall, in metres. */
const TOILET_STALL = { deep: 1.4, wide: 0.95 };

/**
 * Small tiles in one square metre, all the same size.
 *
 * @param {string[]} colours - of the tiles
 * @param {string} joint - colour between them
 * @param {number} count - how many in a row
 */
function glazedTiles(colours, joint, count) {
  const map = canvasTexture(448, 448, (c) => {
    c.fillStyle = joint;
    c.fillRect(0, 0, 448, 448);
    const size = 448 / count;
    for (let i = 0; i < count * count; i++) {
      c.fillStyle = colours[(i * 7 + Math.floor(i / count) * 3) % colours.length];
      c.fillRect((i % count) * size + 1, Math.floor(i / count) * size + 1, size - 2, size - 2);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/**
 * Starts the rooms, with their floor below the square.
 *
 * @param {Object} house - from startHouse
 */
export function startToiletRooms({ box: [x, y, angle, , , base] }) {
  const settings = {
    wall: TOILET_PLASTER,
    frame: paint('#d8d4c6'),
    panel: '#dfe0d6',
    paint: '#e4e1d2',
    trim: '#9aa39a',
    door: '#5c6f62',
    dado: 0,
    height: TOILET_ROOM.high,
  };
  return createOpenHouse('HORTEN-056', [x, y, base + TOILET_FLOOR, angle], settings, () => true);
}

/**
 * Tiles on one wall, with a dark row on top.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - materials `tile` and `band`
 * @param {Object} line - side, at, from, to, and the openings as in openWall
 */
function tileWall(house, { tile, band }, { openings = [], ...line }) {
  const { tiled } = TOILET_ROOM;
  for (const [bottom, top, material, thickness] of [
    [0, tiled, tile, 0.016],
    [tiled, tiled + 0.07, band, 0.022],
  ])
    openWall(house.inner, { ...line, bottom, top, openings: openings.map(([a, b]) => [a, b, bottom, top]) }, [
      { material, thickness, offset: 0 },
    ]);
}

/**
 * A row of stalls along the wall at the back, each with a toilet. The last door stands ajar.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} from - X of the side wall where the row starts
 * @param {number} way - 1 when the row goes towards higher X, or -1
 * @param {number} back - Z of the wall behind
 * @param {number} count - how many stalls
 */
function standStalls(house, from, way, back, count) {
  const { deep, wide } = TOILET_STALL;
  const panel = house.paint('#8a9c90', { roughness: 0.45 });
  const metal = house.paint('#b5b4ab', { metalness: 0.6, roughness: 0.3 });
  const front = back - deep;
  const wall = (long, thick, X, Z) => house.inner.box(long, 1.9, thick, panel, X, 0.14, Z);
  for (let i = 0; i < count; i++) {
    const [near, far] = [from + way * i * wide, from + way * (i + 1) * wide];
    const middle = (near + far) / 2;
    placeToilet(house, middle, back, Math.PI);
    wall(0.035, deep, far, back - deep / 2);
    house.block(far, back - deep / 2, 0.05, deep / 2);
    for (const e of [-1, 1]) {
      wall(0.15, 0.035, middle + e * (wide / 2 - 0.075), front);
      house.inner.box(0.04, 0.14, 0.04, metal, middle + e * (wide / 2 - 0.03), 0, front);
    }
    house.inner.box(0.13, 0.15, 0.1, house.paint('#e9e6da'), middle + way * 0.38, 0.72, back - 0.75);
    // the door: shut with a red mark, or open into the stall
    const isOpen = i == count - 1;
    const turn = isOpen ? way * 1.25 : 0;
    const hinge = middle - way * 0.32;
    const [u, v] = [Math.cos(turn) * 0.32 * way, Math.abs(Math.sin(turn)) * 0.32];
    house.inner.box(0.64, 1.9, 0.03, panel, hinge + u, 0.14, front + v, 0, -turn, 0);
    if (isOpen) continue;
    const mark = new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16).rotateX(Math.PI / 2);
    house.inner.add(mark, house.paint('#a33a2c'), middle + way * 0.24, 1.12, front - 0.022);
    house.inner.box(0.09, 0.02, 0.035, metal, middle + way * 0.24, 1.03, front - 0.03);
    house.block(middle, front, wide / 2, 0.08);
  }
  house.inner.box(count * wide, 0.05, 0.05, metal, from + (way * count * wide) / 2, 2.03, front);
}

/**
 * Urinals of white porcelain along the wall at the back, with a pipe above and a grating below.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the row
 * @param {number} back - Z of the wall behind
 * @param {number} count - how many
 */
function standUrinals(house, X, back, count) {
  const white = house.paint('#efede4', { roughness: 0.16 });
  const metal = house.paint('#b5b4ab', { metalness: 0.6, roughness: 0.3 });
  const { box, block } = standHere(house, X, back, Math.PI);
  const wide = 0.68;
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2) * wide;
    box(wide - 0.14, 1.1, 0.05, white, u, 0.06, 0.05);
    for (const e of [-1, 1]) box(0.07, 1.15, 0.3, white, u + e * (wide / 2 - 0.04), 0.04, 0.16);
    box(wide - 0.05, 0.1, 0.34, white, u, 0, 0.18);
    box(wide - 0.06, 0.06, 0.16, white, u, 1.17, 0.1);
    box(0.022, 0.5, 0.022, metal, u, 1.22, 0.06);
  }
  box(count * wide, 0.03, 0.03, metal, 0, 1.72, 0.06);
  box(0.42, 0.28, 0.2, white, 0, 1.78, 0.12);
  box(count * wide, 0.012, 0.1, metal, 0, 0.005, 0.44);
  block((count * wide) / 2, 0.22, 0, 0.18);
}

/**
 * Two basins with a mirror and a towel on the wall between the rooms.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} turn - radians, the way the wall faces
 */
function hangWashPlace(house, X, turn) {
  const silver = house.paint('#c5d0d0', { metalness: 0.75, roughness: 0.12 });
  const towel = house.paint('#e9e7df', { roughness: 0.9 });
  for (const Z of [-1.55, -0.75]) {
    hangBasin(house, X, Z, turn);
    const { box } = standHere(house, X, Z, turn);
    box(0.42, 0.55, 0.012, silver, 0, 1.28, 0.03);
    box(0.44, 0.02, 0.1, house.paint('#dfe3df', { roughness: 0.2 }), 0, 1.2, 0.06);
    box(0.07, 0.03, 0.05, house.paint('#d8c98f'), 0.14, 1.22, 0.06);
  }
  const { box, block } = standHere(house, X, -0.1, turn);
  box(0.36, 0.22, 0.16, house.paint('#ece9df', { roughness: 0.3 }), 0, 1.42, 0.09);
  box(0.3, 0.6, 0.02, towel, 0, 0.84, 0.1);
  block(0.1, 0.1, 0, 0.1);
}

/**
 * A sign of enamel with one word, dark blue on white.
 *
 * @param {string} word - HERRER or DAMER
 */
const toiletSign = (word) =>
  standardMaterial({
    roughness: 0.3,
    map: canvasTexture(256, 72, (c, w, h) => {
      c.fillStyle = '#f1efe6';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = c.fillStyle = '#1f3550';
      c.lineWidth = 5;
      c.strokeRect(6, 6, w - 12, h - 12);
      c.font = 'bold 40px "Arial Narrow", Arial, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(word, w / 2, h / 2 + 3, w - 40);
    }),
  });

/**
 * Builds the walls of the rooms, and everything in them.
 *
 * @param {Object} toilets - from startHouse
 * @param {Object} house - from startToiletRooms
 */
export function buildToiletRooms({ build, length, width, eaves }, house) {
  const { wall, behind, high, between } = TOILET_ROOM;
  const [X, Z, back] = [(length - wall) / 2, (width - wall) / 2, (width - wall) / 2 - behind];
  const top = eaves - TOILET_FLOOR - 0.06;
  const doors = TOILET_DOORS.map(({ from, width: wide }) => ({
    at: length / 2 - from,
    width: wide,
    y0: 0,
    y1: 2.05,
    kind: 'door',
    isGlazed: true,
  }));
  build.box(length, top, behind, TOILET_PLASTER, 0, TOILET_FLOOR, width / 2 - behind / 2);
  house.walls([
    { side: 'l', at: -Z, from: -X, to: X, out: -1, top, openings: doors },
    { side: 'l', at: back, from: -X, to: X, out: 1, top },
    { side: 'g', at: -X, from: -Z, to: back, out: -1, top },
    { side: 'g', at: X, from: -Z, to: back, out: 1, top },
    { side: 'g', at: between, from: -Z, to: back, top: high },
  ]);
  const looks = {
    tile: indoorPicture(house.name, glazedTiles(['#e9ebe4', '#e4e7df', '#eceee8'], '#b3b6ac', 7)),
    band: house.paint('#3d5a50', { roughness: 0.25 }),
  };
  const floor = glazedTiles(['#8d8a7e', '#7f7c71', '#98948a', '#5f5d55'], '#4f4d47', 14);
  const [inX, inZ, inBack] = [X - wall / 2, Z - wall / 2, back - wall / 2];
  const rooms = [
    [between + 0.07, inX],
    [-inX, between - 0.07],
  ];
  for (const [i, [X0, X1]] of rooms.entries()) {
    layFloorAndCeiling(house, [X0, X1, -inZ, inBack], { map: floor }, { colour: '#e9e6da' });
    const { at, width: wide } = doors[i];
    const hole = [at - wide / 2 - 0.1, at + wide / 2 + 0.1];
    tileWall(house, looks, { side: 'l', at: -inZ + 0.01, from: X0, to: X1, openings: [hole] });
    tileWall(house, looks, { side: 'l', at: inBack - 0.01, from: X0, to: X1 });
    tileWall(house, looks, { side: 'g', at: X0 + 0.01, from: -inZ, to: inBack });
    tileWall(house, looks, { side: 'g', at: X1 - 0.01, from: -inZ, to: inBack });
    const middle = (X0 + X1) / 2;
    for (const at_ of [-1.2, 0.7]) {
      const globe = new THREE.SphereGeometry(0.12, 18, 12);
      house.inner.add(globe, lampGlobe(house.name), middle, high - 0.16, at_);
      house.inner.box(0.16, 0.05, 0.16, house.paint('#3b3d3b'), middle, high - 0.05, at_);
    }
    // the sill of the door, the floor to stand on, and the sign on the wall
    house.outer.box(wide, 0.04, 0.3, paint('#a5a298', { kind: 5 }), at, -0.02, -width / 2 + 0.1);
    house.floor(X0, X1, -width / 2 - 0.05, inBack);
    const sign = new THREE.PlaneGeometry(0.62, 0.17).rotateY(Math.PI);
    house.outer.add(sign, toiletSign(TOILET_DOORS[i].word), at, 2.5 - 0.06, -width / 2 - 0.02);
  }
  const row = inBack - 0.02;
  standStalls(house, inX - 0.02, -1, row, 2);
  standUrinals(house, (between + inX - 1.9) / 2 + 0.02, row, 4);
  hangWashPlace(house, between + 0.09, Math.PI / 2);
  standStalls(house, -inX + 0.02, 1, row, 3);
  hangWashPlace(house, between - 0.09, -Math.PI / 2);
  // a bench for those who wait
  const bench = standHere(house, -inX + 0.02, -0.9, Math.PI / 2);
  bench.box(1.1, 0.05, 0.34, house.paint('#8a6a45'), 0, 0.43, 0.2);
  for (const u of [-0.45, 0.45]) bench.box(0.05, 0.43, 0.3, house.paint('#3b3d3b'), u, 0, 0.2);
  bench.block(0.55, 0.2, 0, 0.2);
  house.finish();
}
