/**
 * @file Shops in the street fronts: shop windows, doors with steps, awnings and signs.
 */
import { signTexture } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { drawTownWindow } from './front-board.js';
import { hangLetters } from './letters.js';
import { shopGlass, windowPicturePane } from './shop-display.js';
import { STONE } from '../shading/masonry.js';

/** Granite in the steps and the lowest course. */
export const STEP_STONE = paint('#8f8c86', { kind: STONE.granite });

/** Dark varnished doors. */
const SHOP_DOOR = paint('#3c2a20', { kind: 1 });

/** Glass in the doors: one sees no curtains in a shop. */
export const DOOR_GLASS = paint('#2f3a3e', { roughness: 0.12, envMapIntensity: 0.9 });

/** The dark inside of a gateway. */
const GATEWAY = paint('#1c1a19');

/** Metres from the wall to the front edge of an awning, and how far it falls. */
const AWNING = { out: 1.35, fall: 0.75 };

/** Signs by text and colours, so that two sides of a house share one. */
const signs = new Map();

/** How high the picture of a board is, in pixels. */
const SIGN_HIGH = 128;

/** How high a string course is, and how much further out a board must hang to clear it, in metres. */
const BAND = { high: 0.28, out: 0.08 };

/**
 * Steps from the pavement up to a door.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} from - metres from the left corner
 * @param {number} to - metres from the left corner
 */
function drawSteps({ box, pavement }, from, to) {
  const low = pavement((from + to) / 2);
  const count = Math.min(5, Math.round((0.12 - low) / 0.17));
  for (let i = 0; i < count; i++) {
    const top = 0.12 - i * 0.17;
    box(from - 0.1, to + 0.1, low - 0.4, top, 0.3, STEP_STONE, 0.15 + i * 0.28);
  }
}

/**
 * A landing in front of a door that stands high above the street, with steps down to the left along the wall.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} from - metres from the left corner
 * @param {number} to - metres from the left corner
 */
function drawSideSteps({ box, pavement }, from, to) {
  const [left, right, deep] = [from - 0.35, to + 0.5, 1.45];
  box(left, right, pavement(right) - 0.6, 0.12, deep, STEP_STONE, deep / 2);
  for (let i = 1; i < 12; i++) {
    const at = left - i * 0.32;
    const [low, top] = [pavement(at), 0.12 - i * 0.17];
    if (top < low + 0.05) break;
    box(at, at + 0.33, low - 0.6, top, deep, STEP_STONE, deep / 2);
  }
}

/**
 * A pair of large doors of boards, with a row of small panes at the top.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} from - metres from the left corner
 * @param {number} to - metres from the left corner
 * @param {number} high - to the top
 * @param {THREE.Material} timber - the painted boards
 */
function drawLargeDoors({ house, box }, from, to, high, timber) {
  const half = (from + to) / 2;
  box(from - 0.12, to + 0.12, -0.3, high + 0.12, 0.06, house.trim, 0.02);
  for (const [a, b] of [
    [from, half - 0.02],
    [half + 0.02, to],
  ]) {
    box(a, b, -0.3, high, 0.07, timber, 0.05);
    for (const low of [0.15, 1.3, high - 0.85]) box(a, b, low, low + 0.14, 0.05, timber, 0.09);
    box(a + 0.15, b - 0.15, high - 0.62, high - 0.15, 0.04, DOOR_GLASS, 0.08);
  }
}

/**
 * The same drawing board, measured from a floor higher up.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} floor - metres above the ground floor
 */
function raiseBoard(board, floor) {
  return {
    ...board,
    box: (from, to, low, high, ...rest) => board.box(from, to, low + floor, high + floor, ...rest),
    point: (at, Y, out) => board.point(at, Y + floor, out),
    pavement: (at) => board.pavement(at) - floor,
  };
}

/**
 * The glass of a shop window, with goods behind it.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} pane - from, to, lower and upper edge
 * @param {string} goods - what the shop sells, as in shopGlass
 * @param {number} [out] - metres in front of the wall
 */
export function fitShopGlass({ house, point, turn }, [from, to, low, high], goods, out = 0.095) {
  const [X, Y, Z] = point((from + to) / 2, (low + high) / 2, out);
  const pane = windowPicturePane(to - from, high - low, [house.box[0], house.box[1], from + turn]);
  house.build.add(pane, shopGlass(goods), X, Y, Z, 0, turn, 0);
}

/**
 * The openings of a shop: `W` a shop window, `D` a door with glass, `G` a gateway, `P` a pair of large doors
 * as in a garage, and `w` an ordinary window. After the measures of a door, its colour can follow. `floor` is how high
 * the shop's floor lies above that of the house, and then the steps go down along the wall.
 *
 * @param {Object} board - from drawingBoard
 * @param {Object} shop - from the file
 */
