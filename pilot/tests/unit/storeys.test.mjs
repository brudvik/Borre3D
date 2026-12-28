/**
 * @file Tests the floors and stairs inside houses.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addFloor, floorAt } from '../../src/core/storeys.js';

addFloor({ at: [100, 50], angle: 0, half: [5, 3], heights: [10, 10], along: 'x' });
addFloor({ at: [100, 50], angle: 0, half: [5, 3], heights: [13, 13], along: 'x' });
addFloor({ at: [108, 50], angle: 0, half: [3, 1], heights: [10, 13], along: 'x' });

test('the visitor stands on the storey they came from', () => {
  assert.equal(floorAt(98, 51, 10), 10);
  assert.equal(floorAt(98, 51, 13), 13);
  assert.equal(floorAt(98, 51, 9.5), 10);
  assert.equal(floorAt(98, 51, 5), null);
  assert.equal(floorAt(120, 50, 10), null);
});

test('a stair leads from one storey to the next', () => {
  let feet = 10;
  for (let x = 105; x <= 111; x += 0.1) feet = floorAt(x, 50, feet);
  assert.ok(feet > 12.9);
});
