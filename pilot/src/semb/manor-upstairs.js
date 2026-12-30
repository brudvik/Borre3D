/**
 * @file The first floor of the main house at Semb: a living hall at the top of the stairs, with a Swedish stove as the
 * prospectus from 2021 tells, and bedrooms around it. The furniture and the colours are assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { placeBath } from '../hospital/clinic-rooms.js';
import { placeArmchair } from '../hospital/ward-furniture.js';
import { hangBasin, hangLamp, layFloorAndCeiling, placeChair, placeTable } from '../indoors/furniture.js';
import { hangCurtains, placeSofa, placeToilet } from '../indoors/office-furniture.js';
import { placeBookcase } from './manor-books.js';
import { buildTiledStove, placeManorBed, placeManorCupboard } from './manor-furniture.js';
import { hangLandscape, layKnottedCarpet, manorFloor } from './manor-pictures.js';
import { MANOR_FLOORS, MANOR_ROOM_HEIGHT, MANOR_STAIRS, MANOR_WALLS } from './manor-plan.js';

/** Where a thing can look: out of the front, to the park, and along the house. */
const [TO_FRONT, TO_PARK, NORTHWARD, SOUTHWARD] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

/**
 * The floors, around the hole for the stairs.
 *
 * @param {Object} house - the storey
 */
function layUpperFloor(house) {
  const { x0, x1, top, hole } = MANOR_STAIRS;
  const thick = MANOR_FLOORS[1] - MANOR_ROOM_HEIGHT - 0.09;
  const slab = indoorPaint(house.name, '#efece2');
  for (const [X0, X1, Z0, Z1, kind] of [
    [-10.8, -3.85, -7.75, 7.75, 'boards'],
    [-3.85, x0, 0.3, 7.75, 'parquet'],
    [x0, x1 + 0.07, 0.3, top, 'parquet'],
    [x0, x1 + 0.07, hole, 7.75, 'parquet'],
    [-3.85, 4.2, -7.75, 0.3, 'parquet'],
    [4.2, 10.8, 1.3, 7.75, 'boards'],
    [4.2, 8, -7.75, 1.3, 'boards'],
    [8, 10.8, -7.75, 1.3, 'marble'],
  ]) {
    layFloorAndCeiling(house, [X0, X1, Z0, Z1], { map: manorFloor(kind) });
    house.inner.box(
      X1 - X0,
      thick,
      Z1 - Z0,
      slab,
      (X0 + X1) / 2,
      MANOR_FLOORS[1] - 0.04 - thick,
      (Z0 + Z1) / 2,
    );
  }
  house.inner.box(21.6, 0.05, 15.5, slab, 0, house.look.height, 0);
}

/**
 * The living hall.
 *
 * @param {Object} house - the storey
 */
function furnishLivingHall(house) {
  buildTiledStove(house, -3.15, 1, TO_FRONT, '#8a9a6a');
  layKnottedCarpet(house, [-0.9, 4.2], [3, 2.4], ['#7a4238', '#31424d', '#d0b67a']);
  placeSofa(house, -3.78, 5.3, NORTHWARD, 2, '#8d7a4e');
  placeTable(house, -2.1, 5.3, NORTHWARD, [1.1, 0.6, 0.55], { colour: '#5b3222' });
  placeArmchair(house, -0.6, 6.1, SOUTHWARD, '#8d7a4e');
  placeArmchair(house, -0.6, 4.4, SOUTHWARD, '#7f8b76');
  placeBookcase(house, 1.2, 0.37, TO_FRONT, [1.7, 2.1]);
  hangLandscape(house, -2.1, 0.37, TO_FRONT, 0, [0.9, 0.62]);
  hangLamp(house, -0.8, 4.2, { drop: 0.75, radius: 0.19 });
}

/**
 * The large bedroom, with a door to the balcony.
 *
 * @param {Object} house - the storey
 */
