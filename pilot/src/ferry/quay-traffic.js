/**
 * @file Where cars drive on the quays: into the queue, on board, on land, and away.
 */
import { groundHeight } from '../core/terrain.js';
import { BERTHS, QUAY_HEIGHT, besideBerth } from './berths.js';
import { LANES, ROW_PITCH } from './cargo.js';
import { placeOnLine, softLine } from './ferry-route.js';
import { CAR_DECK_LEVEL, CAR_RAMP, rampHeight } from './ramp-shape.js';
import { HULL_HALF } from './ship-plan.js';

/**
 * The queue at each berth: the place of the first car in the lane nearest to the water, the direction it points, metres
 * between the lanes, and the ways in, from the queue to the ramp, and from the ramp and away.
 */
const QUEUES = [
  {
    first: [1874.9, 3331.6],
    heading: -2.245,
    gap: 2.7,
    comes: [
      [1961, 3447],
      [1950, 3434.5],
    ],
    toRamp: [
      [1864.8, 3322.4],
      [1866.6, 3315.2],
      [1873, 3310.7],
    ],
    leaves: [
      [1866, 3313.4],
      [1845, 3311.5],
      [1818, 3305.8],
      [1790, 3310.6],
      [1745, 3320],
      [1702, 3324],
    ],
  },
  {
    first: [11427.6, 4746],
    heading: -1.6,
    gap: 2.9,
    comes: [
      [11434, 4838],
      [11434, 4815],
    ],
    toRamp: [
      [11426.6, 4736],
      [11425.6, 4727],
    ],
    leaves: [
      [11428.5, 4722.5],
      [11437, 4716.8],
      [11470, 4716.2],
      [11505, 4712.4],
      [11528, 4704],
      [11562, 4681],
    ],
  },
];

/** Metres between the lanes on the car deck, and how far to the left the middle one is. */
const DECK_LANES = { gap: 2.55, middle: -0.05 };

/** Ways that were drawn, by berth, kind, lane, row and ship. */
const ways = new Map();

/**
 * Where a vehicle stands on the car deck.
 *
 * @param {Object} vehicle - its lane and row
 * @param {number} from - the side it came on board: 0 for Horten and 1 for Moss
 * @param {number[]} scale - size of the ship
 * @returns {number[]} metres along the ship towards the bridge, and to the right
 */
export function deckPlace({ lane, row }, from, scale) {
  // those who came on board in Horten drove away from the bridge
  const ahead = from ? 1 : -1;
  const along = ahead * (HULL_HALF.length * scale[0] - 9.5 - row * ROW_PITCH);
  return [
    along,
    (DECK_LANES.middle + (lane - (LANES - 1) / 2) * DECK_LANES.gap * ahead) * Math.max(0.86, scale[1]),
  ];
}

/**
 * Where a vehicle waits in the queue.
 *
 * @param {number} berth - 0 or 1
 * @param {Object} vehicle - its lane and row
 */
function queuePlace(berth, { lane, row }) {
  const { first, heading, gap } = QUEUES[berth];
  const [cos, sin] = [Math.cos(heading), Math.sin(heading)];
  // the other lanes are to the right of the drivers
  const [back, right] = [-row * ROW_PITCH, lane * gap];
  return [first[0] + cos * back + sin * right, first[1] + sin * back - cos * right];
}

/**
 * The way of a vehicle.
 *
 * @param {number} berth - 0 in Horten and 1 in Moss
 * @param {string} kind - `queueing`, `loading` or `unloading`
 * @param {Object} vehicle - its lane and row
 * @param {number} ship - number of the ship
 * @param {number[]} scale - size of the ship
 * @returns {{points: number[][], length: number}} as from softLine
 */
export function vehicleWay(berth, kind, vehicle, ship, scale) {
  const key = [berth, kind, vehicle.lane, vehicle.row, ship].join();
  if (ways.has(key)) return ways.get(key);
  const { heading, comes, toRamp, leaves } = QUEUES[berth];
  const place = BERTHS[berth];
  const slot = queuePlace(berth, vehicle);
  const behind = (d) => [slot[0] - Math.cos(heading) * d, slot[1] - Math.sin(heading) * d];
  const onRamp = [-11, -4, 4].map((out) => besideBerth(place, out, 0));
  // on board, `out` grows from the ramp towards the other end of the ship
  const from = kind == 'unloading' ? 1 - berth : berth;
  const [along, across] = deckPlace(vehicle, from, scale);
  const out = HULL_HALF.length * scale[0] - (berth ? -along : along);
  // the quay is on the left side of the ship at both berths
  const onDeck = (metres, aside) => besideBerth(place, metres, -aside);
  let marks;
  if (kind == 'queueing') marks = [...comes, behind(34 - vehicle.row * 2), behind(12), slot];
  else if (kind == 'loading')
    marks = [
      slot,
      behind(-3),
      ...toRamp,
      ...onRamp,
      onDeck(12, across),
      onDeck((12 + out) / 2, across),
      onDeck(out, across),
    ];
  else marks = [onDeck(out, across), onDeck(out - 3, across), ...onRamp.reverse(), ...leaves];
  const way = softLine(marks, 0.8);
  ways.set(key, way);
  return way;
}

/**
 * Height of what is under a wheel by a berth.
 *
 * @param {number} berth - 0 in Horten and 1 in Moss
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function wheelHeight(berth, x, y) {
  const { tip, out: angle } = BERTHS[berth];
  const [dx, dy] = [x - tip[0], y - tip[1]];
  const out = dx * Math.cos(angle) + dy * Math.sin(angle);
  const aside = Math.abs(dx * Math.sin(angle) - dy * Math.cos(angle));
  const ground = berth ? QUAY_HEIGHT : groundHeight(x, y);
  if (aside > 7 || out < -CAR_RAMP.inland) return ground;
  return out > CAR_RAMP.lip ? CAR_DECK_LEVEL : rampHeight(out);
}

/**
 * How a vehicle stands at a distance along its way.
 *
 * @param {number} berth - 0 in Horten and 1 in Moss
 * @param {{points: number[][], length: number}} way - from vehicleWay
 * @param {number} distance - metres
 * @param {number[]} axles - metres from the middle to the front and the back axle
 */
export function poseOnWay(berth, way, distance, [front, back]) {
  const [a, b] = [placeOnLine(way, distance + front), placeOnLine(way, distance + back)];
  const [za, zb] = [wheelHeight(berth, ...a), wheelHeight(berth, ...b)];
  const share = -back / (front - back);
  return {
    x: b[0] + (a[0] - b[0]) * share,
    y: b[1] + (a[1] - b[1]) * share,
    z: zb + (za - zb) * share,
    angle: Math.atan2(a[1] - b[1], a[0] - b[0]),
    tilt: Math.atan2(za - zb, front - back),
  };
}
