/**
 * @file Tests the train of the main line: its timetable, its stops, and that one train is gone before the next comes.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAIN_LINE_RUNS, mainLineRunsOn } from '../../src/railway/main-line-departures.js';
import { createJourney, secondsToPlace, stepJourney } from '../../src/railway/through-train.js';

/** The line in the model: its length, the train behind the locomotive, and where the locomotive stops. */
const LINE = { length: 5880, tail: 73 };
const STATIONS = { skoppum: 4415, adal: 966 };
const REACH = 33;

/**
 * The stops of a train in one direction.
 *
 * @param {number} direction - 1 towards the north
 */
const stopsOf = (direction) => [
  { front: STATIONS.skoppum + REACH * direction, least: 45 },
  { front: STATIONS.adal + REACH * direction, least: 25 },
];

/**
 * Runs a train to the end, and gives the seconds it took and where it stood still.
 *
 * @param {number} direction - 1 towards the north
 * @param {Object[]} stops - for createJourney
 */
function travel(direction, stops) {
  const journey = createJourney(LINE, direction, stops);
  const stood = [];
  let seconds = 0;
  for (; !journey.isOver && seconds < 3000; seconds += 0.05) {
    const wasStanding = journey.standing > 0;
    stepJourney(journey, 0.05);
    if (journey.standing > 0 && !wasStanding) stood.push(journey.front);
  }
  return { seconds, stood, journey };
}

test('the train stops at both stations, at the same place both ways, and leaves the model', () => {
  for (const direction of [1, -1]) {
    const { stood, journey } = travel(direction, stopsOf(direction));
    assert.ok(journey.isOver, 'the train never left');
    const middles = stood.map((front) => front - REACH * direction);
    const wanted = direction > 0 ? [STATIONS.adal, STATIONS.skoppum] : [STATIONS.skoppum, STATIONS.adal];
    assert.deepEqual(middles, wanted);
  }
});

test('the time to a station is known before the train comes', () => {
  const stops = stopsOf(-1);
  const seconds = secondsToPlace(LINE, -1, stops, stops[0].front);
  const journey = createJourney(LINE, -1, stops);
  let real = 0;
  for (; journey.standing <= 0; real += 0.05) stepJourney(journey, 0.05);
  assert.ok(Math.abs(seconds - real) < 2, `${seconds} and ${real}`);
});

test('the timetable has the trains that the papers printed', () => {
  const clock = ({ time }) =>
    `${Math.floor(time / 3600)}.${String(Math.floor((time % 3600) / 60)).padStart(2, '0')}`;
  const sunday = mainLineRunsOn({ isSunday: true, isFriday: false });
  const monday = mainLineRunsOn({ isSunday: false, isFriday: false });
  const friday = mainLineRunsOn({ isSunday: false, isFriday: true });
  assert.equal(friday.length, monday.length + 1);
  const count = (runs, way) => runs.filter(({ direction }) => direction == way).length;
  assert.deepEqual([count(monday, 1), count(sunday, 1)], [9, 9]);
  assert.equal(count(monday, -1), 9);
  const midday = MAIN_LINE_RUNS.filter(({ direction }) => direction < 0).map(clock);
  assert.ok(midday.includes('10.20') && midday.includes('15.21'), midday.join(' '));
  assert.ok(MAIN_LINE_RUNS.every(({ time }) => time >= 0 && time < 86400));
});

test('one train has gone before the next one comes', () => {
  for (const day of [
    { isSunday: true, isFriday: false },
    { isSunday: false, isFriday: true },
  ]) {
    const visits = mainLineRunsOn(day)
      .map(({ direction, time, stopsHere }) => {
        const stops = stopsHere ? stopsOf(direction) : [];
        const place = STATIONS.skoppum + REACH * direction;
        const start = time - (stopsHere ? 60 : 0) - secondsToPlace(LINE, direction, stops, place);
        return [start, start + travel(direction, stops).seconds + 60];
      })
      .sort((a, b) => a[0] - b[0]);
    visits.slice(1).forEach(([start], i) => assert.ok(start > visits[i][1], `${start} and ${visits[i][1]}`));
  }
});
