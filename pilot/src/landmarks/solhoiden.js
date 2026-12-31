/**
 * @file What is drawn by hand at Solhøiden Turisthytte, NYKIRKE-001: the windows, the lean-to with the dining room and
 * the open porch, the stairs down from it, and the wall of the basement behind the pillars. The terrace is in
 * solhoiden-terrace.js.
 *
 * The measures are from the undated colour photo of the south and the east side in Borreminne 2021, with the camera
 * placed by the roof as it is in the aerial photo of 18 May 1964. The back and the western gable are assumed.
 */
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { windowMaterial } from '../core/window-glass.js';
import { startHouse } from '../horten/drawn-house.js';
import { drawingBoard } from '../houses/front-board.js';

/** Plastered wall of the basement, the pillars and the terrace. */
export const HILL_PLASTER = paint('#e2e0d8', { kind: 5 });

/** Red-brown wood in the porch. */
const PORCH_WOOD = paint('#8a4a30', { kind: 1 });

/** Vertical boards, as on the rest of the hotel. */
const HOTEL_BOARDS = paint('#e8e6dc', { kind: 1, side: 2 });

/** Painted boards below the roof of the lean-to. */
const PORCH_CEILING = paint('#d9d6ca', { kind: 1, side: 2 });

/** Sheets on the roof of the lean-to. */
const RED_ROOF = paint('#a8483d', { kind: 3, side: 2 });

/** Dark doorways and the inside of the porch. */
const DOORWAY = paint('#24262a');

/** Rails, posts and the aerial. */
export const HOTEL_IRON = paint('#4a4c4e');

/** The lean-to on its board, the front of the wing, in metres from the west: both ends, and where the porch begins. */
const DINING_WING = { from: 4.77, porch: 15.82, to: 17.5, out: 3.5, low: 2.76, high: 3.5 };

/**
 * A window with a white frame and a number of equal lights beside each other.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} hole - from, to, sill and top in metres
 * @param {number} [lights] - how many
 * @param {number} [out] - how far out from the wall of the board it is, in metres
 */
function setHotelWindow({ box }, [a, b, sill, top], lights = 2, out = 0) {
  box(a - 0.1, b + 0.1, sill - 0.1, top + 0.1, 0.06, whitePaint, out + 0.03);
  box(a - 0.14, b + 0.14, sill - 0.15, sill - 0.1, 0.16, whitePaint, out + 0.08);
  box(a, b, sill, top, 0.05, windowMaterial(), out + 0.05);
  for (let i = 1; i < lights; i++) {
    const bar = a + ((b - a) * i) / lights;
    box(bar - 0.05, bar + 0.05, sill, top, 0.05, whitePaint, out + 0.065);
  }
}

/**
 * A door with a white frame.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} hole - from, to, threshold and top in metres
 * @param {THREE.Material} leaf - what the door is made of
 * @param {number} [out] - how far out from the wall of the board it is, in metres
 */
function setHotelDoor({ box }, [a, b, low, top], leaf, out = 0) {
  box(a - 0.09, b + 0.09, low, top + 0.09, 0.06, whitePaint, out + 0.03);
  box(a, b, low + 0.04, top, 0.05, leaf, out + 0.05);
}

/** The windows of the tower, its door to the terrace, and the windows of the wing above the lean-to. */
function drawHotelWindows() {
  const tower = startHouse('NYKIRKE-001', 0);
  const south = drawingBoard(tower, 'l1');
  setHotelWindow(south, [1.65, 3.55, 4.16, 5.4], 3);
  setHotelWindow(south, [2.65, 4.63, 0.88, 2.25], 3);
  const east = drawingBoard(tower, 'g1');
  setHotelWindow(east, [4.89, 6.18, 4.05, 5.3]);
  setHotelWindow(east, [7.36, 9.11, 4.05, 5.3], 3);
  setHotelWindow(east, [0.26, 2.11, 0.82, 2.22], 3);
  setHotelWindow(east, [1.4, 2.7, -1.35, -0.6]);
  setHotelDoor(east, [6.25, 7.3, -0.2, 2.1], DOORWAY);
  east.box(6, 7.55, 2.32, 2.44, 0.7, whitePaint, 0.35);
  const wing = drawingBoard(startHouse('NYKIRKE-001', 1), 'l1');
  for (const [a, b] of [
    [1.21, 2.82],
    [3.81, 5.37],
    [7.02, 8.53],
    [10.16, 11.64],
    [13.12, 14.43],
  ])
    setHotelWindow(wing, [a, b, 3.87, 5.24]);
  setHotelWindow(wing, [15.9, 16.63, 3.87, 5.24], 1);
}

