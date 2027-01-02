/**
 * @file What the file of Storgata 24 (HORTEN-020), the house of the temperance society, cannot tell: the gables of
 * brick with a white coping, the scalloped boards below the windows, the dormer, and the flagpole. The gables and the
 * boards follow a photo from the 1930s. The dormer, the coping and the pole are on the colour photo from 1964.
 * So is the tall chimney of the nursery behind it (HORTEN-059).
 */
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { windowMaterial } from '../core/window-glass.js';
import { drawingBoard } from '../houses/front-board.js';
import { leanFlagpole } from './borre-savings-bank.js';
import { copeBrickGable } from './brick-gable.js';
import { startHouse } from './drawn-house.js';

/** Number of the house. */
const SOCIETY_HOUSE = 'HORTEN-020';

/** The bricks of the gables, and the white plaster on top of them. */
const GABLE_BRICK = paint('#94604b', { kind: 6, side: 2 });

/** White plaster. */
const GABLE_LIME = paint('#dedbd2', { kind: 5 });

/**
 * A gable of bricks outside the boards, with a row of teeth where the gable begins.
 *
 * @param {Object} house - from startHouse
 * @param {number} end - 1 or -1
 */
function wallGable(house, end) {
  const { build, length, halfWidth, eaves, ridge } = house;
  const X = end * (length / 2 + 0.5);
  for (const x of [X, X - end * 0.4])
    build.face(
      GABLE_BRICK,
      [x, 0, -halfWidth - 0.06],
      [x, 0, halfWidth + 0.06],
      [x, eaves, halfWidth + 0.06],
      [x, ridge, 0],
      [x, eaves, -halfWidth - 0.06],
    );
  for (const side of [-1, 1])
    build.box(0.42, eaves, 0.1, GABLE_BRICK, X - end * 0.2, 0, side * (halfWidth + 0.03));
  build.box(0.06, 0.08, 2 * halfWidth, GABLE_BRICK, X + end * 0.03, eaves - 0.1, 0);
  for (let i = 0; i < 40; i++)
    build.box(
      0.06,
      0.1,
      0.11,
      GABLE_BRICK,
      X + end * 0.03,
      eaves - 0.22,
      ((i + 0.5) / 40 - 0.5) * 2 * halfWidth,
    );
  copeBrickGable({ ...house, length: length + 0.72 }, end, GABLE_BRICK, GABLE_LIME, GABLE_LIME);
}

/**
 * The dormer that took the place of the spire: a white box with a window and a grey roof.
 *
 * @param {Object} house - from startHouse
 * @param {number} X - its middle
 */
function setPlainDormer({ build, halfWidth }, X) {
  const [wide, low, high, deep] = [2, 8.2, 1.75, 3.1];
  const front = -(halfWidth - 0.45);
  build.box(wide, high, deep, paint('#e4e1d6', { kind: 1 }), X, low, front + deep / 2);
  build.box(
    wide + 0.4,
    0.1,
    deep + 0.5,
    paint('#8e918f', { kind: 5 }),
    X,
    low + high,
    front + deep / 2 - 0.1,
    -0.05,
  );
  build.box(1.2, 1.05, 0.05, windowMaterial(), X, low + 0.45, front - 0.02);
  for (const at of [-0.63, 0, 0.63]) build.box(0.07, 1.15, 0.08, whitePaint, X + at, low + 0.4, front - 0.04);
  for (const up of [0.38, 1.5]) build.box(1.36, 0.08, 0.1, whitePaint, X, low + up, front - 0.04);
}

/** The chimney that the boilers of the greenhouses had. */
function raiseBoilerChimney() {
  if (!isStanding('HORTEN-059')) return;
  const { build, length, width } = startHouse('HORTEN-059');
  const [X, Z] = [length / 2 - 0.6, width / 2 - 0.6];
  build.box(0.85, 7.6, 0.85, GABLE_BRICK, X, 0, Z);
  build.box(1, 0.22, 1, GABLE_BRICK, X, 7.3, Z);
}

/** Dresses the house. */
export function dressTemperanceHall() {
  raiseBoilerChimney();
  if (!isStanding(SOCIETY_HOUSE)) return;
  const house = startHouse(SOCIETY_HOUSE);
  const board = drawingBoard(house, 'l-1');
  for (const end of [-1, 1]) wallGable(house, end);
  setPlainDormer(house, house.length / 2 - 7.1);
  const scallop = paint('#efebde');
  const count = Math.round(house.length / 0.2);
  for (let i = 0; i < count; i++) {
    const at = ((i + 0.5) * house.length) / count;
    for (const high of [3.28, 4.5]) board.box(at - 0.06, at + 0.06, high, high + 0.09, 0.05, scallop, 0.06);
  }
  leanFlagpole(house.build, board, 6, 7.35, 0.12);
}
