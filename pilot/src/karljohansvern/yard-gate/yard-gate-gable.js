/**
 * @file The gables at the ends of Verftsporten, with a blind arch around three windows, pairs of narrow niches, and
 * moulds of brick over the windows below.
 *
 * The south gable follows a photo of 1962, when the working day at the yard was over. The north one is assumed to have
 * been like it at the top.
 */
import { archRing, backStepped, brickWall, steppedOutline } from '../brick-walls.js';
import { alongWall } from '../gothic-walls.js';
import { END_STEPS, GATE_HEIGHTS, GATE_WALLS } from './yard-gate-plan.js';

/** The blind arch in the gable, from its middle. */
const GABLE_ARCH = { half: 2.05, low: 9.72, spring: 11.3, top: 13.3 };

/** The three windows in the arch: from the middle, half the width, where the arch starts, and the top. */
const GABLE_WINDOWS = [
  [-1.33, 0.4, 11.25, 11.68, 4],
  [0, 0.43, 11.95, 12.42, 5],
  [1.33, 0.4, 11.25, 11.68, 4],
];

/** The pairs of narrow niches: metres from the middle, and the top. */
const LANCETS = [
  [2.95, 12.05],
  [4.45, 11.3],
];

/** The windows below, from the middle. */
const LOWER_ROW = [-3.6, -1.2, 1.2, 3.6];

/**
 * A mould of brick over a window, bent down at its ends.
 *
 * @param {Object} along - from alongWall
 * @param {number} at - the middle of the window along the wall
 * @param {number} top - its top
 * @param {THREE.Material} material - of the bricks
 */
export function layHoodMould(along, at, top, material) {
  for (const [u, y, wide, high, out] of [
    [0, top + 0.28, 2, 0.14, 0.09],
    [-0.93, top + 0.02, 0.14, 0.27, 0.09],
    [0.93, top + 0.02, 0.14, 0.27, 0.09],
    [0, top + 0.02, 1.5, 0.26, 0.025],
  ]) {
    const piece = new THREE.BoxGeometry(wide, high, out);
    piece.translate(at + u, y + high / 2, out / 2);
    along.add(piece, material);
  }
}

/**
 * What hangs on the south gable: two pipes, a lamp, and two enamel signs by the corner towards the street.
 *
 * @param {Object} along - from alongWall
 * @param {number} wide - half the width of the gable
 * @param {Object} looks - from gateLooks
 */
function hangOnGable(along, wide, looks) {
  const box = (at, y, width, high, out, material) => {
    const piece = new THREE.BoxGeometry(width, high, out);
    piece.translate(at, y + high / 2, out / 2);
    along.add(piece, material);
  };
  for (const at of [wide + 1.62, wide + 2.1]) {
    const pipe = new THREE.CylinderGeometry(0.05, 0.05, at > wide + 2 ? 11.2 : 10, 8);
    pipe.translate(at, at > wide + 2 ? 5.4 : 4.9, 0.1);
    along.add(pipe, looks.ring);
  }
  box(wide + 4.1, 4.72, 1.3, 0.16, 0.14, looks.frame);
  box(wide + 4.1, 4.66, 1.1, 0.07, 0.1, looks.cap);
  box(wide + 5.7, 2.05, 0.75, 0.5, 0.03, looks.frame);
  for (let i = 0; i < 3; i++) box(wide + 5.7, 2.16 + i * 0.12, 0.58, 0.03, 0.035, looks.dark);
}

/**
 * Builds the gable at the end of a wing.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from gateLooks
 * @param {number} e - 1 for the north and -1 for the south
 */
export function buildEndGable(build, looks, e) {
  const { half, yard, front } = GATE_WALLS;
  const { eaves } = GATE_HEIGHTS;
  const wide = (front - yard) / 2;
  const corners = [
    [e * half, e > 0 ? front : yard],
    [e * half, e > 0 ? yard : front],
  ];
  const upper = { half: 0.6, low: 5.5, top: 7.95, rows: 5 };
  const openings = [{ at: wide, ...GABLE_ARCH, kind: 'bare', deep: 0.13 }];
  for (const [u, top] of LANCETS)
    for (const side of [-1, 1])
      for (const near of [-0.17, 0.17])
        openings.push({
          at: wide + side * u + near,
          half: 0.085,
          low: 9.85,
          top: top - 0.35,
          kind: 'niche',
          deep: 0.12,
        });
  if (e < 0)
    for (const u of LOWER_ROW)
      openings.push(
        { at: wide + u, ...upper },
        { at: wide + u, half: 0.6, low: 1.05, spring: 2.45, top: 3.05, rows: 3 },
      );
  brickWall(build, corners, { outline: steppedOutline(wide, -0.8, END_STEPS) }, openings, looks);
  // the wall in the blind arch stands a little further in
  const behind = corners.map(([X, Z]) => [X - e * 0.13, Z]);
  const windows = GABLE_WINDOWS.map(([u, across, spring, top, rows]) => ({
    at: wide + u,
    half: across,
    low: 9.85,
    spring,
    top,
    rows,
  }));
  const inner = Array.from({ length: 17 }, (_, i) => {
    const turn = (Math.PI * i) / 16;
    const { spring, top } = GABLE_ARCH;
    return [
      wide + (GABLE_ARCH.half + 0.02) * Math.cos(turn),
      spring + (top + 0.02 - spring) * Math.sin(turn),
    ];
  });
  const outline = [
    [wide - GABLE_ARCH.half - 0.02, GABLE_ARCH.low - 0.02],
    [wide + GABLE_ARCH.half + 0.02, GABLE_ARCH.low - 0.02],
    ...inner,
  ];
  brickWall(build, behind, { outline }, windows, looks);
  archRing(build, corners, { at: wide, ...GABLE_ARCH }, 0.16, 0.05, looks.ring);
  const along = alongWall(build, ...corners);
  const course = (u, y, width, high, out, material = looks.ring) => {
    const piece = new THREE.BoxGeometry(width, high, out);
    piece.translate(u, y + high / 2, out / 2);
    along.add(piece, material);
  };
  // the corners stand out like posts, with a course of bricks between them under the gable
  for (const side of [-1, 1]) course(wide + side * (wide - 0.62), -0.7, 1.25, eaves + 0.5, 0.07, looks.brick);
  course(wide, eaves - 0.5, 2 * wide - 2.4, 0.12, 0.07);
  course(wide, eaves - 0.38, 2 * wide - 2.4, 0.14, 0.13);
  for (const [u, top] of LANCETS)
    for (const side of [-1, 1]) {
      // small steps of brick over each pair
      course(wide + side * u, top - 0.35, 0.62, 0.07, 0.05);
      course(wide + side * u, top - 0.2, 0.24, 0.07, 0.05);
      for (const near of [-0.17, 0.17]) course(wide + side * u + near, top - 0.28, 0.24, 0.08, 0.05);
      course(wide + side * u, 9.72, 0.62, 0.1, 0.08, looks.sill);
    }
  if (e < 0) {
    for (const u of LOWER_ROW) layHoodMould(along, wide + u, upper.top, looks.ring);
    hangOnGable(along, wide, looks);
  }
  backStepped(build, corners, { middle: wide, steps: END_STEPS, from: eaves - 0.2, thick: 0.5 }, looks);
}
