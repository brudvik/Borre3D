/**
 * @file Tests the houses of Åsgårdstrand, which have one file each in `data/aasgaardstrand`.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { REPOSITORY, readJson } from './files.mjs';

const FOLDER = 'pilot/data/aasgaardstrand';
const files = readdirSync(path.join(REPOSITORY, FOLDER)).filter((file) => file.endsWith('.json'));
const town = files.map((file) => [file, readJson(`${FOLDER}/${file}`)]);

/** Names of the files in the last commit. */
function committedFiles() {
  try {
    const options = { cwd: REPOSITORY, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    return execFileSync('git', ['ls-tree', '--name-only', `HEAD:${FOLDER}`], options)
      .split('\n')
      .filter((file) => file.endsWith('.json'));
  } catch {
    return [];
  }
}

test('no number in Åsgårdstrand is taken away, and every file has the number of its house', () => {
  assert.deepEqual(
    committedFiles().filter((file) => !files.includes(file)),
    [],
  );
  for (const [file, { id }] of town) assert.equal(`${id}.json`, `AASGAARDSTRAND-${file}`);
});

test('every house in Åsgårdstrand has a title, evidence and sources', () => {
  for (const [file, house] of town) {
    assert.match(house.id, /^AASGAARDSTRAND-\d{3}$/);
    assert.ok(house.title, file);
    assert.ok(['drawn', 'photo', 'map', 'lidar', 'assumed'].includes(house.basis), `${file}: ${house.basis}`);
    for (const list of ['facts', 'sources', 'missing']) assert.ok(Array.isArray(house[list]), `${file} ${list}`);
    assert.ok(house.sources.length, `${file} has no sources`);
    assert.ok(!('address' in house) || house.property, `${file} has an address without a property number`);
  }
});

test('every building in Åsgårdstrand has sensible measures', () => {
  for (const [file, { buildings }] of town) {
    assert.ok(buildings.length, file);
    for (const { box, shape, wall, roof } of buildings) {
      const [x, y, angle, length, width, eaves, ridge] = box;
      assert.ok(box.length === 7 && box.every(Number.isFinite), file);
      assert.ok(x > -1700 && x < 1100 && y < -2500 && y > -4520, `${file} lies outside the town`);
      assert.ok(Math.abs(angle) <= 7 && length > 1 && width > 1 && eaves > 0.5 && ridge >= eaves, file);
      assert.ok(ridge < 20 && ['gable', 'hip', 'flat'].includes(shape) && wall && roof, file);
    }
  }
});

test('no two houses in Åsgårdstrand stand in the same place', () => {
  const middles = town.flatMap(([file, { buildings }]) => buildings.map(({ box }) => [file, box]));
  const isInside = ([x, y], [a, b, angle, length, width]) => {
    const [dx, dy, cos, sin] = [x - a, y - b, Math.cos(angle), Math.sin(angle)];
    return Math.abs(dx * cos + dy * sin) < length / 2 && Math.abs(dy * cos - dx * sin) < width / 2;
  };
  const clashes = middles.flatMap(([file, box]) =>
    middles.filter(([other, place]) => other > file && isInside(place, box)).map(([other]) => `${file} ${other}`),
  );
  assert.deepEqual(clashes, []);
});

test('every window of a dormer in Åsgårdstrand lies on the front of its dormer', () => {
  for (const [file, { buildings }] of town)
    for (const { sill, ridge, features = [] } of buildings.flatMap(({ parts }) => parts?.dormers ?? []))
      for (const [code, , bottom, , height] of features)
        assert.ok(bottom >= sill && bottom + height <= ridge, `${file}: ${code} at ${bottom} in a dormer from ${sill}`);
});
