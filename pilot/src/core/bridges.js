/**
 * @file The bridges on the way to Skoppum: the ground has one height at each point, and a bridge has two.
 */
import { SCENE } from './helpers.js';
import { floorAt } from './storeys.js';
import { groundHeight } from './terrain.js';

/** Half the width of a bridge deck in metres, by what crosses on top. */
export const DECK_HALF_WIDTH = { railway: 2.7, road: 2.6 };

/** Metres from the face of a bridge wall to the ground behind it. */
export const WALL_THICKNESS = 0.8;

/**
 * Does the railway cross on top of this bridge?
 *
 * @param {Object} bridge - from SCENE.bridges
 */
export function carriesRailway(bridge) {
  return bridge.over != 'railway';
}

/**
 * Half the length of a deck along the way that crosses on top. The ways may cross at a slant.
 *
 * @param {Object} bridge - from SCENE.bridges
 */
export function deckHalfLength(bridge) {
  const slant = Math.abs(Math.sin(bridge.across - bridge.below));
  const width = carriesRailway(bridge) ? DECK_HALF_WIDTH.railway : DECK_HALF_WIDTH.road;
  return (bridge.clear + WALL_THICKNESS) / slant + (width * Math.sqrt(1 - slant * slant)) / slant;
}

/**
 * The bridge whose deck is above or below a point, or undefined.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function deckAt(x, y) {
  return SCENE.bridges.find((bridge) => {
    const dx = x - bridge.at[0];
    const dy = y - bridge.at[1];
    if (Math.abs(dx) + Math.abs(dy) > 30) return false;
    const cos = Math.cos(bridge.across);
    const sin = Math.sin(bridge.across);
    const width = carriesRailway(bridge) ? DECK_HALF_WIDTH.railway : DECK_HALF_WIDTH.road;
    return Math.abs(dx * cos + dy * sin) < deckHalfLength(bridge) && Math.abs(dy * cos - dx * sin) < width;
  });
}

/**
 * Height of the road at a point: the deck, where the road goes over the railway.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function roadHeight(x, y) {
  const bridge = deckAt(x, y);
  const ground = groundHeight(x, y);
  return bridge && !carriesRailway(bridge) ? Math.max(ground, bridge.upper) : ground;
}

/**
 * What is under the feet: the floor of a house or a platform, the deck for those who are up on a bridge, and the
 * ground for those who pass below.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} from - height of the feet before the step
 */
export function footing(x, y, from) {
  const bridge = deckAt(x, y);
  const ground = groundHeight(x, y);
  const floor = floorAt(x, y, from);
  if (floor !== null) return Math.max(ground, floor);
  return bridge && from > bridge.upper - 1.2 ? Math.max(ground, bridge.upper) : ground;
}

/**
 * Is the next step up a wall or over an edge? Only the bridges have such places.
 *
 * @param {number[]} from - where the visitor stands, metres east and north
 * @param {number[]} to - where the step leads
 * @param {number} height - height of the feet before the step
 */
export function isTooSteep(from, to, height) {
  if (!SCENE.bridges.some(({ at }) => Math.hypot(at[0] - to[0], at[1] - to[1]) < 24)) return false;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length < 1e-6) return false;
  const reach = [0, 1].map((i) => to[i] + ((to[i] - from[i]) / length) * 0.45);
  return Math.abs(footing(...reach, height) - height) > 0.8;
}
