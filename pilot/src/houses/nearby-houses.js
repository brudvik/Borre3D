/**
 * @file Houses that are built when the visitor comes near, and taken away again when the visitor is far off. The town
 * has thousands of houses, and one never sees more than some hundreds of them closely, so this saves most of the
 * memory they would need, and the time it takes to build them before the model opens.
 *
 * The houses lie in tiles of 260 m. Until a tile is ready, and from far away, its simple houses are shown.
 */
import { withoutShapes } from '../core/builder.js';
import { compactShape } from '../core/compact-geometry.js';
import { obstacles } from '../core/meshes.js';
import { discardThings, giveWayAt } from '../core/still-things.js';
import { chimneys } from './annexes.js';
import { gatherParts, mergeTileParts, placeTilePart } from './house-types.js';

/** Metres from the visitor to the middle of a tile where its houses change between simple and detailed. */
export const DETAIL_REACH = 620;

/** A tile is built when its middle is nearer than this, in metres, so that it is ready when it is needed. */
const BUILD_REACH = 800;

/** A tile is taken away when its middle is farther off than this, in metres. */
const KEEP_REACH = 1200;

/** Milliseconds of building in one frame. One part of the work may last a little longer. */
const TIME_IN_FRAME = 4;

/** The tiles, by their name: the middle, what to build, the simple houses, and what is built now. */
const nearbyTiles = new Map();

/** The tile that is being built, and the work that is left on it. */
const underWork = { tile: null, steps: null };

/**
 * Makes a tile wait until somebody comes near.
 *
 * @param {string} name - of the tile, from `sharedTileKey`
 */
export function planTile(name) {
  nearbyTiles.set(name, { name, middle: null, jobs: [], simple: null, things: null });
}

/**
 * Tells what is shown until the houses of a tile are built.
 *
 * @param {string} name - of the tile
 * @param {THREE.Vector3} middle - what the distances are measured to
 * @param {Object} simple - the simple houses, from `keepStill`
 */
export function finishPlan(name, middle, simple) {
  const tile = nearbyTiles.get(name);
  if (!tile) return;
  Object.assign(tile, { middle, simple });
  giveWayAt(simple, 0);
}

/**
 * Builds something in a tile that waits for the visitor, or at once in all others. It may only use builders with a
 * shared tile, and nothing of it may move. What is in the way is known from the start.
 *
 * @param {string} name - of the tile
 * @param {Function} build - draws it
 */
export function buildWhenNear(name, build) {
  const tile = nearbyTiles.get(name);
  if (!tile) return build();
  tile.jobs.push(build);
  return withoutShapes(build);
}

/**
 * The work on a tile, a little at a time.
 *
 * @param {Object} tile - from nearbyTiles
 */
function* assemble(tile) {
  const parts = new Map();
  for (const build of tile.jobs) {
    // these lists were filled when the model was opened
    const [known, tops] = [obstacles.length, chimneys.length];
    gatherParts(parts, build);
    obstacles.length = known;
    chimneys.length = tops;
    yield;
  }
  const shapes = [];
  for (const shape of mergeTileParts(tile.name, parts)) {
    compactShape(shape[0]);
    shapes.push(shape);
    yield;
  }
  const range = { middle: tile.middle, nearer: DETAIL_REACH };
  tile.things = shapes.map(([geometry, material]) => placeTilePart(tile.name, geometry, material, range));
  giveWayAt(tile.simple, DETAIL_REACH);
}

/**
 * Takes away what is far off, and finds the nearest tile that is not built.
 *
 * @param {THREE.Vector3} eyes - where the camera is
 */
function findWork(eyes) {
  let nearest = BUILD_REACH;
  underWork.tile = null;
  for (const tile of nearbyTiles.values()) {
    const away = tile.middle.distanceTo(eyes);
    if (tile.things && away > KEEP_REACH) {
      discardThings(tile.things);
      tile.things = null;
      giveWayAt(tile.simple, 0);
    } else if (!tile.things && away < nearest) {
      nearest = away;
      underWork.tile = tile;
    }
  }
  underWork.steps = underWork.tile && assemble(underWork.tile);
}

/**
 * Goes on building near the visitor. Call this when the camera is in place, before the things are picked out.
 *
 * @param {THREE.Vector3} eyes - where the camera is
 * @param {number} [time] - milliseconds to use; with Infinity, everything is ready afterwards
 */
export function buildNearbyHouses(eyes, time = TIME_IN_FRAME) {
  const end = performance.now() + time;
  do {
    if (underWork.tile?.middle.distanceTo(eyes) > KEEP_REACH) underWork.tile = null;
    if (!underWork.tile) findWork(eyes);
    if (!underWork.tile) return;
    if (underWork.steps.next().done) underWork.tile = null;
  } while (performance.now() < end);
}

/** The names of the tiles whose houses are built now. Used by the browser tests. */
export const builtTiles = () =>
  [...nearbyTiles.values()].filter(({ things }) => things).map(({ name }) => name);
