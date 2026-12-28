/**
 * @file Tests that the flags wave calmly, also when the page has been open for hours.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceWaves, FLAG_GRID, flagLift, shapeFlag } from '../../src/landmarks/flag-motion.js';

const LENGTH = 3.5;
const FREE_END = FLAG_GRID[0] * (FLAG_GRID[1] + 1);

/**
 * The highest speed of the free end in metres per second, and how far out it is on average.
 *
 * @param {number} wind - metres per second
 * @param {number} start - seconds since the page was opened
 */
function watch(wind, start) {
  let [way, before, fastest, sum] = [start * 2, null, 0, 0];
  for (let i = 0; i < 1800; i++) {
    const lift = flagLift(wind, start + i / 60, 1);
    way = advanceWaves(way, lift, 1 / 60);
    let end;
    shapeFlag(LENGTH, lift, way, (n, ...point) => n == FREE_END && (end = point));
    if (before) fastest = Math.max(fastest, Math.hypot(...end.map((value, k) => value - before[k])) * 60);
    before = end;
    sum += end[0];
  }
  return { fastest, out: sum / 1800 / LENGTH };
}

test('the free end moves slowly, and no faster after ten hours', () => {
  for (const start of [0, 36000]) {
    const { fastest } = watch(9, start);
    assert.ok(fastest > 0.3 && fastest < 1.6, `${fastest.toFixed(2)} m/s after ${start} s`);
  }
});

test('the flag hangs in fog and flies in rain', () => {
  const [fog, fair, rain] = [3, 9, 16].map((wind) => watch(wind, 0).out);
  assert.ok(fog < 0.45 && fair > fog + 0.15 && rain > fair + 0.1 && rain > 0.85, `${[fog, fair, rain]}`);
});
