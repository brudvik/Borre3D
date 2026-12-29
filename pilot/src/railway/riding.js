/**
 * @file The visitor in the train: getting on and off when the doors are open, and walking through the coaches.
 */
import { CLEAR_WITHIN } from '../core/clear-glass.js';
import { switchLamps } from '../core/indoor-light.js';
import { state } from '../core/state.js';
import { announce } from '../hud/announce.js';
import { stepInside, walkInside } from '../visitor/cabin-walk.js';
import { boardVehicle, leaveVehicle } from '../visitor/passenger.js';
import { BENCHES, benchPlaces } from './coach-seats.js';
import { COACH_LAMPS } from './coach-fittings.js';
import { COACH_ENDS, COACH_FLOOR, vestibuleGlass } from './coach.js';
import { CAB_LAMPS } from './locomotive-cab.js';
import { train } from './moving-train.js';
import { STATIONS } from './stations.js';
import { doorsAreOpen, nextStop } from './timetable.js';

/** Middle of the aisle, and how far from it the visitor can walk. */
const AISLE = { middle: -0.18, half: 0.2 };

/** Where the visitor steps down, in metres from the middle of the coach. */
const STEP_DOWN = 2.45;

/** Height of the eyes above the floor when sitting. */
const SITTING_EYES = 1.18;

/** Seconds a door takes to open or close. */
const DOOR_TIME = 1.1;

/** How open the doors are, 0..1. */
let openness = 0;

/** What the visitor was told last. */
let lastMessage = '';

/**
 * Tells the visitor something about the journey, once.
 *
 * @param {string} text - the message
 */
function tell(text) {
  if (text == lastMessage) return;
  lastMessage = text;
  announce(text, 7);
}

/**
 * Can one stand here in a coach?
 *
 * @param {Object} coach - the vehicle
 * @param {number} along - metres from its middle
 * @param {number} across - metres to the right
 */
function isFreeInCoach({ length, passage }, along, across) {
  const end = Math.abs(along);
  const inAisle = Math.abs(across - AISLE.middle) < AISLE.half;
  if (end < length / 2 - COACH_ENDS.saloon + 0.3) return inAisle;
  if (end < length / 2 - 0.3) return Math.abs(across) < 1.12;
  return Math.sign(along) == passage && Math.abs(across) < 0.16;
}

/**
 * The seat by the window beside a place in the aisle, or null.
 *
 * @param {Object} coach - the vehicle
 * @param {number} along - metres from its middle
 * @param {number} side - 1 for the right side and -1 for the left one
 */
function seatInCoach({ length, pairs }, along, side) {
  const saloon = length - 2 * COACH_ENDS.saloon;
  if (Math.abs(along) > saloon / 2 - 0.1) return null;
  const seats = benchPlaces(saloon, pairs).map((X) => X + 0.26);
  const nearest = seats.reduce((a, b) => (Math.abs(b - along) < Math.abs(a - along) ? b : a));
  const { seat } = BENCHES[side > 0 ? 0 : 1];
  return { along: nearest, across: seat, aisle: AISLE.middle };
}

/** The coaches where the visitor can be. */
const coaches = () => train.vehicles.filter(({ doors }) => doors);

/**
 * Lets the visitor in, when the next step leads into an open door.
 *
 * @param {number} x - where the step leads, metres east
 * @param {number} y - where the step leads, metres north
 * @returns {boolean} true when the visitor is now in the train
 */
export function boardTrain(x, y) {
  if (!train.timetable || !doorsAreOpen(train.timetable) || openness < 0.6) return false;
  const { side } = STATIONS[train.timetable.at];
  for (const coach of coaches()) {
    const { position, rotation } = coach.group;
    const [dx, dy] = [x - position.x, y + position.z];
    const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
    const [along, across] = [dx * cos + dy * sin, dx * sin - dy * cos];
    const door = Math.sign(along) * (coach.length / 2 - COACH_ENDS.door);
    if (Math.abs(along - door) > 0.6 || across * -side < 0 || Math.abs(across) > 2.25) continue;
    boardVehicle({
      along: door,
      across: -side * 1.05,
      seat: null,
      push: 0,
      vehicle: coach,
      walk: walkInTrain,
    });
    const { at, direction } = train.timetable;
    const last = at == (direction > 0 ? STATIONS.length - 1 : 0);
    const goal = last
      ? direction > 0
        ? 'Skoppum'
        : 'Horten'
      : STATIONS[direction > 0 ? STATIONS.length - 1 : 0].name;
    tell(`Du er om bord i toget mot ${goal}. Gå sidelengs mot et sete for å sette deg.`);
    return true;
  }
  return false;
}

