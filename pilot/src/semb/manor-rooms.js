/**
 * @file The rooms on the ground floor of the main house at Semb. The prospectus from 2021 names them: a hall,
 * an office with a library and a fireplace, a room with a Swedish stove, a living room, a dining room and a
 * kitchen. The furniture and the colours are assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { placeTelephone } from '../horten/press-furniture.js';
import { placeArmchair } from '../hospital/ward-furniture.js';
import {
  hangBasin,
  hangLamp,
  layFloorAndCeiling,
  placeChair,
  placeTable,
  standHere,
} from '../indoors/furniture.js';
import { hangCurtains, placeSofa, placeToilet } from '../indoors/office-furniture.js';
import {
  buildFireplace,
  buildTiledStove,
  hangCandleCrown,
  placeGrandPiano,
  placeManorCupboard,
} from './manor-furniture.js';
import { hangLandscape, layKnottedCarpet, manorFloor } from './manor-pictures.js';
import { placeBookcase } from './manor-books.js';
import { MANOR_STAIRS, MANOR_WALLS } from './manor-plan.js';
import { furnishManorUpstairs } from './manor-upstairs.js';

/** Directions that a thing can look. */
const [FACE_EAST, FACE_WEST, FACE_NORTH, FACE_SOUTH] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

/** The ground floor as areas: X0, X1, Z0, Z1 and the kind of floor. */
const GROUND_AREAS = [
  [-10.8, -4.3, -7.75, 0.3, 'parquet'],
  [-4.3, 4.2, -7.75, 0.3, 'parquet'],
  [4.2, 10.8, -7.75, 1.3, 'parquet'],
  [4.2, 10.8, 1.3, 7.75, 'marble'],
  [-5.7, 4.2, 0.3, 7.75, 'marble'],
  [-10.8, -5.7, 0.3, 7.75, 'boards'],
];

/**
 * Curtains for all windows of a storey, except the one with frosted glass.
 *
 * @param {Object} house - the storey
 * @param {Object[]} walls - from the plan
 * @param {string} colour - of the cloth
 */
function hangManorCurtains(house, walls, colour) {
  for (const wall of walls)
    if (wall.out)
      for (const opening of wall.openings)
        if (opening.kind == 'window' && !opening.isClosed) hangCurtains(house, wall, opening, colour);
}

/**
 * The floors, and the ceiling with a hole for the stairs.
 *
 * @param {Object} house - the storey
 */
function layGroundFloor(house) {
  for (const [X0, X1, Z0, Z1, kind] of GROUND_AREAS)
    layFloorAndCeiling(house, [X0, X1, Z0, Z1], { map: manorFloor(kind) });
  const { x0, x1, top, hole } = MANOR_STAIRS;
  const white = indoorPaint(house.name, '#efece2');
  for (const [X0, X1, Z0, Z1] of [
    [-10.8, x0, -7.75, 7.75],
    [x0, 10.8, -7.75, top],
    [x0, x1 + 0.07, hole, 7.75],
    [x1 + 0.07, 10.8, top, 7.75],
  ])
    house.inner.box(X1 - X0, 0.05, Z1 - Z0, white, (X0 + X1) / 2, house.look.height, (Z0 + Z1) / 2);
}

/**
 * The office with books to the ceiling.
 *
 * @param {Object} house - the storey
 */
function furnishManorLibrary(house) {
  buildFireplace(house, -4.37, -2, FACE_SOUTH);
  placeBookcase(house, -9.3, 0.23, FACE_WEST, [2.6, 2.7]);
  placeBookcase(house, -5.65, 0.23, FACE_WEST, [2.4, 2.7]);
  layKnottedCarpet(house, [-7.8, -3.4], [3.6, 2.9], ['#6b2f2a', '#2f3b4c', '#c2a466']);
  placeTable(house, -8.1, -4.3, FACE_NORTH, [1.7, 0.85, 0.77], { colour: '#5b3222', hasDrawers: true });
  placeChair(house, -8.95, -4.3, FACE_NORTH, { colour: '#5b3222', seat: '#3f4f3c', hasArms: true });
  placeTelephone(house, -8, -4.9, FACE_SOUTH, 0.77);
  for (const Z of [-3.2, -0.85]) placeArmchair(house, -5.9, Z, FACE_NORTH, '#6b4a32');
  hangLandscape(house, -4.37, -4.6, FACE_SOUTH, 2, [0.9, 0.65]);
  hangLamp(house, -7.6, -3.6, { drop: 0.7 });
}

/**
 * The living room in the middle, with the way through to the park left open.
 *
 * @param {Object} house - the storey
 */
