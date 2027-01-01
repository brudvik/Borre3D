/**
 * @file Sjømilitære Samfund, KARLJOHANSVERN-082, the club of the naval officers from 1883. The visitor can walk
 * through both floors. The sources are in `docs/SOURCES-KARLJOHANSVERN.md`.
 */
import { clearGlass } from '../../core/clear-glass.js';
import { isStanding } from '../../core/period.js';
import { state } from '../../core/state.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import {
  SOCIETY_BODY,
  SOCIETY_CROSS,
  SOCIETY_PLACE,
  SOCIETY_STOREYS,
  SOCIETY_WALLS,
  SOCIETY_WALL_PAINT,
} from './society-plan.js';
import { buildSocietyRoof } from './society-roof.js';
import { furnishSocietyGround } from './society-rooms.js';
import { dressSociety, societyLooks } from './society-shell.js';
import { buildSocietyStairs } from './society-stairs.js';
import { SOCIETY_UPPER_FLOORS, furnishSocietyUpstairs } from './society-upstairs.js';

/** Colours inside, which are assumed. */
const SOCIETY_COLOURS = {
  panel: '#e6e0ce',
  paint: SOCIETY_WALL_PAINT,
  trim: '#ece7d9',
  door: '#e6e0ce',
  dado: 1,
};

/** Metres above and below a floor where the visitor sees that storey from the other rooms. */
const SOCIETY_SIGHT = 2;

/**
 * Does the visitor see this storey? From outside and from the hall with the stairs both, and otherwise their own.
 *
 * @param {Object} house - the storey
 */
function isSocietyFloorShown({ look }) {
  const [x, y, base, angle] = SOCIETY_PLACE;
  const [dx, dy] = [state.x - x, state.y - y];
  const X = dx * Math.cos(angle) + dy * Math.sin(angle);
  const Z = dx * Math.sin(angle) - dy * Math.cos(angle);
  const { south, north, west, east } = SOCIETY_BODY;
  const isIn = X > south && X < north && Z > west && Z < east;
  const isInHall = X > SOCIETY_CROSS.south && X < SOCIETY_CROSS.north && Z > -0.6;
  if (state.flying || !isIn || isInHall) return true;
  return Math.abs(state.eyeHeight - 1.7 - base - look.floor) < SOCIETY_SIGHT;
}

/**
 * Builds the house with its rooms.
 */
export function buildNavySociety() {
  if (!isStanding('KARLJOHANSVERN-082')) return;
  const looks = societyLooks();
  const clear = clearGlass(0.5);
  const storeys = SOCIETY_STOREYS.map(({ floor, room }, number) => {
    const look = {
      ...SOCIETY_COLOURS,
      wall: looks.boards,
      frame: looks.white,
      clear,
      floor,
      height: floor + room,
    };
    const house = createOpenHouse('sjomilitaere-samfund', SOCIETY_PLACE, look, () => true);
    house.isShown = () => isSocietyFloorShown(house);
    house.walls(
      SOCIETY_WALLS[number].map((wall) => ({
        ...wall,
        openings: wall.openings?.map((opening) => ({ ...opening, look: { columns: 1, crossBars: 0 } })),
      })),
    );
    return house;
  });
  const [ground, upper] = storeys;
  const { south, north, west, east } = SOCIETY_BODY;
  const cross = SOCIETY_CROSS;
  ground.floor(south, north, west, east, 0);
  ground.floor(cross.south, cross.north, cross.west, cross.east, 0);
  for (const [X0, X1, Z0, Z1] of SOCIETY_UPPER_FLOORS) upper.floor(X0, X1, Z0, Z1, SOCIETY_STOREYS[1].floor);
  upper.floor(-4.8, 5.75, -11.8, cross.west, SOCIETY_STOREYS[1].floor);
  buildSocietyRoof(ground.outer, looks);
  dressSociety(storeys, SOCIETY_WALLS, looks);
  buildSocietyStairs(storeys);
  furnishSocietyGround(ground, SOCIETY_WALLS[0]);
  furnishSocietyUpstairs(upper, SOCIETY_WALLS[1]);
  for (const house of storeys) house.finish();
}