/**
 * Walks on to the next coach through the passage, or lets the visitor out through an open door.
 *
 * @param {Object} place - where the visitor is
 * @param {number[]} step - metres along and across
 */
function passDoors(place, [along, across]) {
  const { vehicle } = place;
  const half = vehicle.length / 2;
  if (Math.abs(place.along) > half + 0.5) {
    const next = coaches().find((coach) => coach != vehicle);
    const from = Math.sign(place.along);
    Object.assign(place, {
      vehicle: next,
      along: -from * (next.length / 2 + 1.1 - (Math.abs(place.along) - half)),
    });
    return;
  }
  const door = half - COACH_ENDS.door;
  const side = Math.sign(place.across);
  const pushes = across * side > 0 && Math.abs(across) > Math.abs(along) * 0.7;
  if (place.seat || !pushes || Math.abs(place.across) < 1.05) return;
  if (Math.abs(Math.abs(place.along) - door) > 0.35) return;
  const { timetable } = train;
  if (doorsAreOpen(timetable) && openness > 0.6) {
    if (STATIONS[timetable.at].side == -side) leaveVehicle(place, side * STEP_DOWN);
    else tell('Plattformen er på den andre siden.');
    return;
  }
  const next = timetable.phase == 'stopped' ? nextStop(timetable) : timetable.next;
  tell(`Dørene er låst til toget stopper${next === null ? '' : ` på ${STATIONS[next].name}`}.`);
}

/**
 * Moves the visitor inside the train for one frame.
 *
 * @param {Object} place - where the visitor is
 * @param {{forward: number, sideways: number}} input - from the keys or the joystick
 * @param {number} dt - time step in seconds
 * @returns {{height: number}} height of the eyes above the rails
 */
function walkInTrain(place, input, dt) {
  const { vehicle } = place;
  const step = stepInside(input, state.yaw, vehicle.group.rotation.y, dt);
  const cabin = {
    isFree: (along, across) => isFreeInCoach(vehicle, along, across),
    seatAt: (along, side) => seatInCoach(vehicle, along, side),
  };
  walkInside(place, step, cabin, dt);
  passDoors(place, step);
  return { height: COACH_FLOOR + (place.seat ? SITTING_EYES : 1.7) };
}

/**
 * Tells the passenger where the train is going, and where it stands.
 */
function guidePassenger() {
  const { phase, at, next, turn } = train.timetable;
  if (phase == 'leaving') tell(`Neste stopp: ${STATIONS[next].name}.`);
  else if (phase == 'turning' && turn.move == 0 && turn.pause > 0)
    tell(`${STATIONS[at].name}, endestasjon. Dørene er åpne. Lokomotivet kjører rundt toget.`);
  else if (phase == 'stopped' && doorsAreOpen(train.timetable) && train.timetable.stood < 20)
    tell(`${STATIONS[at].name}. Dørene er åpne.`);
}

/**
 * Opens and closes the doors for one frame, and shows what is inside when somebody is near.
 *
 * @param {number} dt - time step in seconds
 */
export function updateDoors(dt) {
  if (!train.timetable) return;
  const wanted = doorsAreOpen(train.timetable) ? 1 : 0;
  openness += Math.max(-dt / DOOR_TIME, Math.min(dt / DOOR_TIME, wanted - openness));
  const platformSide = -STATIONS[train.timetable.at].side;
  const isAboard = coaches().includes(state.passenger?.vehicle);
  const away = Math.hypot(train.places[2].x - state.x, train.places[2].z + state.y);
  const isNear = isAboard || (away < 70 && state.hover < 30);
  const isInSight = isNear && away < CLEAR_WITHIN + 10;
  vestibuleGlass.look(isInSight);
  for (const { doors, inside, glass } of coaches()) {
    inside.visible = isNear;
    glass.look(isInSight);
    for (const { leaf, side, swing } of doors)
      leaf.rotation.y = side == platformSide ? swing * openness * openness * (3 - 2 * openness) * 1.45 : 0;
  }
  const [locomotive] = train.vehicles;
  const toEngine = Math.hypot(locomotive.group.position.x - state.x, locomotive.group.position.z + state.y);
  locomotive.inside.visible = toEngine < 60;
  locomotive.glass.look(toEngine < CLEAR_WITHIN);
  switchLamps(CAB_LAMPS, false);
  switchLamps(COACH_LAMPS, true);
  if (isAboard) guidePassenger();
}