function furnishLivingRoom(house) {
  buildFireplace(house, -4.23, -2, FACE_NORTH);
  hangLandscape(house, -4.23, -4.3, FACE_NORTH, 1);
  for (const Z of [-3.25, -0.8]) placeArmchair(house, -2.55, Z, FACE_SOUTH, '#7f8b76');
  layKnottedCarpet(house, [2.2, -1.75], [2.9, 2.6], ['#8a4a3c', '#31424d', '#d0b67a']);
  placeSofa(house, 2.35, 0.23, FACE_WEST, 2.1, '#7f8b76');
  placeTable(house, 2.35, -1.35, FACE_EAST, [1.05, 0.6, 0.52], { colour: '#5b3222' });
  placeArmchair(house, 1.3, -2.5, FACE_EAST, '#a9886a');
  placeGrandPiano(house, 2.75, -5.5, FACE_EAST);
  hangLandscape(house, 4.13, -1.4, FACE_SOUTH, 0);
  hangCandleCrown(house, MANOR_STAIRS.x0 - 3.1, -3.7);
}

/**
 * The dining room.
 *
 * @param {Object} house - the storey
 */
function furnishDiningRoom(house) {
  buildFireplace(house, 5.6, 1.23, FACE_WEST);
  layKnottedCarpet(house, [7.5, -3.6], [3.2, 4.8], ['#33505a', '#6b2f2a', '#cdb37a']);
  placeTable(house, 7.5, -3.6, FACE_NORTH, [3.2, 1.15, 0.77], { colour: '#5b3222' });
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++)
      placeChair(house, 7.5 + e * 0.82, -4.8 + i * 0.8, e > 0 ? FACE_SOUTH : FACE_NORTH, {
        colour: '#5b3222',
        seat: '#8a4a3c',
      });
  for (const e of [-1, 1])
    placeChair(house, 7.5, -3.6 + e * 1.95, e > 0 ? FACE_WEST : FACE_EAST, {
      colour: '#5b3222',
      seat: '#8a4a3c',
    });
  const china = indoorPaint(house.name, '#f3f1ea', { roughness: 0.15 });
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++)
      house.inner.add(
        new THREE.CylinderGeometry(0.12, 0.08, 0.015, 20),
        china,
        7.5 + e * 0.38,
        0.78,
        -4.8 + i * 0.8,
      );
  placeManorCupboard(house, 10.65, -1.2, FACE_SOUTH, { wide: 1.7, high: 1.05 });
  hangLandscape(house, 10.65, -1.2, FACE_SOUTH, 1, [1.3, 0.85]);
  hangCandleCrown(house, 7.5, -3.6);
}

/**
 * The kitchen, with its own hearth on the other side of the chimney.
 *
 * @param {Object} house - the storey
 */
function furnishManorKitchen(house) {
  const paintOf = (colour, roughness = 0.6) => indoorPaint(house.name, colour, { roughness });
  const [green, top, steel, enamel] = [
    paintOf('#a9b9a4'),
    paintOf('#c9b48a'),
    indoorPaint(house.name, '#b9bcba', { metalness: 0.6, roughness: 0.3 }),
    paintOf('#f0eee6', 0.25),
  ];
  buildFireplace(house, 5.6, 1.37, FACE_EAST);
  // the counter below the wide window, with a sink
  const bench = standHere(house, 7.95, 7.6, FACE_WEST);
  bench.box(4.3, 0.78, 0.56, green, 0, 0.1, 0.29);
  bench.box(4.36, 0.04, 0.62, top, 0, 0.88, 0.31);
  for (let i = 0; i < 6; i++) bench.box(0.64, 0.62, 0.02, green, -1.79 + i * 0.716, 0.18, 0.58);
  bench.box(0.9, 0.02, 0.44, steel, 0.6, 0.915, 0.3);
  bench.box(0.74, 0.012, 0.32, paintOf('#6f7472', 0.4), 0.6, 0.93, 0.3);
  bench.box(0.03, 0.26, 0.03, steel, 0.6, 0.92, 0.1);
  bench.box(0.03, 0.03, 0.2, steel, 0.6, 1.16, 0.2);
  bench.block(2.2, 0.42, 0, 0.3);
  // an electric cooker of the time, on the wall towards the low house
  const cooker = standHere(house, 10.65, 3.9, FACE_SOUTH);
  cooker.box(0.6, 0.86, 0.6, enamel, 0, 0.02, 0.32);
  cooker.box(0.6, 0.18, 0.04, enamel, 0, 0.88, 0.05);
  cooker.box(0.46, 0.34, 0.02, paintOf('#dcd9cf', 0.25), 0, 0.2, 0.63);
  for (const [u, v] of [
    [-0.15, 0.2],
    [0.15, 0.2],
    [-0.15, 0.46],
    [0.15, 0.46],
  ])
    cooker.add(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 18), paintOf('#2c2b2a'), u, 0.89, v);
  cooker.block(0.45, 0.45, 0, 0.32);
  placeManorCupboard(house, 10.65, 2.3, FACE_SOUTH, { wide: 1.3, high: 2.1, colour: '#a9b9a4' });
  placeTable(house, 7.5, 4.2, FACE_EAST, [1.8, 0.85, 0.76], { colour: '#c9b48a' });
  for (const [X, Z, turn] of [
    [7, 3.5, FACE_EAST],
    [8, 3.5, FACE_EAST],
    [7, 4.9, FACE_WEST],
    [8, 4.9, FACE_WEST],
  ])
    placeChair(house, X, Z, turn, { colour: '#a9b9a4', seat: '#c9b48a' });
  hangLamp(house, 7.5, 4.2, { drop: 0.9, radius: 0.2 });
}

