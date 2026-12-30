/**
 * @file The work in the old halls of the bus factory, HORTEN-324: buses that get glass, seats and paint in the long
 * hall, and buses in for repair in the oldest one.
 *
 * That there was a repair shop, a hall for assembly and a department for seats is told in Borreminne 1996, pages 43 to
 * 54. In which hall each of them was is not told, so this is assumed, and so are the tools.
 */
import { hangClock } from '../indoors/furniture.js';
import { hangNotices, hangRoomSign } from '../indoors/station-things.js';
import {
  placeFibreFront,
  placeGlassRack,
  placeRoofOnTrestles,
  placeSeatRow,
  placeSewingTable,
} from './coach-pieces.js';
import { finishParts, placeCoach } from './coach-stages.js';
import { layCable, placeToolbox, stackTyres, stainFloor, sweepOffcuts } from './factory-floor.js';
import {
  placeOilDrums,
  placePillarDrill,
  placeProfileRack,
  placeScaffold,
  placeSheetStack,
  placeWelder,
  placeWorkbench,
} from './factory-tools.js';

/** Half a turn and a quarter of a turn. */
const [HALF_ROUND, QUARTER_ROUND] = [Math.PI, Math.PI / 2];

/** The buses in the long hall, one lane behind each gate: X, Z, step of the work, and livery. */
const BUSES_IN_LANES = [
  [23, -7.1, 'finished', 'brown'],
  [10.8, -7.1, 'painted', 'pale'],
  [-1.6, -7.1, 'primed'],
  [23, -2.1, 'finished', 'railway'],
  [10.8, -2.1, 'finished', 'pale'],
  [-1.6, -2.1, 'halfSheeted'],
  [10, 3.6, 'sheeted'],
  [-2.4, 3.6, 'ribs'],
];

/** The buses in the repair shop. */
const BUSES_FOR_REPAIR = [
  [2.6, -2.3, 'finished', 'brown'],
  [3.2, -6.7, 'finished', 'railway'],
];

/**
 * Buses that stand along a hall with their fronts to the gates.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Array[]} buses - X, Z, step and livery
 * @param {Map} parts - materials and geometries that they share
 */
function lineUp(house, buses, parts) {
  for (const [X, Z, step, livery] of buses) {
    placeCoach(parts, house.paint, [X, -Z, 0, 0], step, livery);
    house.block(X, Z, 5.25, 1.3);
  }
}

/**
 * Shelves of angle iron with boxes, wheels and parts.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle
 * @param {number} Z - the middle
 * @param {number} long - metres along X
 */
function raisePartShelves(house, X, Z, long) {
  const { inner } = house;
  const steel = house.paint('#5c6a66', { roughness: 0.7 });
  const goods = ['#8d7752', '#6c5a40', '#a39a84', '#59636a', '#8a4b3a'].map((c) => house.paint(c));
  for (const u of [-1, 0, 1])
    for (const v of [-0.3, 0.3]) inner.box(0.05, 2.2, 0.05, steel, X + (u * long) / 2, 0, Z + v);
  for (let k = 0; k < 4; k++) {
    inner.box(long, 0.03, 0.66, steel, X, 0.25 + k * 0.58, Z);
    let u = -long / 2 + 0.3;
    for (let i = 0; u < long / 2 - 0.3; i++) {
      const wide = 0.3 + ((i * 7 + k * 3) % 5) * 0.09;
      const high = 0.14 + ((i * 5 + k * 7) % 6) * 0.05;
      if ((i + k) % 6 != 5)
        inner.box(wide, high, 0.5, goods[(i * 3 + k) % 5], X + u + wide / 2, 0.28 + k * 0.58, Z);
      u += wide + 0.07;
    }
  }
  house.block(X, Z, long / 2, 0.4);
}

