/**
 * @file The new hall of Vestfold Bil & Karosseri on the other side of the back street, HORTEN-375, where one
 * can walk in through two open gates.
 *
 * That the hall stood on 18 May 1964 is seen in the aerial photo. Which work was done in it is not known. The
 * order here follows the traces outside: profiles and sheets by the gable in the south, smoke from two forges
 * in the roof there, and lorries and finished cars by the gates in the north.
 */
import { clearGlass } from '../core/clear-glass.js';
import { lampGlobe } from '../core/indoor-light.js';
import { norwegianTime } from '../core/norwegian-time.js';
import { isStanding } from '../core/period.js';
import { TOWN } from '../houses/town-records.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { slabWithHoles } from './hall-parts.js';
import { furnishNewHall } from './new-hall-work.js';
import { HALL_COLUMNS, HALL_ROOMS, HALL_SKYLIGHTS, NEW_HALL, newHallWalls } from './new-hall-plan.js';
import { raiseNewHall } from './new-hall-shell.js';

/** Colours inside. That the walls were painted like this is assumed. */
const HALL_COLOURS = { panel: '#7d8f88', paint: '#d5d3c6', trim: '#b9b6a8', door: '#6f8078' };

/** When people were at work, in hours after midnight. The lamps are lit then, if it is dark. */
const SHIFT = { from: 7, to: 16 };

/**
 * Are there people at work? The gates always stand open for the visitor.
 */
function isShift() {
  const hour = norwegianTime() / 3600;
  return hour >= SHIFT.from && hour < SHIFT.to;
}

/**
 * Floor, ceiling, columns, beams and lamps.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildHallFrame(house) {
  const { inner, outer } = house;
  const { long, wide, ceiling, joint, top } = NEW_HALL;
  const concrete = house.look.concrete;
  outer.box(2 * long - 0.1, 0.3, 2 * wide - 0.1, concrete, 0, -0.3, 0);
  house.floor(-long, long, -wide, wide);
  const boards = house.paint('#c9c6b8', { roughness: 0.9 });
  const steel = house.paint('#6d8078', { roughness: 0.6 });
  slabWithHoles(inner, boards, [-long, long, -wide, wide], [ceiling, ceiling + 0.05], HALL_SKYLIGHTS);
  for (const [X, Z, length, width] of HALL_SKYLIGHTS)
    for (const e of [-1, 1]) {
      inner.box(length, top - ceiling + 0.3, 0.05, boards, X, ceiling, Z + e * (width / 2));
      inner.box(0.05, top - ceiling + 0.3, width, boards, X + e * (length / 2), ceiling, Z);
    }
  for (const X of HALL_COLUMNS) {
    inner.box(0.16, 0.36, 2 * wide - 0.4, steel, X, ceiling - 0.36, 0);
    for (const y of [ceiling - 0.38, ceiling - 0.04]) inner.box(0.3, 0.03, 2 * wide - 0.4, steel, X, y, 0);
    inner.box(0.18, ceiling, 0.18, steel, X, 0, -0.4);
    inner.box(0.3, 0.03, 0.3, steel, X, 0, -0.4);
    house.block(X, -0.4, 0.2, 0.2);
  }
  // tubes in pairs under white shades of sheet metal, in four rows
  const shade = house.paint('#dcdad0', { side: 2 });
  for (let X = -33; X < 35; X += 5.05)
    for (const Z of [-11.6, -3.6, 3.6, 7]) {
      if (X > HALL_ROOMS.from - 1 && X < HALL_ROOMS.to + 1 && Z < HALL_ROOMS.deep) continue;
      inner.box(1.6, 0.05, 0.34, shade, X, 4.36, Z);
      for (const e of [-0.08, 0.08]) inner.box(1.5, 0.04, 0.04, lampGlobe(house.name), X, 4.31, Z + e);
      for (const u of [-0.6, 0.6]) inner.box(0.012, ceiling - 4.4, 0.012, steel, X + u, 4.4, Z);
    }
  // a rail along the hall, with a hoist on a chain
  inner.box(2 * long - 1, 0.18, 0.12, house.paint('#b08a3a'), 0, ceiling - 0.62, 1.6);
  for (const X of [-18, joint + 9]) {
    inner.box(0.36, 0.34, 0.3, house.paint('#a34f35'), X, ceiling - 1, 1.6);
    inner.box(0.03, 1.5, 0.03, house.paint('#2c2f2f'), X, ceiling - 2.5, 1.6);
    inner.box(0.12, 0.16, 0.05, house.paint('#2c2f2f'), X, ceiling - 2.65, 1.6);
  }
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
  buildHallFrame(house);
  furnishNewHall(house);
  house.finish();
}
