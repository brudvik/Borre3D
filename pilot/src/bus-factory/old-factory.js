/**
 * @file The old halls of Vestfold Bil & Karosseri on Tveiten, HORTEN-324, where one can walk in through a gate in each.
 *
 * The office towards the road and the workshop behind it are ordinary houses from the file, and are not open.
 */
import { createBuilder } from '../core/builder.js';
import { clearGlass } from '../core/clear-glass.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { TOWN } from '../houses/town-records.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { frameHall } from './hall-frame.js';
import { HALL_COLOURS, isShift } from './new-hall.js';
import { LONG_HALL, REPAIR_HALL, WORKSHOP_SKYLIGHTS } from './old-factory-plan.js';
import { glazeWorkshop, raiseOldHall } from './old-factory-shell.js';
import { furnishLongHall, furnishRepairHall } from './old-factory-work.js';

/** Where frames and scrap lay in the yard: the middle, direction, and half the length and width. */
const FRAME_HEAP = { at: [487.6, 1868.2], angle: -0.36, half: [7.6, 3.1] };

/**
 * The inside of the outer walls, with holes for gates and windows.
 *
 * @param {Object} plan - LONG_HALL or REPAIR_HALL
 */
function oldHallWalls({ long, wide, gate, gates, west, north, front }) {
  const windows = (row) => (row?.places ?? []).map((at) => ({ at, ...row, kind: 'pane' }));
  const holes = gates.map(({ at, isOpen }) => ({
    ...{ at, width: gate.width, y0: 0, y1: gate.height, kind: isOpen ? 'gap' : 'pane' },
  }));
  return [
    { side: 'g', at: long - 0.11, from: -wide, to: wide, out: 1, openings: [...holes, ...windows(front)] },
    { side: 'g', at: -long + 0.11, from: -wide, to: wide, out: -1, openings: windows(west) },
    { side: 'l', at: -wide + 0.11, from: -long, to: long, out: -1, openings: windows(north) },
    { side: 'l', at: wide - 0.11, from: -long, to: long, out: 1 },
  ];
}

/**
 * Builds one of the halls, with what is in it.
 *
 * @param {Object[]} buildings - from the file
 * @param {Object} plan - LONG_HALL or REPAIR_HALL
 * @param {function(Object): void} furnish - puts the things in it
 */
function openOldHall(buildings, plan, furnish) {
  const { box, base } = buildings[plan.building];
  const settings = {
    ...HALL_COLOURS,
    clear: clearGlass(0.5),
    hasOwnFront: true,
    dado: 1.5,
    height: plan.ceiling,
  };
  const name = `HORTEN-324-${plan.building}`;
  const house = createOpenHouse(name, [box[0], box[1], base, box[2]], settings, isShift);
  house.look.concrete = house.paint('#8f897c', { kind: 5, roughness: 0.8 });
  house.walls(oldHallWalls(plan));
  raiseOldHall(house, plan, plan == LONG_HALL);
  frameHall(house, plan);
  furnish(house);
  house.finish();
}

/**
 * The heap of frames, bars and sheets that is seen in the aerial photo of 1964 between the workshop and the garages.
 */
function heapFrames() {
  const { at, angle, half } = FRAME_HEAP;
  const random = createRandom(324);
  const build = createBuilder(...at, groundHeight(...at), angle);
  const metals = ['#b9bfc0', '#8e979a', '#a8a596', '#7a6a5c'].map((c) =>
    paint(c, { metalness: 0.3, roughness: 0.55 }),
  );
  const between = (reach) => (random() * 2 - 1) * reach;
  for (let i = 0; i < 240; i++) {
    const [X, Z] = [between(half[0]), between(half[1])];
    const high = 0.75 * (1 - (Z / half[1]) ** 2 * 0.6) * random();
    const isSheet = i % 7 == 0;
    build.box(
      isSheet ? 1.1 + random() : 1.6 + random() * 2.4,
      isSheet ? 0.012 : 0.05,
      isSheet ? 0.7 : 0.05,
      metals[Math.floor(random() * metals.length)],
      X,
      high + 0.05,
      Z,
      between(0.2),
      Math.PI / 2 + between(0.7),
      between(0.2),
    );
  }
  build.obstruct(0, 0, half[0] - 0.4, half[1] - 0.2);
  build.finish();
}

/**
 * Opens the old halls, if they stood on the day that the model shows.
 */
export function openOldFactory() {
  if (!isStanding('HORTEN-324')) return;
  const { buildings } = TOWN.find(({ id }) => id == 'HORTEN-324');
  openOldHall(buildings, LONG_HALL, furnishLongHall);
  openOldHall(buildings, REPAIR_HALL, furnishRepairHall);
  const [x, y, angle, , , eaves] = buildings[1].box;
  const roof = createBuilder(x, y, buildings[1].base + eaves, angle);
  glazeWorkshop(roof, WORKSHOP_SKYLIGHTS);
  roof.finish();
  heapFrames();
}
