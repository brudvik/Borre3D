/**
 * @file The visitor on the cutter to Bastøy: on board from the quay, around on the deck, and on land again.
 */
import { byId } from '../core/helpers.js';
import { state } from '../core/state.js';
import { announce } from '../hud/announce.js';
import { stepInside } from '../visitor/cabin-walk.js';
import { boardVehicle } from '../visitor/passenger.js';
import { CUTTER, isFreeOnCutter } from './school-cutter-model.js';
import { CUTTER_BERTHS, cutter, cutterWay, isOnCutter } from './school-cutter.js';
import { fromCraft, onCraft } from './small-craft.js';

/** How much faster the time goes when the visitor hurries. */
const CUTTER_HURRY = 10;

/** The part of the side where one steps on board, and how near the side: metres along her, and across. */
const GUNWALE = { from: -0.7, to: 2.4, reach: 0.55, inside: 0.98 };

/** The visitor was last told this. */
let cutterNotice = '';

/**
 * Tells the visitor something once.
 *
 * @param {string} text - the message
 */
function tellOnce(text) {
  if (text == cutterNotice) return;
  cutterNotice = text;
  announce(text, 9);
}

/**
 * Lets the visitor on board, when the next step leads over the edge of the quay.
 *
 * @param {number} x - where the step leads, metres east
 * @param {number} y - where the step leads, metres north
 * @param {number} feet - height of the feet above the sea level of the map
 * @returns {boolean} true when the visitor is now on the cutter
 */
export function boardCutter(x, y, feet) {
  const { craft, isSailing, side } = cutter;
  if (!craft || isSailing || Math.hypot(x - craft.x, y - craft.y) > 7) return false;
  if (Math.abs(feet - CUTTER_BERTHS[side].high) > 0.7) return false;
  const [along, across] = onCraft(craft, x, y);
  const near = CUTTER.shape.beam / 2 + GUNWALE.reach;
  if (Math.abs(across) > near || along < GUNWALE.from - 0.6 || along > GUNWALE.to + 0.8) return false;
  const place = {
    along: Math.max(GUNWALE.from, Math.min(0.5, along)),
    across: Math.sign(across) * GUNWALE.inside,
  };
  boardVehicle({ vehicle: craft, ...place, walk: walkOnCutter });
  const goal = CUTTER_BERTHS[1 - side].name;
  cutterNotice = '';
  tellOnce(`Du er om bord i skøyta til ${goal}. Hun går om et øyeblikk.`);
  return true;
}

/**
 * Goes on land when the step leads over the side towards the quay.
 *
 * @param {Object} place - where the visitor is
 * @param {number} along - where the step leads
 * @param {number} across - where the step leads
 * @returns {boolean} true when the visitor is on land
 */
function climbAshore(place, along, across) {
  const { craft, isSailing, side } = cutter;
  const { at, out, high } = CUTTER_BERTHS[side];
  const isOut = Math.abs(across) > Math.abs(place.across) && !isFreeOnCutter(along, across);
  if (isSailing || !isOut || along < GUNWALE.from - 0.5 || along > GUNWALE.to) return false;
  const inwards = [-Math.sin(out), Math.cos(out)];
  const [x, y] = fromCraft(craft, along, Math.sign(across) * (CUTTER.shape.beam / 2 + 0.95));
  if ((x - at[0]) * inwards[0] + (y - at[1]) * inwards[1] < 0.5) return false;
  Object.assign(state, { x, y, passenger: null, feet: high, stepDown: state.eyeHeight });
  cutterNotice = '';
  return true;
}

/**
 * Moves the visitor on the cutter for one frame.
 *
 * @param {Object} place - where the visitor is
 * @param {{forward: number, sideways: number}} input - from the keys or the joystick
 * @param {number} dt - time step in seconds
 * @returns {{height: number}} height of the eyes above the water
 */
function walkOnCutter(place, input, dt) {
  const [along, across] = stepInside(input, state.yaw, cutter.craft.angle, dt);
  if (along || across) {
    const [a, b] = [place.along + along, place.across + across];
    if (climbAshore(place, a, b)) return { height: 0 };
    if (isFreeOnCutter(a, b)) Object.assign(place, { along: a, across: b });
    else if (isFreeOnCutter(a, place.across)) place.along = a;
    else if (isFreeOnCutter(place.along, b)) place.across = b;
  }
  return { height: CUTTER.floor + 1.7 };
}

/**
 * Tells about the crossing, and shows the button that makes the time go faster.
 */
export function updateCutterRide() {
  if (!isOnCutter()) {
    if (!cutter.isSailing) cutter.rate = 1;
    return;
  }
  const { isSailing, sailed, side, waited } = cutter;
  const left = isSailing ? cutterWay() - sailed : 0;
  const canHurry = isSailing && sailed > 60 && left > 160;
  if (!canHurry) cutter.rate = 1;
  const button = byId('ferry-hurry');
  button.hidden = !canHurry;
  button.setAttribute('aria-pressed', cutter.rate > 1);
  if (isSailing && left < 150) tellOnce(`Vi legger snart til: ${CUTTER_BERTHS[1 - side].name}.`);
  else if (isSailing && sailed > 60) tellOnce(`Skøyta er på vei til ${CUTTER_BERTHS[1 - side].name}.`);
  else if (!isSailing && waited < 0) tellOnce(`${CUTTER_BERTHS[side].name}. Du kan klatre opp på brygga.`);
}

/**
 * Connects the button.
 */
export function initCutterRide() {
  byId('ferry-hurry').addEventListener('click', () => {
    if (isOnCutter()) cutter.rate = cutter.rate > 1 ? 1 : CUTTER_HURRY;
  });
}
