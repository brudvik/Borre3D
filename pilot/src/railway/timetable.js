/**
 * @file Moves the train along the line: it stops at the stations, and the locomotive runs around it at both ends.
 */

/** Highest speed in metres per second. */
const TRAIN_SPEED = 16;

/** Acceleration in metres per second squared. */
const TRAIN_ACCELERATION = 0.45;

/** Braking in metres per second squared. */
const TRAIN_BRAKING = 0.55;

/** Highest speed of a locomotive that runs around its train, in metres per second. */
const SHUNTING_SPEED = 6;

/** Seconds at a station and at a halt, when the timetable does not say longer. */
const STANDING_TIME = { station: 50, halt: 22 };

/** Seconds the locomotive waits before it is uncoupled, and between two moves. */
const SHUNTING_PAUSE = { first: 14, between: 5, last: 8 };

/** Nobody waits longer than this at a station along the line, in seconds. */
const LONGEST_WAIT = 900;

/** A train that is this much too late to start does not run, in seconds. */
const LATEST_START = 60;

/** A visitor in the coaches does not wait longer than this for the train to leave, in seconds. */
const VISITOR_WAIT = 60;

/** Metres from a stop to where the driver looks ahead to the next one. */
const CLEAR_OF_STATION = 60;

/** The road signals turn red when the train is this near, in metres. The barriers follow some seconds later. */
const WARNING_DISTANCE = 300;

/** The road signals turn red this long before the train leaves the platform, in seconds. */
const WARNING_TIME = 12;

/** The doors are closed this long before the train leaves, in seconds. */
const DOORS_CLOSE = 4;

/** Metres from the middle of the locomotive to its nose. */
const NOSE = 6.5;

/** Seconds in a day. */
const DAY = 86400;

/**
 * Seconds from one time of day to another, between minus and plus twelve hours.
 *
 * @param {number} from - seconds after midnight
 * @param {number} to - seconds after midnight
 */
export function secondsBetween(from, to) {
  return ((((to - from + DAY / 2) % DAY) + DAY) % DAY) - DAY / 2;
}

/**
 * Starts with the train at a platform, on its way towards Horten.
 *
 * The line gives distances along the track in metres: `stops` is the middle of the coaches at each stop on the way to
 * Horten, `isStaffed` tells which of them are stations, `reach` is from there to the middle of the locomotive, `half`
 * is half the length of the coaches, `crossing` is the road with barriers, `crossings` are all roads, and `rounds` has
 * the lengths of the moves when the locomotive runs around its train, for the first stop and for the last.
 *
 * The plan gives the runs of the day, each with a `direction` (1 towards Horten) and `departures`, one for each stop:
 * seconds after midnight, null where it does not stop, and undefined where no time is printed. `now` gives the time,
 * and `isBoarded` tells whether the visitor is in the train. Without a plan, the train goes back and forth.
 *
 * @param {Object} line - as above
 * @param {?Object} [plan] - runs, now and isBoarded
 * @param {number} [at] - the stop where the train stands
 */
export function createTimetable(line, plan = null, at = 2) {
  const train = { ...line, plan, phase: 'stopped', direction: 1, at, next: null, run: null, turn: null };
  Object.assign(train, { speed: 0, stood: 60, timer: STANDING_TIME.station });
  train.front = platform(train);
  return train;
}

/**
 * Where the locomotive stops. The coaches stop at the same place both ways, with the locomotive in front.
 *
 * @param {Object} train - from createTimetable
 * @param {?number} [stop] - number of the stop; otherwise the next one, or the one where the train stands
 * @returns {?number} metres along the track, or null when there are no more stops
 */
export function platform(train, stop = train.next ?? (train.phase == 'stopped' ? train.at : null)) {
  return stop === null ? null : train.stops[stop] + train.reach * train.direction;
}

/**
 * Where the middle of the coaches is, in metres along the track.
 *
 * @param {Object} train - from createTimetable
 */
export function middleOfCoaches(train) {
  return train.phase == 'turning' ? train.stops[train.at] : train.front - train.reach * train.direction;
}

/**
 * Are the doors open? They are locked from just before the train leaves until it stands still again.
 *
 * @param {Object} train - from createTimetable
 */
export function doorsAreOpen(train) {
  if (train.phase == 'turning') return true;
  return train.phase == 'stopped' && train.stood > 1 && train.timer > DOORS_CLOSE;
}

/**
 * Is the train at the last stop in its direction?
 *
 * @param {Object} train - from createTimetable
 */
function isAtEnd({ at, direction, stops }) {
  return at == (direction > 0 ? stops.length - 1 : 0);
}

/**
 * The next stop, or null.
 *
 * @param {Object} train - from createTimetable
 */
export function nextStop({ at, direction, run, stops }) {
  let next = at + direction;
  while (run && run.departures[next] === null) next += direction;
  return stops[next] === undefined ? null : next;
}

