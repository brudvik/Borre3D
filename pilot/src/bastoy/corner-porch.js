/**
 * @file The main door of the school on Bastøy, in a small porch across the corner between the long house and the wing.
 */
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { archedGlass } from './arched-window.js';
import { BRICKWORK, brickArch, createFront, toothedEdge } from './brickwork.js';
import { CORNER_PORCH, SCHOOL_PLINTH } from './school-church-plan.js';
import { SCHOOL_SKIN, schoolFoundation } from './school-church-walls.js';

/** Half the length of the wall across the corner, its height, the opening behind the porch, and the door. */
const CORNER_WALL = { half: 2.06, top: 4.05, gap: 1.05, door: 1.5, doorTop: 2.2, reach: 1.9 };

/**
 * The place of the porch: metres east and north, height, and direction.
 *
 * @param {number[]} place - of the house, from schoolChurchPlace
 */
export function porchPlace([x, y, z, angle]) {
  const { x: X, z: Z, turn } = CORNER_PORCH;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [x + cos * X + sin * Z, y + sin * X - cos * Z, z, angle + turn];
}

/**
 * The walls inside the porch.
 */
export function porchWalls() {
  const { half, depth, eaves } = CORNER_PORCH;
  const { door, doorTop, gap } = CORNER_WALL;
  const low = { top: eaves - 0.15 };
  return [
    {
      ...{ side: 'l', at: 0, from: -CORNER_WALL.half, to: CORNER_WALL.half, top: 3.9 },
      openings: [{ at: 0, width: 2 * gap, y0: 0, y1: 2.6, kind: 'gap' }],
    },
    { side: 'g', at: half - 0.13, from: 0, to: depth - 0.1, out: 1, ...low },
    { side: 'g', at: 0.13 - half, from: 0, to: depth - 0.1, out: -1, ...low },
    {
      ...{ side: 'l', at: depth - 0.13, from: 0.1 - half, to: half - 0.1, out: 1, ...low },
      openings: [{ at: 0, width: door, y0: 0, y1: doorTop, kind: 'door', colour: '#4a5a4a', isGlazed: true }],
    },
  ];
}

/**
 * Builds the porch outside, with its roof and stairs.
 *
 * @param {Object} house - from createOpenHouse, at porchPlace
 * @param {THREE.Material} slate - material of the roof
 */
export function buildCornerPorch(house, slate) {
  const { outer } = house;
  const { half, depth, eaves, ridge } = CORNER_PORCH;
  const { rough, white, stone } = SCHOOL_SKIN;
  const across = createFront(outer, 'l', 0.08, 1);
  for (const e of [-1, 1]) {
    across.plate(rough, [
      [e * half, -0.1],
      [e * CORNER_WALL.half, -0.1],
      [e * CORNER_WALL.half, CORNER_WALL.top],
      [e * half, CORNER_WALL.top],
    ]);
    schoolFoundation(across, e < 0 ? -CORNER_WALL.half : half, e < 0 ? -half : CORNER_WALL.half);
    const side = createFront(outer, 'g', e * half, e);
    side.plate(white, [
      [0, -0.1],
      [depth, -0.1],
      [depth, eaves],
      [0, eaves],
    ]);
    schoolFoundation(side, 0, depth);
  }
  across.plate(rough, [
    [-half, eaves - 0.2],
    [half, eaves - 0.2],
    [half, CORNER_WALL.top],
    [-half, CORNER_WALL.top],
  ]);
  const front = createFront(outer, 'l', depth, 1);
  const [door, top] = [CORNER_WALL.door / 2, CORNER_WALL.doorTop];
  const rise = 0.55;
  front.plate(white, [
    [-half, -0.1],
    [-door, -0.1],
    [-door, top],
    [door, top],
    [door, -0.1],
    [half, -0.1],
    [half, eaves],
    [0, ridge],
    [-half, eaves],
  ]);
  for (const e of [-1, 1]) {
    schoolFoundation(front, e < 0 ? -half : door, e < 0 ? -door : half);
    toothedEdge(front, e * door, e, [0, top + 0.05]);
  }
  brickArch(front, 0, door, top + 0.05, rise, { thick: 0.24 });
  const head = { u: 0, half: door, low: top + 0.05, spring: top + 0.06, top: top + 0.05 + rise };
  archedGlass(front, head, { posts: [], bars: 0.4, at: 0.02, wood: BRICKWORK.green });
  const [back, edge] = [0.05, depth + 0.35];
  const low = eaves - 0.25;
  for (const e of [-1, 1]) {
    const out = e * (half + 0.28);
    outer.face(slate, [0, ridge + 0.08, back], [0, ridge + 0.08, edge], [out, low, edge], [out, low, back]);
    const run = Math.hypot(half + 0.28, ridge - low);
    const turn = -e * Math.atan2(ridge - low, half + 0.28);
    outer.box(
      run,
      0.2,
      0.09,
      paint('#ebe7db', { kind: 1 }),
      out / 2,
      (ridge + low) / 2 - 0.12,
      edge,
      0,
      0,
      turn,
    );
  }
  // the small roof over the corner
  outer.face(
    slate,
    [-CORNER_WALL.half - 0.2, 3.95, 0.35],
    [CORNER_WALL.half + 0.2, 3.95, 0.35],
    [0.2, 4.75, -2.7],
  );
  const count = 6;
  const { reach } = CORNER_WALL;
  for (let i = 0; i < count; i++) {
    const height = SCHOOL_PLINTH - (i * SCHOOL_PLINTH) / count;
    outer.box(
      2,
      0.5,
      reach / count,
      stone,
      0,
      height - SCHOOL_PLINTH - 0.52,
      depth + (reach * (i + 0.5)) / count,
    );
  }
  const iron = paint('#3a3d3b', { metalness: 0.4 });
  const turn = Math.atan2(SCHOOL_PLINTH, reach);
  const run = Math.hypot(SCHOOL_PLINTH, reach);
  for (const e of [-1, 1]) {
    outer.box(0.045, 0.045, run, iron, e * 0.95, -SCHOOL_PLINTH / 2 + 0.9, depth + reach / 2, turn);
    for (const part of [0.05, 0.5, 0.95])
      outer.box(0.04, 0.95, 0.04, iron, e * 0.95, -SCHOOL_PLINTH * part - 0.05, depth + reach * part);
    outer.obstruct(e * 1.05, depth + reach / 2, 0.1, reach / 2);
  }
  house.floor(-1.2, 1.2, -0.6, depth);
  addFloor({
    ...{ at: house.toGround(0, depth + reach / 2), angle: house.angle, half: [1, reach / 2] },
    ...{ heights: [house.base, house.base - SCHOOL_PLINTH], along: 'z' },
  });
}
