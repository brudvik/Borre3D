/**
 * @file The administration building of the school on Bastøy, BASTOY-001, by the architect Christian Fürst. It opened in
 * 1900. The kitchen and the dining hall were on the ground floor, and the visitor can enter the hall by the south door.
 *
 * The outside follows Widerøe's photos of 1947, 1951, 1965 and 1970, the laser scan, and the photos in Statsbygg's
 * protection plan. The hall follows a photo in the same plan. Where it was in the house, and its furniture, is assumed.
 */
import { clearGlass } from '../core/clear-glass.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { addFloor } from '../core/storeys.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { BROWN_STONE } from './administration-dress.js';
import {
  DINING_HALL,
  PLINTH_HEIGHT,
  SOUTH_BAY,
  STAIR_DOOR,
  WINDOW_PLACES,
  WINDOW_ROWS,
  administrationPlace,
} from './administration-plan.js';
import { coverAdministration } from './administration-roofs.js';
import { furnishDiningHall } from './administration-rooms.js';
import { raiseAdministration } from './administration-walls.js';

/** How far the stairs reach from the south door, and half their width. */
const DOOR_STAIRS = { reach: 2.3, half: 0.8 };

/** The walls of the dining hall and of the small lobby at the south door. */
function hallWalls() {
  const { x0, x1, z0, z1 } = DINING_HALL;
  const [y0, y1] = WINDOW_ROWS.ground;
  const { u, width, top } = STAIR_DOOR;
  const inside = { y0: 0, y1: 2.1, kind: 'door' };
  return [
    {
      ...{ side: 'g', at: x0, from: z0, to: z1, out: -1 },
      openings: WINDOW_PLACES.main.map((at) => ({ at, width: 1.2, y0, y1, kind: 'pane' })),
    },
    { side: 'l', at: z0, from: x0, to: x1, openings: [{ ...inside, at: -2, width: 1, kind: 'shut' }] },
    {
      ...{ side: 'g', at: x1, from: z0, to: z1 },
      openings: [
        { ...inside, at: 1.2, width: 0.95, kind: 'shut' },
        { at: 6, width: 2.6, y0: 1.05, y1: 2.15, kind: 'pane' },
      ],
    },
    { side: 'l', at: z1, from: x0, to: SOUTH_BAY.x1 - 0.1, openings: [{ ...inside, at: u, width: 1.3 }] },
    {
      ...{ side: 'l', at: SOUTH_BAY.z - 0.13, from: SOUTH_BAY.x0, to: SOUTH_BAY.x1 - 0.1, out: 1 },
      openings: [{ at: u, width, y0: 0, y1: top, kind: 'door', colour: '#5b3a2a' }],
    },
    { side: 'g', at: SOUTH_BAY.x0 + 0.4, from: z1, to: SOUTH_BAY.z - 0.1 },
    { side: 'g', at: SOUTH_BAY.x1 - 0.13, from: z1, to: SOUTH_BAY.z - 0.1, out: 1 },
  ];
}

/**
 * The stairs up to the south door, with a wall of plaster on both sides.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildDoorStairs({ outer, toGround, base }) {
  const { reach, half } = DOOR_STAIRS;
  const { z } = SOUTH_BAY;
  const { u } = STAIR_DOOR;
  const count = 7;
  for (let i = 0; i < count; i++) {
    const top = -(i * PLINTH_HEIGHT) / count;
    outer.box(2 * half, 0.6, reach / count, BROWN_STONE, u, top - 0.62, z + (reach * (i + 0.5)) / count);
  }
  const rail = paint('#4a4f4c', { metalness: 0.4 });
  for (const e of [-1, 1]) {
    outer.obstruct(u + e * (half + 0.12), z + reach / 2, 0.12, reach / 2);
    const turn = Math.atan2(PLINTH_HEIGHT, reach);
    const run = Math.hypot(PLINTH_HEIGHT, reach);
    const X = u + e * half;
    outer.box(0.14, 0.7, run, BROWN_STONE, X + e * 0.06, -PLINTH_HEIGHT / 2 - 0.55, z + reach / 2, turn);
    outer.box(0.045, 0.045, run, rail, X, -PLINTH_HEIGHT / 2 + 0.9, z + reach / 2, turn);
    for (const part of [0.05, 0.5, 0.95])
      outer.box(0.04, 0.95, 0.04, rail, X, -PLINTH_HEIGHT * part - 0.02, z + reach * part);
  }
  const [at, angle] = [toGround(u, z + reach / 2), 0];
  addFloor({ at, angle, half: [half, reach / 2], heights: [base, base - PLINTH_HEIGHT], along: 'z' });
}

/**
 * Builds the house with its dining hall.
 */
export function buildAdministration() {
  if (!isStanding('BASTOY-001')) return;
  const place = administrationPlace();
  const house = createOpenHouse(
    'bastoy-spisesal',
    place,
    {
      ...{ hasOwnFront: true, frame: paint('#6d2a24'), clear: clearGlass(0.4), height: DINING_HALL.height },
      ...{ panel: '#d9b9a0', paint: '#b9b8ab', trim: '#8f8b7e', door: '#6b4630', dado: 2.3 },
    },
    () => true,
  );
  raiseAdministration(house.outer, house.look.glass);
  coverAdministration(house.outer);
  house.walls(hallWalls());
  const { x0, x1, z0, z1 } = DINING_HALL;
  house.floor(x0, x1, z0, z1);
  house.floor(SOUTH_BAY.x0 + 0.4, SOUTH_BAY.x1, z1, SOUTH_BAY.z);
  buildDoorStairs(house);
  furnishDiningHall(house);
  house.finish();
}