/**
 * Finds the next train of the day after the locomotive has turned, and how long to wait for it. When that train starts
 * from the other end, or the visitor waits in the coaches, an extra train goes at once.
 *
 * @param {Object} train - from createTimetable
 * @returns {{run: ?Object, timer: number}}
 */
function planDeparture(train) {
  const extra = { run: null, timer: STANDING_TIME.station };
  if (!train.plan) return extra;
  const now = train.plan.now();
  let first = null;
  for (const run of train.plan.runs()) {
    const start = run.departures[run.direction > 0 ? 0 : train.stops.length - 1];
    let wait = secondsBetween(now, start);
    if (wait < -LATEST_START) wait += DAY;
    if (!first || wait < first.wait) first = { run, wait };
  }
  if (!first || first.run.direction != train.direction) return extra;
  return { run: first.run, timer: Math.max(STANDING_TIME.station / 2, first.wait) };
}

/**
 * Seconds the train stands at a stop along the line.
 *
 * @param {Object} train - from createTimetable
 */
function waitingTime({ run, at, plan, isStaffed }) {
  const least = isStaffed[at] ? STANDING_TIME.station : STANDING_TIME.halt;
  if (!run || run.departures[at] === undefined) return least;
  const wait = secondsBetween(plan.now(), run.departures[at]);
  return Math.max(least / 2, Math.min(LONGEST_WAIT, wait));
}

/**
 * Moves the locomotive around its train.
 *
 * @param {Object} train - from createTimetable
 * @param {number} dt - time step in seconds
 */
function runAround(train, dt) {
  const { turn } = train;
  const moves = train.rounds[train.at ? 1 : 0];
  if (turn.pause > 0) {
    turn.pause -= dt;
    return;
  }
  if (turn.move == moves.length) {
    Object.assign(train, { phase: 'stopped', direction: -train.direction, turn: null, speed: 0 });
    Object.assign(train, planDeparture(train), { front: platform(train) });
    return;
  }
  const left = moves[turn.move] - turn.along;
  const allowed = Math.sqrt(2 * TRAIN_BRAKING * Math.max(0, left));
  train.speed = Math.min(SHUNTING_SPEED, allowed, train.speed + TRAIN_ACCELERATION * dt);
  turn.along += Math.max(train.speed, 0.05) * dt;
  if (left > 0.1) return;
  train.speed = 0;
  turn.move++;
  turn.along = 0;
  turn.pause = turn.move == moves.length ? SHUNTING_PAUSE.last : SHUNTING_PAUSE.between;
}

/**
 * Lets the train stand at the platform, until it is time to leave.
 *
 * @param {Object} train - from createTimetable
 * @param {number} dt - time step in seconds
 */
function standStill(train, dt) {
  train.timer -= dt;
  train.stood += dt;
  if (train.timer > VISITOR_WAIT + 60 && train.plan?.isBoarded?.())
    Object.assign(train, { run: null, timer: VISITOR_WAIT });
  if (train.timer > 0) return;
  train.next = nextStop(train);
  train.phase = 'leaving';
}

/**
 * Moves the train one step.
 *
 * @param {Object} train - from createTimetable
 * @param {number} dt - time step in seconds
 */
export function stepTrain(train, dt) {
  if (train.phase == 'turning') return runAround(train, dt);
  if (train.phase == 'stopped') return standStill(train, dt);
  const left = (platform(train) - train.front) * train.direction;
  if (train.phase == 'leaving') {
    const gone = (train.front - platform(train, train.at)) * train.direction;
    if (gone > CLEAR_OF_STATION) train.phase = 'arriving';
  }
  const allowed = Math.sqrt(2 * TRAIN_BRAKING * Math.max(0, left));
  train.speed = Math.min(TRAIN_SPEED, allowed, train.speed + TRAIN_ACCELERATION * dt);
  train.front += Math.max(train.speed, 0.05) * dt * train.direction;
  if (left >= 0.1) return;
  Object.assign(train, { phase: 'stopped', at: train.next, next: null, speed: 0, stood: 0 });
  train.front = platform(train);
  train.timer = waitingTime(train);
  if (isAtEnd(train))
    Object.assign(train, { phase: 'turning', turn: { move: 0, along: 0, pause: SHUNTING_PAUSE.first } });
}

/**
 * Should the road be closed, with red signals and then the barriers down?
 *
 * @param {Object} train - from createTimetable
 */
export function crossingIsClosed(train) {
  if (train.phase == 'turning') return false;
  const nose = (train.crossing - train.front) * train.direction - NOSE;
  const tail = nose + NOSE + train.reach + train.half;
  if (nose < 0) return tail > -8 && train.phase != 'stopped';
  if (train.phase == 'stopped')
    return nose < WARNING_DISTANCE && !isAtEnd(train) && train.timer < WARNING_TIME;
  // a train that will stop before the road does not close it
  if (train.next !== null && (train.crossing - platform(train)) * train.direction > 0) return false;
  return nose < WARNING_DISTANCE;
}