/**
 * The hall with the stairs, and the cloakroom beside it.
 *
 * @param {Object} house - the storey
 */
function furnishManorHall(house) {
  layKnottedCarpet(house, [-0.8, 4.4], [1.9, 3.6], ['#7b3a34', '#2f3b4c', '#c2a466']);
  placeManorCupboard(house, -4.4, 3.93, FACE_WEST, { wide: 1.5, high: 1.9 });
  placeTable(house, 1.35, 0.68, FACE_EAST, [1.1, 0.45, 0.8], { colour: '#5b3222' });
  const { box } = standHere(house, 1.35, 0.37, FACE_EAST);
  box(0.76, 1.12, 0.03, indoorPaint(house.name, '#a88a4a', { metalness: 0.3 }), 0, 1.12, 0.02);
  box(
    0.64,
    1,
    0.02,
    indoorPaint(house.name, '#9fb0b4', { roughness: 0.03, metalness: 0.85 }),
    0,
    1.18,
    0.035,
  );
  placeChair(house, -2.7, 0.75, FACE_EAST, { colour: '#5b3222', seat: '#7b3a34' });
  hangLandscape(house, -4.4, 0.37, FACE_EAST, 0, [1.2, 0.8]);
  hangLamp(house, -0.8, 3.6, { drop: 0.95, radius: 0.2 });
  // pegs with coats in the cloakroom
  const pegs = standHere(house, -5.63, 5.8, FACE_NORTH);
  pegs.box(2.6, 0.12, 0.03, indoorPaint(house.name, '#5b3222'), 0, 1.7, 0.02);
  ['#4a4f45', '#6b5a43', '#2f3b4c', '#7b6a55'].forEach((cloth, i) => {
    pegs.box(0.42, 1.02, 0.13, indoorPaint(house.name, cloth, { roughness: 1 }), -0.9 + i * 0.55, 0.66, 0.1);
    pegs.box(0.2, 0.05, 0.2, indoorPaint(house.name, '#4b3a2c'), -0.9 + i * 0.55, 1.84, 0.12);
  });
  hangBasin(house, -3.6, 4.07, FACE_EAST);
  hangLamp(house, -4.4, 5.9, { drop: 0.5, radius: 0.14 });
}

/**
 * The small room with the Swedish stove, and the closet in the corner.
 *
 * @param {Object} house - the storey
 */
function furnishStoveRoom(house) {
  buildTiledStove(house, -10.1, 0.95, FACE_NORTH);
  layKnottedCarpet(house, [-7.8, 3.8], [2.4, 2], ['#5a6b58', '#8a4a3c', '#d6c089']);
  placeSofa(house, -5.77, 4.9, FACE_SOUTH, 1.8, '#8a5a4a');
  placeTable(house, -7.4, 4.5, FACE_NORTH, [0.95, 0.65, 0.6], { colour: '#5b3222' });
  placeArmchair(house, -8.5, 3.4, FACE_NORTH, '#8a5a4a');
  hangLandscape(house, -10.65, 3.7, FACE_NORTH, 2, [0.8, 0.6]);
  hangLamp(house, -7.7, 3.9, { drop: 0.7 });
  placeToilet(house, -10.65, 6.7, FACE_NORTH);
  hangBasin(house, -9.6, 5.27, FACE_EAST);
}

/**
 * Furnishes the main house.
 *
 * @param {Object[]} storeys - the open houses
 */
export function furnishManor([ground, upper]) {
  layGroundFloor(ground);
  hangManorCurtains(ground, MANOR_WALLS[0], '#e9e0c9');
  furnishManorLibrary(ground);
  furnishLivingRoom(ground);
  furnishDiningRoom(ground);
  furnishManorKitchen(ground);
  furnishManorHall(ground);
  furnishStoveRoom(ground);
  furnishManorUpstairs(upper);
}
