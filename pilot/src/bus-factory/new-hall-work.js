/**
 * @file The work in the new hall, HORTEN-375: buses at every step, from the chassis in the south to those that are
 * ready in the north, with benches, machines and materials around them.
 *
 * The steps are those of the time (Borreminne 1996, pages 43 to 54): a skeleton of light metal on a chassis, sheets of
 * aluminium, fronts of glass fibre, paint, glass and seats. Where each step was done is assumed, and so are the tools.
 */
import { hangClock } from '../indoors/furniture.js';
import { hangNotices, hangRoomSign } from '../indoors/station-things.js';
import { finishParts, placeCoach } from './coach-stages.js';
import {
  placeFibreFront,
  placeGlassRack,
  placeRoofOnTrestles,
  placeSeatRow,
  placeSewingTable,
  placeSideFrame,
} from './coach-pieces.js';
import { layCable, placeToolbox, stackTyres, stainFloor, sweepOffcuts } from './factory-floor.js';
import {
  placeOilDrums,
  placePillarDrill,
  placeProfileRack,
  placeScaffold,
  placeSheetStack,
  placeShears,
  placeWelder,
  placeWorkbench,
} from './factory-tools.js';

/** A quarter of a turn. */
const QUARTER_TURN = Math.PI / 2;

/** The two rows of buses, which stand across the hall with their fronts to the street. */
const COACH_ROWS = { street: -7.6, garden: 7 };

/** The buses: X, row, step of the work, and livery. */
const BUSES_AT_WORK = [
  [-32.6, 'street', 'floor'],
  [-32.4, 'garden', 'chassis'],
  [-27.7, 'street', 'posts'],
  [-22.8, 'street', 'ribs'],
  [-17.8, 'garden', 'ribs'],
  [-12.9, 'garden', 'halfSheeted'],
  [-2.6, 'street', 'halfSheeted'],
  [-2.4, 'garden', 'sheeted'],
  [2.15, 'street', 'sheeted'],
  [17.75, 'street', 'primed'],
  [22.75, 'street', 'painted', 'brown'],
  [27.8, 'garden', 'finished', 'pale'],
  [32.6, 'garden', 'finished', 'railway'],
];

/**
 * All the buses, and the roofs and sides that are made beside them.
 *
 * @param {Object} house - from createOpenHouse
 */
function standBuses(house) {
  const parts = new Map();
  for (const [X, row, step, livery] of BUSES_AT_WORK) {
    placeCoach(parts, house.paint, [X, -COACH_ROWS[row], 0, QUARTER_TURN], step, livery);
    house.block(X, COACH_ROWS[row], 1.3, 5.25);
  }
  placeSideFrame(parts, house.paint, [-27.6, -7, 0, QUARTER_TURN]);
  house.block(-27.6, 7, 1.1, 4.7);
  placeRoofOnTrestles(parts, house.paint, [-22.8, -7, 0, QUARTER_TURN], { sheeted: [-4.72, 0.08] });
  house.block(-22.8, 7, 1.3, 4.8);
  for (const [X, Z, turn, isMould] of [
    [7.6, 12, 0.1, true],
    [10.2, 12.2, 0, true],
    [7.4, 8.2, -0.2, false],
    [9.9, 8, 0.15, false],
    [12.4, 8.3, 0.05, false],
  ]) {
    placeFibreFront(parts, house.paint, [X, -Z, 0, turn], isMould);
    house.block(X, Z, 0.7, 1.3);
  }
  finishParts(parts, house.inside);
}

