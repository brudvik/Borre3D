/**
 * @file The main house at Semb hovedgård, SEMB-001. The visitor can walk through both floors.
 */
import { clearGlass } from '../core/clear-glass.js';
import { isStanding } from '../core/period.js';
import { state } from '../core/state.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { MANOR_GRANITE, buildFrontLeaf, buildManorEntrance } from './manor-entrance.js';
import {
  MANOR_BODY,
  MANOR_FLOORS,
  MANOR_PLACE,
  MANOR_ROOM_HEIGHT,
  MANOR_STAIRS,
  MANOR_WALLS,
} from './manor-plan.js';
import { buildManorPorch } from './manor-porch.js';
import { MANOR_PLASTER, buildManorRoof } from './manor-roof.js';
import { furnishManor } from './manor-rooms.js';
import { buildManorStairs } from './manor-stairs.js';
import { MANOR_FRAME, barManorWindows } from './manor-windows.js';
import { buildManorWing } from './manor-wing.js';

/** Colours inside, which are assumed. */
const MANOR_LOOK = { panel: '#e9e4d6', paint: '#d8dccb', trim: '#efebdf', door: '#e9e4d6', dado: 0.92 };

/** Metres above and below a floor where the visitor sees that storey: elsewhere, and near the stairs. */
const MANOR_SIGHT = { rooms: 1.7, stairs: 3.6 };

/**
 * Does the visitor see this storey? From outside through the windows, and inside only their own floor.
 *
 * @param {Object} house - the storey
 */
function isManorFloorShown({ look }) {
  const [x, y, base, angle] = MANOR_PLACE;
  const [dx, dy] = [state.x - x, state.y - y];
  const X = dx * Math.cos(angle) + dy * Math.sin(angle);
  const Z = dx * Math.sin(angle) - dy * Math.cos(angle);
  if (state.flying || Math.abs(X) > MANOR_BODY.x - 0.3 || Math.abs(Z) > MANOR_BODY.z - 0.3) return true;
  const isByStairs = X > -3.9 && X < MANOR_STAIRS.x1 + 0.1 && Z > 0.3;
  const feet = state.eyeHeight - 1.7 - base;
  return Math.abs(feet - look.floor) < (isByStairs ? MANOR_SIGHT.stairs : MANOR_SIGHT.rooms);
}

/**
 * The floors to stand on.
 *
 * @param {Object[]} storeys - the open houses
 */
function layManorFloors([ground, upper]) {
  const [x, z] = [MANOR_BODY.x - 0.3, MANOR_BODY.z - 0.3];
  const { x0, x1, top, hole } = MANOR_STAIRS;
  ground.floor(-x, x, -z, z, 0);
  const high = MANOR_FLOORS[1];
  for (const area of [
    [-x, x0, -z, z],
    [x0, x, -z, top],
    [x0, x1 + 0.07, hole, z],
    [x1 + 0.07, x, top, z],
  ])
    upper.floor(...area, high);
  // the balconies
  upper.floor(-3, 1.4, z - 0.05, 9.55, high);
  upper.floor(-4.5, 2.9, -10.6, -z + 0.05, high);
}

/**
 * Builds the main house, with the wing beside it.
 */
export function buildManor() {
  if (!isStanding('SEMB-001')) return;
  const clear = clearGlass(0.5);
  const storeys = MANOR_FLOORS.map((floor, number) => {
    const look = {
      ...MANOR_LOOK,
      ...{ wall: MANOR_PLASTER, frame: MANOR_FRAME, clear, floor, height: floor + MANOR_ROOM_HEIGHT },
    };
    const house = createOpenHouse('semb-hovedgard', MANOR_PLACE, look, () => true);
    house.isShown = () => isManorFloorShown(house);
    const walls = MANOR_WALLS[number].map((wall) => ({
      ...wall,
      openings: wall.openings?.map((opening) => ({
        ...opening,
        ...(opening.isFront && { buildLeaf: buildFrontLeaf }),
        look: { columns: 1, crossBars: 0 },
      })),
    }));
    house.walls(walls);
    barManorWindows(house, walls);
    return house;
  });
  const [{ outer }] = storeys;
  const { x, z, top } = MANOR_BODY;
  // between the storeys and below the ground floor, the wall goes on
  for (const [low, high] of [
    [MANOR_ROOM_HEIGHT, MANOR_FLOORS[1]],
    [MANOR_FLOORS[1] + MANOR_ROOM_HEIGHT, top],
    [-2.4, 0],
  ]) {
    for (const s of [-1, 1]) {
      outer.box(2 * x, high - low, 0.3, MANOR_PLASTER, 0, low, s * (z - 0.15));
      outer.box(0.3, high - low, 2 * z, MANOR_PLASTER, s * (x - 0.15), low, 0);
    }
  }
  for (const s of [-1, 1]) outer.box(2 * x + 0.04, 0.5, 0.1, MANOR_GRANITE, 0, -2.3, s * z);
  layManorFloors(storeys);
  buildManorStairs(storeys);
  buildManorRoof(outer);
  buildManorEntrance(storeys[0]);
  buildManorPorch(storeys[0]);
  buildManorWing(outer);
  furnishManor(storeys);
  for (const house of storeys) house.finish();
}
