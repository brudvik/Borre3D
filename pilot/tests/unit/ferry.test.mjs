/**
 * @file Tests the ferries: the timetable, the way over the fjord, and the vehicles that drive on board and on land.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const read = (name) => readFileSync(new URL(`../../${name}`, import.meta.url), 'utf8');
vm.runInThisContext(read('src/vendor/three.min.js'));
const [
  scene,
  east,
  period,
  skoppum,
  bastoy,
  lystlunden,
  hospital,
  folkSchool,
  brewery,
  semb,
  glenne,
  solhoiden,
  apenes,
  langgrunn,
  birkely,
  steinsnes,
  karljohansvern,
  islands,
  adal,
  skoppumNorth,
  southShore,
  kjaer,
  nykirke,
  kopstad,
  falkensten,
  vikveien,
  borrevannet,
  skogland,
  keisemark,
  keisemarkskogen,
  westCountry,
] = [
  'scene',
  'east',
  'period',
  'skoppum-land',
  'bastoy-land',
  'lystlunden-land',
  'hospital-land',
  'folk-school-land',
  'brewery-land',
  'semb-land',
  'glenne-land',
  'solhoiden-land',
  'apenes-land',
  'langgrunn-land',
  'birkely-land',
  'steinsnes-land',
  'karljohansvern-land',
  'islands-land',
  'adal-land',
  'skoppum-north-land',
  'south-shore-land',
  'kjaer-land',
  'nykirke-land',
  'kopstad-land',
  'falkensten-land',
  'vikveien-land',
  'borrevannet-land',
  'skogland-land',
  'keisemark-land',
  'keisemarkskogen-land',
  'west-country',
].map((name) => JSON.parse(read(`data/${name}.json`)));
globalThis.DATA = {
  scene,
  east,
  period,
  'skoppum-land': skoppum,
  'bastoy-land': bastoy,
  'lystlunden-land': lystlunden,
  'hospital-land': hospital,
  'folk-school-land': folkSchool,
  'brewery-land': brewery,
  'semb-land': semb,
  'glenne-land': glenne,
  'solhoiden-land': solhoiden,
  'apenes-land': apenes,
  'langgrunn-land': langgrunn,
  'birkely-land': birkely,
  'steinsnes-land': steinsnes,
  'karljohansvern-land': karljohansvern,
  'islands-land': islands,
  'adal-land': adal,
  'skoppum-north-land': skoppumNorth,
  'south-shore-land': southShore,
  'kjaer-land': kjaer,
  'nykirke-land': nykirke,
  'kopstad-land': kopstad,
  'falkensten-land': falkensten,
  'vikveien-land': vikveien,
  'borrevannet-land': borrevannet,
  'skogland-land': skogland,
  'keisemark-land': keisemark,
  'keisemarkskogen-land': keisemarkskogen,
  'west-country': westCountry,
};
const { groundHeight } = await import('../../src/core/terrain.js');
const { BERTHS, SEA_LEVEL } = await import('../../src/ferry/berths.js');
const { beforeDeparture, metresDriven, sinceUnloading, vehiclesOn } =
  await import('../../src/ferry/cargo.js');
const { sailingPlace } = await import('../../src/ferry/ferry-route.js');
const { CROSSINGS, CROSSING_TIME, shipAt } = await import('../../src/ferry/ferry-timetable.js');
const { poseOnWay, vehicleWay } = await import('../../src/ferry/quay-traffic.js');
const { DECKS, HULL_HALF, SHIPS } = await import('../../src/ferry/ship-plan.js');
const { isFreeOnShip, shipFooting } = await import('../../src/ferry/ship-walk.js');

/** Lengths and widths of the vehicles, as in lorry-model.js, which needs a page. */
const SIZES = {
  car: [2.2, 0.9, [1.3, -1.25]],
  boot: [2.2, 0.9, [1.3, -1.25]],
  van: [2.2, 0.95, [1.3, -1.25]],
  lorry: [3.65, 1.15, [2.35, -1.75]],
  crates: [3.65, 1.15, [2.35, -1.75]],
};
const DAY = 86400;
const hours = (seconds) =>
  `${Math.floor(seconds / 3600)}.${String(Math.floor(seconds / 60) % 60).padStart(2, '0')}`;

test('each ship leaves from where it came, and has time to unload and load', () => {
  assert.equal(CROSSINGS.flat().filter(({ isPrinted }) => isPrinted).length, 24);
  for (const all of CROSSINGS)
    all.forEach((crossing, i) => {
      const next = all[(i + 1) % all.length];
      const rest = ((next.at - crossing.at + DAY) % DAY) - crossing.takes;
      assert.equal(next.from, 1 - crossing.from, hours(next.at));
      assert.ok(rest > 330, `${rest} seconds before ${hours(next.at)}`);
    });
});

test('the ships never lie in the same berth, and pass each other well apart', () => {
  let nearest = Infinity;
  for (let clock = 0; clock < DAY; clock += 5) {
    const [a, b] = [0, 1].map((ship) => shipAt(ship, clock));
    assert.ok(a.isSailing || b.isSailing || a.berth != b.berth, `both in ${a.berth} at ${hours(clock)}`);
    if (!a.isSailing || !b.isSailing) continue;
    const [p, q] = [a, b].map((status, i) =>
      sailingPlace(status.last.from, status.since, HULL_HALF.length * SHIPS[i].scale[0], status.crossing),
    );
    nearest = Math.min(nearest, Math.hypot(p.x - q.x, p.y - q.y));
  }
  assert.ok(nearest > 150, `${nearest.toFixed(0)} metres`);
});

