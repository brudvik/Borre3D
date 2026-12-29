/**
 * @file Tests the train: stops, doors, barriers, whistle, timetable, and the locomotive that runs around its train.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bellStroke } from '../../src/sound/bell-tone.js';
import { lampIsLit } from '../../src/railway/crossing-lamps.js';
import { runsOn } from '../../src/railway/departures.js';
import { createTimetable, crossingIsClosed, doorsAreOpen, stepTrain } from '../../src/railway/timetable.js';
import { whistleSignal } from '../../src/railway/whistle-signals.js';
import { stepInside, walkInside } from '../../src/visitor/cabin-walk.js';

const LINE = {
  stops: [960, 2640, 4478, 5460, 6640, 7950],
  isStaffed: [true, false, true, false, false, true],
  reach: 30,
  half: 23,
  crossing: 4610,
  crossings: [4610, 4988, 5516, 6597],
  rounds: [
    [60, 280, 90],
    [80, 360, 210],
  ],
};

/**
 * Runs the train for some seconds.
 *
 * @param {Object} train - from createTimetable
 * @param {number} seconds - how long
 * @param {function(Object, number): void} visit - called after every step with the train as it was before
 */
function follow(train, seconds, visit) {
  for (let t = 0; t < seconds; t += 0.05) {
    const before = { ...train };
    stepTrain(train, 0.05);
    visit(before, t);
  }
}

test('the train stops everywhere, turns at both ends, and the coaches always stop at the same place', () => {
  const train = createTimetable(LINE);
  const stops = [];
  const turns = [];
  follow(train, 3600, (before) => {
    const isMoving = (phase) => phase == 'arriving' || phase == 'leaving';
    if (isMoving(before.phase) && !isMoving(train.phase)) stops.push([train.direction, train.at]);
    if (before.phase == 'turning' && train.phase == 'stopped') turns.push([train.direction, train.front]);
    if (train.phase == 'stopped')
      assert.equal(train.front - train.reach * train.direction, LINE.stops[train.at]);
  });
  const wanted = [
    ...[3, 4, 5].map((at) => [1, at]),
    ...[4, 3, 2, 1, 0].map((at) => [-1, at]),
    ...[1, 2, 3].map((at) => [1, at]),
  ];
  assert.deepEqual(stops.slice(0, wanted.length), wanted);
  assert.deepEqual(turns.slice(0, 2), [
    [-1, 7950 - 30],
    [1, 960 + 30],
  ]);
});

test('the doors are locked whenever the coaches move, and open at every stop', () => {
  const train = createTimetable(LINE);
  const opened = new Set();
  follow(train, 3600, (before) => {
    const isRolling = train.front != before.front && train.phase != 'turning' && before.phase != 'turning';
    if (isRolling) assert.ok(!doorsAreOpen(train), `open at ${train.front.toFixed(0)}`);
    if (doorsAreOpen(train)) opened.add(train.at);
  });
  assert.equal(opened.size, LINE.stops.length);
});

test('the barriers are down whenever the train is on the road, and open when it has gone', () => {
  const train = createTimetable(LINE);
  let closed = 0;
  follow(train, 3600, () => {
    const ends = [train.front + 6.5 * train.direction, train.front - 53 * train.direction];
    const onRoad = Math.min(...ends) < 4610 && Math.max(...ends) > 4610;
    if (onRoad) assert.ok(crossingIsClosed(train), `open at ${train.front.toFixed(0)}`);
    if (crossingIsClosed(train)) closed += 0.05;
  });
  assert.ok(closed > 40 && closed < 400, `closed for ${closed.toFixed(0)} s of 3600`);
});

test('the road signal flashes slowly in white, and fast in red when the road is closed', () => {
  const flashes = (colour, isClosed) => {
    let count = 0;
    let before = true;
    for (let time = 0; time < 60; time += 0.01) {
      const isLit = lampIsLit(colour, isClosed, time);
      if (isLit && !before) count++;
      before = isLit;
    }
    return count;
  };
  assert.ok(flashes('red', true) > 1.5 * flashes('white', false));
  assert.equal(flashes('white', true) + flashes('red', false), 0);
});