/** The gable towards the woods and the back of the hotel. No picture shows them, so all of this is assumed. */
function drawHotelBack() {
  const wing = startHouse('NYKIRKE-001', 1);
  const west = drawingBoard(wing, 'g-1');
  for (const sill of [0.95, 3.87])
    for (const at of [2.6, 7.8]) setHotelWindow(west, [at - 0.65, at + 0.65, sill, sill + 1.35]);
  const north = drawingBoard(wing, 'l-1');
  for (const at of [1.8, 4.5, 14.5]) setHotelWindow(north, [at - 0.65, at + 0.65, 3.87, 5.24]);
  setHotelWindow(north, [13.8, 15.2, 0.95, 2.25]);
  const stairs = drawingBoard(startHouse('NYKIRKE-001', 2), 'l-1');
  setHotelWindow(stairs, [2.6, 3.9, 2.9, 4.2]);
  setHotelDoor(stairs, [2.75, 3.75, -1.3, 0.85], PORCH_WOOD);
  const kitchen = drawingBoard(startHouse('NYKIRKE-001', 3), 'l-1');
  for (const at of [2, 4.4]) setHotelWindow(kitchen, [at - 0.6, at + 0.6, 1.1, 2.2]);
  setHotelDoor(kitchen, [7, 8, -1.3, 0.85], paint('#6f7468', { kind: 1 }));
}

/**
 * The walls of the lean-to, its roof and its windows.
 *
 * @param {Object} board - the front of the wing, from drawingBoard
 */
function raiseLeanTo(board) {
  const { box, point, house } = board;
  const { from, porch, to, out, low, high } = DINING_WING;
  box(from, porch, -0.25, low, 0.12, HOTEL_BOARDS, out - 0.06);
  // the ends follow the roof
  for (const [at, wood] of [
    [from, HOTEL_BOARDS],
    [porch, PORCH_WOOD],
  ])
    house.build.face(
      wood,
      point(at, -0.25, 0),
      point(at, -0.25, out),
      point(at, low, out),
      point(at, high, 0),
    );
  box(from, to, -0.42, -0.02, out, HILL_PLASTER, out / 2);
  // the roof, with a white edge
  const [a, b, reach] = [from - 0.35, to + 0.45, out + 0.45];
  const drop = (depth) => high + 0.12 - ((high - low) * depth) / out;
  for (const [sheet, below] of [
    [RED_ROOF, 0],
    [PORCH_CEILING, 0.1],
  ])
    house.build.face(
      sheet,
      point(a, drop(reach) - below, reach),
      point(b, drop(reach) - below, reach),
      point(b, drop(0) - below, 0),
      point(a, drop(0) - below, 0),
    );
  box(a, b, drop(reach) - 0.2, drop(reach) + 0.02, 0.05, whitePaint, reach);
  for (const at of [a, b])
    house.build.face(
      whitePaint,
      point(at, drop(reach) - 0.2, reach),
      point(at, drop(reach) + 0.02, reach),
      point(at, drop(0) + 0.02, 0),
      point(at, drop(0) - 0.2, 0),
    );
  for (const [left, right] of [
    [5.94, 7.51],
    [8.09, 9.61],
    [10.2, 11.67],
    [12.19, 13.55],
  ])
    setHotelWindow(board, [left, right, 1, 2.2], 1, out);
  setHotelWindow(board, [14.75, 15.43, 1.05, 2.3], 1, out);
}

