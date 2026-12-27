/**
 * @file Moves the train along the line: it arrives, stops, leaves, and comes back the other way.
 */

/** Highest speed in metres per second. */
const TRAIN_SPEED = 19;

/** Acceleration in metres per second squared. */
const TRAIN_ACCELERATION = 0.45;

/** Braking in metres per second squared. */
const TRAIN_BRAKING = 0.55;

/** Seconds at the platform. */
const AT_PLATFORM = 50;

/** Seconds from the train disappears until it comes back. */
const OUT_OF_SIGHT = 35;

/** The barriers close when the train is this near, in metres. */
const WARNING_DISTANCE = 300;

/** The barriers close this long before the train leaves the platform, in seconds. */
const WARNING_TIME = 9;

/**
 * Starts with the train at the platform, on its way towards Horten.
 *
 * The line gives distances along the track in metres: `stop` is where the middle of the locomotive stops, `length` is
 * from there to the end of the last carriage, `end` is the length of the track, and `crossing` is where the road is.
 *
 * @param {Object} line - stop, length, end and crossing
 */
export function createTimetable(line) {
  return { ...line, phase: 'stopped', direction: 1, front: line.stop, speed: 0, timer: AT_PLATFORM };
}

/**
 * Where the locomotive stops. From Horten it pulls from the other end, and the carriages stop at the same place.
 *
 * @param {Object} train - from createTimetable
 */
function platform(train) {
  return train.direction > 0 ? train.stop : train.stop - train.length + 6.5;
}

/**
 * Moves the train one step.
 *
 * @param {Object} train - from createTimetable
 * @param {number} dt - time step in seconds
 */
export function stepTrain(train, dt) {
  if (train.phase == 'stopped' || train.phase == 'away') {
    train.timer -= dt;
    if (train.timer > 0) return;
    if (train.phase == 'away') {
      train.direction = -train.direction;
      train.front = train.direction > 0 ? train.length : train.end - train.length;
      train.speed = TRAIN_SPEED;
      train.phase = 'arriving';
    } else train.phase = 'leaving';
    return;
  }
  const left = (platform(train) - train.front) * train.direction;
  const allowed = train.phase == 'arriving' ? Math.sqrt(2 * TRAIN_BRAKING * Math.max(0, left)) : TRAIN_SPEED;
  train.speed = Math.min(TRAIN_SPEED, allowed, train.speed + TRAIN_ACCELERATION * dt);
  train.front += Math.max(train.speed, 0.05) * dt * train.direction;
  if (train.phase == 'arriving' && left < 0.1) {
    Object.assign(train, { phase: 'stopped', front: platform(train), speed: 0, timer: AT_PLATFORM });
  } else if (train.front > train.end - 10 || train.front < 10) {
    Object.assign(train, { phase: 'away', speed: 0, timer: OUT_OF_SIGHT });
  }
}

/**
 * Should the barriers be down?
 *
 * @param {Object} train - from createTimetable
 */
export function crossingIsClosed(train) {
  if (train.phase == 'away') return false;
  const nose = (train.crossing - train.front) * train.direction - 6.5;
  const tail = nose + 6.5 + train.length;
  if (nose < 0) return tail > -8 && train.phase != 'stopped';
  if (train.phase == 'stopped') return nose < WARNING_DISTANCE && train.timer < WARNING_TIME;
  // a train that will stop before the road does not close it
  if (train.phase == 'arriving' && (train.crossing - platform(train)) * train.direction > 0) return false;
  return nose < WARNING_DISTANCE;
}
