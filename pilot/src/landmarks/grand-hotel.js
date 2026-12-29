/**
 * @file Grand Hotell in Åsgårdstrand as in 1963: an old house with a hipped roof, and a wide veranda of glass over
 * arches around the corner towards the sea.
 *
 * Places were measured in the aerial photo of 1960. Shapes, windows and colours follow photos taken from the air on
 * 20 July 1963. In 1960 the arches were open and dark, the veranda had light felt on its roof, and the chimneys were
 * white. The wall towards the yard follows a photo of 1947, and the northern gable is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { chimney, placeSign, signTexture, whitePaint } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { TOWN } from '../houses/town-records.js';

/** Painted boards. */
const HOTEL_WALLS = paint('#e6e3d9', { kind: 1 });

/** Plaster of the basement. */
const HOTEL_PLASTER = paint('#a69c8b', { kind: 5 });

/** Dark glazed tiles. */
const HOTEL_TILES = paint('#30323a', { kind: 3, side: 2 });

/** Chimneys cased in sheets of zinc. */
const HOTEL_CHIMNEY = paint('#8d939d', { kind: 5 });

/** Felt on the roof of the veranda. */
const VERANDA_FELT = paint('#4a474d', { kind: 5 });

/** Shadow under the arches. */
const ARCH_SHADE = paint('#26231f', { side: 2 });

/** Varnished wood of the windows and doors in the arches. */
const ARCH_WOOD = paint('#b87f3a', { kind: 1, side: 2 });

/** Red enamel of the round signs on the veranda. */
const RED_SIGN = paint('#b3282c');

/** Heights above the floor of the basement in metres. */
const LEVEL = { floor: 2.9, sill: 3.95, head: 5.65, felt: 6, wall: 8.8, ridge: 11.4 };

/** The body with the hipped roof: half the length and width. X runs north along the building, and Z to the sea. */
const BODY = { X: 13.4, Z: 4.5 };

/** Outer walls of the veranda: towards the street, and towards the sea. */
const VERANDA = { south: -15.8, east: 8.6 };

/**
 * An opening with a rounded top, flat on a wall.
 *
 * @param {Object} build - builder of the hotel
 * @param {THREE.Material} material - what is seen in the opening
 * @param {number} wide - metres
 * @param {number[]} heights - lower edge, where the arch begins, and its top
 * @param {number[]} place - X, Z and rotation
 */
function addArch(build, material, wide, [low, spring, top], [X, Z, turn]) {
  const shape = new THREE.Shape();
  shape.moveTo(-wide / 2, low);
  shape.lineTo(wide / 2, low);
  shape.lineTo(wide / 2, spring);
  shape.absellipse(0, spring, wide / 2, top - spring, 0, Math.PI, false);
  shape.lineTo(-wide / 2, low);
  build.add(new THREE.ShapeGeometry(shape, 10), material, X, 0, Z, 0, turn);
}

/**
 * A glazed arch towards the garden: a panel of varnished wood below, and dark glass between posts of the same wood.
 *
 * @param {Object} build - builder of the hotel
 * @param {number} X - metres along the building
 * @param {number} wide - metres
 */
function addGlazedArch(build, X, wide) {
  const { east } = VERANDA;
  addArch(build, ARCH_WOOD, wide, [0.05, 1.7, 2.45], [X, east + 0.02, 0]);
  addArch(build, ARCH_SHADE, wide - 0.16, [0.85, 1.7, 2.36], [X, east + 0.035, 0]);
  build.box(wide, 0.8, 0.05, ARCH_WOOD, X, 0.05, east + 0.04);
  for (const at of [-0.27, 0, 0.27]) {
    const top = 1.7 + 0.72 * Math.sqrt(1 - 4 * at * at);
    build.box(0.08, top - 0.85, 0.05, ARCH_WOOD, X + at * wide, 0.85, east + 0.04);
  }
}

/**
 * The arches and glass towards the sea.
 *
 * @param {Object} build - builder of the hotel
 */
