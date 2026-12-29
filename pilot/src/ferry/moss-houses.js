/**
 * @file The houses on the ferry quay in Moss: the waiting house by the stairs, a kiosk, the pavilion and a warehouse.
 *
 * Sizes and places are from the aerial photo of 1960. The waiting house has its colours from a film from Moss in the
 * 1950s, the pavilion its windows from a photo from the 1940s, and the warehouse its walls from a postcard.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { lampGlobe } from '../core/indoor-light.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { QUAY_HEIGHT } from './berths.js';
import { BERTH_LAMPS } from './ramp.js';

/** Dark brown boards of the waiting house. */
const BROWN_BOARDS = paint('#4b2f26', { kind: 1, side: 2 });

/** Yellow boards and shutters. */
const YELLOW_SHUTTERS = paint('#c4933f', { kind: 1 });

/** Roofing felt. */
const FELT_ROOF = paint('#5f5b57', { kind: 5, side: 2 });

/** The dark glass of shop windows. */
const SHOP_GLASS = paint('#2c363b', { roughness: 0.15 });

/** The roof of the pavilion: half length and width, how much of each corner is cut off, and how far it reaches out. */
const PAVILION = { half: [8.8, 3.8], cut: 2.1, eaves: 0.9 };

/**
 * A house of boards with a gable roof.
 *
 * @param {Object} build - from createBuilder, with X along the house
 * @param {number[]} half - half length and width
 * @param {number[]} heights - eaves and ridge
 * @param {{wall: THREE.Material, roof: THREE.Material, trim: THREE.Material}} paints - what it is covered with
 */
function raiseHouse(build, [a, b], [eaves, ridge], { wall, roof, trim }) {
  build.box(2 * a + 0.1, 0.45, 2 * b + 0.1, foundationStone, 0, -0.3, 0);
  wallBox(build, wall, -a, a, -b, b, eaves);
  gables(build, wall, -a, a, b, eaves, ridge);
  build.gableRoof(roof, -a, a, 0, b, eaves, ridge, 0.42, 0.42);
  for (const X of [-a - 0.39, a + 0.39]) build.bargeboards(trim, X, 0, b, eaves, ridge, 0.42);
  const low = eaves - (0.42 * (ridge - eaves)) / b;
  for (const e of [-1, 1]) build.box(2 * a + 0.8, 0.17, 0.05, trim, 0, low - 0.09, e * (b + 0.4));
  // the platform by the stairs reaches over the house, so it stops the visitor only on the ground
  build.obstruct(0, 0, a + 0.3, b + 0.3, QUAY_HEIGHT - 1, QUAY_HEIGHT + 2.4);
}

/**
 * The house where people waited and bought tickets, below the stairs to the ship, and the kiosk beside it.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildWaitingHouse(parts) {
  const paints = { wall: BROWN_BOARDS, roof: FELT_ROOF, trim: paint('#3a231c', { kind: 1 }) };
  const [a, b] = [5.15, 2.5];
  const build = createBuilder(11438.3, 4678, QUAY_HEIGHT, 1.555, parts);
  raiseHouse(build, [a, b], [2.7, 3.2], paints);
  // the gable to the south, which one meets on the way down: a yellow shutter, and a row of white windows
  build.box(0.06, 1.35, 1.35, YELLOW_SHUTTERS, -a - 0.03, 0.95, -1.4);
  for (const Z of [-0.1, 0.85, 1.8])
    build.window('g', Z, 0.98, 2.2, 0.72, -a, { glass: SHOP_GLASS, columns: 1, crossBars: 1 });
  build.box(0.06, 0.5, 2.85, YELLOW_SHUTTERS, -a - 0.02, 0.38, 0.9);
  // and the one to the north, with the door
  build.window('g', -1.3, 0.98, 2.2, 1.1, a, { glass: SHOP_GLASS, columns: 2, crossBars: 1 });
  build.box(0.08, 2.05, 0.95, YELLOW_SHUTTERS, a + 0.03, 0.12, 0.6);
  build.box(0.06, 1.2, 0.95, YELLOW_SHUTTERS, a + 0.02, 1, 1.75);
  for (const X of [-3.9, -2.4, 3.2])
    build.window('l', X, 0.98, 2.2, 1.1, b, { glass: SHOP_GLASS, columns: 2, crossBars: 1 });
  for (const X of [-3.4, 0, 3.4])
    build.window('l', X, 0.98, 2.2, 1.1, -b, { glass: SHOP_GLASS, columns: 2, crossBars: 1 });

  // people stood in line south of the kiosk when the aerial photo was taken
  const kiosk = createBuilder(11444, 4678, QUAY_HEIGHT, -0.016, parts);
  const light = {
    wall: paint('#d9cfb4', { kind: 2, side: 2 }),
    roof: paint('#a9a69e', { kind: 3, side: 2 }),
  };
  raiseHouse(kiosk, [2.55, 1.1], [2.25, 2.75], { ...light, trim: whitePaint });
  kiosk.box(3.2, 1, 0.05, SHOP_GLASS, 0.3, 1.05, 1.12);
  for (const X of [-1.33, 0.3, 1.93]) kiosk.box(0.07, 1.1, 0.09, whitePaint, X, 1, 1.13);
  kiosk.box(3.5, 0.06, 0.34, whitePaint, 0.3, 0.98, 1.27);
  kiosk.box(3.5, 0.05, 0.75, YELLOW_SHUTTERS, 0.3, 2.12, 1.48, 0.22);
}

/**
 * The corners of the pavilion, or of its roof.
 *
 * @param {number} inset - metres in from the edge of the roof
 * @returns {number[][]} along and across, with the outside on the right
 */