/**
 * The open porch at the end of the lean-to, with its post, the front door, and the stairs with an iron rail.
 *
 * @param {Object} board - the front of the wing, from drawingBoard
 */
function openPorch(board) {
  const { box, house } = board;
  const { porch, to, out, low } = DINING_WING;
  box(porch + 0.02, 16.5, 0, 2.9, 0.04, PORCH_WOOD, 0.03);
  setHotelDoor(board, [porch + 0.12, porch + 0.98, 0, 2.1], DOORWAY, 0.03);
  setHotelWindow(board, [16.63, 17.06, 1.04, 2.28], 1);
  box(to - 0.3, to - 0.14, 0, low + 0.05, 0.16, PORCH_WOOD, out - 0.1);
  // the rail in front of the porch
  for (const high of [0.45, 0.9]) box(porch, to - 0.2, high, high + 0.04, 0.04, HOTEL_IRON, out - 0.1);
  // eight steps down to the yard in the east, along the wall of the tower
  const [steps, tread, rise] = [8, 0.3, 0.175];
  for (let i = 0; i < steps; i++) {
    const at = to + i * tread;
    box(at, at + tread, -2.2, -0.02 - (i + 1) * rise, 1.5, foundationStone, out - 0.85);
    for (const side of [0.08, 1.42]) {
      const foot = -0.02 - (i + 1) * rise;
      box(at + 0.13, at + 0.16, foot, foot + 0.95, 0.03, HOTEL_IRON, out - 1.6 + side);
    }
  }
  const [run, fall] = [steps * tread, steps * rise];
  for (const side of [0.08, 1.42])
    for (const high of [0.42, 0.93])
      house.build.box(
        Math.hypot(run, fall),
        0.04,
        0.04,
        HOTEL_IRON,
        to + run / 2 - house.length / 2,
        high - 0.1 - fall / 2,
        house.width / 2 + out - 1.6 + side,
        0,
        0,
        -Math.atan2(fall, run),
      );
}

/**
 * Below the lean-to: white pillars along the front, and the wall of the basement behind them.
 *
 * @param {Object} board - the front of the wing, from drawingBoard
 */
function drawBasement(board) {
  const { box, house } = board;
  const { from, porch, to, out } = DINING_WING;
  const [foot, back] = [-3.2, 1.7];
  for (const at of [from + 0.2, 7.9, 9.5, 12.9, porch + 0.1, to - 0.2])
    box(at - 0.19, at + 0.19, foot, -0.4, 0.38, HILL_PLASTER, out - 0.22);
  // the room at the western end reaches out to the front, and the rest stands farther in
  box(from, 8, foot, -0.4, out - 0.5, HILL_PLASTER, (out - 0.5) / 2);
  box(8, porch, foot, -0.4, back, HILL_PLASTER, back / 2);
  setHotelWindow(board, [5.7, 6.6, -1.75, -0.75], 2, out - 0.5);
  setHotelDoor(board, [8.35, 9.1, -2.4, -0.55], paint('#b5552c', { kind: 1 }), back);
  setHotelDoor(board, [13.2, 14.1, -2.4, -0.55], PORCH_WOOD, back);
  setHotelWindow(board, [10.2, 11.7, -1.6, -0.75], 2, back);
  house.build.obstruct(
    (from + to) / 2 - house.length / 2,
    house.width / 2 + out / 2,
    (to - from) / 2,
    out / 2 + 0.1,
  );
}

/** Builds what is drawn by hand at Solhøiden. */
export function buildSolhoiden() {
  if (!isStanding('NYKIRKE-001')) return;
  drawHotelWindows();
  drawHotelBack();
  const board = drawingBoard(startHouse('NYKIRKE-001', 1), 'l1');
  raiseLeanTo(board);
  openPorch(board);
  drawBasement(board);
}
