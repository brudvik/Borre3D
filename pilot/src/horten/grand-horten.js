/**
 * @file What is drawn by hand at Grand Hotell in Horten: the boarded balcony, the sign and the broad window of the old
 * house, and the air holes of the new wing. The rest is in `data/horten/073.json`.
 *
 * All of it is from a postcard of 1958 and a picture of about the same time, both taken from the street.
 */
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';
import { drawingBoard } from '../houses/front-board.js';
import { hangLetters } from '../houses/letters.js';
import { startHouse } from './drawn-house.js';
import { fenceWithNetting } from './pond.js';

/** Dark iron and the backs of the signs. */
const SIGN_IRON = paint('#2b2a2c', { roughness: 0.5 });

/** The holes for fresh air in the blank part of the new wing: three rows of three, two and three. */
function drillAirHoles({ house, point }) {
  const hole = new THREE.CylinderGeometry(0.055, 0.055, 0.03, 10);
  const rim = new THREE.TorusGeometry(0.06, 0.014, 5, 12);
  for (const low of [1.9, 5.2])
    for (const middle of [15.95, 17.15])
      for (const [row, places] of [
        [-0.15, 0, 0.15],
        [-0.08, 0.08],
        [-0.15, 0, 0.15],
      ].entries())
        for (const at of places) {
          const [X, Y, Z] = point(middle + at, low - row * 0.27, 0.02);
          house.build.add(hole, SIGN_IRON, X, Y, Z, Math.PI / 2);
          house.build.add(rim, whitePaint, X, Y, Z + 0.015);
        }
}

/** The boarded balcony over the old door, the dark sign below it, and the broad window with many small panes. */
function dressOldGrand() {
  const board = drawingBoard(startHouse('HORTEN-073', 1), 'l1');
  const { box } = board;
  const [from, to, floor, out] = [15.7, 18.7, 3.45, 1.15];
  const boards = paint('#e6e3d8', { kind: 1 });
  box(from, to, floor, floor + 0.14, out, whitePaint, out / 2);
  box(from, to, floor + 0.1, floor + 1.05, 0.07, boards, out);
  for (const end of [from, to])
    box(end - 0.035, end + 0.035, floor + 0.1, floor + 1.05, out, boards, out / 2);
  box(from - 0.05, to + 0.05, floor + 1.05, floor + 1.12, 0.14, whitePaint, out);
  // the underside narrows in steps towards the wall
  for (let i = 1; i < 4; i++) {
    const [low, deep] = [floor - i * 0.13, out - i * 0.28];
    box(from + i * 0.12, to - i * 0.12, low, low + 0.14, deep, boards, deep / 2);
  }
  box(16, 18.4, 2.55, 3.02, 0.12, SIGN_IRON, out - 0.08);
  // boxes of flowers along the front of the balcony
  const leaves = paint('#54733c', { roughness: 0.95 });
  const blooms = [paint('#c8483c'), paint('#d98a94')];
  box(from + 0.2, to - 0.2, floor + 0.98, floor + 1.16, 0.2, paint('#8a8577'), out + 0.13);
  for (let i = 0; i < 9; i++) {
    const at = from + 0.35 + i * 0.29;
    box(at - 0.13, at + 0.13, floor + 1.12, floor + 1.3, 0.22, leaves, out + 0.13);
    box(at - 0.05, at + 0.05, floor + 1.27, floor + 1.34, 0.1, blooms[i % 2], out + 0.15);
  }
  hangLetters(board, ['GRAND', 16.2, 18.2, 2.6, 0.36, '#e9e4d2', 'plain'], out);
  // six panes across and three up
  const [left, right, sill, top] = [19.5, 22.4, 0.95, 2.95];
  box(left - 0.14, right + 0.14, sill - 0.12, top + 0.14, 0.07, whitePaint, 0.03);
  box(left - 0.2, right + 0.2, sill - 0.2, sill - 0.1, 0.18, whitePaint, 0.09);
  box(left, right, sill, top, 0.05, windowMaterial(), 0.06);
  for (let i = 1; i < 6; i++) {
    const at = left + ((right - left) * i) / 6;
    box(at - 0.02, at + 0.02, sill, top, 0.04, whitePaint, 0.08);
  }
  for (const share of [1 / 3, 2 / 3]) {
    const low = sill + (top - sill) * share;
    box(left, right, low - 0.02, low + 0.02, 0.04, whitePaint, 0.08);
  }
}

/** The long balcony of iron outside the rooms in the loft of the wing at the back. */
function hangLoftBalcony() {
  const { box } = drawingBoard(startHouse('HORTEN-073', 4), 'l1');
  const [from, to, floor, out] = [4.4, 17.6, 6.2, 1];
  box(from, to, floor - 0.12, floor, out, paint('#a9a698', { kind: 5 }), out / 2);
  for (const low of [0.5, 0.95]) box(from, to, floor + low, floor + low + 0.04, 0.04, SIGN_IRON, out);
  for (let i = 0; i <= 11; i++) {
    const at = from + ((to - from) * i) / 11;
    box(at - 0.02, at + 0.02, floor, floor + 0.97, 0.04, SIGN_IRON, out);
  }
}

/** The fence of netting between the street and the strip of grass by the railway. */
const PARK_FENCE = [
  [1780.6, 3257],
  [1784.4, 3271.5],
  [1789.2, 3286],
];

/** Builds what is drawn by hand at Grand Hotell. */
export function buildGrandHorten() {
  drillAirHoles(drawingBoard(startHouse('HORTEN-073'), 'l1'));
  dressOldGrand();
  hangLoftBalcony();
  fenceWithNetting(PARK_FENCE, 1.35, '#26282a');
}
