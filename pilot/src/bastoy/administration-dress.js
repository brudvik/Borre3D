/**
 * @file How a wall of the administration building on Bastøy is dressed: white plaster, brown brick around the windows
 * and on the corners, and a band of brick crosses between the storeys.
 */
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';
import { STOREY_BANDS, PLINTH_HEIGHT, WINDOW_ROWS } from './administration-plan.js';
import { BRICKWORK, brickAround, glazeWindow, toothedEdge, wallWithHoles } from './brickwork.js';

/** White plaster, and the brown stone below. */
export const WHITE_PLASTER = paint('#e9e6db', { kind: 5, side: 2 });

/** Brown granite in the foundation. */
export const BROWN_STONE = paint('#6b5751', { kind: STONE.hewn });

/** The small windows of the cellar. */
const CELLAR_PANE = paint('#262b2e', { roughness: 0.2 });

/** Width of an ordinary window in metres. */
const WINDOW_WIDTH = 1.2;

/**
 * A string of bricks with diamonds, between two windows.
 *
 * @param {Object} front - from createFront
 * @param {number} from - start
 * @param {number} to - end
 * @param {number} y - height of its middle
 */
function diamondString(front, from, to, y) {
  const length = to - from;
  if (length < 0.7) return;
  const { brick, cream } = BRICKWORK;
  front.box(brick, (from + to) / 2, y - 0.035, length, 0.07, 0.03);
  const count = Math.max(1, Math.round(length / 1.5));
  for (let i = 0; i < count; i++) {
    const u = from + (length * (i + 0.5)) / count;
    for (const [w, h] of [
      [0.16, 0.44],
      [0.32, 0.29],
      [0.46, 0.14],
    ])
      front.box(brick, u, y - h / 2, w, h, 0.04);
    front.box(cream, u, y - 0.11, 0.13, 0.22, 0.05);
    front.box(cream, u, y - 0.045, 0.26, 0.09, 0.05);
  }
}

/**
 * The bands that run all around the house: a line of cream at the floor and below the windows, and the teeth and the
 * crosses between the storeys.
 *
 * @param {Object} front - from createFront
 * @param {number} from - start
 * @param {number} to - end
 * @param {boolean} [isLow] - does the wall end below the band with the crosses?
 */
function wallBands(front, from, to, isLow = false) {
  const { cream, brick } = BRICKWORK;
  const [middle, length] = [(from + to) / 2, to - from];
  front.box(cream, middle, -0.08, length + 0.1, 0.16, 0.1);
  front.box(cream, middle, 0.72, length, 0.1, 0.05);
  if (isLow) return;
  const { teeth, crosses } = STOREY_BANDS;
  front.box(brick, middle, teeth[1], length + 0.12, 0.07, 0.13);
  front.band('teeth', from, to, ...teeth, 0.36, 0.07);
  front.band('crosses', from, to, ...crosses, 0.52, 0.04);
  front.box(cream, middle, crosses[1], length, 0.09, 0.07);
}

/**
 * A wall with its foundation, bands and windows.
 *
 * @param {Object} front - from createFront
 * @param {number} from - start
 * @param {number} to - end
 * @param {Object} parts - `ground` and `upper`: the middles of the windows, `corners`: which ends have teeth, `top`:
 *   height of the wall or the outline of a gable, `width` of the windows, `clear`: glass for the ground floor when
 *   there is a room behind it, `string`: false for no diamonds
 */
export function dressWall(front, from, to, parts) {
  const {
    ground = [],
    upper = [],
    corners = [],
    top = STOREY_BANDS.eaves,
    width = WINDOW_WIDTH,
    clear,
  } = parts;
  const row = (places, [y0, y1]) => places.map((u) => ({ u, y0, y1, width }));
  const below = row(ground, WINDOW_ROWS.ground);
  const above = row(upper, WINDOW_ROWS.upper);
  const gable = Array.isArray(top) ? top : null;
  const height = gable ? STOREY_BANDS.eaves : top;
  const outline = [
    [from, 0],
    [to, 0],
    ...(gable ?? [
      [to, top],
      [from, top],
    ]),
  ];
  wallWithHoles(front, WHITE_PLASTER, outline, clear ? below : []);
  front.box(BROWN_STONE, (from + to) / 2, -PLINTH_HEIGHT - 0.8, to - from + 0.12, PLINTH_HEIGHT + 0.76, 0.06);
  const isLow = height < STOREY_BANDS.crosses[1];
  wallBands(front, from, to, isLow);
  for (const [i, u] of [from, to].entries()) {
    if (!corners[i]) continue;
    const way = i ? -1 : 1;
    toothedEdge(front, u, way, [0.1, isLow ? height : STOREY_BANDS.teeth[0]], { short: 0.2, long: 0.34 });
    if (!isLow)
      toothedEdge(front, u, way, [STOREY_BANDS.crosses[1] + 0.1, height], { short: 0.2, long: 0.34 });
  }
  for (const opening of below) {
    brickAround(front, opening, { head: 'flat', from: 2.3 });
    glazeWindow(front, opening, clear ? { glass: clear } : {});
    // the light of the cellar
    front.box(BRICKWORK.brick, opening.u, -0.95, 1.25, 0.72, 0.09);
    front.box(CELLAR_PANE, opening.u, -0.85, 0.85, 0.5, 0.1);
    front.box(BRICKWORK.wood, opening.u, -0.85, 0.06, 0.5, 0.115);
  }
  for (const opening of above) {
    brickAround(front, opening, { from: 6.6 });
    glazeWindow(front, opening);
  }
  if (!above.length || parts.string === false) return;
  const edges = [from + 0.3, ...above.flatMap(({ u }) => [u - 0.87, u + 0.87]), to - 0.3];
  for (let i = 0; i < edges.length; i += 2) diamondString(front, edges[i], edges[i + 1], 7.35);
}

/**
 * The windows high up in a gable: five small ones side by side, and one at the top when there is room.
 *
 * @param {Object} front - from createFront
 * @param {number} u - the middle of the gable
 * @param {boolean} hasTop - is there a window at the top?
 */
export function gableWindows(front, u, hasTop) {
  const { brick, wood } = BRICKWORK;
  for (let i = -2; i <= 2; i++) {
    const opening = { u: u + i * 0.56, y0: 9.75, y1: 10.75, width: 0.36 };
    brickAround(front, opening, { sill: false, from: 10.4 });
    glazeWindow(front, opening, { columns: 1, small: 2, transom: 0 });
  }
  front.box(brick, u, 9.63, 3, 0.12, 0.14);
  if (!hasTop) return;
  front.box(wood, u, 12.2, 0.78, 1.1, 0.03);
  glazeWindow(front, { u, y0: 12.25, y1: 13.25, width: 0.68 }, { columns: 1, transom: 0.5, small: 0 });
  front.box(wood, u, 12.12, 0.95, 0.08, 0.14);
}

/**
 * The outline of a gable above the eaves, from its right to its left side.
 *
 * @param {number} from - left side
 * @param {number} to - right side
 * @param {number} ridge - height of the ridge
 * @param {number} [cut] - where the gable ends when the roof slopes at the top
 */
export function gableTop(from, to, ridge, cut = ridge) {
  const [middle, half] = [(from + to) / 2, (to - from) / 2];
  const reach = (half * (ridge - cut)) / (ridge - STOREY_BANDS.eaves);
  return [
    [to, STOREY_BANDS.eaves],
    [middle + reach, cut],
    [middle - reach, cut],
    [from, STOREY_BANDS.eaves],
  ];
}