function furnishLargeBedroom(house) {
  layKnottedCarpet(house, [1.4, -3.5], [2.6, 3.2], ['#8a9a93', '#5a6b6e', '#e3d8b8']);
  placeManorBed(house, 4.13, -3.5, SOUTHWARD, { wide: 1.7, cover: '#9fb0ad', isPainted: true });
  for (const e of [-1, 1])
    placeTable(house, 3.85, -3.5 + e * 1.25, SOUTHWARD, [0.45, 0.4, 0.6], { colour: '#e9e4d6' });
  placeManorCupboard(house, -4.23, -2.2, NORTHWARD, { wide: 2, high: 2.2, colour: '#e9e4d6' });
  placeTable(house, -3.1, -7.1, TO_FRONT, [1.1, 0.5, 0.74], { colour: '#e9e4d6' });
  placeChair(house, -3.1, -6.5, TO_PARK, { colour: '#e9e4d6', seat: '#9fb0ad' });
  placeArmchair(house, 1.6, -6.6, TO_FRONT, '#9fb0ad');
  hangLandscape(house, 4.13, -3.5, SOUTHWARD, 1, [1, 0.6]);
  hangLamp(house, 0, -3.6, { drop: 0.6 });
}

/**
 * The four other bedrooms and the bathroom.
 *
 * @param {Object} house - the storey
 */
function furnishSmallBedrooms(house) {
  placeManorBed(house, -10.65, -2.85, NORTHWARD, { wide: 1.2, cover: '#a7705c' });
  placeManorCupboard(house, -4.37, -2.6, SOUTHWARD, { wide: 1.6 });
  placeTable(house, -7.8, -7.05, TO_FRONT, [1.2, 0.55, 0.75]);
  placeChair(house, -7.8, -6.4, TO_PARK);
  layKnottedCarpet(house, [-7.4, -3], [2, 1.6], ['#a7705c', '#5a3d33', '#e0cf9f']);
  hangLamp(house, -7.5, -3.6, { drop: 0.6 });
  // a room for children
  for (const [Z, cover] of [
    [1.5, '#6f8f9a'],
    [6.3, '#b58a4a'],
  ])
    placeManorBed(house, -10.65, Z, NORTHWARD, { wide: 0.9, cover, isPainted: true });
  placeTable(house, -7.3, 7.05, TO_PARK, [1.3, 0.55, 0.72], { colour: '#e9e4d6' });
  placeChair(house, -7.3, 6.4, TO_FRONT, { colour: '#e9e4d6' });
  placeManorCupboard(house, -3.92, 5.6, SOUTHWARD, { wide: 1.4, colour: '#e9e4d6' });
  hangLamp(house, -7.4, 4, { drop: 0.6 });
  placeManorBed(house, 4.27, -5.2, NORTHWARD, { wide: 1, cover: '#7f8b76' });
  placeManorCupboard(house, 7.93, -4.8, SOUTHWARD, { wide: 1.3 });
  hangLamp(house, 6.1, -3.4, { drop: 0.6 });
  for (const [Z, cover] of [
    [2.4, '#8a4a3c'],
    [6.6, '#5f7a86'],
  ])
    placeManorBed(house, 10.65, Z, SOUTHWARD, { wide: 0.95, cover });
  placeManorCupboard(house, 6.6, 1.37, TO_FRONT, { wide: 1.5 });
  placeTable(house, 6.6, 7.05, TO_PARK, [1.2, 0.55, 0.74]);
  placeChair(house, 6.6, 6.4, TO_FRONT);
  hangLamp(house, 7.4, 4.4, { drop: 0.6 });
  placeBath(house, 8.65, -6.4);
  placeToilet(house, 10.65, -2.6, SOUTHWARD);
  hangBasin(house, 10.65, -6.2, SOUTHWARD);
  hangLamp(house, 9.4, -3.6, { drop: 0.4, radius: 0.15 });
}

/**
 * Furnishes the first floor.
 *
 * @param {Object} house - the storey
 */
export function furnishManorUpstairs(house) {
  layUpperFloor(house);
  for (const wall of MANOR_WALLS[1])
    if (wall.out)
      for (const opening of wall.openings)
        if (opening.kind == 'window') hangCurtains(house, wall, opening, '#efe7d3');
  furnishLivingHall(house);
  furnishLargeBedroom(house);
  furnishSmallBedrooms(house);
}