export function drawShop(board, { high = 3, floor = 0, openings, wood = '#3f4a3f', wall, goods = 'food' }) {
  if (floor) board = raiseBoard(board, floor);
  const { house, box, span } = board;
  const timber = paint(wood, { kind: 1 });
  if (wall) box(span[0] + 0.02, span[1] - 0.02, 0.05, high + 0.3, 0.05, paint(wall, { kind: 2 }), 0.015);
  for (const [kind, from, to, sill = 0.55, stock = goods] of openings) {
    if (kind == 'w') {
      drawTownWindow(board, [(from + to) / 2, 0.95, to - from, 1.6], 'plain', house.frameMat);
      continue;
    }
    if (kind == 'G') {
      box(from - 0.18, to + 0.18, -0.3, high + 0.1, 0.08, house.trim, 0.04);
      box(from, to, -0.6, high - 0.1, 0.06, GATEWAY, 0.07);
      continue;
    }
    if (kind == 'P') {
      drawLargeDoors(board, from, to, high, timber);
      continue;
    }
    if (house.holes && kind == 'W') {
      // one can look out between the boards
      box(from - 0.12, to + 0.12, sill - 0.3, sill, 0.08, timber, 0.04);
      box(from - 0.12, to + 0.12, high - 0.12, high, 0.08, timber, 0.04);
      for (const edge of [from - 0.06, to + 0.06])
        box(edge - 0.06, edge + 0.06, sill, high, 0.08, timber, 0.04);
    } else box(from - 0.12, to + 0.12, kind == 'D' ? 0 : sill - 0.3, high, 0.08, timber, 0.04);
    if (kind == 'W') {
      fitShopGlass(board, [from, to, sill, high - 0.12], stock);
      box(from, to, high - 0.75, high - 0.69, 0.05, timber, 0.09);
      if (to - from > 2.4)
        box((from + to) / 2 - 0.04, (from + to) / 2 + 0.04, sill, high - 0.12, 0.05, timber, 0.09);
      box(from - 0.15, to + 0.15, sill - 0.36, sill - 0.26, 0.2, STEP_STONE, 0.1);
    } else {
      const leaf = typeof sill == 'string' ? paint(sill, { roughness: 0.5 }) : SHOP_DOOR;
      box(from, to, 0.1, high - 0.7, 0.05, leaf, 0.07);
      box(from + 0.16, to - 0.16, 0.85, high - 0.85, 0.04, DOOR_GLASS, 0.09);
      box(from, to, high - 0.6, high - 0.12, 0.05, DOOR_GLASS, 0.07);
      (floor ? drawSideSteps : drawSteps)(board, from, to);
    }
  }
}

/**
 * An awning of canvas in broad stripes, or in one colour.
 *
 * @param {Object} board - from drawingBoard
 * @param {Array} awning - from, to, height, one or two colours, and perhaps how broad a stripe is in metres
 */
export function drawAwning({ house, point }, [from, to, high, ...rest]) {
  const colours = rest.filter((part) => typeof part == 'string');
  const broad = rest.find(Number.isFinite) ?? 0.42;
  const count = Math.max(1, Math.round((to - from) / broad));
  for (let i = 0; i < count; i++) {
    const cloth = paint(colours[i % colours.length], { side: 2 });
    const [a, b] = [i, i + 1].map((k) => from + ((to - from) * k) / count);
    const low = high - AWNING.fall;
    house.build.face(
      cloth,
      point(a, low, AWNING.out),
      point(b, low, AWNING.out),
      point(b, high, 0.1),
      point(a, high, 0.1),
    );
    house.build.face(
      cloth,
      point(a, low - 0.22, AWNING.out),
      point(b, low - 0.22, AWNING.out),
      point(b, low, AWNING.out),
      point(a, low, AWNING.out),
    );
  }
}

/**
 * A board with a painted name above the shop, or loose letters when there is no colour behind them.
 *
 * @param {Object} board - from drawingBoard
 * @param {Array} sign - text, from, to, the height of its lower edge, how high it is, the colour of the board or null,
 *   colour of the letters, the font of loose letters, and for a sign on a canopy, how
 *   many metres in front of the wall it stands
 * @param {number[]} [bands] - heights of the string courses of the wall. A board that crosses one hangs outside it
 */
export function hangShopSign(
  board,
  [text, from, to, low, high, background, letters, font, forward = 0],
  bands = [],
) {
  if (!background)
    return hangLetters(board, [text, from, to, low, high, letters, font ?? undefined], forward || undefined);
  const { house, box, point, turn } = board;
  const key = [text, background, letters].join('|');
  if (!signs.has(key)) {
    const wide = Math.min(1536, Math.round(((to - from) / high) * SIGN_HIGH));
    signs.set(
      key,
      standardMaterial({
        map: signTexture(text, background, letters, wide, SIGN_HIGH, '700 92px Georgia,serif', letters),
      }),
    );
  }
  const out = bands.some((band) => band < low + high && band + BAND.high > low) ? BAND.out : forward;
  box(
    from,
    to,
    low,
    low + high,
    forward ? 0.08 : 0.08 + out,
    paint(background),
    forward ? 0.12 + out : 0.12 + out / 2,
  );
  const [X, Y, Z] = point((from + to) / 2, low + high / 2, 0.165 + out);
  house.build.add(new THREE.PlaneGeometry(to - from, high), signs.get(key), X, Y, Z, 0, turn, 0);
}
