/**
 * @file The motor boat at Steinbrygga: where she lies, how she moves, and where there is water enough for her.
 */
import { isFree } from '../visitor/collision.js';
import { state } from '../core/state.js';
import { floorAt } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { deckUnder } from '../ferry/ship-places.js';
import { AFLOAT } from '../landmarks/harbour-berths.js';
import { MOORED } from '../park/pier-boats.js';
import { buildSnekke } from './motor-boat-model.js';
import { fromCraft, showCraft } from './small-craft.js';

/** Her berth on the inside of the outer arm, with the stem towards the opening of the harbour. */
const SNEKKE_BERTH = { x: 696.5, y: -577.2, angle: 0.5604 };

/** Metres per second at full speed, and astern. About fifteen knots, which is faster than such a boat could do. */
const SNEKKE_SPEED = { ahead: 8, astern: -2 };

/** How much faster it goes when the visitor hurries. */
const SNEKKE_HURRY = 3.5;

/** She needs this height of the bottom, or less. The surface is at .35. */
const KEEL_CLEARANCE = 0;

/** She lies again at Steinbrygga when nobody has been this near for a moment, in metres. */
const LEFT_BEHIND = 900;

/** Points of the hull that must have water: metres along and across. */
const HULL_POINTS = [
  [2.75, 0],
  [-2.75, 0],
  [1.7, 0.75],
  [1.7, -0.75],
  [0, 1],
  [0, -1],
  [-1.7, 0.75],
  [-1.7, -0.75],
];

/** The boat, and what the visitor does with her: `throttle` and `rudder` from -1 to 1, and `isHurrying`. */
export const motorBoat = { craft: null, throttle: 0, rudder: 0, isHurrying: false, hits: 0 };

/**
 * Is there another boat at a point?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function isBoatAt(x, y) {
  return [MOORED, AFLOAT].some((boats) =>
    boats.some(([east, north, degrees, long]) => {
      const [dx, dy, turn] = [x - east, y - north, (degrees * Math.PI) / 180];
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) return false;
      const along = Math.abs(dx * Math.cos(turn) + dy * Math.sin(turn));
      return along < long / 2 && Math.abs(dy * Math.cos(turn) - dx * Math.sin(turn)) < long * 0.18;
    }),
  );
}

/**
 * Can she lie here?
 *
 * @param {Object} place - x, y and angle
 */
function canFloat(place) {
  return HULL_POINTS.every(([along, across]) => {
    const [x, y] = fromCraft(place, along, across);
    const isDeep = groundHeight(x, y) < KEEL_CLEARANCE && floorAt(x, y, 2.4) === null;
    return isDeep && isFree(x, y, 1) && !isBoatAt(x, y) && !deckUnder(x, y, 3);
  });
}

/**
 * Puts her in the water.
 */
export function launchMotorBoat() {
  motorBoat.craft = Object.assign(buildSnekke(), SNEKKE_BERTH);
}

/**
 * Is the visitor on board?
 */
export function isInMotorBoat() {
  return motorBoat.craft != null && state.passenger?.vehicle == motorBoat.craft;
}

/**
 * Moves her for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateMotorBoat(dt) {
  const { craft } = motorBoat;
  if (!craft) return;
  if (!isInMotorBoat()) {
    Object.assign(motorBoat, { throttle: 0, rudder: 0, isHurrying: false });
    const away = Math.hypot(craft.x - state.x, craft.y - state.y);
    if (away > LEFT_BEHIND) Object.assign(craft, SNEKKE_BERTH, { speed: 0 });
  }
  const { throttle, rudder, isHurrying } = motorBoat;
  const rate = isHurrying ? SNEKKE_HURRY : 1;
  const goal = throttle > 0 ? throttle * SNEKKE_SPEED.ahead * rate : -throttle * SNEKKE_SPEED.astern;
  craft.speed += (goal - craft.speed) * (1 - Math.exp(-dt * (throttle ? 0.75 : 0.4)));
  if (!throttle && Math.abs(craft.speed) < 0.05) craft.speed = 0;
  if (craft.speed) {
    const { speed } = craft;
    // the rudder bites when the water runs past it, and less when she runs fast
    const bite = speed / (1.6 + Math.abs(speed)) / Math.max(1, Math.abs(speed) / 9);
    const next = { angle: craft.angle - rudder * 0.75 * bite * dt };
    next.x = craft.x + Math.cos(next.angle) * speed * dt;
    next.y = craft.y + Math.sin(next.angle) * speed * dt;
    if (canFloat(next)) Object.assign(craft, next);
    else {
      if (Math.abs(speed) > 0.6) motorBoat.hits++;
      craft.speed = Math.abs(speed) > 0.6 ? Math.max(-0.5, Math.min(0.5, -speed * 0.12)) : 0;
      if (!canFloat({ ...craft, ...stepBack(craft, dt) })) craft.speed = 0;
    }
  }
  showCraft(craft, dt, [state.x, state.y], SNEKKE_SPEED.ahead);
}

/**
 * Where she is after a short moment, when she goes on as now.
 *
 * @param {Object} craft - x, y, angle and speed
 * @param {number} dt - time step in seconds
 */
function stepBack({ x, y, angle, speed }, dt) {
  return { x: x + Math.cos(angle) * speed * dt, y: y + Math.sin(angle) * speed * dt };
}