/**
 * Furnishes the long hall.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishLongHall(house) {
  const parts = new Map();
  lineUp(house, BUSES_IN_LANES, parts);
  placeRoofOnTrestles(parts, house.paint, [-15, 2.1, 0, 0], { sheeted: [-4.72, 4.5] });
  house.block(-15, -2.1, 4.8, 1.3);
  for (const [X, Z, turn] of [
    [-17.4, -7.4, 0.1],
    [-14.6, -7.2, -0.1],
    [-11.8, -7.5, 0.05],
  ]) {
    placeFibreFront(parts, house.paint, [X, -Z, 0, turn]);
    house.block(X, Z, 0.7, 1.3);
  }
  finishParts(parts, house.inside);
  for (const [i, Z] of [3.4, 5, 6.6, 8.2].entries()) placeSeatRow(house, -27.6, Z, 0, 4 + (i % 2));
  placeSewingTable(house, -20.6, 9.9, 0);
  placeSewingTable(house, -23.2, 9.9, 0);
  placeWorkbench(house, -16.4, 10.6, HALF_ROUND, 4);
  placeWorkbench(house, -4, 10.6, HALF_ROUND, 5);
  placeWorkbench(house, 9, 10.6, HALF_ROUND, 5);
  placeGlassRack(house, 2.6, 9.6, 0);
  placeGlassRack(house, 16.4, 9.6, 0);
  placeSheetStack(house, -10.4, 4.6, QUARTER_ROUND);
  placeScaffold(house, -1.6, -4.6, 0);
  placeScaffold(house, 10, 5.7, 0);
  raisePartShelves(house, -26.6, -10.7, 6);
  raisePartShelves(house, -19.4, -10.7, 6);
  raisePartShelves(house, -27, -6.4, 4.4);
  placeOilDrums(house, [
    [28.9, 10.5],
    [28.2, 10.6],
    [28.7, 9.8],
  ]);
  stackTyres(house, -29.4, 0.6, 5);
  stackTyres(house, -29.4, -0.6, 6);
  stainFloor(house, [[-29, 29, -10, 10, 90]], 1960);
  layCable(house, [
    [-2, 10.4],
    [-2.6, 8.4],
    [-1.8, 7],
    [-2.4, 5.4],
  ]);
  layCable(house, [
    [8, 10.4],
    [8.5, 8.6],
    [7.6, 7.2],
    [8, 5.2],
  ]);
  for (const [X, Z, turn] of [
    [4.4, 6, 0.4],
    [16.6, 0.9, 1.3],
    [-7.4, 0.8, 0.2],
    [4.7, -4.4, 1.5],
  ])
    placeToolbox(house, X, Z, turn);
  sweepOffcuts(house, -8.6, 8.8, 50);
  hangNotices(house, 30.28, 5.2, -QUARTER_ROUND);
  hangRoomSign(house, 30.28, 0.4, -QUARTER_ROUND, 'RØYKING FORBUDT', 2.6);
  hangClock(house, -30.3, 2, QUARTER_ROUND, 3.4);
}

/**
 * Furnishes the repair shop.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishRepairHall(house) {
  const parts = new Map();
  lineUp(house, BUSES_FOR_REPAIR, parts);
  placeCoach(parts, house.paint, [2.6, -2.2, 0, 0], 'driven');
  house.block(2.6, 2.2, 5.25, 1.2);
  placeFibreFront(parts, house.paint, [-6.6, -3.2, 0, 0.2]);
  house.block(-6.6, 3.2, 0.7, 1.3);
  finishParts(parts, house.inside);
  placeWorkbench(house, -9.8, -6, QUARTER_ROUND, 5);
  placeWorkbench(house, -9.8, 2.6, QUARTER_ROUND, 4);
  placeWorkbench(house, -2, 12.5, HALF_ROUND, 5);
  placePillarDrill(house, -9.7, -1.4, QUARTER_ROUND);
  placeWelder(house, -5.4, 7.4, 0.6);
  placeProfileRack(house, 3.4, 12.7, HALF_ROUND, 4);
  placeGlassRack(house, -5.2, -1.9, QUARTER_ROUND);
  placeOilDrums(house, [
    [-9.6, 7.6],
    [-9.5, 8.3],
    [-8.9, 7.9],
    [-9.4, 9.1],
  ]);
  stackTyres(house, -9.6, 12.1, 6);
  stackTyres(house, -8.6, 12.4, 4);
  raisePartShelves(house, -7, -12.6, 5);
  stainFloor(house, [[-9, 9.5, -12, 12.3, 52]], 1946);
  layCable(house, [
    [-4.6, 7.2],
    [-3.2, 6.6],
    [-2.4, 4.6],
    [-1.2, 2.2],
  ]);
  placeToolbox(house, 3.9, 4, 0.3);
  placeToolbox(house, -3.7, -4.5, 1.2);
  placeToolbox(house, 0.6, 8, 2);
  placeWorkbench(house, 5.6, -12.5, 0, 4);
  hangNotices(house, 10.28, 7.9, -QUARTER_ROUND);
  hangRoomSign(house, 10.28, 4.7, -QUARTER_ROUND, 'RØYKING FORBUDT', 2.6);
  hangClock(house, -10.3, 0.2, QUARTER_ROUND, 3);
}
