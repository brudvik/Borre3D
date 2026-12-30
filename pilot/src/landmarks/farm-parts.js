/**
 * @file Parts that the hand-drawn farms have in common.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { outhouseGlass } from '../core/window-glass.js';

/** White boards that are seen from both sides. */
export const FARM_WHITE = paint('#e8e5dc', { kind: 2, side: 2 });

/** Whitewashed walls of stone. */
export const FARM_WHITEWASH = paint('#dfddd3', { kind: 5, side: 2 });

/** The dark inside an open door. */
export const FARM_DARK = paint('#241d1b', { side: 2 });

/** Weathered planks of doors, stacks and bridges. */
export const FARM_PLANKS = paint('#8a7a63', { kind: 1, side: 2 });

/**
 * A builder that stands on the ground in the middle of a building.
 *
 * @param {number[]} place - metres east and north, and direction in radians
 */
export const farmBuilder = ([x, y, angle]) => createBuilder(x, y, groundHeight(x, y), angle);

/**
 * Panes with no home behind them, and no light in the evening.
 *
 * @param {number} columns - panes beside each other
 * @param {number} crossBars - bars across
 */
export const outhousePanes = (columns, crossBars) => ({ glass: outhouseGlass(), columns, crossBars });

/**
 * A plain house with a gable at each end, on a foundation. The walls start at the height 0.
 *
 * @param {Object} build - builder from farmBuilder
 * @param {{X: number, Z: number, eaves: number, ridge: number}} size - half the length and width, and the heights
 * @param {Object} look - `walls` and `roof` are materials; `trim` is the colour of the bargeboards, `over` how far the
 *   roof reaches outside the walls, and `deep` how far down the foundation goes
 */
export function addGabledHouse(build, { X, Z, eaves, ridge }, look) {
  const { walls, roof, trim = whitePaint, over = 0.45, deep = 1.8 } = look;
  build.box(2 * X + 0.08, deep + 0.35, 2 * Z + 0.08, foundationStone, 0, -deep, 0);
  wallBox(build, walls, -X, X, -Z, Z, eaves);
  gables(build, walls, -X, X, Z, eaves, ridge);
  build.gableRoof(roof, -X, X, 0, Z, eaves, ridge, over, over);
  for (const e of [-1, 1]) build.bargeboards(trim, e * (X + over), 0, Z, eaves, ridge, over);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
}

/**
 * A low part along a wall, with a roof that slopes away from it.
 *
 * @param {Object} build - builder from farmBuilder
 * @param {number[]} along - start and end along the wall
 * @param {number[]} out - the wall, and the outer edge
 * @param {number[]} heights - top of the roof at the wall and at the outer edge
 * @param {Object} look - `walls` and `roof`; `isGable` when the wall is a gable, so that `along` runs across the house
 */
export function addLeanTo(build, [from, to], [wall, outer], [high, low], { walls, roof, isGable = false }) {
  const at = (a, Y, b) => (isGable ? [b, Y, a] : [a, Y, b]);
  const way = Math.sign(outer - wall);
  const over = 0.3;
  const drop = ((high - low) / Math.abs(outer - wall)) * over;
  build.face(walls, at(from, -1.6, outer), at(to, -1.6, outer), at(to, low, outer), at(from, low, outer));
  for (const a of [from, to])
    build.face(walls, at(a, -1.6, wall), at(a, -1.6, outer), at(a, low, outer), at(a, high, wall));
  build.face(
    roof,
    at(from - over, high + 0.08, wall),
    at(to + over, high + 0.08, wall),
    at(to + over, low - drop + 0.08, outer + way * over),
    at(from - over, low - drop + 0.08, outer + way * over),
  );
  const [middle, half] = [(from + to) / 2, (to - from) / 2 + 0.3];
  const [centre, deep] = [(wall + outer) / 2, Math.abs(outer - wall) / 2 + 0.3];
  if (isGable) build.obstruct(centre, middle, deep, half);
  else build.obstruct(middle, centre, half, deep);
}

/**
 * A door with a frame and a step.
 *
 * @param {Object} build - builder from farmBuilder
 * @param {string} side - `l` for a long wall and `g` for a gable, as for windows
 * @param {number} at - middle of the door along the wall
 * @param {number} wall - where the wall is, with the sign of its side
 * @param {number[]} size - width and height
 * @param {THREE.Material} leaf - the door
 * @param {THREE.Material} [frame] - the boards around it
 */
export function addFarmDoor(build, side, at, wall, [wide, high], leaf, frame = whitePaint) {
  const out = Math.sign(wall);
  const slab = (w, h, d, material, Y, away) =>
    side == 'l'
      ? build.box(w, h, d, material, at, Y, wall + out * away)
      : build.box(d, h, w, material, wall + out * away, Y, at);
  slab(wide + 0.22, high + 0.12, 0.06, frame, 0.1, 0.02);
  slab(wide, high, 0.08, leaf, 0.1, 0.04);
  slab(wide + 0.5, 1.2, 0.7, foundationStone, -1.1, 0.35);
}

/**
 * A row of equal windows in one wall.
 *
 * @param {Object} build - builder from farmBuilder
 * @param {string} side - `l` for a long wall and `g` for a gable
 * @param {number[]} places - middle of each window along the wall
 * @param {number[]} size - lower and upper edge, and width
 * @param {number} wall - where the wall is, with the sign of its side
 * @param {Object} [look] - as for the windows of the builder
 */
export function addWindowRow(build, side, places, [low, high, wide], wall, look) {
  for (const at of places) build.window(side, at, low, high, wide, wall, look);
}

/**
 * A roof that slopes to all four sides.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} mat - tiles
 * @param {number[]} half - half the length and half the width of the walls
 * @param {number[]} heights - eaves and ridge
 * @param {number} over - how far the roof reaches outside the walls
 */
export function addHipRoof(build, mat, [X, Z], [eaves, ridge], over) {
  const low = eaves - (over * (ridge - eaves)) / Z;
  const [a, b, top] = [X + over, Z + over, X - Z];
  for (const e of [-1, 1]) {
    build.face(mat, [-a, low, e * b], [a, low, e * b], [top, ridge, 0], [-top, ridge, 0]);
    build.face(mat, [e * a, low, -b], [e * a, low, b], [e * top, ridge, 0]);
    build.box(2 * a, 0.18, 0.05, whitePaint, 0, low - 0.14, e * b);
    build.box(0.05, 0.18, 2 * b, whitePaint, e * a, low - 0.14, 0);
  }
  build.box(2 * a, 0.04, 2 * b, whitePaint, 0, low - 0.16, 0);
}
