/**
 * @file The new hall of Vestfold Bil & Karosseri on the other side of the back street, HORTEN-375, where one
 * can walk in through two open gates.
 *
 * That the hall stood on 18 May 1964 is seen in the aerial photo. Which work was done in it is not known. The
 * order here follows the traces outside: profiles and sheets by the gable in the south, smoke from two forges
 * in the roof there, and lorries and finished cars by the gates in the north.
 */
import { clearGlass } from '../core/clear-glass.js';
import { norwegianTime } from '../core/norwegian-time.js';
import { isStanding } from '../core/period.js';
import { TOWN } from '../houses/town-records.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { frameHall } from './hall-frame.js';
import { furnishNewHall } from './new-hall-work.js';
import { HALL_COLUMNS, HALL_ROOMS, HALL_SKYLIGHTS, NEW_HALL, newHallWalls } from './new-hall-plan.js';
import { raiseNewHall } from './new-hall-shell.js';

/** Colours inside. That the walls were painted like this is assumed. */
export const HALL_COLOURS = { panel: '#7d8f88', paint: '#d5d3c6', trim: '#b9b6a8', door: '#6f8078' };

/** When people were at work, in hours after midnight. The lamps are lit then, if it is dark. */
const SHIFT = { from: 7, to: 16 };

/**
 * Are there people at work? The gates always stand open for the visitor.
 */
export function isShift() {
  const hour = norwegianTime() / 3600;
  return hour >= SHIFT.from && hour < SHIFT.to;
}

/**
 * Builds the hall, if it stood on the day that the model shows.
 */
export function buildNewHall() {
  if (!isStanding('HORTEN-375')) return;
  const { box, base } = TOWN.find(({ id }) => id == 'HORTEN-375').buildings[0];
  const [x, y, angle] = box;
  const clear = clearGlass(0.5);
  const settings = {
    ...HALL_COLOURS,
    clear,
    hasOwnFront: true,
    dado: 1.5,
    height: NEW_HALL.ceiling,
  };
  const house = createOpenHouse('HORTEN-375', [x, y, base, angle], settings, isShift);
  house.look.concrete = house.paint('#958f82', { kind: 5, roughness: 0.8 });
  house.walls(newHallWalls());
  raiseNewHall(house.outer, clear.material);
  frameHall(house, {
    ...NEW_HALL,
    skylights: HALL_SKYLIGHTS,
    columns: HALL_COLUMNS,
    columnRow: -0.4,
    lampRows: [-11.6, -3.6, 3.6, 7],
    isClosed: (X, Z) => X > HALL_ROOMS.from - 1 && X < HALL_ROOMS.to + 1 && Z < HALL_ROOMS.deep,
    hoists: [-18, NEW_HALL.joint + 9],
    railAt: 1.6,
  });
  furnishNewHall(house);
  house.finish();
}