test('the bell at the crossing starts loud and dies away', () => {
  const stroke = bellStroke(8000, 610);
  const loudest = (from, to) =>
    stroke.slice(from * 8000, to * 8000).reduce((most, value) => Math.max(most, Math.abs(value)), 0);
  assert.equal(loudest(0, 0.1), 1);
  assert.ok(loudest(0.3, 0.4) < 0.3 && loudest(1, 1.1) < 0.01);
});

test('the whistle sounds before crossings, on the way in to every stop, and when the train leaves', () => {
  const train = createTimetable(LINE);
  const signals = [];
  follow(train, 900, (before) => {
    const signal = whistleSignal(before, train);
    if (signal) signals.push([train.direction, signal, Math.round(train.front / 10) * 10]);
  });
  assert.deepEqual(signals.slice(0, 4), [
    // the crossing is just ahead of the platform on the way to Horten
    [1, 'long', 4510],
    [1, 'long', 4590],
    // on the way in to Langgrunn
    [1, 'long', 5340],
    // the crossing after Langgrunn
    [1, 'long', 5490],
  ]);
  // every stop hears the train come and leave
  const heard = { arriving: new Set(), leaving: new Set() };
  const other = createTimetable(LINE);
  follow(other, 2400, (before) => {
    if (!whistleSignal(before, other)) return;
    if (before.phase == 'stopped') heard.leaving.add(before.at);
    else if (other.next !== null) heard.arriving.add(other.next);
  });
  assert.equal(heard.leaving.size, LINE.stops.length);
  assert.equal(heard.arriving.size, LINE.stops.length);
});

test('the trains follow the timetable, and the locomotive has time to turn', () => {
  for (const isSunday of [false, true]) {
    let clock = 7 * 3600;
    const runs = runsOn(isSunday);
    const train = createTimetable(LINE, { runs: () => runs, now: () => clock }, 5);
    // the first journey is an extra one, for those who have just come
    train.timer = 1e9;
    Object.assign(train, { phase: 'turning', turn: { move: 0, along: 0, pause: 1 } });
    const done = [];
    for (let t = 0; t < 15.5 * 3600; t += 0.1) {
      const before = train.phase;
      stepTrain(train, 0.1);
      clock += 0.1;
      if (before != 'stopped' || train.phase != 'leaving' || !train.run) continue;
      const time = train.run.departures[train.at];
      if (time === undefined) continue;
      assert.ok(Math.abs(clock - time) < 40, `${Math.round(clock - time)} s late from ${train.at}`);
      if (train.at == 0 || train.at == 5) done.push(train.run);
    }
    assert.equal(done.length, runs.length);
    assert.equal(new Set(done).size, runs.length);
  }
});

test('a visitor in the coaches does not wait for hours', () => {
  const plan = { runs: () => runsOn(false), now: () => 23 * 3600, isBoarded: () => false };
  const train = createTimetable(LINE, plan, 5);
  Object.assign(train, { phase: 'turning', turn: { move: 0, along: 0, pause: 1 } });
  follow(train, 600, () => {});
  assert.equal(train.phase, 'stopped');
  assert.ok(train.timer > 3600);
  plan.isBoarded = () => true;
  follow(train, 70, () => {});
  assert.equal(train.phase, 'leaving');
});

test('a passenger walks in the aisle, sits down, and gets up again', () => {
  const cabin = {
    isFree: (along, across) => Math.abs(across) < 0.2 && Math.abs(along) < 5,
    seatAt: (along, side) => ({ along: Math.round(along), across: side, aisle: 0 }),
  };
  const place = { along: 0, across: 0, seat: null, push: 0 };
  const walk = (forward, sideways, seconds) => {
    // the vehicle points north, and so does the visitor
    const angle = Math.PI / 2;
    for (let t = 0; t < seconds; t += 0.02)
      walkInside(place, stepInside({ forward, sideways }, 0, angle, 0.02), cabin, 0.02);
  };
  walk(1, 0, 1);
  assert.ok(place.along > 1.3 && Math.abs(place.across) < 1e-6, `${place.along}, ${place.across}`);
  walk(1, 0, 10);
  assert.ok(place.along < 5);
  walk(0, 1, 1);
  assert.deepEqual([place.seat?.across, place.across], [1, 1]);
  walk(1, 0, 1);
  assert.ok(place.seat, 'still sitting');
  walk(0, -1, 0.4);
  assert.equal(place.seat, null);
});
