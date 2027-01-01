/**
 * @file Ekserserhuset, the drill hall of the navy from 1862, which the visitor can enter. The sources are in
 * `docs/SOURCES-KARLJOHANSVERN.md`.
 */
import { groundHeight } from '../../core/terrain.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { DRILL_HALL, HALL_SHELL, bayMiddles, drillHallLooks } from './drill-hall-plan.js';
import { buildDrillHallRooms } from './drill-hall-rooms.js';
import { buildDrillHallWalls } from './drill-hall-walls.js';
import { buildGymWing } from './gym-wing.js';

/**
 * Builds the drill hall, and the white wing north of it.
 */
export function buildDrillHall() {
  const {
    at: [x, y],
    angle,
  } = DRILL_HALL;
  const settings = { door: '#e6e3d8', trim: '#6b5a40', dado: 1.2, height: HALL_SHELL.eaves, floor: 0 };
  // the floor lies above the highest ground under the house
  const level =
    Math.max(...bayMiddles().flatMap((X) => [-8, 0, 8].map((Z) => groundHeight(x + X, y - Z)))) + 0.06;
  const house = createOpenHouse('ekserserhuset', [x, y, level, angle], settings, () => true);
  const looks = { ...drillHallLooks(), clear: house.look.glass };
  buildDrillHallWalls(house.outer, looks);
  buildDrillHallRooms(house, looks);
  house.finish();
  buildGymWing();
}
