/**
 * @file Where a house meets the ground: how deep its foundation goes, what stands under porches and annexes, and the
 * steps up to its doors. On a slope, all of it reaches down to the ground where it stands.
 */
import { linearColour } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { place, wallPoint } from './wall-geometry.js';

/** How far a foundation goes into the ground, in metres. */
const INTO_GROUND = 0.35;

/** Height and depth of a step to a door, in metres. */
const DOOR_STEP = { rise: 0.18, tread: 0.3 };

/** The most steps to a door. */
const MOST_STEPS = 24;

/** With more steps than this, they may go along the wall instead. */
const LONG_FLIGHT = 7;

/** Stairs higher than this have a rail, in metres. */
const RAIL_FROM = 0.9;

/**
 * Height of the ground at a point beside a house, measured from its ground floor.
 *
 * @param {number[]} box - x, y, angle, length, width and the height of the ground floor
 * @param {number} X - metres along the house from its middle
 * @param {number} Z - metres across the house from its middle; towards `l1` is positive
 */
function groundBeside([x, y, angle, , , base], X, Z) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return groundHeight(x + cos * X + sin * Z, y + sin * X - cos * Z) - base;
}

/**
 * The lowest ground under something that stands beside a house, measured from the ground floor.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number[]} middle - metres along and across the house
 * @param {number} halfAlong - half its size along the house, in metres
 * @param {number} halfAcross - half its size across the house, in metres
 */
export function lowestGround({ box }, [X, Z], halfAlong, halfAcross) {
  return Math.min(
    ...[-1, 0, 1].flatMap((a) =>
      [-1, 0, 1].map((b) => groundBeside(box, X + a * halfAlong, Z + b * halfAcross)),
    ),
  );
}

/**
 * How deep the foundation of a house goes below its ground floor, in metres.
 *
 * @param {number[]} box - x, y, angle, length, width and the height of the ground floor
 * @param {number} [known] - depth from the file of the house
 */
export function foundationDepth(box, known = 1.4) {
  if (known === 0) return 0; // the upper part of a storehouse, which stands on the lower
  return Math.max(known, INTO_GROUND - lowestGround({ box }, [0, 0], box[3] / 2, box[4] / 2));
}

/**
 * What a foundation is made of: old houses stand on hewn stone and newer ones on concrete. Light and painted ones are
 * plastered.
 *
 * @param {Object} parts - from the file of the house
 * @param {boolean} isOld - built before the war
 */
export function plinthKind({ plinthColour, stonePlinth }, isOld) {
  if (stonePlinth) return STONE.hewn;
  const { r, g, b } = linearColour(plinthColour ?? '#8b8880');
  if (g > 0.45 || Math.abs(r - b) > 0.15) return 5;
  return isOld ? STONE.hewn : STONE.concrete;
}

/**
 * Puts a box in front of a wall that stands on the ground, however far down that is.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {{face: string, side: number, along: number}} wall - as for `place`
 * @param {number[]} size - width along the wall and depth out from it, in metres
 * @param {number} top - height of its upper side above the ground floor
 * @param {number} out - metres from the wall to its middle
 * @param {THREE.Material} material - material
 */
export function standOnGround(house, { face, side, along }, [w, deep], top, out, material) {
  const [halfAlong, halfAcross] = face == 'l' ? [w / 2, deep / 2] : [deep / 2, w / 2];
  const middle = wallPoint(house, face, side, along, out);
  const foot = Math.min(top - 0.1, lowestGround(house, middle, halfAlong, halfAcross) - INTO_GROUND);
  place(house, face, side, along, w, top - foot, deep, material, foot, out);
}

/**
 * Lays out a flight of steps, either straight out from the door or to one side along the wall.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {{face: string, side: number, along: number}} wall - as for `place`
 * @param {{width: number, top: number, out: number}} steps - as for addDoorSteps
 * @param {number} turn - 0 for straight out, and -1 or 1 for the two ways along the wall
 * @returns {{deep: number, treads: Array, isHigh: boolean}} depth of the landing, for each step its middle along the
 *   wall and out from it, and its height, in metres, and whether it needs a rail
 */
function layFlight(house, { face, side, along }, { width, top, out }, turn) {
  const { rise, tread } = DOOR_STEP;
  const size = face == 'l' ? house.length : house.width;
  const groundAt = (a, o) => groundBeside(house.box, ...wallPoint(house, face, side, along + a / size, o));
  const isHigh = top - groundAt(0, out + 0.6) > RAIL_FROM;
  // there is room to stand in front of the door at the top of a high flight
  const deep = isHigh ? 0.95 : 0.4;
  const treads = [];
  for (let level = top - rise; treads.length < MOST_STEPS; level -= rise) {
    const reach = (treads.length + 0.5) * tread;
    const [a, o] = turn ? [turn * (width / 2 + reach), out + deep / 2] : [0, out + deep + reach];
    if (level + rise - groundAt(a, o) < rise * 1.45) break;
    treads.push([a, o, level]);
  }
  return { deep, treads, isHigh };
}

