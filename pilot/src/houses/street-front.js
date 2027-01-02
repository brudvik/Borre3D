/**
 * @file Fronts of houses along a town street: windows with moulded frames, string courses, cornices, quoins, pilasters
 * and balconies, with shops below. The files in `data/horten` tell what each front has.
 */
import { paint } from '../core/materials.js';
import { outhouseGlass, windowMaterial } from '../core/window-glass.js';
import { drawTownWindow, drawingBoard } from './front-board.js';
import { raiseRoofLetters } from './letters.js';
import { raiseStairTower } from './stair-tower.js';
import { STEP_STONE, drawAwning, drawShop, hangShopSign } from './street-shops.js';

/**
 * The bars of an iron balcony.
 *
 * @param {Function} box - from drawingBoard
 * @param {number[]} place - from, to, the height of the floor, and how far it stands out
 * @param {THREE.Material} iron - of the bars
 */
function addBars(box, [a, b, floor, out], iron) {
  box(a, b, floor + 0.95, floor + 1, 0.05, iron, out);
  for (const end of [a, b]) box(end - 0.02, end + 0.02, floor + 0.95, floor + 1, out, iron, out / 2);
  const count = Math.round((b - a) / 0.16);
  for (let i = 0; i <= count; i++) {
    const bar = a + ((b - a) * i) / count;
    box(bar - 0.012, bar + 0.012, floor, floor + 0.95, 0.024, iron, out);
  }
}

/**
 * A balcony on consoles, with a door behind it.
 *
 * @param {Object} board - from drawingBoard
 * @param {Array} balcony - middle, height of its floor, and width, and for one that is closed in front, its colour.
 *   Otherwise it has bars of iron
 */
function hangBalcony({ house, box }, [at, floor, wide, colour]) {
  const iron = house.darkMat;
  const [a, b, out] = [at - wide / 2, at + wide / 2, 0.95];
  box(a, b, floor - 0.14, floor, out, STEP_STONE, out / 2);
  for (const end of [a + 0.3, b - 0.3])
    box(end - 0.07, end + 0.07, floor - 0.5, floor - 0.14, 0.5, house.trim, 0.25);
  if (colour) {
    const closed = paint(colour);
    box(a, b, floor - 0.1, floor + 0.95, 0.07, closed, out);
    for (const end of [a, b]) box(end - 0.035, end + 0.035, floor - 0.1, floor + 0.95, out, closed, out / 2);
  } else addBars(box, [a, b, floor, out], iron);
  box(at - 0.62, at + 0.62, floor, floor + 2.45, 0.07, house.frameMat, 0.03);
  box(at - 0.48, at + 0.48, floor + 0.15, floor + 2.3, 0.05, windowMaterial(), 0.06);
}

/**
 * A gable with a round top that rises above the eaves in the middle of the front.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} crown - middle, width and height in metres
 * @param {THREE.Material} frame - colour of the frames
 */
function raiseCrown(board, [at, wide, high], frame) {
  const { house, box, point } = board;
  const { build, eaves, wallMat } = house;
  const rim = Array.from({ length: 13 }, (_, i) => {
    const turn = (Math.PI * i) / 12;
    return [at - (Math.cos(turn) * wide) / 2, eaves + high * 0.35 + Math.sin(turn) * high * 0.65];
  });
  const outline = [[at - wide / 2, eaves - 0.3], ...rim, [at + wide / 2, eaves - 0.3]];
  build.face(wallMat, ...outline.map(([a, Y]) => point(a, Y, 0.06)));
  for (const [i, [a, Y]] of outline.slice(1).entries()) {
    const [b, low] = outline[i];
    build.face(house.roofMat, point(b, low, 0.12), point(a, Y, 0.12), point(a, Y, -3), point(b, low, -3));
    build.face(
      frame,
      point(b, low - 0.2, 0.13),
      point(a, Y - 0.2, 0.13),
      point(a, Y + 0.02, 0.13),
      point(b, low + 0.02, 0.13),
    );
  }
  for (const side of [-0.8, 0.8]) drawTownWindow(board, [at + side, eaves + 0.25, 1, 1.35], 'plain', frame);
  box(at - 0.25, at + 0.25, eaves + high, eaves + high + 0.5, 0.3, frame, 0);
}

/**
 * A dormer with a round top, as on the brick houses in Storgata.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} key - the wall below it, `l1` or `l-1`
 * @param {number[]} dormer - middle, width, the height of its sill, and the height where the round top begins
 * @param {THREE.Material} frame - colour of the frames
 */
