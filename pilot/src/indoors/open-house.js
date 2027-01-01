/**
 * @file Houses the visitor can enter: walls, windows and doors from a plan, floors to stand on, and what stops a step.
 *
 * A plan is given in the coordinates of the house, as in createBuilder: X along it, Z across it, and heights above the
 * floor. Outer walls go from the middle of one wall to the middle of the next. A wall
 * is `{ side, at, from, to, out, openings, bottom, top }`: side `l` runs along X and `g` along Z, `at`
 * is where its middle is across that, `out` is 1 or -1 for the outside of an outer wall and 0 for an inner wall. An
 * opening is `{ at, width, y0, y1, kind }`, where kind is `window`, `door`, `shut` (a door that never opens),
 * `hatch`, `gap`, or
 * `pane` (a hole for a window that is made elsewhere). A window with `isClosed` belongs to a room that is not built, so
 * one cannot see into it.
 */
import { createBuilder } from '../core/builder.js';
import { CLEAR_WITHIN, clearGlass } from '../core/clear-glass.js';
import { indoorPaint, switchLamps } from '../core/indoor-light.js';
import { obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { addFloor } from '../core/storeys.js';
import { moveDoors } from './doors.js';
import { buildWall } from './plan-walls.js';

/** Metres to the house when what is inside is drawn. */
const DRAWN_WITHIN = 75;

/** All houses that are open. */
const openHouses = [];

/**
 * Starts a house that the visitor can enter.
 *
 * @param {string} name - name of the house, which its lamps share
 * @param {number[]} place - metres east and north, height of the floor, and direction in radians
 * @param {Object} settings - materials `wall` and `frame` outside, colours `panel`, `paint`, `trim` and `door`
 *   inside, and the heights `dado` and `height`. Several houses can share the glass `clear`, from clearGlass.
 *   `centre` is X and Z of the middle of the rooms, for a long house where they are far from its origin
 * @param {function(): boolean} isOpen - are the doors unlocked now?
 */
export function createOpenHouse(name, [x, y, z, angle], settings, isOpen) {
  const clear = settings.clear ?? clearGlass(0.5);
  const look = { ...settings, clear, glass: clear.material };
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
    centre: toGround(...(settings.centre ?? [0, 0])),
    doors: [],
    floors: [],
    outer: createBuilder(x, y, z, angle),
    inner: createBuilder(0, 0, 0, 0),
    /** Paint for things in this house. */
    paint: (colour, options) => indoorPaint(name, colour, options),
    /** Stops the visitor on one storey: middle and half sizes, the floor, and how high above it. */
    block: (X, Z, halfLength, halfWidth, floor = 0, height = 2.15) =>
      obstacles.push([...toGround(X, Z), angle, halfLength, halfWidth, z + floor - 1, z + floor + height]),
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
  state.isIndoors = false;
  for (const house of openHouses) {
    const away = Math.hypot(state.x - house.centre[0], state.y - house.centre[1]);
    const isShown = !house.isShown || house.isShown();
    house.inside.visible = isShown && away < DRAWN_WITHIN && !state.orbiting;
    const isOpen = house.isOpen();
    const isLit = house.lampsAreLit ? house.lampsAreLit() : isOpen;
    house.look.clear.look(house.inside.visible && away < CLEAR_WITHIN, isLit);
    if (!house.inside.visible) continue;
    switchLamps(house.name, isLit);
    const isInside = !state.flying && isVisitorInside(house);
    state.isIndoors ||= isInside;
    moveDoors(house, isOpen || isInside, dt);
  }
}
