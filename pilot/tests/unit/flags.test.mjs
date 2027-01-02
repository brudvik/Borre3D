/**
 * @file Tests that the flags follow a wind with gusts and lulls, also when the page has been open for hours.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FLAG_GRID, moveCloth, restingCloth, shapeFlag } from '../../src/landmarks/flag-motion.js';
import { WIND_HEADING, windAt } from '../../src/weather/gusts.js';

const LENGTH = 3.5;
const FREE_END = FLAG_GRID[0] * (FLAG_GRID[1] + 1);

/**
 * Follows the free end of a flag for three minutes: its highest speed in metres per second, and how far out it is, as a
 * share of the flag: on average, at the least and at the most.
 *
 * @param {number} wind - metres per second
 * @param {number} start - seconds since the page was opened
 */
function watch(wind, start) {
  const cloth = restingCloth(windAt(wind, start, 0, 0), start * 2);
  let before = null;
  let fastest = 0;
  const outs = [];
  for (let i = 0; i < 10800; i++) {
    moveCloth(cloth, windAt(wind, start + i / 60, 0, 0), 1 / 60);
    let end;
    shapeFlag(LENGTH, cloth, (n, ...point) => n == FREE_END && (end = point));
    if (before) fastest = Math.max(fastest, Math.hypot(...end.map((value, k) => value - before[k])) * 60);
    before = end;
    outs.push(end[0] / LENGTH);
  }
  const mean = outs.reduce((sum, out) => sum + out, 0) / outs.length;
  return { fastest, mean, least: Math.min(...outs), most: Math.max(...outs) };
}

test('the free end never jerks, and moves no faster after ten hours', () => {
  for (const start of [0, 36000]) {
    const { fastest } = watch(9, start);
    assert.ok(fastest > 0.5 && fastest < 2.6, `${fastest.toFixed(2)} m/s after ${start} s`);
  }
});

test('the flag hangs in fog and flies in rain', () => {
  const [fog, fair, rain] = [3, 9, 16].map((wind) => watch(wind, 0).mean);
  assert.ok(fog < 0.5 && fair > fog + 0.15 && rain > fair + 0.1 && rain > 0.8, `${[fog, fair, rain]}`);
});

test('on an ordinary day the flag both sinks in a lull and stands out in a gust', () => {
  const { least, most } = watch(9, 0);
  assert.ok(least < 0.45 && most > 0.85, `from ${least.toFixed(2)} to ${most.toFixed(2)}`);
});

test('a gust comes to the flag downwind some seconds later', () => {
  const [east, north] = [70 * Math.cos(WIND_HEADING), 70 * Math.sin(WIND_HEADING)];
  for (let time = 0; time < 60; time += 7)
    assert.ok(Math.abs(windAt(9, time, 0, 0).speed - windAt(9, time + 10, east, north).speed) < 0.01);
});
