/**
 * @file Runs the train through the landscape, and keeps the barriers, the obstacles and the register up to date.
 */
import { state } from '../core/state.js';
import { HOUSES, movingObstacles } from '../visitor/collision.js';
import { RAILWAY } from './alignment.js';
import { crossingIsClosed, createTimetable, stepTrain } from './timetable.js';

/** East position of the middle of the locomotive when it stands at the platform. */
const PLATFORM_X = 232;

/** The timetable, or null before the train is built. It is an object so that others can follow it. */
export const train = { timetable: null, barrier: 0 };

/** The parts that move. */
let parts = null;

/** Metres rolled, for the wheels. */
let rolled = 0;

/** The train in the register of houses. */
const record = HOUSES.find((house) => house.name == 'toget');

/** Called when the train has moved. */
let tellMoved = () => {};

/**
 * Sets who wants to know that the train has moved.
 *
 * @param {function(Object): void} listener - gets the train from the register
 */
export function onTrainMoved(listener) {
  tellMoved = listener;
}

/**
 * Puts every vehicle where it should be on the track.
 */
function placeVehicles() {
  const { front, direction } = train.timetable;
  parts.vehicles.forEach(({ group, behind, length, height }, i) => {
    const distance = front - behind * direction;
    const A = RAILWAY.at(distance - 4);
    const B = RAILWAY.at(distance + 4);
    const x = (A[0] + B[0]) / 2;
    const y = (A[1] + B[1]) / 2;
    const angle = Math.atan2(B[1] - A[1], B[0] - A[0]);
    const z = (A[2] + B[2]) / 2;
    group.position.set(x, z + 0.375, -y);
    group.rotation.set(0, angle + (direction < 0 ? Math.PI : 0), Math.atan2(B[2] - A[2], 8) * direction);
    movingObstacles[parts.firstObstacle + i].splice(0, 3, x, y, angle);
    record.boxes[i] = [x, y, angle, length, 3.1, z + 0.4, height];
  });
  record.title = direction > 0 ? 'Persontog mot Horten' : 'Persontog mot Skoppum';
  parts.turnWheels(rolled);
}

/**
 * Moves a visitor who stands on the track out of the way.
 */
function clearTrack() {
  if (state.flying || state.orbiting || state.photoMode) return;
  for (const [x, y, angle, length, width] of movingObstacles.slice(
    parts.firstObstacle,
    parts.firstObstacle + 4,
  )) {
    const along = (state.x - x) * Math.cos(angle) + (state.y - y) * Math.sin(angle);
    const beside = -(state.x - x) * Math.sin(angle) + (state.y - y) * Math.cos(angle);
    if (Math.abs(along) > length + 2 || Math.abs(beside) > width) continue;
    const step = Math.sign(beside || 1) * (width + 0.15) - beside;
    state.x -= Math.sin(angle) * step;
    state.y += Math.cos(angle) * step;
  }
}

/**
 * Starts the timetable with the train at the platform.
 *
 * @param {Object} built - from buildTrain
 * @param {number} crossingX - east position of the level crossing
 * @param {number} end - length of the track in metres
 * @param {function(number): void} moveBarriers - from buildLevelCrossing
 */
export function runTrain(built, crossingX, end, moveBarriers) {
  parts = { ...built, moveBarriers, firstObstacle: movingObstacles.length };
  for (const vehicle of built.vehicles) movingObstacles.push([0, 0, 0, vehicle.length / 2 + 0.4, 1.75]);
  const last = built.vehicles[built.vehicles.length - 1];
  train.timetable = createTimetable({
    stop: RAILWAY.distanceAtX(PLATFORM_X) + 6,
    length: last.behind + last.length / 2,
    end,
    crossing: RAILWAY.distanceAtX(crossingX),
  });
  placeVehicles();
  moveBarriers(0);
}

/**
 * Brings the train to the platform, for visitors who ask to see it.
 */
export function bringTrain() {
  const { stop, length, end, crossing } = train.timetable;
  Object.assign(train.timetable, createTimetable({ stop, length, end, crossing }));
  placeVehicles();
}

/**
 * Moves the train and the barriers for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateTrain(dt) {
  const { front } = train.timetable;
  stepTrain(train.timetable, dt);
  if (train.timetable.front != front) {
    rolled += Math.min(1, Math.abs(train.timetable.front - front));
    placeVehicles();
    clearTrack();
    tellMoved(record);
  }
  const wanted = crossingIsClosed(train.timetable) ? 1 : 0;
  if (train.barrier == wanted) return;
  train.barrier = Math.max(0, Math.min(1, train.barrier + Math.sign(wanted - train.barrier) * dt * 0.22));
  if (Math.abs(train.barrier - wanted) < 0.001) train.barrier = wanted;
  parts.moveBarriers(train.barrier);
}