function addSeaSide(build) {
  const { east, south } = VERANDA;
  const [bays, from] = [9, south + 0.2];
  const pitch = (BODY.X - 0.2 - from) / bays;
  for (let i = 0; i < bays; i++) {
    const X = from + (i + 0.5) * pitch;
    addGlazedArch(build, X, pitch - 0.75);
    // beside the corner there is a narrow pane on its own
    if (i == 0) {
      build.window('l', X - 1.05, LEVEL.sill, LEVEL.head, 0.75, east, { columns: 1, crossBars: 1 });
      build.window('l', X + 0.45, LEVEL.sill, LEVEL.head, 1.9, east, { columns: 3, crossBars: 1 });
    } else build.window('l', X, LEVEL.sill, LEVEL.head, pitch - 0.45, east, { columns: 3, crossBars: 1 });
  }
  for (const X of [-12.4, -4.7, 10.2])
    build.add(new THREE.CylinderGeometry(0.29, 0.29, 0.06, 20), RED_SIGN, X, 3.4, east + 0.04, Math.PI / 2);
}

/**
 * The side towards the street, which climbs to the west.
 *
 * @param {Object} build - builder of the hotel
 */
function addStreetSide(build) {
  const { south } = VERANDA;
  const wall = south - 0.02;
  for (const [Z, low, material] of [
    [6.9, 0.55, HOTEL_PLASTER],
    [4.4, 0.85, ARCH_WOOD],
    [1.9, 1.15, HOTEL_PLASTER],
  ]) {
    addArch(build, ARCH_SHADE, 1.36, [low, 2, 2.62], [wall, Z, -Math.PI / 2]);
    addArch(build, material, 1.2, [low, 1.98, 2.52], [wall - 0.02, Z, -Math.PI / 2]);
  }
  addArch(build, ARCH_SHADE, 0.8, [1.7, 2, 2.42], [wall - 0.04, 4.4, -Math.PI / 2]);
  build.window('g', -2.4, 2, 2.7, 1.2, south, { columns: 2 });
  build.window('g', 6, LEVEL.sill, LEVEL.head, 3.9, south, { columns: 4, crossBars: 1 });
  build.window('g', -1.6, LEVEL.sill + 0.1, LEVEL.head, 2.9, south, { columns: 4 });
}

/**
 * The body: its walls and windows, the hipped roof, and the chimneys.
 *
 * @param {Object} build - builder of the hotel
 */
function addBody(build) {
  const { X, Z } = BODY;
  build.box(2 * X, LEVEL.wall + 2, 2 * Z, HOTEL_WALLS, 0, -2, 0);
  const [a, b, low] = [X + 0.6, Z + 0.6, LEVEL.wall];
  const ridge = X - Z;
  const [north, south] = [
    [ridge, LEVEL.ridge, 0],
    [-ridge, LEVEL.ridge, 0],
  ];
  for (const e of [-1, 1]) {
    build.face(HOTEL_TILES, [-a, low, e * b], [a, low, e * b], north, south);
    build.face(HOTEL_TILES, [e * a, low, -b], [e * a, low, b], e > 0 ? north : south);
  }
  build.box(2 * a, 0.18, 2 * b, whitePaint, 0, low - 0.16, 0);
  for (const at of [-11.9, -8.4, -4.8]) build.window('l', at, 7.05, 8.05, 1.5, Z, { columns: 3 });
  build.window('l', -1.4, 6.3, 8.1, 0.9, Z, { columns: 1, sill: false });
  for (const at of [1.6, 4.7, 7.7, 11]) build.window('l', at, 6.95, 8.1, 1, Z);
  build.window('g', 2.9, 7.05, 8.05, 1.4, -X, { columns: 3 });
  build.window('g', -2.9, 7.05, 8.05, 1.1, -X);
  build.box(0.06, 2, 0.95, paint('#8a6a45', { kind: 1 }), -X - 0.03, LEVEL.felt + 0.3, 0.3);
  // towards the yard and the north
  for (const at of [-11, -7.6, -4.2, 1, 5, 8.2, 11.4]) build.window('l', at, 6.95, 8.05, 1.2, -Z);
  for (const at of [-11, -4.6, 1, 5, 9]) build.window('l', at, 3.9, 5.2, 1.2, -Z);
  for (const at of [-2.4, 2.4]) {
    build.window('g', at, 6.95, 8.05, 1.2, X);
    build.window('g', at, 3.9, 5.2, 1.2, X);
  }
  chimney(build, -7, -0.6, 10.6, 1.7, 0.7, HOTEL_CHIMNEY);
  chimney(build, -2.2, 2.2, 9.6, 1.4, 0.7, HOTEL_CHIMNEY);
  chimney(build, 5.5, -2, 9.8, 2.2, 1.1, HOTEL_CHIMNEY);
}