function raiseRoundDormer(house, key, [at, wide, low, high], frame) {
  const { build, roofMat } = house;
  const board = drawingBoard({ ...house, outset: -0.55 }, key);
  const depth = 2.4;
  board.box(at - wide / 2, at + wide / 2, low - 0.6, high, depth, frame, -depth / 2);
  const round = (radius, long, mat, out) => {
    const [X, Y, Z] = board.point(at, high, out);
    // half a cylinder that lies down, a little flat
    const half = [Math.PI / 2, Math.PI];
    const arch = new THREE.CylinderGeometry(radius, radius, long, 24, 1, false, ...half).scale(1, 1, 0.62);
    build.add(arch, mat, X, Y, Z, Math.PI / 2);
  };
  round(wide / 2 + 0.14, depth, roofMat, 0.06 - depth / 2);
  round(wide / 2, 0.1, frame, 0.06);
  drawTownWindow(board, [at, low, wide - 0.6, high - low + 0.1], 'plain', frame);
}

/**
 * Draws one front.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} key - `l1`, `l-1`, `g1` or `g-1`
 * @param {Object} front - `floors` with rows of windows `[sill, height, width, how many or places, style]`, `shop`,
 *   `awnings`, `signs`, `balconies`, `bands` with heights of string courses, `cornice`, `quoins`, `pilasters` with
 *   places, `crown`, `roundDormers`, and `frame`, the colour of the frames. `base` is another surface at the foot
 *   of the wall: how high, colour and kind. `canopies` are `[from, to, low, out, colour]`, and `roofSigns` are
 *   letters on the roof, as in letters.js. `panels` are coloured plates `[from, to, low, high, colour]`, and
 *   `tower` a round stair tower, as in stair-tower.js. With `isBare` there are no curtains. With `hasFeatures`, the
 *   windows and doors that the file lists for the wall are drawn as well
 */
export function addStreetFront(house, key, front) {
  const board = drawingBoard(house, key);
  const { box, long } = board;
  const [start, end] = board.span;
  const { trim, eaves } = house;
  const frame = front.frame ? paint(front.frame) : trim;
  for (const [sill, high, wide, places, style = 'plain'] of front.floors ?? []) {
    const middles = Array.isArray(places)
      ? places
      : Array.from({ length: places }, (_, i) => ((i + 0.5) * long) / places);
    const glass = front.isBare ? outhouseGlass() : undefined;
    for (const at of middles) drawTownWindow(board, [at, sill, wide, high], style, frame, glass);
  }
  if (front.base) {
    const [high, colour, kind = 5] = front.base;
    box(start, end, 0, high, 0.05, paint(colour, { kind }), 0.01);
  }
  for (const [a, b, low, high, colour] of front.panels ?? []) box(a, b, low, high, 0.09, paint(colour), 0.05);
  if (front.shop) drawShop(board, front.shop);
  for (const [a, b, low, out, colour] of front.canopies ?? [])
    box(a, b, low, low + 0.22, out, paint(colour), out / 2);
  for (const low of front.bands ?? []) {
    box(start - 0.05, end + 0.05, low, low + 0.2, 0.08, frame, 0.04);
    box(start - 0.1, end + 0.1, low + 0.2, low + 0.28, 0.18, frame, 0.08);
  }
  if (front.cornice) {
    box(start - 0.05, end + 0.05, eaves - 0.62, eaves - 0.42, 0.08, frame, 0.04);
    for (let at = start + 0.3; at < end; at += 0.6)
      box(at - 0.09, at + 0.09, eaves - 0.42, eaves - 0.2, 0.26, frame, 0.13);
    box(start - 0.12, end + 0.12, eaves - 0.2, eaves - 0.04, 0.4, frame, 0.2);
  }
  const from = front.bands?.[0] ?? 0.4;
  if (front.quoins)
    for (let low = from + 0.35, i = 0; low < eaves - 0.9; low += 0.42, i++) {
      const wide = i % 2 ? 0.62 : 0.42;
      box(start + 0.01, start + wide, low, low + 0.36, 0.06, frame, 0.03);
      box(end - wide, end - 0.01, low, low + 0.36, 0.06, frame, 0.03);
    }
  for (const at of front.pilasters ?? []) {
    box(at - 0.22, at + 0.22, from + 0.28, eaves - 0.62, 0.1, frame, 0.05);
    box(at - 0.3, at + 0.3, eaves - 0.9, eaves - 0.62, 0.18, frame, 0.09);
  }
  if (front.tower) raiseStairTower(board, front.tower);
  if (front.crown) raiseCrown(board, front.crown, frame);
  for (const dormer of front.roundDormers ?? []) raiseRoundDormer(house, key, dormer, frame);
  for (const balcony of front.balconies ?? []) hangBalcony(board, balcony);
  for (const sign of front.signs ?? []) hangShopSign(board, sign, front.bands);
  for (const word of front.roofSigns ?? []) raiseRoofLetters(board, word);
  for (const awning of front.awnings ?? []) drawAwning(board, awning);
}
