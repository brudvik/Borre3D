/**
 * @file The visitor in the motor boat from Steinbrygga: on board, at the tiller, and on land wherever one can stand.
 */
import { byId } from '../core/helpers.js';
import { isMobile } from '../core/stage.js';
import { state } from '../core/state.js';
import { floorAt } from '../core/storeys.js';
import { announce } from '../hud/announce.js';
import { canStand, isFree } from '../visitor/collision.js';
import { boardVehicle } from '../visitor/passenger.js';
import { SNEKKE } from './motor-boat-model.js';
import { isInMotorBoat, motorBoat } from './motor-boat.js';
import { fromCraft, onCraft } from './small-craft.js';

/** How near the boat one must be to get in, and how far one can climb to land, in metres. */
const STEP_REACH = { in: 8, out: 8 };

/** She lies still enough to step ashore below this speed, in metres per second. */
const SLOW = 3;

/** Seconds between each look for a place to step ashore. */
const LANDING_CHECK = 0.25;

/** Places that are told of when the boat comes near: x, y, metres, and the message. */
const LANDFALLS = [
  [2776, -2681, 330, 'Østenskjær. Legg til ved svaberget, så kan du gå i land og se på lykta.'],
  [2985, -2330, 260, 'Rødskjær. Her er det langgrunt, men du kan gå i land.'],
  [3380, 60, 420, 'Bastøy. Du kan legge til ved bryggene.'],
];

/** Where one can step ashore now, or null, and the seconds until the next look. */
const landing = { place: null, wait: 0 };

/** The place that was told of last. */
let lastLandfall = null;

/** Seconds since the visitor went ashore. */
let sinceAshore = 99;

/**
 * Finds the nearest place on land or on a quay.
 *
 * @returns {?number[]} metres east and north, and the height of a floor or null on the ground
 */
function findLanding() {
  const { craft } = motorBoat;
  for (let reach = 1.3; reach <= STEP_REACH.out; reach += 0.45)
    for (let i = 0; i < 20; i++) {
      const turn = (i * Math.PI) / 10;
      // around the whole boat, not only around her middle
      const [x, y] = fromCraft(craft, Math.cos(turn) * (reach + 1.6), Math.sin(turn) * reach);
      const floor = floorAt(x, y, 2.5);
      if (floor === null ? canStand(x, y) : isFree(x, y, floor)) return [x, y, floor];
    }
  return null;
}

/**
 * Lets the visitor sit down at the tiller.
 */
function stepIn() {
  const { craft } = motorBoat;
  const { along, across } = SNEKKE.seat;
  state.yaw = craft.angle - Math.PI / 2;
  boardVehicle({ vehicle: craft, along, across, walk: steer, isSteering: true });
  landing.wait = 0;
  announce(
    isMobile
      ? 'Du sitter i snekka. Skyv styrespaken fram for å gi gass, og til siden for å svinge.'
      : 'Du sitter i snekka. W gir gass, S bakker, A og D svinger. Hold Shift for å spole.',
    10,
  );
}

/**
 * Lets the visitor climb ashore.
 */
function stepAshore() {
  const place = findLanding();
  if (!place) return;
  const [x, y, feet] = place;
  Object.assign(state, { x, y, feet, passenger: null, stepDown: state.eyeHeight, walkVelocity: [0, 0] });
  motorBoat.craft.speed = 0;
  sinceAshore = 0;
}

/**
 * Lets the visitor on board, when the next step leads over her side.
 *
 * @param {number} x - where the step leads, metres east
 * @param {number} y - where the step leads, metres north
 * @returns {boolean} true when the visitor is now in the boat
 */
export function boardMotorBoat(x, y) {
  const { craft } = motorBoat;
  if (!craft || sinceAshore < 2 || Math.hypot(x - craft.x, y - craft.y) > 4) return false;
  const [along, across] = onCraft(craft, x, y);
  const [, before] = onCraft(craft, state.x, state.y);
  const isInwards = Math.abs(across) < Math.abs(before) - 0.004;
  const { long, beam } = SNEKKE.shape;
  if (!isInwards || Math.abs(along) > long / 2 - 0.4 || Math.abs(across) > beam / 2 + 1.3) return false;
  stepIn();
  return true;
}

/**
 * Takes the helm for one frame.
 *
 * @param {Object} place - where the visitor sits
 * @param {{forward: number, sideways: number, isFast: boolean}} input - from the keys or the joystick
 * @param {number} dt - time step in seconds
 * @returns {{height: number}} height of the eyes above the water
 */
function steer(place, { forward, sideways, isFast }, dt) {
  const limit = (value) => Math.max(-1, Math.min(1, value));
  motorBoat.throttle = Math.abs(forward) < 0.08 ? 0 : limit(forward);
  motorBoat.rudder += (limit(sideways) - motorBoat.rudder) * (1 - Math.exp(-dt * 4));
  motorBoat.isHurrying = isFast || landing.isHurrying;
  return { height: SNEKKE.floor - SNEKKE.deep + SNEKKE.seat.eyes };
}

/**
 * Tells of the places she comes to.
 */
function tellOfLandfall() {
  const { x, y } = motorBoat.craft;
  const near = LANDFALLS.find(([east, north, reach]) => Math.hypot(x - east, y - north) < reach);
  if (near == lastLandfall) return;
  lastLandfall = near;
  if (near) announce(near[3], 9);
}

/**
 * Shows the buttons for one frame: to get in, to go ashore, and to hurry over the fjord.
 *
 * @param {number} dt - time step in seconds
 */
export function updateMotorBoatRide(dt) {
  const { craft } = motorBoat;
  if (!craft) return;
  sinceAshore += dt;
  const button = byId('boat-step');
  const isAboard = isInMotorBoat();
  landing.wait -= dt;
  if (landing.wait <= 0) {
    landing.wait = LANDING_CHECK;
    landing.place = isAboard && Math.abs(craft.speed) < SLOW ? findLanding() : null;
  }
  const isBeside =
    !state.passenger &&
    !state.flying &&
    !state.orbiting &&
    !state.photoMode &&
    Math.hypot(state.x - craft.x, state.y - craft.y) < STEP_REACH.in;
  button.hidden = !(isAboard ? landing.place : isBeside);
  button.textContent = isAboard ? 'Gå i land' : 'Sett deg i båten';
  if (!isAboard) {
    landing.isHurrying = false;
    lastLandfall = null;
    return;
  }
  tellOfLandfall();
  const hurry = byId('ferry-hurry');
  hurry.hidden = !button.hidden;
  if (hurry.hidden) landing.isHurrying = false;
  hurry.setAttribute('aria-pressed', !!landing.isHurrying);
}

/**
 * Connects the buttons.
 */
export function initMotorBoatRide() {
  byId('boat-step').onclick = () => (isInMotorBoat() ? stepAshore() : stepIn());
  byId('ferry-hurry').addEventListener('click', () => {
    if (isInMotorBoat()) landing.isHurrying = !landing.isHurrying;
  });
}
