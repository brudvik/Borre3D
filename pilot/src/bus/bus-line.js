/**
 * @file The bus route from Horten station by Kirkebakken to Skoppum station and back, as one long round.
 *
 * NSB ran these buses in place of some of the trains. The papers name the station in Horten, Johan Riefs gate, Eik and
 * Kirkebakken (Gjengangeren, 9 September 1959, 1 June and 24 September 1962). The rest of the way is the main road and
 * Sandeveien, which was the only road to Skoppum. Where the poles stood is assumed.
 */
import { CROSSING, createRoute } from '../traffic/routes.js';

/** The round begins in Jernbanegata, just before the station: metres east and north. */
const START = [1672.6, 3069];

/** The corner where the bus is back in Jernbanegata, after a turn around the block by the station. */
const BACK_TO_STREET = [
  [1692, 3134],
  [1699, 3129],
  [1701.5, 3120],
];

/** Around the buildings of Skoppum station, from the end of Sandeveien and back to it. */
const SKOPPUM_YARD = [
  [-2624.8, 1072.8],
  [-2621.5, 1081],
  [-2615.5, 1089],
  [-2611, 1097],
  [-2610, 1105],
  [-2611.7, 1112],
  [-2616, 1114.5],
  [-2620, 1110.5],
  [-2621, 1099],
  [-2623.2, 1085],
  [-2624.8, 1072.8],
];

/**
 * The stops in the order of the round: name, a point near the stop, and whether the bus is on its way to Skoppum.
 */
export const BUS_STOPS = [
  { name: 'Horten stasjon', at: [1734, 3184], toSkoppum: true, isEnd: true },
  { name: 'Johan Riefs gate', at: [1330, 2580], toSkoppum: true },
  { name: 'Eik', at: [735, 2226], toSkoppum: true },
  { name: 'Kirkebakken', at: [97, 53], toSkoppum: true },
  { name: 'Skoppum stasjon', at: [-2610.5, 1112], toSkoppum: false, isEnd: true },
  { name: 'Kirkebakken', at: [101, 55.5], toSkoppum: false },
  { name: 'Eik', at: [728, 2218], toSkoppum: false },
  { name: 'Johan Riefs gate', at: [1322, 2570], toSkoppum: false },
];

/** Number of the stop at Kirkebakken on the way to Skoppum. */
export const VILLAGE_STOP = 3;

/** Metres from the middle of the crossing to the middle of a bus that waits. */
const WAIT_BEFORE = 13.5;

/** Where the road is narrow: the driver keeps to the middle and goes slowly. The horn is for the one without a view. */
const NARROW = [
  { at: [-964.4, 68.6], reach: 26, speed: 4, hasHorn: true },
  { at: [-1813, 497], reach: 30, speed: 5 },
  { at: [-2316, 478.5], reach: 18, speed: 6 },
  { at: [-2651, 895], reach: 26, speed: 6 },
];

/**
 * How the bus is driven at a place.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function busRules(x, y) {
  for (const { at, reach, speed } of NARROW) {
    const away = Math.hypot(x - at[0], y - at[1]);
    if (away < reach) return { lane: 0.2, speed };
    // back to the lane little by little
    if (away < reach + 25) return { lane: 0.2 + (1.3 * (away - reach)) / 25 };
  }
  return Math.hypot(x + 2611, y - 1104) < 34 ? { speed: 4 } : {};
}

/**
 * Distances along the round where it passes near a point, one for each time.
 *
 * @param {number[][]} points - the round, one point for each metre
 * @param {number[]} place - metres east and north
 * @param {number} within - how near, in metres
 */
function passings(points, [x, y], within) {
  const found = [];
  let best = null;
  points.forEach((point, i) => {
    const away = Math.hypot(point[0] - x, point[1] - y);
    if (away < within && (!best || away < best.away)) best = { away, i };
    if (away >= within && best) {
      found.push(best.i);
      best = null;
    }
  });
  if (best) found.push(best.i);
  return found;
}

/**
 * Makes the round.
 *
 * @param {Object} roads - from roads.json
 * @param {{northRoad: number[][], townRoad: number[][], stationBlock: number[][]}} scene - from scene.json
 * @returns {{route: Object, stops: number[], barriers: number[], horns: number[]}} the route, and distances along it to
 *   the stops, to where the bus waits for the train, and to where the driver sounds the horn
 */
export function createBusLine({ raveien, sandeveien }, { northRoad, townRoad, stationBlock }) {
  const junction = raveien.findIndex(([x]) => x < 45);
  const start = townRoad.findIndex(([x, y]) => x == START[0] && y == START[1]);
  const toStation = [
    ...sandeveien.slice(1),
    ...raveien.slice(0, junction).reverse(),
    ...northRoad.slice(1),
    ...townRoad,
  ];
  const fromStation = [...toStation].reverse();
  const outside = townRoad.length - 1 - start;
  const line = [
    ...townRoad.slice(start),
    ...stationBlock.slice(1, -2),
    ...BACK_TO_STREET,
    ...fromStation.slice(outside),
    ...SKOPPUM_YARD.slice(1, -1),
    ...toStation.slice(0, toStation.length - outside),
  ];
  const route = createRoute(line, busRules);
  const { points } = route;
  const stops = BUS_STOPS.map(({ at, toSkoppum, isEnd }) => {
    const near = passings(points, at, isEnd ? 9 : 14);
    return toSkoppum ? near[0] : near[near.length - 1];
  });
  const horns = NARROW.filter(({ hasHorn }) => hasHorn).flatMap(({ at }) => passings(points, at, 12));
  return {
    route,
    stops,
    barriers: passings(points, CROSSING, 8).map((distance) => distance - WAIT_BEFORE),
    horns: horns.map((distance) => distance - 45),
  };
}
