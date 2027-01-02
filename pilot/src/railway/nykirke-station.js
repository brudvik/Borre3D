/**
 * @file What stands along the tracks at Nykirke station: the platform, the name board, the lamps, and the barriers
 * where the main road crosses. The houses are in `data/nykirke`.
 *
 * The platform is a light strip of gravel between the station house and the main line in the aerial photo of 18 May
 * 1964, and Widerøe's photo 32457 of June 1951 shows its edge. Gjengangeren told on 27 June 1962 that the crossing
 * had barriers that were worked from the station. What they looked like is not known, so they are like those at
 * Borre. The board and the lamps are assumed.
 */
import { NORTH_LINE } from './alignment.js';
import { buildBarrier } from './barrier.js';
import { buildCrossingSignals } from './crossing-signals.js';
import { addNameBoard } from './halts.js';
import { mainLineTrain } from './main-line-train.js';
import { buildLampPost } from './overhead-line.js';
import { buildPlatform } from './track.js';

/** The ends of the platform along the main line, from the north to the south. */
const NYKIRKE_PLATFORM = [
  [-3934.5, 5025.3],
  [-3881.2, 4972],
];

/** Where the name of the station stands, in the garden south of the station house. */
const NYKIRKE_BOARD = [-3889, 4980];

/** Lamp posts on the platform and in the yard: metres east and north, and the side of the lamp. */
const NYKIRKE_LAMPS = [
  [-3888.6, 4973.6, 1],
  [-3927.5, 5011.5, 1],
  [-3941, 4988, 1],
];

/** The middle of the crossing over all three tracks, metres east and north, and the direction of the road. */
const MAIN_ROAD_CROSSING = { at: [-3864.1, 4960.6], heading: 0.58 };

/** Where things stand for those who come: metres to the right of the road, and back from the middle. */
const BESIDE_MAIN_ROAD = { right: [4.5, 9], left: [-4.5, 9], signal: [5, 10] };

/** The barriers begin to close when a train is this near, in metres, and open when it has passed. */
const CLOSING_DISTANCE = 480;

/** How long a closed road has red lights before the barriers move, and the share of their way each second. */
const [NYKIRKE_DELAY, NYKIRKE_PACE] = [6, 0.22];

/** The barriers now: how far down, seconds with red lights, seconds in all, and how near the train was. */
const nykirkeRoad = { closed: 0, red: 0, clock: 0, nearest: Infinity };

/** Moves the barriers and lights the signals, once they are built. */
let roadParts = null;

/**
 * A point on the map from a place beside the main road.
 *
 * @param {number} way - 1 for those who drive towards Falkensten, and -1 for those who come from there
 * @param {number[]} stand - metres to their right, and back from the middle of the crossing
 */
function besideMainRoad(way, [right, back]) {
  const { at, heading } = MAIN_ROAD_CROSSING;
  const [cos, sin] = [Math.cos(heading), Math.sin(heading)];
  return [at[0] + way * (sin * right - cos * back), at[1] - way * (cos * right + sin * back)];
}

/** Builds the platform, the board, the lamps and the barriers. */
export function buildNykirkeStation() {
  buildPlatform(true, NORTH_LINE, ...NYKIRKE_PLATFORM.map((end) => NORTH_LINE.distanceAt(...end)));
  addNameBoard('NYKIRKE', NORTH_LINE.distanceAt(...NYKIRKE_BOARD), -1, false, NORTH_LINE);
  for (const post of NYKIRKE_LAMPS) buildLampPost(...post);
  const arms = [];
  const signals = [];
  for (const way of [1, -1]) {
    const [right, left] = [BESIDE_MAIN_ROAD.right, BESIDE_MAIN_ROAD.left].map((at) =>
      besideMainRoad(way, at),
    );
    const tip = (from, to) => from.map((value, k) => value + (to[k] - value) * 0.496);
    arms.push(buildBarrier(right, tip(right, left), 1), buildBarrier(left, tip(left, right), 0));
    const [x, y] = besideMainRoad(way, BESIDE_MAIN_ROAD.signal);
    signals.push({ x, y, angle: MAIN_ROAD_CROSSING.heading - (way * Math.PI) / 2, hasCross: true });
  }
  roadParts = { arms, lightSignals: buildCrossingSignals(signals) };
  for (const move of arms) move(0);
}

/** Should the road be closed now? It is, while the train comes nearer, and until the last coach has passed. */
function trainIsComing() {
  if (!mainLineTrain.journey) return false;
  const [x, y] = MAIN_ROAD_CROSSING.at;
  const away = mainLineTrain.places
    .filter((place) => place.y > -400)
    .map((place) => Math.hypot(place.x - x, -place.z - y));
  const nearest = Math.min(Infinity, ...away);
  const comesNearer = nearest < nykirkeRoad.nearest - 1e-3;
  const standsStill = Math.abs(nearest - nykirkeRoad.nearest) <= 1e-3;
  nykirkeRoad.nearest = nearest;
  if (nearest < 18) return true;
  return standsStill ? nykirkeRoad.red > 0 : comesNearer && nearest < CLOSING_DISTANCE;
}

/**
 * Moves the barriers at Nykirke for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateNykirkeCrossing(dt) {
  if (!roadParts) return;
  nykirkeRoad.clock += dt;
  nykirkeRoad.red = trainIsComing() ? nykirkeRoad.red + dt : 0;
  roadParts.lightSignals(nykirkeRoad.red > 0, nykirkeRoad.clock);
  const wanted = nykirkeRoad.red > NYKIRKE_DELAY ? 1 : 0;
  if (nykirkeRoad.closed == wanted) return;
  const step = Math.sign(wanted - nykirkeRoad.closed) * dt * NYKIRKE_PACE;
  nykirkeRoad.closed = Math.max(0, Math.min(1, nykirkeRoad.closed + step));
  for (const move of roadParts.arms) move(nykirkeRoad.closed);
}
