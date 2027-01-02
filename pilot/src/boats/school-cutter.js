/**
 * @file Moves the cutter of the school on Bastøy between the island and Horten.
 *
 * She lies on the side of the fjord where the visitor is, and leaves a little after the visitor has come on board. Her
 * timetable, her place in Horten and her way over the fjord are assumed: no source has been found.
 */
import { state } from '../core/state.js';
import { placeOnLine, softLine } from '../ferry/ferry-route.js';
import { buildSchoolCutter } from './school-cutter-model.js';
import { showCraft } from './small-craft.js';

/** The berths: name, middle of the boat, the way straight out from it in radians, and the height of the
 * quay, which is on the left seen along the way out. */
export const CUTTER_BERTHS = [
  { name: 'Horten', at: [1936.75, 3339.25], out: 0.942, high: 1.95 },
  { name: 'Bastøy', at: [3378.25, 227.2], out: 1.699, high: 1.99 },
];

/** Where she turns on the way from Horten, in metres east and north. */
const CUTTER_MARKS = [
  [1953.5, 3350.5],
  [1969, 3344],
  [2001, 3318],
  [2046, 3280],
  [2110, 3190],
  [2560, 2150],
  [3080, 960],
  [3300, 350],
  [3345, 284],
  [3371, 266],
];

/** Metres straight out from the berth before she turns, and the part of the way where she swings around. */
const LEAVING = { straight: 11, swing: [9, 30] };

/** Her speed in metres per second, how fast she gains and loses it, and her speed when she swings around. */
export const CUTTER_PACE = { full: 4.4, gain: 0.35, lose: 0.22, swing: 1.3 };

/** Seconds she waits with the visitor on board: before she leaves, and longer when she has just come. */
const CUTTER_WAIT = { before: 9, after: 32 };

/** She is moved to the other side when the visitor is farther away than this, in metres. */
const OUT_OF_SIGHT = 900;

/** The cutter: the craft, the side she lies on or left, metres sailed, seconds waited, and how fast the time goes. */
export const cutter = { craft: null, side: 1, isSailing: false, sailed: 0, waited: 0, rate: 1 };

/** The way from Horten to the island. */
let cutterRoute = null;

/** Builds the cutter by the quay on the island. */
export function launchSchoolCutter() {
  cutter.craft = buildSchoolCutter();
  const ends = CUTTER_BERTHS.map(({ at, out }) => {
    const step = (metres) => [at[0] + Math.cos(out) * metres, at[1] + Math.sin(out) * metres];
    return [at, step(LEAVING.straight / 2), step(LEAVING.straight)];
  });
  cutterRoute = softLine([...ends[0], ...CUTTER_MARKS, ...ends[1].reverse()], 2);
  updateSchoolCutter(0);
}

/** Is the visitor on board? */
export const isOnCutter = () => !!state.passenger && state.passenger.vehicle == cutter.craft;

/** How long the way is, in metres. */
export const cutterWay = () => cutterRoute.length;

/**
 * Places her on the way, with the stem ahead. She backs out from the quay, and then swings around.
 *
 * @param {number} sailed - metres from the quay she left
 */
function placeCutter(sailed) {
  const { craft, side } = cutter;
  const { length } = cutterRoute;
  const at = (metres) => placeOnLine(cutterRoute, side ? length - metres : metres);
  const [[ax, ay], [bx, by]] = [at(sailed - 0.8), at(sailed + 0.8)];
  const course = Math.atan2(by - ay, bx - ax);
  const [from, to] = LEAVING.swing;
  const t = Math.max(0, Math.min(1, (sailed - from) / (to - from)));
  const swing = Math.PI * (1 - t * t * (3 - 2 * t));
  [craft.x, craft.y] = at(sailed);
  craft.angle = course + swing;
}

/** Lets her lie by the quay on her side. */
function moorCutter() {
  const { at, out } = CUTTER_BERTHS[cutter.side];
  const { craft } = cutter;
  [craft.x, craft.y] = at;
  // she came in with the stem ahead
  craft.angle = out + Math.PI;
  craft.speed = 0;
}

/**
 * Moves her one step on the way.
 *
 * @param {number} dt - time step in seconds
 */
function sailCutter(dt) {
  const { craft } = cutter;
  const { full, gain, lose, swing } = CUTTER_PACE;
  const left = cutterRoute.length - cutter.sailed;
  if (left < 0.05) {
    Object.assign(cutter, {
      isSailing: false,
      side: 1 - cutter.side,
      waited: -CUTTER_WAIT.after,
      rate: 1,
      sailed: 0,
    });
    moorCutter();
    return;
  }
  const limit = cutter.sailed < LEAVING.swing[1] ? swing : full;
  const wanted = Math.min(limit, Math.sqrt(2 * lose * left) + 0.05);
  const pace = Math.abs(craft.speed);
  const speed = Math.max(wanted, pace - 2 * lose * dt * cutter.rate);
  craft.speed = Math.min(speed, pace + gain * dt * cutter.rate);
  cutter.sailed += Math.min(left, craft.speed * dt * cutter.rate);
  placeCutter(cutter.sailed);
}

/**
 * Follows the cutter for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateSchoolCutter(dt) {
  const { craft } = cutter;
  if (!craft) return;
  const eyes = [state.x, state.y];
  if (cutter.isSailing) sailCutter(dt);
  else {
    const away = CUTTER_BERTHS.map(({ at }) => Math.hypot(at[0] - state.x, at[1] - state.y));
    const isAboard = isOnCutter();
    if (!isAboard && away[cutter.side] > OUT_OF_SIGHT) cutter.side = away[0] < away[1] ? 0 : 1;
    moorCutter();
    cutter.waited = isAboard ? cutter.waited + dt : 0;
    if (cutter.waited > CUTTER_WAIT.before) Object.assign(cutter, { isSailing: true, sailed: 0 });
  }
  showCraft(craft, dt, eyes, CUTTER_PACE.full);
  if (state.photoMode) craft.group.visible = craft.wake.mesh.visible = false;
}
