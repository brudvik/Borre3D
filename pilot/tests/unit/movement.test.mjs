/**
 * @file Tests what moves by itself: the timetable, the cars, and when the church bell strikes.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createTimetable, crossingIsClosed, stepTrain } from '../../src/railway/timetable.js';
import { strokesBetween } from '../../src/sound/bell-hours.js';
import { drive } from '../../src/traffic/driver.js';
import { createRoutes, pointOnRoute } from '../../src/traffic/routes.js';

const LINE = { stop: 3000, length: 53, end: 4600, crossing: 3100 };
const roads = JSON.parse(readFileSync(new URL('../../data/roads.json', import.meta.url), 'utf8'));

test('the train leaves, comes back from the other side, and stops at the same platform', () => {
  const train = createTimetable(LINE);
  const stops = [];
  let before = train.phase;
  for (let t = 0; t < 1200; t += 0.05) {
    stepTrain(train, 0.05);
    if (train.phase == 'stopped' && before != 'stopped') stops.push([train.direction, train.front]);
    before = train.phase;
  }
  assert.ok(stops.length >= 2, `only ${stops.length} stops`);
  assert.deepEqual(stops[0], [-1, 3000 - 53 + 6.5]);
  assert.deepEqual(stops[1], [1, 3000]);
});

test('the barriers are down whenever the train is on the road, and open when it has gone', () => {
  const train = createTimetable(LINE);
  let closed = 0;
  for (let t = 0; t < 1200; t += 0.05) {
    stepTrain(train, 0.05);
    const ends = [train.front + 6.5 * train.direction, train.front - 53 * train.direction];
    const onRoad = Math.min(...ends) < 3100 && Math.max(...ends) > 3100 && train.phase != 'away';
    if (onRoad) assert.ok(crossingIsClosed(train), `open at ${train.front.toFixed(0)}`);
    if (crossingIsClosed(train)) closed += 0.05;
  }
  assert.ok(closed > 20 && closed < 300, `closed for ${closed.toFixed(0)} s of 1200`);
});

test('the bell strikes when the clock passes an hour, and only forwards', () => {
  assert.equal(strokesBetween(16.98, 17.01), 5);
  assert.equal(strokesBetween(16.5, 18.3), 6);
  assert.equal(strokesBetween(11.9, 12), 12);
  assert.equal(strokesBetween(23.95, 0.05), 12);
  assert.equal(strokesBetween(12.95, 13), 1);
  for (const [a, b] of [
    [17, 17.2],
    [17, 17],
    [18, 17.5],
    [18, 12],
  ])
    assert.equal(strokesBetween(a, b), null);
});

test('the lanes are smooth, and cars that meet have room', () => {
  const routes = createRoutes(roads);
  for (const { points, speeds } of routes) {
    assert.equal(points.length, speeds.length);
    for (let i = 4; i < points.length; i++) {
      const [a, b, c] = [points[i - 4], points[i - 2], points[i]];
      const turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
      const degrees = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) * 57.3;
      assert.ok(degrees < 25, `a turn of ${degrees.toFixed(0)}° at ${b.map(Math.round)}`);
    }
  }
  const [out, home] = routes;
  for (const [x, y] of out.points) {
    const nearest = Math.min(...home.points.map(([u, v]) => Math.hypot(u - x, v - y)));
    assert.ok(
      nearest > 2.5,
      `${nearest.toFixed(1)} m between the lanes at ${Math.round(x)}, ${Math.round(y)}`,
    );
  }
});

test('a car stops for people, and drives on when they have gone', () => {
  const [route] = createRoutes(roads);
  const car = { route, distance: 200, speed: 9, waited: 0, number: 0 };
  [car.x, car.y] = pointOnRoute(route, 200);
  const person = pointOnRoute(route, 260);
  for (let t = 0; t < 20; t += 0.02) drive(car, [person], [], 0.02);
  const gap = Math.hypot(car.x - person[0], car.y - person[1]);
  assert.ok(car.speed < 0.1 && gap > 4 && gap < 10, `stopped ${gap.toFixed(1)} m away at ${car.speed} m/s`);
  for (let t = 0; t < 10; t += 0.02) drive(car, [], [], 0.02);
  assert.ok(car.distance > 280, 'it drives on');
});

test('five cars never crash, and never wait forever', () => {
  const routes = createRoutes(roads);
  const cars = Array.from({ length: 5 }, (_, number) => {
    const route = routes[number % 4];
    const distance = route.points.length * (0.12 + 0.17 * number);
    const [x, y] = pointOnRoute(route, distance);
    return { number, route, distance, x, y, speed: 6, waited: 0 };
  });
  let laps = 0;
  let nearest = Infinity;
  for (let t = 0; t < 1500; t += 0.05)
    for (const car of cars) {
      const others = cars.filter((other) => other != car);
      drive(
        car,
        [],
        others.map(({ x, y }) => [x, y]),
        0.05,
      );
      for (const other of others) nearest = Math.min(nearest, Math.hypot(other.x - car.x, other.y - car.y));
      if (car.distance < car.route.points.length - 4) continue;
      const route = routes[(car.number + ++laps) % 4];
      const [x, y] = pointOnRoute(route, 3);
      if (others.some((other) => Math.hypot(other.x - x, other.y - y) < 25)) car.distance -= 0.5;
      else Object.assign(car, { route, distance: 3, speed: 8, x, y });
    }
  assert.ok(laps > 25, `only ${laps} trips`);
  assert.ok(nearest > 1.9, `two cars were ${nearest.toFixed(1)} m apart`);
});
