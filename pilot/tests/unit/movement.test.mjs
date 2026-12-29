/**
 * @file Tests what moves by itself: the cars, the clocks, and when the church bell strikes, and where the sea is heard.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { norwegianTime } from '../../src/core/norwegian-time.js';
import { secondsBetween } from '../../src/railway/timetable.js';
import { strokesBetween } from '../../src/sound/bell-hours.js';
import { distanceToSea, harbourShare } from '../../src/sound/sea-nearness.js';
import { drive } from '../../src/traffic/driver.js';
import { barrierStop, createRoutes, pointOnRoute } from '../../src/traffic/routes.js';

const data = (name) => JSON.parse(readFileSync(new URL(`../../data/${name}.json`, import.meta.url), 'utf8'));
const roads = data('roads');
const { northRoad } = data('scene');

test('the time in between two clocks goes past midnight', () => {
  assert.equal(secondsBetween(86000, 400), 800);
  assert.equal(secondsBetween(400, 86000), -800);
  assert.ok(norwegianTime() >= 0 && norwegianTime() < 86400);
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

test('the sea is heard near the shore, and laps in the harbours', () => {
  // the land rises towards the west, and the sea begins at x = 100
  const beach = (x) => (100 - x) / 20;
  assert.equal(distanceToSea(120, 0, beach), 0);
  assert.ok(distanceToSea(80, 0, beach) > 14 && distanceToSea(80, 0, beach) < 40);
  assert.equal(distanceToSea(-500, 0, beach), Infinity);
  assert.equal(harbourShare(470, -3600), 1);
  assert.equal(harbourShare(200, -1500), 0);
});

test('the lanes are smooth, and cars that meet have room', () => {
  const routes = createRoutes(roads, northRoad);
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
  const [route] = createRoutes(roads, northRoad);
  const car = { route, distance: 200, speed: 9, waited: 0, number: 0 };
  [car.x, car.y] = pointOnRoute(route, 200);
  const person = pointOnRoute(route, 260);
  for (let t = 0; t < 20; t += 0.02) drive(car, [{ x: person[0], y: person[1] }], [], 0.02);
  const gap = Math.hypot(car.x - person[0], car.y - person[1]);
  assert.ok(car.speed < 0.1 && gap > 4 && gap < 10, `stopped ${gap.toFixed(1)} m away at ${car.speed} m/s`);
  for (let t = 0; t < 10; t += 0.02) drive(car, [], [], 0.02);
  assert.ok(car.distance > 280, 'it drives on');
});

test('cars wait in line before closed barriers, and drive on when they open', () => {
  const crossing = createRoutes(roads, northRoad).filter((route) => barrierStop(route) < Infinity);
  assert.ok(crossing.length >= 2, `${crossing.length} routes cross the railway`);
  for (const route of crossing) {
    const line = barrierStop(route);
    const cars = [40, 62].map((back, number) => {
      const [x, y] = pointOnRoute(route, line - back);
      return {
        number,
        route,
        distance: line - back,
        speed: route.speeds[Math.floor(line - back)],
        waited: 0,
        x,
        y,
      };
    });
    const run = (seconds, barrier) => {
      for (let t = 0; t < seconds; t += 0.02)
        for (const car of cars) {
          const others = cars.filter((other) => other != car);
          drive(car, [], others, 0.02, barrier);
        }
    };
    run(60, line);
    const [first, second] = cars;
    assert.ok(
      first.speed == 0 && Math.abs(first.distance - line) < 1,
      `stops ${line - first.distance} m before`,
    );
    assert.ok(second.speed < 0.1 && first.distance - second.distance > 4.7, 'the next car waits behind it');
    run(30, Infinity);
    assert.ok(first.distance > line + 40 && second.distance > line + 20, 'both drive on');
  }
});

test('a car that is too near to stop clears the crossing', () => {
  const route = createRoutes(roads, northRoad).find((one) => barrierStop(one) < Infinity);
  const line = barrierStop(route);
  const [x, y] = pointOnRoute(route, line - 3);
  const car = { number: 0, route, distance: line - 3, speed: 12, waited: 0, x, y };
  for (let t = 0; t < 4; t += 0.02) drive(car, [], [], 0.02, line);
  assert.ok(car.distance > line + 20, `stands ${car.distance - line} m past the line`);
});

test('five cars never crash, and never wait forever', () => {
  const routes = createRoutes(roads, northRoad);
  const cars = Array.from({ length: 5 }, (_, number) => {
    const route = routes[number % 4];
    const distance = route.points.length * (0.12 + 0.17 * number);
    const [x, y] = pointOnRoute(route, distance);
    return { number, route, distance, x, y, speed: 6, waited: 0 };
  });
  let laps = 0;
  let nearest = Infinity;
  for (let t = 0; t < 2400; t += 0.05)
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

/** Drives cars behind a bus that stands still until a moment, and gives the shortest way between any two of them. */
const queueBehindBus = (route, backs, standing, seconds) => {
  const at = 620;
  const place = (distance) => {
    const [x, y] = pointOnRoute(route, distance);
    return { route, distance, x, y, speed: 0, waited: 0 };
  };
  const bus = { ...place(at), number: 0, nose: 2.9, braking: 1.3 };
  const cars = backs.map((back, number) => ({ ...place(at - back), number }));
  const between = [];
  for (let t = 0; t < seconds; t += 0.04) {
    if (t > standing) drive(bus, [], cars, 0.04);
    const [a, b] = [-1, 1].map((step) => pointOnRoute(route, bus.distance + step));
    const heading = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const long = [-3.6, 0, 3.6].map((along) => {
      const [x, y] = [bus.x + Math.cos(heading) * along, bus.y + Math.sin(heading) * along];
      return { x, y, heading, number: -1 };
    });
    for (const car of cars)
      drive(
        car,
        long,
        cars.filter((other) => other != car),
        0.04,
      );
    const inOrder = [bus, ...cars].map(({ distance }) => distance).sort((a, b) => b - a);
    between.push(Math.min(...inOrder.slice(1).map((distance, i) => inOrder[i] - distance)));
  }
  return { bus, cars, between };
};

test('cars in a queue behind the bus never drive into each other, however long it stands', () => {
  for (const route of createRoutes(roads, northRoad)) {
    const { cars, between } = queueBehindBus(route, [40, 65, 90], 60, 110);
    assert.ok(Math.min(...between) > 4.8, `${Math.min(...between).toFixed(1)} m between two of them`);
    assert.ok(
      cars.every(({ distance }) => distance > 700),
      'all drive on',
    );
  }
});

test('cars that stand in each other come apart', () => {
  const [route] = createRoutes(roads, northRoad);
  const { between } = queueBehindBus(route, [60, 60, 61], 0, 60);
  assert.ok(between.at(-1) > 4.8, `${between.at(-1).toFixed(1)} m between them`);
});