function pavilionCorners(inset) {
  const [a, b] = PAVILION.half.map((half) => half - inset);
  const cut = PAVILION.cut - inset * (2 - Math.SQRT2);
  const quarter = [
    [a, b - cut],
    [a - cut, b],
  ];
  const mirror = (points, sa, sb) => points.map(([X, side]) => [X * sa, side * sb]);
  return [
    ...quarter,
    ...mirror(quarter, -1, 1).reverse(),
    ...mirror(quarter, -1, -1),
    ...mirror(quarter, 1, -1).reverse(),
  ];
}

/** The sign over the window, in two lines. */
function pavilionSign() {
  const sign = standardMaterial({
    map: canvasTexture(1024, 256, (c) => {
      c.fillStyle = '#4b5a55';
      c.fillRect(0, 0, 1024, 256);
      c.fillStyle = '#f0ecdd';
      c.textAlign = 'center';
      c.font = '700 92px Arial,sans-serif';
      c.fillText('BASTØ', 512, 108);
      c.font = '600 72px Arial,sans-serif';
      c.fillText('Fergen Moss – Horten', 512, 205);
    }),
  });
  sign.userData.isGlass = 1;
  return sign;
}

/**
 * The pavilion beside the ramp: white walls with shop windows, under a flat roof with a wide white edge.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildPavilion(parts) {
  const [x, y, angle] = [11437.6, 4707.7, 1.555];
  const build = createBuilder(x, y, QUAY_HEIGHT, angle, parts);
  const slab = (inset, thick, material, Y) => {
    const shape = new THREE.Shape(pavilionCorners(inset).map((corner) => new THREE.Vector2(...corner)));
    const solid = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
    build.add(solid, material, 0, Y, 0, -Math.PI / 2);
  };
  const plaster = paint('#e2dccb', { kind: 5 });
  slab(PAVILION.eaves - 0.12, 0.35, foundationStone, -0.2);
  slab(PAVILION.eaves, 2.9, plaster, 0.1);
  slab(0.06, 0.2, whitePaint, 2.98);
  slab(0, 0.24, whitePaint, 3.2);
  slab(0.03, 0.05, FELT_ROOF, 3.43);
  build.box(2, 1.05, 4.2, paint('#5a4d44', { kind: 2 }), 0.8, 3.46, 0);
  build.box(2.2, 0.08, 4.4, FELT_ROOF, 0.8, 4.5, 0);

  // each wall has its own builder, with X along the wall and Z outwards
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const corners = pavilionCorners(PAVILION.eaves).map(([X, left]) => [
    x + cos * X - sin * left,
    y + sin * X + cos * left,
  ]);
  const walls = corners.map(([x0, y0], i) => {
    const [x1, y1] = corners[(i + 1) % corners.length];
    const turn = Math.atan2(y1 - y0, x1 - x0);
    return createBuilder((x0 + x1) / 2, (y0 + y1) / 2, QUAY_HEIGHT, turn, parts);
  });
  const shopWindow = (wall, X, wide) => {
    wall.box(wide + 0.16, 1.66, 0.06, whitePaint, X, 0.77, 0.02);
    wall.box(wide, 1.5, 0.06, SHOP_GLASS, X, 0.85, 0.04);
    for (let i = 1; i * 1.1 < wide; i++)
      wall.box(0.05, 1.5, 0.08, whitePaint, X - wide / 2 + (wide * i) / Math.ceil(wide / 1.1), 0.85, 0.04);
  };
  const glassDoor = (wall, X) => {
    wall.box(1, 2.2, 0.06, whitePaint, X, 0.12, 0.02);
    wall.box(0.76, 1.95, 0.06, SHOP_GLASS, X, 0.24, 0.04);
  };
  const paned = (wall, X) =>
    wall.window('l', X, 0.95, 2.35, 0.95, 0.01, { glass: SHOP_GLASS, columns: 3, crossBars: 3 });
  // the walls in order: towards the canal in the north, the canal, south, the open space, and the north
  const [northWest, west, southWest, south, southEast, east, northEast, north] = walls;
  shopWindow(north, 0.62, 1.2);
  glassDoor(north, -0.62);
  for (const wall of [northWest, northEast, southEast]) shopWindow(wall, 0, 1.7);
  for (const X of [-4.6, -3.3, -2]) paned(west, X);
  for (const X of [0.6, 3.6]) shopWindow(west, X, 2.1);
  glassDoor(west, 5.3);
  for (const X of [-3.9, 3.9]) shopWindow(east, X, 2.6);
  glassDoor(east, 0);
  paned(southWest, 0);
  paned(south, -0.6);
  glassDoor(south, 0.65);
  north.box(2.3, 0.6, 0.05, paint('#4b5a55'), 0, 2.42, 0.03);
  north.add(new THREE.PlaneGeometry(2.24, 0.55), pavilionSign(), 0, 2.72, 0.065);
  for (const [wall, places] of [
    [north, [-0.9, 0.9]],
    [northWest, [0]],
    [northEast, [0]],
    [west, [-4.5, -1, 2.5]],
    [east, [-4, 0, 4]],
  ])
    for (const X of places)
      wall.add(new THREE.CylinderGeometry(0.16, 0.14, 0.16, 14), lampGlobe(BERTH_LAMPS), X, 2.9, 0.45);
  const [a, b] = PAVILION.half.map((half) => half - PAVILION.eaves);
  build.obstruct(0, 0, a - 1.4, b + 0.25);
  build.obstruct(0, 0, a + 0.25, b - 1.3);
}

/**
 * The warehouse on the open ground: dark boards, a light roof, and small white windows.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function raiseMossWarehouse(parts) {
  const build = createBuilder(11480.7, 4698.4, QUAY_HEIGHT, -0.095, parts);
  const [a, b] = [7.6, 7.1];
  const wall = paint('#50362c', { kind: 1, side: 2 });
  const trim = paint('#3d2a23', { kind: 1 });
  raiseHouse(build, [a, b], [3.5, 7.3], { wall, roof: paint('#b4b3ad', { kind: 3, side: 2 }), trim });
  for (const X of [-5.2, 1.9, 5.7])
    build.window('l', X, 1.15, 2.4, 1.05, b, { glass: SHOP_GLASS, columns: 2, crossBars: 2 });
  build.box(3.7, 2.75, 0.1, paint('#5d4236', { kind: 1 }), -1.7, 0.1, b + 0.05);
  build.box(4.4, 0.1, 0.14, trim, -1.5, 2.88, b + 0.08);
  for (const Z of [-4, -1.4, 1.4])
    build.window('g', Z, 1.15, 2.4, 1.05, -a, { glass: SHOP_GLASS, columns: 2, crossBars: 2 });
  for (const X of [-4, 0, 4])
    build.window('l', X, 1.15, 2.4, 1.05, -b, { glass: SHOP_GLASS, columns: 2, crossBars: 2 });
  build.window('g', 0, 4.4, 5.4, 0.9, a, { glass: SHOP_GLASS, columns: 2, crossBars: 1 });
  build.box(0.6, 1.9, 0.6, paint('#7c4a3b', { kind: 4 }), 3.4, 5.4, 2.2);
}

/**
 * Builds the houses on the quay.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildMossHouses(parts) {
  buildWaitingHouse(parts);
  buildPavilion(parts);
  raiseMossWarehouse(parts);
}