/**
 * The south end, where frames are cut, riveted and welded.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishFrames(house) {
  placeProfileRack(house, -34.8, -3, QUARTER_TURN, 9);
  placeProfileRack(house, -25, 13.7, Math.PI, 9);
  placeWelder(house, -30.2, -11.6, 0);
  placeWelder(house, -25.2, -4.4, Math.PI);
  placeWorkbench(house, -17.6, -13.6, 0, 3.8, { hasBoard: false });
  placeWorkbench(house, -13.2, -13.6, 0, 2.6, { hasBoard: false });
  placeWorkbench(house, -15.4, 13.6, Math.PI, 4);
  placePillarDrill(house, -20, -13.3, 0);
  placeShears(house, -17.4, -8.6, 0);
  placeSheetStack(house, -13.6, -8.4, 0);
  placeSheetStack(house, -13.4, -5.8, 0.06);
  placeScaffold(house, -20.2, -7.6, QUARTER_TURN);
  placeScaffold(house, -10.4, 7, QUARTER_TURN);
  // the blue drums inside the open gate
  placeOilDrums(house, [
    [-10.2, -12.9],
    [-9.55, -12.7],
    [-10.1, -12.2],
    [-9.4, -12],
  ]);
}

/**
 * The middle, with sheets on the sides and the department for plastic.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishSheeting(house) {
  placeScaffold(house, -0.2, -7.4, QUARTER_TURN);
  placeWorkbench(house, -4.9, 13.6, Math.PI, 3.4);
  placeSheetStack(house, -6.9, 10.6, QUARTER_TURN);
  placeWorkbench(house, 1.4, 13.6, Math.PI, 4.4);
  placeWorkbench(house, 13.6, 13.6, Math.PI, 3, { hasBoard: false });
  placeOilDrums(
    house,
    [
      [15, 10.4],
      [15.1, 11.1],
      [14.4, 10.7],
    ],
    '#8c8a80',
  );
  placeWorkbench(house, 10.2, -8.3, 0, 5);
  hangClock(house, 5.22, 5.4, QUARTER_TURN, 3.2);
}

/**
 * The north end, with paint, glass and seats.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishFinishing(house) {
  // curtains of canvas around the bus that is sprayed
  const canvas = house.paint('#a9a48f', { roughness: 1, side: 2 });
  for (let i = 0; i < 24; i++) {
    const Z = -13.2 + i * 0.48;
    for (const X of [15.75, 20.1])
      house.inner.box(0.05, 3.5, 0.5, canvas, X + (i % 2) * 0.09, 0.15, Z, 0, i % 2 ? 0.2 : -0.2);
  }
  for (const X of [15.75, 20.1]) {
    house.inner.box(
      0.05,
      0.05,
      11.6,
      house.paint('#8b9193', { metalness: 0.4, roughness: 0.5 }),
      X,
      3.66,
      -7.6,
    );
    house.block(X, -7.7, 0.12, 5.8);
  }
  placeOilDrums(
    house,
    [
      [20.8, -13],
      [21, -1.6],
    ],
    '#a8473a',
  );
  for (const [X, Z] of [
    [24.9, -9],
    [24.9, -6.6],
    [25, 4],
  ])
    placeGlassRack(house, X, Z, QUARTER_TURN);
  placeSewingTable(house, 17.4, 12.9, Math.PI);
  placeSewingTable(house, 19.9, 12.9, Math.PI);
  placeSeatRow(house, 16.6, 3.2, 0, 9);
  placeSeatRow(house, 18.4, 3.2, 0, 9);
  placeSeatRow(house, 20.2, 4.6, 0, 6);
  placeWorkbench(house, 23.4, 13.6, Math.PI, 3.6);
  placeWorkbench(house, 34.7, -6.5, -QUARTER_TURN, 4.4);
  hangNotices(house, 35.15, -1.6, -QUARTER_TURN);
  hangClock(house, 35.15, 0.6, -QUARTER_TURN, 3.2);
  hangRoomSign(house, 35.15, -9.8, -QUARTER_TURN, 'RØYKING FORBUDT', 2.6);
  hangRoomSign(house, 5.02, 5, -QUARTER_TURN, 'RØYKING FORBUDT', 2.6);
}

/**
 * What lies on the floor.
 *
 * @param {Object} house - from createOpenHouse
 */
function litterFloor(house) {
  stainFloor(
    house,
    [
      [-34, 4, -12.5, 12, 70],
      [6, 34, -2, 12, 26],
      [20, 34, -13, -2, 16],
    ],
    1958,
  );
  for (const line of [
    [
      [-30, -11],
      [-30.4, -9.4],
      [-29.6, -7.8],
      [-30.6, -6],
      [-31.1, -4.6],
    ],
    [
      [-25.3, -5],
      [-25, -7],
      [-25.7, -8.6],
      [-24.6, -10.2],
      [-24.4, -11.6],
    ],
    [
      [-10.4, 13],
      [-11, 11],
      [-10.8, 9.6],
      [-11.4, 8],
      [-11.2, 5.4],
    ],
    [
      [1, 13.1],
      [0.2, 11.4],
      [0.6, 9.2],
      [-0.4, 7],
      [-0.7, 4.6],
    ],
  ])
    layCable(house, line);
  layCable(
    house,
    [
      [-31.4, -11.9],
      [-31.2, -9],
      [-30.8, -7],
      [-31, -5],
    ],
    { colour: '#8a3f35', radius: 0.011 },
  );
  for (const [X, Z, turn] of [
    [-30.5, -3, 0.4],
    [-24.6, -1.8, -0.3],
    [-15.2, 5, 1.2],
    [-0.6, -3.4, 0.2],
    [0, 4, 1.5],
    [4.1, -3, 0.9],
    [24.4, -1.6, 0.1],
  ])
    placeToolbox(house, X, Z, turn);
  stackTyres(house, 34.4, 12.9, 6);
  stackTyres(house, 33.4, 13.3, 4);
  stackTyres(house, -34.6, 12.6, 5);
  sweepOffcuts(house, -18.6, -10.2, 60);
  sweepOffcuts(house, -15.8, -12.4, 40);
  sweepOffcuts(house, -5, 11.8, 36);
  sweepOffcuts(house, 4, 12.4, 30);
}

/**
 * Furnishes the whole hall.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishNewHall(house) {
  standBuses(house);
  furnishFrames(house);
  furnishSheeting(house);
  furnishFinishing(house);
  litterFloor(house);
}