test('the ferries sail in water, smoothly, and end at the ramps', () => {
  for (const from of [0, 1])
    for (const { scale } of SHIPS) {
      const [reach, beam] = [HULL_HALF.length * scale[0], HULL_HALF.beam * scale[1]];
      let before = null;
      for (let since = 0; since <= CROSSING_TIME; since += 2) {
        const { x, y, angle } = sailingPlace(from, since, reach, CROSSING_TIME);
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        const fromBerth = Math.min(...BERTHS.map(({ tip }) => Math.hypot(tip[0] - x, tip[1] - y)));
        if (fromBerth > 90)
          for (const [a, b] of [-1, 0, 1].flatMap((e) => [-1, 1].map((f) => [e * reach, f * beam]))) {
            const ground = groundHeight(x + cos * a + sin * b, y + sin * a - cos * b);
            assert.ok(ground < SEA_LEVEL, `aground at ${x | 0}, ${y | 0}: ${ground.toFixed(1)}`);
          }
        if (before) {
          const step = Math.hypot(x - before.x, y - before.y) / 2;
          const turn = Math.atan2(Math.sin(angle - before.angle), Math.cos(angle - before.angle)) / 2;
          assert.ok(step < 9, `${step.toFixed(1)} m/s`);
          assert.ok(Math.abs(turn) < 0.03, `turns ${turn.toFixed(3)} at ${since}`);
        }
        before = { x, y, angle };
      }
      const { x, y } = sailingPlace(from, CROSSING_TIME, reach, CROSSING_TIME);
      const { tip } = BERTHS[1 - from];
      assert.ok(Math.abs(Math.hypot(x - tip[0], y - tip[1]) - reach) < 0.3, 'the end is at the ramp');
    }
});

/**
 * Every vehicle that is on a quay at a time. Those that wait on the deck are not counted.
 *
 * @param {number} berth - 0 in Horten and 1 in Moss
 * @param {number} clock - seconds after midnight
 */
function vehiclesAt(berth, clock) {
  const found = [];
  const add = (kind, vehicle, time, ship) => {
    const way = vehicleWay(berth, kind, vehicle, ship, SHIPS[ship].scale);
    const distance = metresDriven(way.length, time);
    if (kind == 'unloading' && distance >= way.length - 0.01) return;
    found.push([`${kind} ${vehicle.type} ${vehicle.lane}/${vehicle.row}`, vehicle, way, distance]);
  };
  for (const ship of [0, 1]) {
    const status = shipAt(ship, clock);
    if (!status.isSailing && status.berth == berth)
      for (const vehicle of vehiclesOn(status.last)) {
        const time = sinceUnloading(vehicle, status.since - status.crossing);
        if (time >= 0) add('unloading', vehicle, time, ship);
      }
    if (status.next.from == berth)
      for (const vehicle of vehiclesOn(status.next)) {
        const now = beforeDeparture(vehicle, status.until);
        if (now) add(now.phase, vehicle, now.time, ship);
      }
  }
  return found.map(([name, { type }, way, distance]) => {
    const [half, side, axles] = SIZES[type];
    return { name, half, side, ...poseOnWay(berth, way, distance, axles) };
  });
}

/**
 * Do two vehicles overlap?
 *
 * @param {Object} a - from vehiclesAt
 * @param {Object} b - from vehiclesAt
 */
function overlap(a, b) {
  if (Math.hypot(a.x - b.x, a.y - b.y) > a.half + b.half + 1) return false;
  return [a, b].every((one) => {
    const [cos, sin] = [Math.cos(one.angle), Math.sin(one.angle)];
    return [
      [cos, sin],
      [-sin, cos],
    ].every(([ux, uy]) => {
      const reach = ({ angle, half, side }) =>
        Math.abs(Math.cos(angle) * ux + Math.sin(angle) * uy) * half +
        Math.abs(-Math.sin(angle) * ux + Math.cos(angle) * uy) * side;
      return Math.abs((a.x - b.x) * ux + (a.y - b.y) * uy) < reach(a) + reach(b);
    });
  });
}

test('no vehicle drives into another on the quays', () => {
  const crashes = new Set();
  for (const { at } of CROSSINGS.flat())
    // from when the queue begins until the last car has driven away
    for (let clock = at - 1150; clock < at; clock += 2)
      for (const berth of [0, 1]) {
        const all = vehiclesAt(berth, (clock + DAY) % DAY);
        all.forEach((a, i) => {
          for (const b of all.slice(i + 1))
            if (overlap(a, b))
              crashes.add(`${BERTHS[berth].name}: ${a.name} and ${b.name} at ${hours(clock)}`);
        });
      }
  assert.deepEqual([...crashes].slice(0, 12), [], `${crashes.size} in all`);
});

test('one can walk from the car deck to the open deck on top', () => {
  const goals = { passengers: false, upper: false };
  const start = [-20, 0, 2.1];
  const seen = new Set([start.map((v) => v.toFixed(1)).join()]);
  for (const queue = [start]; queue.length;) {
    const [along, across, feet] = queue.shift();
    if (feet > DECKS.passengers - 0.2 && Math.abs(along) < 3) goals.passengers = true;
    if (feet > DECKS.upper - 0.1) goals.upper = true;
    for (const [da, db] of [
      [0.2, 0],
      [-0.2, 0],
      [0, 0.2],
      [0, -0.2],
    ]) {
      const [a, b] = [along + da, across + db];
      if (Math.abs(a) > 31 || !isFreeOnShip(a, b, feet, 2)) continue;
      const height = shipFooting(a, b, feet);
      if (height === null || height === undefined) continue;
      const key = [a, b, height].map((v) => v.toFixed(1)).join();
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push([a, b, height]);
    }
  }
  assert.deepEqual(goals, { passengers: true, upper: true });
});
