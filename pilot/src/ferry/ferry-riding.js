/**
 * @file The visitor on the ferry: on board over the ramp or the stairs, around on all decks, and on land again.
 */
import { byId } from '../core/helpers.js';
import { state } from '../core/state.js';
import { announce } from '../hud/announce.js';
import { stepInside } from '../visitor/cabin-walk.js';
import { boardVehicle } from '../visitor/passenger.js';
import { SEA_LEVEL } from './berths.js';
import { ferry, hitsVehicle, shipOfVisitor } from './ferry.js';
import { clockText } from './ferry-timetable.js';
import { GANGWAY } from './ramp.js';
import { DECKS, HULL_HALF, SHIP_ROOMS } from './ship-plan.js';
import { deckUnder, placeOnShip } from './ship-places.js';
import { isFreeOnShip, shipFooting } from './ship-walk.js';

/** Names of the two sides. */
const SIDES = ['Horten', 'Moss'];

/** The ramp is lifted this long before the ferry leaves, and let down this long after it came, in seconds. */
const RAMP_TIME = { up: 6, down: 5 };

/** How much faster the time goes when the visitor hurries over the fjord. */
const HURRY = 14;

/** Seconds after the departure when one can begin to hurry, and before the arrival when it ends. */
const OPEN_SEA = { from: 25, to: 175 };

/** How fast one walks and runs on board, compared with walking in a coach. */
const DECK_PACE = { walk: 1.9, run: 3.6 };

/** Metres from the middle of the ship where one on the stairs beside her steps on board. */
const BOARDING_LINE = 7.3;

/** How far from the place right below one may land on board, in metres. */
const LANDING_REACH = 6;

/** What the visitor was told last. */
let lastNotice = '';

/**
 * Tells the visitor something about the crossing, once.
 *
 * @param {string} text - the message
 */
function notify(text) {
  if (text == lastNotice) return;
  lastNotice = text;
  announce(text, 8);
}

/**
 * Can one walk between the quay and the ship?
 *
 * @param {Object} status - from shipAt
 */
function isAtQuay({ isSailing, since, until, crossing }) {
  return !isSailing && until > RAMP_TIME.up && since > crossing + RAMP_TIME.down;
}

/**
 * Where the stairs on the quay reach the ship, in metres from her middle towards the bridge.
 *
 * @param {Object} ship - from buildShip
 * @param {number} berth - 0 or 1
 */
function gangwayAlong({ scale }, berth) {
  return (HULL_HALF.length * scale[0] - GANGWAY.out) * (berth ? -1 : 1);
}

/**
 * Puts the visitor on a ferry.
 *
 * @param {number} number - number of the ship
 * @param {number} along - metres from her middle towards the bridge
 * @param {number} across - metres to the right
 * @param {number} feet - height of the deck above the water
 */
function standOnFerry(number, along, across, feet) {
  boardVehicle({ vehicle: ferry.ships[number], number, along, across, feet, walk: walkOnFerry });
}

/**
 * Lets the visitor on board, when the next step leads there.
 *
 * @param {number} x - where the step leads, metres east
 * @param {number} y - where the step leads, metres north
 * @param {number} feet - height of the feet above the sea level of the map
 * @returns {boolean} true when the visitor is now on the ferry
 */
export function boardFerry(x, y, feet) {
  for (const [number, ship] of ferry.ships.entries()) {
    const status = ferry.status[number];
    if (!isAtQuay(status)) continue;
    const [along, across] = placeOnShip(ship, x, y);
    const height = feet - SEA_LEVEL;
    const beam = HULL_HALF.beam * ship.scale[1];
    const byRamp =
      Math.abs(height - DECKS.car) < 0.6 &&
      Math.abs(along) < HULL_HALF.length * ship.scale[0] - 0.05 &&
      Math.abs(across) < 2.6;
    const byStairs =
      Math.abs(height - DECKS.passengers) < 0.6 &&
      Math.abs(along - gangwayAlong(ship, status.berth)) < GANGWAY.opening + 0.1 &&
      across > -BOARDING_LINE &&
      across < 0;
    if (!byRamp && !byStairs) continue;
    const inside = byStairs ? Math.max(across, -beam + 0.75) : Math.max(-2, Math.min(2, across));
    // clear of the walls at both ends of the hall
    const reach = (SHIP_ROOMS.hall[1] - 0.35) * ship.scale[0];
    const place = byStairs ? Math.max(-reach, Math.min(reach, along)) : along;
    standOnFerry(number, place, inside, byStairs ? DECKS.passengers : DECKS.car);
    const goal = SIDES[status.next.from ? 0 : 1];
    const advice = byStairs ? 'Salongene er til begge sider.' : stairAdvice(status.berth);
    notify(`Du er om bord i ${ship.label} til ${goal}. ${advice}`);
    return true;
  }
  return false;
}

/**
 * Lands on the ferry, in the nearest free place on the deck below.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} feet - height of the feet above the sea level of the map
 * @returns {boolean} true when the visitor is now on the ferry
 */
export function landOnFerry(x, y, feet) {
  const place = deckUnder(x, y, feet);
  if (!place) return false;
  const { number, along, across, deck } = place;
  const { scale, funnels } = ferry.ships[number];
  for (let away = 0; away < LANDING_REACH; away += 0.3)
    for (let turn = 0; turn < 2 * Math.PI; turn += Math.PI / 8) {
      const [a, b] = [along + Math.cos(turn) * away, across + Math.sin(turn) * away];
      if (!isFreeOnShip(a / scale[0], b / scale[1], deck, funnels)) continue;
      standOnFerry(number, a, b, shipFooting(a / scale[0], b / scale[1], deck));
      notify(`Du er om bord i ${ferry.ships[number].label}.`);
      return true;
    }
  return false;
}

