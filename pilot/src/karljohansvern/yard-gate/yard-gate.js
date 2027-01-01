/**
 * @file Verftsporten, the gatehouse of the naval yard, with a gateway and a guardroom that the visitor can enter.
 *
 * What is drawn is from a photo by Jensens from 2008 (Commons, public domain), the aerial photo from 1964, Widerøe
 * 176046 from 1967, and the laser heights. The front towards the yard is assumed to be like the one towards the street.
 */
import { createBuilder } from '../../core/builder.js';
import { groundHeight } from '../../core/terrain.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { buildGateMiddle } from './yard-gate-middle.js';
import { GUARD_ROOMS, YARD_GATE, gateLooks } from './yard-gate-plan.js';
import { buildYardGateRooms } from './yard-gate-rooms.js';
import { buildGateWings } from './yard-gate-wings.js';

/** The brick wall around the yard, south of the gate: its ends, and how high it is. */
const NAVY_YARD_WALL = { from: [2090.9, 4849], to: [2089.6, 4811.5], high: 2.5 };

/**
 * The wall around the yard, which stood opposite the church.
 *
 * @param {Object} looks - from gateLooks
 */
function buildYardBoundary(looks) {
  const { from, to, high } = NAVY_YARD_WALL;
  const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const build = createBuilder(x, y, groundHeight(x, y), Math.atan2(from[1] - to[1], from[0] - to[0]));
  build.box(long, high + 0.6, 0.38, looks.brick, 0, -0.6, 0);
  build.box(long + 0.1, 0.1, 0.52, looks.ring, 0, high, 0);
  for (let u = -long / 2 + 0.25; u <= long / 2; u += (long - 0.5) / 9) {
    build.box(0.5, high + 0.65, 0.5, looks.brick, u, -0.6, 0);
    build.box(0.62, 0.12, 0.62, looks.sill, u, high + 0.05, 0);
  }
  build.obstruct(0, 0, long / 2, 0.25, -1, high);
  build.finish();
}

/**
 * Builds the gatehouse and the wall beside it.
 */
export function buildYardGate() {
  const [x, y] = YARD_GATE.at;
  const settings = {
    panel: '#8f9a86',
    paint: '#d9d2bd',
    trim: '#6b6d5d',
    door: '#6d705f',
    frame: '#eeeee8',
    dado: 1.25,
    height: GUARD_ROOMS.height,
    floor: 0.1,
  };
  const house = createOpenHouse(
    'verftsporten',
    [x, y, groundHeight(x, y), YARD_GATE.angle],
    settings,
    () => true,
  );
  const looks = { ...gateLooks(), clear: house.look.glass };
  buildGateMiddle(house.outer, looks);
  buildGateWings(house.outer, looks);
  buildYardGateRooms(house, looks);
  buildYardBoundary(looks);
  house.finish();
}
