/**
 * @file Houses the visitor can enter: walls, windows and doors from a plan, floors to stand on, and what stops a step.
 *
 * A plan is given in the coordinates of the house, as in createBuilder: X along it, Z across it, and heights above the
 * floor. Outer walls go from the middle of one wall to the middle of the next. A wall
 * is `{ side, at, from, to, out, openings, bottom, top }`: side `l` runs along X and `g` along Z, `at`
 * is where its middle is across that, `out` is 1 or -1 for the outside of an outer wall and 0 for an inner wall. An
 * opening is `{ at, width, y0, y1, kind }`, where kind is `window`, `door`, `shut` (a door that never opens),
 * `hatch` or `gap`.
 */
import { createBuilder } from '../core/builder.js';
import { indoorPaint, switchLamps } from '../core/indoor-light.js';
import { obstacles } from '../core/meshes.js';
import { openWall, openWindow } from '../core/open-walls.js';
import { scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { addFloor } from '../core/storeys.js';
import { hangDoor, moveDoors } from './doors.js';

/** Thickness of outer and inner walls in metres. */
const THICKNESS = { outer: 0.22, inner: 0.14 };

/** How near a wall the visitor can come, and how near the edge of a door, in metres. */
const WALL_CLEARANCE = { wall: 0.24, door: 0.1 };

/** Metres to the house when what is inside is drawn. */
const DRAWN_WITHIN = 75;

/** All houses that are open. */
const openHouses = [];

/**
 * Frames of wood around a door or a hatch, on both sides of the wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} wall - the wall
 * @param {Object} opening - the door or the hatch
 * @param {number} thickness - of the wall
 * @param {THREE.Material} material - of the frame
 */
function frameOpening({ inner }, { side, at }, { at: middle, width, y0, y1 }, thickness, material) {
  const depth = thickness + 0.05;
  const box = (w, h, u, y) =>
    side == 'l' ? inner.box(w, h, depth, material, u, y, at) : inner.box(depth, h, w, material, at, y, u);
  for (const e of [-1, 1]) box(0.1, y1 - y0 + 0.1, middle + e * (width / 2 + 0.04), y0);
  box(width + 0.18, 0.12, middle, y1 - 0.02);
}

/**
 * Builds one wall with its openings, and what stops the visitor.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} wall - the wall, as described at the top
 */
function buildWall(house, wall) {
  const { outer, inner, look, name } = house;
  const { side, at, from, to, out = 0, openings = [] } = wall;
  const { bottom = 0, top = look.height } = wall;
  const thickness = out ? THICKNESS.outer : THICKNESS.inner;
  const holes = openings.map(({ at: middle, width, y0, y1 }) => [
    middle - width / 2,
    middle + width / 2,
    y0,
    y1,
  ]);
  const line = { side, at, from, to };
  if (out)
    // the skin reaches around the corners
    openWall(
      outer,
      { ...line, from: from - thickness / 2, to: to + thickness / 2, bottom, top, openings: holes },
      [{ material: look.wall, thickness: 0.06, offset: out * (thickness / 2 - 0.03) }],
    );
  const panel = (wall.dado ?? look.dado) + bottom;
  const faces = out ? [-out] : [-1, 1];
  for (const [low, high, colour] of [
    [bottom, panel, look.panel],
    [panel, top, wall.colour ?? look.paint],
  ]) {
    const cut = holes
      .filter(([, , y0, y1]) => y0 < high && y1 > low)
      .map(([a, b, y0, y1]) => [a, b, Math.max(low, y0), Math.min(high, y1)]);
    const layers = faces.map((face) => ({
      material: indoorPaint(name, colour),
      thickness: out ? thickness - 0.06 : thickness / 2,
      offset: out ? -out * 0.03 : (face * thickness) / 4,
    }));
    openWall(inner, { ...line, bottom: low, top: high, openings: cut }, layers);
  }
  const trim = indoorPaint(name, look.trim);
  for (const face of faces)
    for (const [y, height, depth] of [[bottom, 0.14, 0.03], ...(look.dado ? [[panel, 0.06, 0.05]] : [])]) {
      const cut = holes
        .filter(([, , y0, y1]) => y0 < y + height && y1 > y)
        .map(([a, b]) => [a, b, y, y + height]);
      const offset = face * (thickness / 2 + depth / 2);
      openWall(inner, { ...line, bottom: y, top: y + height, openings: cut }, [
        { material: trim, thickness: depth, offset },
      ]);
    }
  openings.forEach((opening, i) => {
    const { kind } = opening;
    if (kind == 'window') {
      const settings = { trim: look.frame, columns: 2, crossBars: 2, depth: thickness, ...opening.look };
      openWindow(outer, side, holes[i], at + (out * thickness) / 2, out, settings);
    } else if (kind != 'gap') frameOpening(house, wall, opening, thickness, trim);
    if (kind == 'door' || kind == 'shut') hangDoor(house, wall, opening);
  });
  blockWall(house, line, thickness, openings, bottom);
}

/**
 * Keeps the visitor out of a wall, except at its doors.
 *
 * @param {Object} house - from createOpenHouse
 * @param {{side: string, at: number, from: number, to: number}} line - where the wall is
 * @param {number} thickness - of the wall
 * @param {Object[]} openings - openings of the wall
 * @param {number} bottom - height of the floor it stands on
 */
function blockWall(house, { side, at, from, to }, thickness, openings, bottom) {
  const across = thickness / 2 + WALL_CLEARANCE.wall;
  const block = (a, b) => {
    if (b - a < 0.02) return;
    const [middle, half] = [(a + b) / 2, (b - a) / 2];
    if (side == 'l') house.block(middle, at, half, across, bottom);
    else house.block(at, middle, across, half, bottom);
  };
  let reached = from - across;
  const ways = openings.filter(({ kind }) => kind == 'door' || kind == 'gap');
  for (const { at: middle, width } of ways.sort((p, q) => p.at - q.at)) {
    block(reached, middle - width / 2 + WALL_CLEARANCE.door);
    reached = middle + width / 2 - WALL_CLEARANCE.door;
  }
  block(reached, to + across);
}

/**
 * Starts a house that the visitor can enter.
 *
 * @param {string} name - name of the house, which its lamps share
 * @param {number[]} place - metres east and north, height of the floor, and direction in radians
 * @param {Object} look - materials `wall` and `frame` outside, colours `panel`, `paint`, `trim` and `door` inside, and
 *   the heights `dado` and `height`
 * @param {function(): boolean} isOpen - are the doors unlocked now?
 */
export function createOpenHouse(name, [x, y, z, angle], look, isOpen) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const toGround = (X, Z) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  const inside = new THREE.Group();
  inside.position.set(x, z, -y);
  inside.rotation.y = angle;
  // outer doors are always drawn
  const shell = new THREE.Group();
  shell.position.copy(inside.position);
  shell.rotation.y = angle;
  scene.add(inside, shell);
  const house = {
    name,
    look,
    isOpen,
    angle,
    base: z,
    inside,
    shell,
    toGround,
    doors: [],
    floors: [],
    outer: createBuilder(x, y, z, angle),
    inner: createBuilder(0, 0, 0, 0),
    /** Stops the visitor on one storey: middle and half sizes, and the height of the floor. */
    block: (X, Z, halfLength, halfWidth, floor = 0) =>
      obstacles.push([...toGround(X, Z), angle, halfLength, halfWidth, z + floor - 1, z + floor + 1.9]),
    walls: (list) => list.forEach((wall) => buildWall(house, wall)),
    /** A floor to stand on, from X0 to X1 and from Z0 to Z1. With a second height, it rises along X or Z. */
    floor: (X0, X1, Z0, Z1, height = 0, end = height, along = 'x') => {
      house.floors.push([X0, X1, Z0, Z1]);
      const middle = toGround((X0 + X1) / 2, (Z0 + Z1) / 2);
      const half = [(X1 - X0) / 2, (Z1 - Z0) / 2];
      addFloor({ at: middle, angle, half, heights: [z + height, z + end], along });
    },
    finish: () => {
      house.outer.finish();
      house.inner.finish(inside);
      openHouses.push(house);
    },
  };
  return house;
}

/**
 * Is the visitor inside a house?
 *
 * @param {Object} house - from createOpenHouse
 */
function isVisitorInside({ inside, floors }) {
  const [dx, dy] = [state.x - inside.position.x, state.y + inside.position.z];
  const [cos, sin] = [Math.cos(inside.rotation.y), Math.sin(inside.rotation.y)];
  const [X, Z] = [dx * cos + dy * sin, dx * sin - dy * cos];
  return floors.some(([X0, X1, Z0, Z1]) => X > X0 && X < X1 && Z > Z0 && Z < Z1);
}

/**
 * Opens and closes doors, lights the lamps, and draws only what can be seen. Once for each frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateOpenHouses(dt) {
  for (const house of openHouses) {
    const away = Math.hypot(state.x - house.inside.position.x, state.y + house.inside.position.z);
    house.inside.visible = away < DRAWN_WITHIN && !state.orbiting;
    if (!house.inside.visible) continue;
    const isOpen = house.isOpen();
    switchLamps(house.name, house.lampsAreLit ? house.lampsAreLit() : isOpen);
    moveDoors(house, isOpen || isVisitorInside(house), dt);
  }
}
