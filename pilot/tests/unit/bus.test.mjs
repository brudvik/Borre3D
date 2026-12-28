/**
 * @file Tests the bus: the round it drives, the timetable, and that it stops where it should.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BUS_STOPS, createBusLine } from '../../src/bus/bus-line.js';
import {
  arriveAtStop,
  busDoorIsOpen,
  createBusTimetable,
  untilDeparture,
  waitAtStop,
} from '../../src/bus/bus-timetable.js';
import { drive } from '../../src/traffic/driver.js';
import { pointOnRoute } from '../../src/traffic/routes.js';

const data = (name) => JSON.parse(readFileSync(new URL(`../../data/${name}.json`, import.meta.url), 'utf8'));
const line = createBusLine(data('roads'), data('scene'));
const { points } = line.route;
const ends = BUS_STOPS.map(({ isEnd }) => !!isEnd);
const clock = (hour, minute) => (hour * 60 + minute) * 60;

test('the round of the bus is smooth, and ends where it begins', () => {
  assert.ok(points.length > 13000 && points.length < 18000, `${points.length} metres`);
  const [first, last] = [points[0], points[points.length - 1]];
  assert.ok(Math.hypot(first[0] - last[0], first[1] - last[1]) < 3, `${first} and ${last}`);
  const heading = (i) => Math.atan2(points[i + 2][1] - points[i][1], points[i + 2][0] - points[i][0]);
  for (let i = 5; i < points.length - 8; i++) {
    const step = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    assert.ok(step > 0.2 && step < 1.8, `a step of ${step.toFixed(2)} m at ${points[i].map(Math.round)}`);
    const turn = heading(i + 4) - heading(i);
    const degrees = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) * 57.3;
    assert.ok(degrees < 60, `a turn of ${degrees.toFixed(0)}° at ${points[i].map(Math.round)}`);
  }
});

test('the stops come in order along the round', () => {
  assert.equal(line.stops.length, BUS_STOPS.length);
  for (let i = 1; i < line.stops.length; i++)
    assert.ok(line.stops[i] > line.stops[i - 1] + 40, `${BUS_STOPS[i].name}: ${line.stops}`);
  line.stops.forEach((stop, i) => {
    const [x, y] = points[stop];
    assert.ok(Math.hypot(x - BUS_STOPS[i].at[0], y - BUS_STOPS[i].at[1]) < 14, BUS_STOPS[i].name);
  });
  assert.equal(line.barriers.length, 2);
  assert.equal(line.horns.length, 2);
});

test('the bus follows the printed departures, and extra buses run in between', () => {
  const at = (time, isSunday = false) => ({
    now: () => time,
    isSunday: () => isSunday,
    isBoarded: () => false,
  });
  assert.equal(untilDeparture(at(clock(13, 30)), 'horten'), 300);
  assert.equal(untilDeparture(at(clock(13, 30), true), 'horten'), clock(19, 55) - clock(13, 30));
  assert.equal(untilDeparture(at(clock(23, 0)), 'horten'), clock(8, 15));
  const arrive = (time, stop) => {
    const bus = createBusTimetable(ends, at(time), stop);
    bus.next = stop;
    arriveAtStop(bus);
    return bus.timer;
  };
  assert.equal(arrive(clock(13, 30), 0), 300);
  assert.ok(arrive(clock(10, 0), 0) < 120, 'an extra bus goes soon');
  assert.equal(arrive(clock(13, 50), 4), 600);
  assert.ok(arrive(clock(10, 0), 3) < 20, 'a short stop on the way');
});

test('the door is closed before the bus leaves, and visitors do not wait long', () => {
  const plan = { now: () => clock(13, 0), isSunday: () => false, isBoarded: () => true };
  const bus = createBusTimetable(ends, plan, 0);
  bus.timer = 1800;
  let seconds = 0;
  while (!waitAtStop(bus, 0.1)) {
    seconds += 0.1;
    if (bus.timer < 3) assert.ok(!busDoorIsOpen(bus));
  }
  assert.ok(seconds < 45, `${seconds} s`);
  assert.equal(bus.next, 1);
  assert.ok(!busDoorIsOpen(bus));
});

test('the bus drives the whole round in time, and stops at every stop', () => {
  const vehicle = {
    route: line.route,
    nose: 2.9,
    braking: 1.3,
    speed: 0,
    waited: 0,
    number: 0,
    distance: line.stops[0],
  };
  [vehicle.x, vehicle.y] = pointOnRoute(line.route, vehicle.distance);
  let seconds = 0;
  for (const stop of line.stops.slice(1)) {
    while (vehicle.distance < stop - 0.25) {
      drive(vehicle, [], [], 0.05, stop);
      seconds += 0.05;
      assert.ok(seconds < 3000, `stuck at ${vehicle.distance}, on the way to ${stop}`);
    }
    assert.ok(vehicle.speed < 1.2, `arrives at ${vehicle.speed.toFixed(1)} m/s`);
    vehicle.speed = 0;
    if (stop == line.stops[4])
      assert.ok(seconds / 60 > 9 && seconds / 60 < 16, `${(seconds / 60).toFixed(1)} min`);
  }
});
