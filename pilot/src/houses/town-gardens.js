/**
 * @file The gardens of Åsgårdstrand, from the files of the houses, and those around Kirkebakken: fences, walls,
 * hedges, trees, flagpoles, football goals, petrol pumps and parked cars.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { LANDS, SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { standCars } from '../outdoors/cars.js';
import { layDryWall } from '../outdoors/dry-wall.js';
import { slopeAlong } from '../outdoors/fences.js';
import { createRandom } from '../core/random.js';
import { STONE } from '../shading/masonry.js';
import { buildHedges, createHedgeMaterial } from '../vegetation/hedges.js';
import { raiseBarnRamp } from './barn-ramps.js';
import { raiseCurvedRamp } from './curved-ramps.js';
import { buildBellFrame } from './belfries.js';
import { buildGardenDetails } from './garden-details.js';
import { sharedTile, sharedTileKey } from './house-types.js';
import { buildWhenNear } from './nearby-houses.js';
import { buildBasin, buildHotbeds, buildTownGlasshouse } from './market-gardens.js';
import { stringPoleLine } from './pole-lines.js';
import { TOWN } from './town-records.js';

/** White boards of a fence, standing close together. */
const FENCE_BOARDS = paint('#e6e4da', { kind: 1 });

/** Wire between the posts around the fields. */
const FENCE_WIRE = paint('#77746c');

/** Whitewashed walls along the streets. */
const STREET_WALL = paint('#dcdad0', { kind: 5 });

/** The plastered wall that holds back a garden above the quay. */
const RETAINING_WALL = paint('#b3afa3', { kind: 5 });

/** The concrete that a house is going to stand on. */
const FOOTING = paint('#a3a098', { kind: STONE.concrete });

/** Weathered boards and poles. */
const GREY_BOARDS = paint('#8d877b', { kind: 1 });

/**
 * What the lands with files of their own have of a kind.
 *
 * @param {string} kind - a list in the file
 */
const ofLands = (kind) => LANDS.flatMap((land) => land[kind]);

/** Dark stained boards between white posts. */
const DARK_BOARDS = paint('#3d3533', { kind: 1 });

/** Trees in the gardens, planted together with the forest. */
for (const { garden } of TOWN) {
  SCENE.westTrees.push(...(garden?.trees ?? []));
  SCENE.bushes.push(...(garden?.bushes ?? []));
}

// berry bushes and other bushes in rows around Kirkebakken, and those along the brook at Skoppum
for (const [i, [line, step, high]] of [...DATA.plots.bushRows, ...ofLands('bushRows')].entries()) {
  const random = createRandom(6400 + i);
  walkAlong(
    line,
    (x, y) => SCENE.bushes.push(['bush', x + (random() - 0.5) * 0.3, y, high * (0.75 + random() * 0.5)]),
    step,
  );
}

/**
 * One length of a fence. It leans with the ground, so that it meets the next one at the post.
 *
 * @param {Object} build - builder that stands halfway between the ground at the two ends
 * @param {string} kind - `boards`, `pickets`, `rail`, `grey`, `dark`, `masonry`, `footing`, `wire`, `guards`,
 *   stones beside a road, or `capped`, pickets on a wall
 * @param {number} long - metres
 * @param {number} high - metres
 * @param {number} rise - how much higher the ground is at the far end, in metres
 * @param {string} [colour] - of the paint, when it is not white
 */
function addFenceLength(build, kind, long, high, rise, colour) {
  const tilt = Math.atan2(rise, long);
  /** A part that goes the whole length: how much is added to it, height, depth, material, foot and distance out. */
  const lean = (more, tall, deep, material, foot, out) =>
    build.box(Math.hypot(long, rise) + more, tall, deep, material, 0, foot, out, 0, 0, tilt);
  if (kind == 'masonry') {
    lean(0.04, high + 0.5, 0.24, colour ? paint(colour, { kind: 5 }) : STREET_WALL, -0.5, 0);
    return lean(0.04, 0.07, 0.34, whitePaint, high, 0);
  }
  if (kind == 'capped') {
    lean(0.04, 1.6, 0.3, RETAINING_WALL, -1.55, 0);
    lean(0.04, 0.06, 0.36, RETAINING_WALL, 0.04, 0);
  }
  if (kind == 'wire') {
    build.box(0.1, high + 0.45, 0.1, GREY_BOARDS, -long / 2, -0.4 - rise / 2, 0);
    for (const at of [0.35, 0.65, 0.95]) lean(0, 0.016, 0.016, FENCE_WIRE, high * at, 0.055);
    return null;
  }
  if (kind == 'guards') return build.box(0.3, high + 0.4, 0.26, foundationStone, 0, -0.4, 0);
  if (kind == 'footing') return lean(0.04, high + 0.5, 0.45, FOOTING, -0.5, 0);
  const wood = colour ? paint(colour, { kind: 1 }) : kind == 'grey' ? GREY_BOARDS : whitePaint;
  build.box(0.11, high + 0.45, 0.11, wood, -long / 2, -0.4 - rise / 2, 0);
  if (kind == 'rail') {
    for (const at of [0.42, 0.95]) lean(0, 0.13, 0.04, wood, high * at - 0.1, 0.06);
    return null;
  }
  if (kind == 'pickets' || kind == 'capped') {
    for (const at of [0.25, high - 0.25]) lean(0, 0.08, 0.04, wood, at, 0.04);
    const count = Math.round(long / 0.17);
    for (let i = 0; i < count; i++) {
      const along = (i + 0.5) / count - 0.5;
      build.box(0.09, high, 0.025, wood, along * long, 0.06 + along * rise, 0.075);
    }
    return null;
  }
  const boards = { grey: GREY_BOARDS, dark: DARK_BOARDS }[kind] ?? (colour ? wood : FENCE_BOARDS);
  lean(0, high - 0.06, 0.05, boards, 0.04, 0.05);
  if (kind == 'dark') return lean(0.03, 0.05, 0.12, DARK_BOARDS, high, 0.03);
  return lean(0.03, 0.05, 0.15, wood, high, 0.03);
}