/**
 * Where the stairs are, for those who come in over the ramp.
 *
 * @param {number} berth - 0 in Horten and 1 in Moss
 */
function stairAdvice(berth) {
  return `Trappen opp til salongen er midt på ${berth ? 'venstre' : 'høyre'} side av bildekket.`;
}

/**
 * Puts the visitor on the quay.
 *
 * @param {Object} place - where the visitor is on board
 * @param {number} along - metres from the middle of the ship
 * @param {number} across - metres to the right
 */
function stepOnLand({ vehicle }, along, across) {
  const { position, rotation } = vehicle.group;
  const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
  state.x = position.x + cos * along + sin * across;
  state.y = -position.z + sin * along - cos * across;
  state.passenger = null;
  lastNotice = '';
}

/**
 * Goes on land when the step leads there.
 *
 * @param {Object} place - where the visitor is
 * @param {number} along - where the step leads
 * @param {number} across - where the step leads
 * @returns {boolean} true when the visitor is on land
 */
function passToQuay(place, along, across) {
  const { vehicle, feet } = place;
  const status = ferry.status[place.number];
  const [reach, beam] = [HULL_HALF.length * vehicle.scale[0], HULL_HALF.beam * vehicle.scale[1]];
  // only those who walk outwards: one who has just come on board stands as near to the edge
  const isAtEnd =
    Math.abs(feet - DECKS.car) < 0.3 &&
    Math.abs(along) > reach - 0.25 &&
    Math.abs(along) > Math.abs(place.along);
  const isAtStairs =
    Math.abs(feet - DECKS.passengers) < 0.3 && across < -beam + 0.62 && across < place.across;
  if (!isAtEnd && !isAtStairs) return false;
  if (!isAtQuay(status)) {
    if (isAtEnd) notify('Baugporten er stengt til ferga ligger ved kai.');
    return false;
  }
  if (isAtEnd && Math.sign(along) == (status.berth ? -1 : 1)) {
    stepOnLand(place, Math.sign(along) * (reach + 0.25), across);
    return true;
  }
  if (!isAtStairs || Math.abs(along - gangwayAlong(vehicle, status.berth)) > GANGWAY.opening - 0.1)
    return false;
  stepOnLand(place, along, -BOARDING_LINE - 0.1);
  return true;
}

/**
 * Moves the visitor on the ferry for one frame.
 *
 * @param {Object} place - where the visitor is
 * @param {{forward: number, sideways: number, isFast: boolean}} input - from the keys or the joystick
 * @param {number} dt - time step in seconds
 * @returns {{height: number}} height of the eyes above the water
 */
function walkOnFerry(place, input, dt) {
  const { vehicle } = place;
  const { rotation, position } = vehicle.group;
  const pace = input.isFast ? DECK_PACE.run : DECK_PACE.walk;
  const [along, across] = stepInside(input, state.yaw, rotation.y, dt).map((metres) => metres * pace);
  if (along || across) {
    const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
    const [sx, sz] = vehicle.scale;
    const isBlocked = (a, b) =>
      place.feet < DECKS.car + 1 &&
      hitsVehicle(position.x + cos * a + sin * b, -position.z + sin * a - cos * b);
    const isStuck = isBlocked(place.along, place.across);
    const ok = (a, b) =>
      isFreeOnShip(a / sx, b / sz, place.feet, vehicle.funnels) && (isStuck || !isBlocked(a, b));
    if (passToQuay(place, place.along + along, place.across + across)) return { height: 0 };
    if (ok(place.along + along, place.across + across)) {
      place.along += along;
      place.across += across;
    } else if (ok(place.along + along, place.across)) place.along += along;
    else if (ok(place.along, place.across + across)) place.across += across;
    place.feet = shipFooting(place.along / sx, place.across / sz, place.feet) ?? place.feet;
  }
  return { height: place.feet + 1.7 };
}

/**
 * Tells about the crossing, and shows the button that makes the time go faster on the open fjord.
 */
export function updateFerryRide() {
  const number = shipOfVisitor();
  const button = byId('ferry-hurry');
  const status = ferry.status[number];
  const canHurry =
    status?.isSailing && status.since > OPEN_SEA.from && status.since < status.crossing - OPEN_SEA.to;
  if (!canHurry) ferry.rate = 1;
  button.hidden = !canHurry;
  button.setAttribute('aria-pressed', ferry.rate > 1);
  if (number < 0) return;
  const { isSailing, last, next, since, until, berth, crossing } = status;
  if (isSailing && since > 20) {
    if (crossing - since < 60) notify(`Vi legger snart til i ${SIDES[1 - last.from]}.`);
    else
      notify(
        `${ferry.ships[number].label} er på vei til ${SIDES[1 - last.from]}. Gå gjerne opp på soldekket.`,
      );
  } else if (!isSailing && since < crossing + 30) notify(`${SIDES[berth]}. Du kan gå i land.`);
  else if (!isSailing && until < 60)
    notify(`Ferga går straks til ${SIDES[1 - next.from]}, avgang ${clockText(next.at)}.`);
}

/**
 * Connects the button.
 */
export function initFerryRide() {
  ferry.stand = standOnFerry;
  byId('ferry-hurry').onclick = () => (ferry.rate = ferry.rate > 1 ? 1 : HURRY);
}