/**
 * A rail beside a flight of steps, level along the landing and sloping along the steps.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {{face: string, side: number, along: number}} wall - as for `place`
 * @param {number[][]} line - corners of the rail: metres along the wall from the door, out from the wall, and height
 *   of the step below
 */
export function addStepRail(house, { face, side, along }, line) {
  const { build, gutterMat } = house;
  const size = face == 'l' ? house.length : house.width;
  const points = line.map(([a, o, Y]) => {
    const [X, Z] = wallPoint(house, face, side, along + a / size, o);
    build.box(0.04, 0.95, 0.04, gutterMat, X, Y - 0.05, Z);
    return new THREE.Vector3(X, Y + 0.9, Z);
  });
  for (let i = 1; i < points.length; i++) {
    const way = points[i].clone().sub(points[i - 1]);
    const middle = points[i]
      .clone()
      .add(points[i - 1])
      .multiplyScalar(0.5);
    const isAlongX = Math.abs(way.x) > Math.abs(way.z);
    const long = way.length() + 0.04;
    const tilt = isAlongX ? Math.atan(way.y / way.x) : -Math.atan(way.y / (way.z || 1));
    build.box(
      isAlongX ? long : 0.045,
      0.045,
      isAlongX ? 0.045 : long,
      gutterMat,
      middle.x,
      middle.y - 0.02,
      middle.z,
      isAlongX ? 0 : tilt,
      0,
      isAlongX ? tilt : 0,
    );
  }
}

/**
 * Adds steps from the ground up to a door, as many as the slope needs, and a rail when they are many. Where the ground
 * falls much away from the wall, the steps go along the wall instead.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {{face: string, side: number, along: number}} wall - as for `place`
 * @param {{width: number, top: number, out?: number}} steps - width, height of the uppermost step above the ground
 *   floor, and metres from the wall to where they begin
 */
export function addDoorSteps(house, wall, { width, top, out = 0 }) {
  const flights = [0, -1, 1].map((turn) => ({ turn, ...layFlight(house, wall, { width, top, out }, turn) }));
  const [straight, ...sideways] = flights;
  const best = sideways.sort((a, b) => a.treads.length - b.treads.length)[0];
  const isSteep = straight.treads.length > LONG_FLIGHT && best.treads.length < straight.treads.length;
  const { turn, deep, treads, isHigh } = isSteep ? best : straight;
  const size = wall.face == 'l' ? house.length : house.width;
  const { rise, tread } = DOOR_STEP;
  standOnGround(house, wall, [width, deep + 0.03], top, out + deep / 2, house.stoneMat);
  for (const [a, o, level] of treads)
    standOnGround(
      house,
      { ...wall, along: wall.along + a / size },
      turn ? [tread + 0.03, deep] : [width, tread + 0.03],
      level,
      o,
      house.stoneMat,
    );
  if (!isHigh || !treads.length) return;
  const run = treads.length * tread;
  const foot = top - treads.length * rise;
  const half = width / 2 - 0.05;
  if (turn) {
    const front = out + deep - 0.05;
    addStepRail(house, wall, [
      [-turn * half, out + 0.08, top],
      [-turn * half, front, top],
      [turn * half, front, top],
      [turn * (half + run), front, foot],
    ]);
  } else
    for (const q of [-half, half])
      addStepRail(house, wall, [
        [q, out + 0.08, top],
        [q, out + deep - 0.05, top],
        [q, out + deep + run - 0.05, foot],
      ]);
}

/**
 * Where the steps from a door begin: at the wall, at the edge of an open porch, or nowhere when the door opens to a
 * terrace, a balcony or an annex.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {{annexes?: Array}} parts - from the file of the house
 * @param {Array[]} features - what else there is on the wall
 * @param {{face: string, side: number, along: number}} wall - as for `place`
 * @returns {?number} metres out from the wall, or null for no steps
 */
export function stepsBegin(house, { annexes = [] }, features, { face, side, along }) {
  const size = face == 'l' ? house.length : house.width;
  const front = face == 'l' ? house.photoSide : house.gableSide;
  const at = (along - 0.5) * size;
  if (features.some(([code, u, , w = 2]) => 'WAR'.includes(code) && Math.abs(u - along) * size < w / 2 + 0.2))
    return null;
  const annex = annexes.find(
    (one) => one.face == face && side == (one.back ? -front : front) && at > one.from && at < one.to,
  );
  if (!annex) return 0;
  // an open porch with a rail has its own steps
  return annex.open && !annex.rail ? annex.out : null;
}

/**
 * Height of a barn door above the floor: in a slope it is lower than the floor, so that it reaches the ground.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {{face: string, side: number, along: number}} wall - as for `place`
 * @param {number} height - height from the file of the house
 */
export function barnDoorHeight(house, { face, side, along }, height) {
  if (!house.isBare || height > 1.2) return height;
  const ground = groundBeside(house.box, ...wallPoint(house, face, side, along, 0.5));
  return Math.min(height, ground + 0.1);
}
