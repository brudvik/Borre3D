/**
 * @file The visitor on the bus: getting on and off through the door, walking in the aisle, and sitting down.
 */
import { CLEAR_WITHIN } from '../core/clear-glass.js';
import { switchLamps } from '../core/indoor-light.js';
import { state } from '../core/state.js';
import { announce } from '../hud/announce.js';
import { stepInside, walkInside } from '../visitor/cabin-walk.js';
import { boardVehicle, leaveVehicle } from '../visitor/passenger.js';
import { BUS_LAMPS } from './bus-body.js';
import { SEAT_ROWS } from './bus-interior.js';
import { BUS_STOPS } from './bus-line.js';
import { BUS } from './bus-shapes.js';
import { busDoorIsOpen } from './bus-timetable.js';
import { bus } from './moving-bus.js';

/** Middle of the door along the bus. */
const BUS_DOOR = (BUS.door.from + BUS.door.to) / 2;

/** Half the width of the aisle where one can walk. */
const AISLE_HALF = 0.17;

/** Height of the eyes above the floor when sitting. */
const SEATED_EYES = 1.12;

/** Seconds the door takes to open or close. */
const FOLDING_TIME = 0.9;

/** How open the door is, 0..1. */
let doorOpenness = 0;

/** What the visitor was told last. */
let lastWords = '';

/**
 * Tells the visitor something about the journey, once.
 *
 * @param {string} text - the message
 */
function say(text) {
  if (text == lastWords) return;
  lastWords = text;
  announce(text, 7);
}

/** Where one can stand, and which seats there are. */
const cabin = {
  isFree: (along, across) => {
    if (Math.abs(across) < AISLE_HALF) return along > -3.75 && along < 2.55;
    return Math.abs(along - BUS_DOOR) < 0.28 && across > 0 && across < 1.0;
  },
  seatAt: (along, side) => {
    const rows = side > 0 ? SEAT_ROWS.right : SEAT_ROWS.left;
    const nearest = rows.reduce((a, b) => (Math.abs(b + 0.26 - along) < Math.abs(a + 0.26 - along) ? b : a));
    if (Math.abs(nearest + 0.26 - along) > 0.45) return null;
    return { along: nearest + 0.2, across: side * 0.9, aisle: 0 };
  },
};

/**
 * Lets the visitor on, when the next step leads into the open door.
 *
 * @param {number} x - where the step leads, metres east
 * @param {number} y - where the step leads, metres north
 * @returns {boolean} true when the visitor is now on the bus
 */
export function boardBus(x, y) {
  if (!bus.timetable || !busDoorIsOpen(bus.timetable) || doorOpenness < 0.6) return false;
  const { position, rotation } = bus.model.group;
  const [dx, dy] = [x - position.x, y + position.z];
  const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
  const [along, across] = [dx * cos + dy * sin, dx * sin - dy * cos];
  if (Math.abs(along - BUS_DOOR) > 0.55 || across < 0 || across > 1.6) return false;
  boardVehicle({ vehicle: bus.model, along: BUS_DOOR, across: 0.85, seat: null, push: 0, walk: walkInBus });
  const goal = BUS_STOPS[bus.timetable.at].toSkoppum ? 'Skoppum' : 'Horten';
  say(`Du er på rutebilen til ${goal}. Gå inn i midtgangen, og sidelengs mot et sete for å sette deg.`);
  return true;
}

/**
 * Moves the visitor inside the bus for one frame.
 *
 * @param {Object} place - where the visitor is
 * @param {{forward: number, sideways: number}} input - from the keys or the joystick
 * @param {number} dt - time step in seconds
 * @returns {{height: number}} height of the eyes above the road
 */
function walkInBus(place, input, dt) {
  const step = stepInside(input, state.yaw, place.vehicle.group.rotation.y, dt);
  walkInside(place, step, cabin, dt);
  const [along, across] = step;
  const isPushing = across > 0 && across > Math.abs(along) * 0.7;
  if (!place.seat && isPushing && place.across > 0.95 && Math.abs(place.along - BUS_DOOR) < 0.3) {
    if (busDoorIsOpen(bus.timetable) && doorOpenness > 0.6) leaveVehicle(place, 1.95);
    else {
      const { next, at } = bus.timetable;
      say(`Døren er lukket til bussen stopper ved ${BUS_STOPS[next ?? (at + 1) % BUS_STOPS.length].name}.`);
    }
  }
  return { height: BUS.floor + (place.seat ? SEATED_EYES : 1.7) };
}

/**
 * Opens and closes the door for one frame, and shows what is inside when somebody is near.
 *
 * @param {number} dt - time step in seconds
 */
export function updateBusDoor(dt) {
  const { timetable, model } = bus;
  const wanted = busDoorIsOpen(timetable) ? 1 : 0;
  doorOpenness += Math.max(-dt / FOLDING_TIME, Math.min(dt / FOLDING_TIME, wanted - doorOpenness));
  model.openDoor(doorOpenness);
  const isAboard = state.passenger?.vehicle == model;
  const { position } = model.group;
  const away = Math.hypot(position.x - state.x, position.z + state.y);
  model.inside.visible = isAboard || away < 65;
  for (const glass of model.glass) glass.look(isAboard || away < CLEAR_WITHIN);
  switchLamps(BUS_LAMPS, true);
  if (!isAboard) return;
  if (timetable.next !== null) say(`Neste stopp: ${BUS_STOPS[timetable.next].name}.`);
  else if (timetable.stood < 6 && doorOpenness > 0.5) say(`${BUS_STOPS[timetable.at].name}. Døren er åpen.`);
}
