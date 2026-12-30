/**
 * @file For those who come to the ramp or the stairs while the ferry is out: when she comes, and a button that
 * brings her.
 */
import { byId } from '../core/helpers.js';
import { state } from '../core/state.js';
import { announce } from '../hud/announce.js';
import { BERTHS } from './berths.js';
import { ferry } from './ferry.js';
import { clockText, nextArrival } from './ferry-timetable.js';

/** The part of a quay where people go on board: metres out from the ramp, and to the side of the stairs. */
const BOARDING_PLACE = { inland: -12, out: 34, water: -3.6, quay: 12.5 };

/** Seconds before the arrival when a ferry that is fetched comes into view. */
const COMES_INTO_VIEW = 45;

/** The berth where the visitor waits, or -1. */
let waitsAt = -1;

/**
 * The berth where a visitor on foot stands by the ramp or the stairs, or -1.
 */
function berthOfVisitor() {
  if (state.passenger || state.flying || state.orbiting || state.photoMode) return -1;
  return BERTHS.findIndex(({ tip, out: angle }, number) => {
    const [dx, dy] = [state.x - tip[0], state.y - tip[1]];
    const out = dx * Math.cos(angle) + dy * Math.sin(angle);
    // the quay is on the right in Horten and on the left in Moss, seen from land
    const side = (dx * Math.sin(angle) - dy * Math.cos(angle)) * (number ? -1 : 1);
    const { inland, out: end, water, quay } = BOARDING_PLACE;
    return out > inland && out < end && side > water && side < quay;
  });
}

/**
 * Tells one who comes to an empty berth when the next ferry is due, and shows the button.
 */
export function updateFerryWaiting() {
  const berth = berthOfVisitor();
  const isEmpty = berth >= 0 && !ferry.status.some((status) => status.berth === berth);
  const { at, wait } = isEmpty ? nextArrival(berth, ferry.clock) : {};
  byId('ferry-fetch').hidden = !isEmpty || wait < COMES_INTO_VIEW;
  if (isEmpty && waitsAt != berth)
    announce(`Ferga er ute på fjorden. Hun legger til her ${clockText(at)}.`, 8);
  waitsAt = isEmpty ? berth : -1;
}

/**
 * Connects the button.
 */
export function initFerryWaiting() {
  byId('ferry-fetch').onclick = () => {
    const berth = berthOfVisitor();
    if (berth < 0) return;
    ferry.clock = (ferry.clock + Math.max(0, nextArrival(berth, ferry.clock).wait - COMES_INTO_VIEW)) % 86400;
    announce('Der kommer ferga. Vent til hun ligger ved kai og rampen er nede.', 10);
  };
}
