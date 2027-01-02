/**
 * @file The rail and the steps of an open porch high above the ground, as on houses with a cellar floor of stone.
 *
 * The porch is an annex with `open` and a `floor`. `rail` is the height of its rail, and `stairs` tells where the steps
 * go down: -1 to the left along the wall, 1 to the right, and 0 straight out.
 */
import { paint } from '../core/materials.js';
import { addStepRail, lowestGround } from './footing.js';
import { wallPoint } from './wall-geometry.js';

/** Height and depth of a step in metres. */
const PORCH_STEP = { rise: 0.18, tread: 0.27 };

/** Metres between the sticks of the rail. */
const STICKS = 0.14;

/**
 * Adds the rail on the sides without steps, and the flight of wooden steps.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} porch - from the file of the house: `face`, `from`, `to`, `out`, `floor`, `rail`, `stairs`,
 *   `stairWidth`, and `boarded` for a rail of boards instead of sticks
 * @param {number} side - side of the house, -1 or 1
 * @param {function(number, number, number, number, number, number, number): void} box - width along the wall, height,
 *   depth, material, metres along the wall, height of the underside, and metres out from the wall
 */
export function addPorchRail(house, porch, side, box) {
  const { trim } = house,
    { face, from, to, out, floor, rail, stairs, stairWidth = 1.1 } = porch,
    wood = paint('#9a958a', { kind: 1 });
  // one length of rail, along the wall or out from it, with a gap where the steps begin
  const lay = (isAlong, start, end, fixed) => {
    const long = end - start;
    if (long < 0.1) return null;
    const put = (w, h, mid, Y) =>
      isAlong ? box(w, h, 0.05, trim, mid, Y, fixed) : box(0.05, h, w, trim, fixed, Y, mid);
    if (porch.boarded) {
      put(long, rail - 0.05, (start + end) / 2, floor);
      return put(long, 0.05, (start + end) / 2, floor + rail - 0.05);
    }
    for (const Y of [floor + 0.1, floor + rail - 0.07]) put(long, 0.07, (start + end) / 2, Y);
    const sticks = Math.round(long / STICKS);
    for (let i = 1; i < sticks; i++) put(0.035, rail - 0.2, start + (i * long) / sticks, floor + 0.14);
    return null;
  };
  const middle = (from + to) / 2,
    half = stairWidth / 2;
  if (stairs === 0) {
    lay(true, from, middle - half, out - 0.05);
    lay(true, middle + half, to, out - 0.05);
  } else lay(true, from, to, out - 0.05);
  if (stairs !== -1) lay(false, 0, out, from + 0.05);
  else lay(false, 0, out - stairWidth, from + 0.05);
  if (stairs !== 1) lay(false, 0, out, to - 0.05);
  else lay(false, 0, out - stairWidth, to - 0.05);
  if (stairs == null) return;
  const size = face == 'l' ? house.length : house.width,
    edge = stairs < 0 ? from : to,
    spot = (reach) => (stairs ? [edge + stairs * reach, out - half] : [middle, out + reach]);
  let reach = 0;
  for (let level = floor - PORCH_STEP.rise; reach < 5; level -= PORCH_STEP.rise) {
    const [a, o] = spot(reach + PORCH_STEP.tread / 2);
    const ground = lowestGround(house, wallPoint(house, face, side, 0.5 + a / size, o), 0.1, 0.1);
    if (level < ground + 0.05) break;
    const [along, deep] = stairs
      ? [PORCH_STEP.tread + 0.03, stairWidth]
      : [stairWidth, PORCH_STEP.tread + 0.03];
    box(along, 0.05, deep, wood, a, level - 0.05, o);
    for (const q of [-half, half]) {
      // the boards on both sides of the steps, in pieces that follow them
      const [b, p, w, d] = stairs
        ? [a, o + q, PORCH_STEP.tread + 0.03, 0.05]
        : [a + q, o, 0.05, PORCH_STEP.tread + 0.03];
      box(w, 0.24, d, wood, b, level - 0.22, p);
    }
    reach += PORCH_STEP.tread;
  }
  const foot = floor - (reach / PORCH_STEP.tread) * PORCH_STEP.rise,
    painted = { ...house, gutterMat: trim };
  for (const q of [-half, half]) {
    const ends = [0, reach].map((far) => {
      const [a, o] = spot(far);
      return stairs ? [a, o + q, far ? foot : floor] : [a + q, o, far ? foot : floor];
    });
    addStepRail(painted, { face, side, along: 0.5 }, ends);
  }
}