/**
 * The entrance from the yard, under a small roof.
 *
 * @param {Object} build - builder of the hotel
 */
function addYardEntrance(build) {
  const wall = -BODY.Z;
  build.box(1.1, 2.1, 0.08, paint('#6d5338', { kind: 1 }), -7.8, LEVEL.floor - 0.35, wall - 0.03);
  build.box(3, 0.12, 1.8, paint('#75706a'), -7.8, 5.05, wall - 0.9, 0.12);
  for (const X of [-9.1, -6.5]) build.box(0.12, 2.9, 0.12, whitePaint, X, 2.1, wall - 1.6);
  build.box(2.8, 0.9, 1.6, HOTEL_PLASTER, -7.8, 1.6, wall - 0.8);
}

/**
 * Stairs from the veranda down to the garden, hidden behind the birch in the photos.
 *
 * @param {Object} build - builder of the hotel
 */
function addGardenStairs(build) {
  const [Z, steps] = [VERANDA.east + 0.65, 14];
  for (let i = 0; i < steps; i++) {
    const high = LEVEL.floor - (i * LEVEL.floor) / steps;
    build.box(0.34, 0.12, 1.1, VERANDA_FELT, -1.4 + i * 0.3, high - 0.12, Z);
  }
  for (const side of [-0.6, 0.6]) build.box(5.1, 0.55, 0.1, HOTEL_PLASTER, 0.75, 1.35, Z + side, 0, 0, -0.6);
}

/**
 * Steps from the door in the southern wall down to the roof of the veranda.
 *
 * @param {Object} build - builder of the hotel
 */
function addRoofSteps(build) {
  for (let i = 0; i < 3; i++)
    build.box(0.3, 0.36 - i * 0.11, 1.2, VERANDA_FELT, -BODY.X - 0.2 - i * 0.28, LEVEL.felt + 0.15, 0.3);
}

/**
 * Builds the hotel.
 */
export function buildGrandHotel() {
  const { box, base } = TOWN.find(({ id }) => id == 'AASGAARDSTRAND-001').buildings[0];
  const [x, y, angle] = box;
  const build = createBuilder(x, y, base, angle);
  const { south, east } = VERANDA;
  const long = BODY.X - south;
  const middle = (BODY.X + south) / 2;
  const wide = east + BODY.Z;
  const across = (east - BODY.Z) / 2;
  // the veranda goes round the corner; the body stands inside it
  build.box(long, LEVEL.floor + 2, wide - 0.1, HOTEL_PLASTER, middle, -2, across);
  build.box(long, LEVEL.felt - LEVEL.floor, wide - 0.1, HOTEL_WALLS, middle, LEVEL.floor, across);
  build.box(long + 0.1, 0.12, wide, whitePaint, middle, LEVEL.floor - 0.06, across);
  build.box(long + 0.5, 0.2, wide + 0.4, VERANDA_FELT, middle, LEVEL.felt, across);
  addBody(build);
  addSeaSide(build);
  addStreetSide(build);
  addYardEntrance(build);
  addGardenStairs(build);
  addRoofSteps(build);
  build.add(new THREE.CylinderGeometry(0.05, 0.09, 8, 8), whitePaint, -0.4, LEVEL.felt + 4, BODY.Z + 0.4);
  for (const [text, wideSign, X, Z, turn] of [
    ['GRAND HOTELL', 6.4, south - 0.03, 4.9, -Math.PI / 2],
    ['GRAND', 2.9, -8.9, east + 0.03, 0],
    ['HOTELL', 3.2, 0.4, east + 0.03, 0],
  ]) {
    const map = signTexture(text, '#e6e3d9', '#2c2b2a', wideSign * 160, 104, '700 84px Arial, sans-serif');
    const sign = new THREE.PlaneGeometry(wideSign, 0.65);
    placeSign(sign, standardMaterial({ map, roughness: 0.8 }), x, y, base, angle, X, 3.4, Z, turn);
  }
  build.finish();
  obstacles.push([x, y, angle, BODY.X + 0.35, BODY.Z + 0.35]);
  build.obstruct(middle, across, long / 2 + 0.3, wide / 2 + 0.3);
}
