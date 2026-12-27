/**
 * @file Tests the numbers behind the weather.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHANGING, CONDITIONS, approach, changingWeather, soak } from '../../src/weather/conditions.js';

test('every kind of weather has the same numbers', () => {
  const keys = Object.keys(CONDITIONS.scattered);
  for (const [name, values] of Object.entries(CONDITIONS)) assert.deepEqual(Object.keys(values), keys, name);
});

test('the weather changes softly, and gets all the way', () => {
  for (const target of Object.values(CONDITIONS)) {
    const current = { ...CONDITIONS.scattered };
    let frames = 0;
    while (!approach(current, target, 0.02)) {
      assert.ok(current.sight > 0 && current.sight <= 9000.001);
      assert.ok(++frames < 1000, 'it never arrives');
    }
    assert.deepEqual(current, target);
  }
});

test('rain soaks the ground quickly, and it dries slowly', () => {
  const current = { rain: 1, wet: 0 };
  const seconds = (goal) => {
    let time = 0;
    for (; Math.abs(current.wet - goal) > 1e-6 && time < 200; time += 0.05) soak(current, 0.05);
    return time;
  };
  assert.ok(seconds(1) < 10);
  current.rain = 0;
  const drying = seconds(0);
  assert.ok(drying > 50 && drying < 70, `${drying.toFixed(0)} s`);
});

test('changing weather goes through known kinds, and starts over', () => {
  const round = CHANGING.reduce((sum, [, minutes]) => sum + minutes, 0);
  const seen = new Set();
  for (let minutes = 0; minutes < round; minutes += 0.1) seen.add(changingWeather(minutes));
  assert.deepEqual([...seen].sort(), ['clear', 'overcast', 'rain', 'scattered']);
  assert.equal(changingWeather(round + 0.01), changingWeather(0));
});
