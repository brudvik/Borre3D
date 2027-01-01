/**
 * @file Jumps to the places in the menu.
 */
import { state } from '../core/state.js';
import { bringBus } from '../bus/moving-bus.js';
import { bringFerry } from '../ferry/ferry.js';
import { bringMainLineTrain } from '../railway/main-line-train.js';
import { bringTrain } from '../railway/moving-train.js';
import { groundHeight } from '../core/terrain.js';
import { setFlying } from './flight.js';
import { markPlaceButton } from './place-buttons.js';
import { showPhoto } from './view.js';

/**
 * The places in the menu: metres east, metres north, compass direction, pitch, height for aerial views,
 * and, for a floor high above the ground, its height above the sea.
 */
export const PLACES = DATA.places;

/**
 * Moves the visitor to a named place.
 *
 * @param {string} name - name of the house
 */
export function goToPlace(name) {
  if (state.photoMode) showPhoto(false);
  if (name == 'toget') bringTrain();
  if (name == 'hovedlinjetoget') bringMainLineTrain();
  if (name == 'bussen') bringBus();
  if (name == 'ferga' || name == 'hortenhavn') bringFerry();
  state.orbiting = name == 'luft';
  if (state.orbiting) {
    const l = Math.hypot(state.x + 30, state.y + 10) > 330;
    state.orbitX = l ? state.x : -30;
    state.orbitY = l ? state.y : -10;
    state.hover = 0;
    setFlying(false, true);
  } else {
    const [a, b, k, p, h, floor] = PLACES[name];
    state.x = a;
    state.y = b;
    setFlying(!!h, true);
    if (h) state.flightHeight = state.flightTarget = groundHeight(a, b) + 1.7 + h;
    if (floor) state.feet = floor;
    state.hover = h || 0;
    state.yaw = (-k * Math.PI) / 180;
    state.pitch = (p * Math.PI) / 180;
  }
  markPlaceButton(name);
}
