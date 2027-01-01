/**
 * @file Moves a train that comes from one end of a track, stops at the stations along it, and leaves at the other end.
 */

/** Highest speed in metres per second. */
const LINE_SPEED = 19;

/** Acceleration and braking in metres per second squared. */
const [LINE_ACCELERATION, LINE_BRAKING] = [0.35, 0.5];

/** Seconds between two steps when the time to a stop is worked out. */
const LEAD_STEP = 0.25;

/**
 * A journey. The train comes in at full speed.
 *
 * @param {Object} line - `length` of the track, and `tail`, the metres from the locomotive to the end of the train
 * @param {number} direction - 1 along the track, and -1 the other way
 * @param {Object[]} stops - `front`, where the locomotive stops in metres along the track, and `least`, the seconds the
 *   train stands there, in any order
 * @returns {Object} the journey, with `front`, the place of the locomotive, and `stop`, the number of the next stop or
 *   of the one where the train stands
 */
export function createJourney({ length, tail }, direction, stops) {
  const ordered = [...stops].sort((a, b) => (a.front - b.front) * direction);
  const [start, end] = direction > 0 ? [0, length + tail] : [length, -tail];
  return {
    direction,
    stops: ordered,
    front: start,
    end,
    stop: 0,
    speed: LINE_SPEED,
    standing: 0,
    isOver: false,
  };
}

/**
 * Moves the train one step.
 *
 * @param {Object} journey - from createJourney
 * @param {number} dt - time step in seconds
 */
export function stepJourney(journey, dt) {
  if (journey.standing > 0) {
    journey.standing -= dt;
    if (journey.standing <= 0) journey.stop++;
    return;
  }
  const { direction, stops, stop, end } = journey;
  const next = stops[stop];
  const left = next ? (next.front - journey.front) * direction : Infinity;
  const allowed = Math.sqrt(2 * LINE_BRAKING * Math.max(0, left));
  journey.speed = Math.min(LINE_SPEED, allowed, journey.speed + LINE_ACCELERATION * dt);
  journey.front += Math.max(journey.speed, 0.05) * dt * direction;
  if (left < 0.1) Object.assign(journey, { front: next.front, speed: 0, standing: next.least });
  if ((journey.front - end) * direction >= 0) journey.isOver = true;
}

/**
 * Seconds from the train comes in until the locomotive is at a place.
 *
 * @param {Object} line - as for createJourney
 * @param {number} direction - as for createJourney
 * @param {Object[]} stops - as for createJourney
 * @param {number} place - metres along the track
 */
export function secondsToPlace(line, direction, stops, place) {
  const journey = createJourney(line, direction, stops);
  let seconds = 0;
  while (!journey.isOver && (place - journey.front) * direction > 0.2) {
    stepJourney(journey, LEAD_STEP);
    seconds += LEAD_STEP;
  }
  return seconds;
}
