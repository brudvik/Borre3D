/**
 * @file The cars and lorries that cross with the ferry: which they are, when they come, and how they drive.
 *
 * Each crossing has its own vehicles. Everything follows from the clock, so that the ferry can be seen at any time.
 */

/** Rows on the car deck, and in the queue on land. */
const ROWS = 5;

/** Lanes on the car deck and in the queue. */
export const LANES = 3;

/** Metres from one row to the next. */
export const ROW_PITCH = 7.7;

/** Seconds before the departure when the first car comes to the queue, and between two of them. */
const FERRY_QUEUE = { first: 1120, between: 44 };

/** Seconds before the departure when the first car drives on board, and between two of them. */
export const LOADING = { first: 138, between: 5.5 };

/** Seconds after the arrival when the first car drives on land, and between two of them. */
const UNLOADING = { first: 20, between: 4.6 };

/** How cars drive on the quay: highest speed, and how fast they gain and lose speed. */
const QUAY_PACE = { top: 5.4, gain: 1.5, lose: 1.7 };

/** Colours of cars around 1960. */
const CAR_COLOURS = [
  '#1e2022',
  '#6f7a80',
  '#8c1f1c',
  '#d9d4c3',
  '#33506b',
  '#4f6b55',
  '#a9b7ba',
  '#5b2d25',
  '#c3b48c',
];

/** Colours of lorries. */
const LORRY_COLOURS = ['#2f4a3a', '#8a3226', '#38506e', '#7b7f7c'];

/** Vehicles by crossing, once they are asked for. */
const loads = new Map();

/**
 * A number between 0 and 1 that only depends on what is given.
 *
 * @param {number} key - number of the crossing
 * @param {number} row - row on the deck
 * @param {number} lane - lane on the deck
 */
function lottery(key, row, lane) {
  const value = Math.sin(4.1 + key * 12.9898 + row * 78.233 + lane * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * The vehicles on a crossing, in the order they drive on board and on land.
 *
 * @param {Object} crossing - from CROSSINGS
 * @returns {Object[]} `type`, `colour`, `lane`, `row`, and its number `order`
 */
export function vehiclesOn({ ship, number }) {
  const key = ship * 100 + number;
  if (loads.has(key)) return loads.get(key);
  const vehicles = [];
  for (let row = 0; row < ROWS; row++)
    for (let lane = 0; lane < LANES; lane++) {
      const chance = lottery(key, row, lane);
      // the lorries stand in the middle, where the deck is highest
      const isLorry = lane == 1 && row < 3 && (row == 1 || chance < 0.5);
      if (row == ROWS - 1 && chance > 0.55) continue;
      const colours = isLorry ? LORRY_COLOURS : CAR_COLOURS;
      const pick = lottery(key + 7, row, lane);
      const kinds = isLorry ? ['lorry', 'crates'] : ['car', 'boot', 'car', 'boot', 'van'];
      vehicles.push({
        type: kinds[Math.floor(pick * kinds.length)],
        colour: colours[Math.floor(lottery(key + 13, lane, row) * colours.length)],
        lane,
        row,
        order: vehicles.length,
      });
    }
  loads.set(key, vehicles);
  return vehicles;
}

/**
 * How far a vehicle has come on a way where it starts and stops.
 *
 * @param {number} length - metres
 * @param {number} time - seconds since it started
 */
export function metresDriven(length, time) {
  const { top, gain, lose } = QUAY_PACE;
  if (time <= 0) return 0;
  // on a short way it never gets up to full speed
  const peak = Math.min(top, Math.sqrt((2 * length * gain * lose) / (gain + lose)));
  const [rise, fall] = [peak / gain, peak / lose];
  const level = (length - (peak * (rise + fall)) / 2) / peak;
  if (time < rise) return (gain * time * time) / 2;
  if (time < rise + level) return peak * (time - rise / 2);
  const left = rise + level + fall - time;
  return left <= 0 ? length : length - (lose * left * left) / 2;
}

/**
 * What a vehicle does at a time before the departure.
 *
 * @param {Object} vehicle - from vehiclesOn
 * @param {number} until - seconds until the ferry leaves
 * @returns {?{phase: string, time: number}} `queueing` or `loading`, and seconds since that began; null before it comes
 */
export function beforeDeparture({ order }, until) {
  const loading = LOADING.first - order * LOADING.between - until;
  if (loading >= 0) return { phase: 'loading', time: loading };
  const queueing = FERRY_QUEUE.first - order * FERRY_QUEUE.between - until;
  return queueing >= 0 ? { phase: 'queueing', time: queueing } : null;
}

/**
 * Seconds since a vehicle began to drive on land; negative while it waits on the deck.
 *
 * @param {Object} vehicle - from vehiclesOn
 * @param {number} since - seconds since the ferry came to the berth
 */
export function sinceUnloading({ order }, since) {
  return since - UNLOADING.first - order * UNLOADING.between;
}