/**
 * Builds a fence or a wall along a line. It follows the ground.
 *
 * @param {Array} fence - the line in metres, the kind, the height, for `capped` and level walls of `stone` the top
 *   above the sea or null, and the colour if it is not white
 */
function buildTownFence([line, kind, high, top, colour]) {
  if (kind == 'stone')
    return layDryWall(line, {
      high,
      thick: Math.min(1.1, Math.max(0.42, high * 0.62)),
      foot: top == null ? undefined : top - high,
    });
  walkAlong(
    line,
    (x, y, long, angle) => {
      const { middle, rise } = top == null ? slopeAlong(x, y, long, angle) : { middle: top, rise: 0 };
      addFenceLength(createBuilder(x, y, middle, angle, sharedTile(x, y)), kind, long, high, rise, colour);
      obstacles.push([x, y, angle, long / 2 + 0.1, 0.35]);
    },
    kind == 'masonry' || kind == 'footing' ? 1.6 : 2.2,
  );
}

/**
 * Raises a white flagpole.
 *
 * @param {number[]} pole - metres east and north, and the height
 */
function raiseFlagpole([x, y, high]) {
  const build = createBuilder(x, y, groundHeight(x, y), 0, sharedTile(x, y));
  build.add(new THREE.CylinderGeometry(0.035, 0.085, high, 8), whitePaint, 0, high / 2, 0);
  build.add(new THREE.SphereGeometry(0.11, 8, 6), paint('#b79b4a'), 0, high, 0);
  build.box(0.5, 0.35, 0.5, foundationStone, 0, -0.2, 0);
  obstacles.push([x, y, 0, 0.3, 0.3]);
}

/**
 * Puts up a football goal: white woodwork, 7.32 by 2.44 metres, with stays behind that held the net.
 *
 * @param {number[]} goal - metres east and north, the angle of the goal line, and the width of a smaller goal;
 *   the pitch is on the right of it
 */
function raiseGoal([x, y, angle, wide = 7.44]) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  build.box(wide + 0.12, 0.12, 0.12, whitePaint, 0, 2.44, 0);
  for (const side of [-wide / 2, wide / 2]) {
    build.box(0.12, 2.94, 0.12, whitePaint, side, -0.5, 0);
    build.box(0.07, 0.07, 1.5, whitePaint, side, 2.44, -0.75);
    build.box(0.07, 2.94, 0.07, whitePaint, side, -0.5, -1.5);
    obstacles.push([x + Math.cos(angle) * side, y + Math.sin(angle) * side, angle, 0.2, 0.2]);
  }
}

/**
 * Sets up a petrol pump with a white dial: red, with a yellow top, when the file names no other colours.
 *
 * @param {number[]} pump - metres east and north, the angle, and the colours of the pump and its top; the dial is on
 *   the right of it
 */
function setUpPump([x, y, angle, colour = '#c23a2c', top = '#e0b83c']) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  build.box(0.9, 0.35, 0.7, foundationStone, 0, -0.2, 0);
  build.box(0.56, 1.15, 0.42, paint(colour), 0, 0.15, 0);
  build.box(0.6, 0.42, 0.46, paint(top), 0, 1.3, 0);
  build.box(0.36, 0.26, 0.03, whitePaint, 0, 1.38, 0.24);
  obstacles.push([x, y, angle, 0.45, 0.35]);
}

/**
 * Builds everything in the gardens but the trees.
 */
export function buildTownGardens() {
  const hedges = [...DATA.plots.hedges];
  [...DATA.plots.fences, ...ofLands('fences')].forEach(buildTownFence);
  ofLands('poleLines').forEach(stringPoleLine);
  for (const { garden = {}, buildings } of TOWN) {
    for (const fence of garden.fences ?? [])
      // dry walls are laid stone by stone, with meshes of their own
      if (fence[1] == 'stone' || !buildings[0]) buildTownFence(fence);
      else buildWhenNear(sharedTileKey(...buildings[0].box), () => buildTownFence(fence));
    garden.flagpoles?.forEach(raiseFlagpole);
    garden.goals?.forEach(raiseGoal);
    garden.pumps?.forEach(setUpPump);
    if (garden.cars) standCars(garden.cars, sharedTile(...garden.cars[0]));
    garden.bellFrames?.forEach(buildBellFrame);
    garden.barnRamps?.forEach(raiseBarnRamp);
    garden.curvedRamps?.forEach(raiseCurvedRamp);
    buildGardenDetails(garden);
    garden.hotbeds?.forEach(buildHotbeds);
    garden.basins?.forEach(buildBasin);
    garden.glasshouses?.forEach(buildTownGlasshouse);
    hedges.push(...(garden.hedges ?? []));
  }
  if (hedges.length) buildHedges(createHedgeMaterial(), hedges);
}
