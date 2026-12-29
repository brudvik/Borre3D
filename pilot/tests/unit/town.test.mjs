/**
 * @file Tests the houses that have one file each, in `data/aasgaardstrand`, `data/borre`, `data/horten` and
 * `data/moss`.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { REPOSITORY, readJson } from './files.mjs';

/** The folders: what the numbers in them begin with, and the area in metres: west, south, east and north. */
const FOLDERS = {
  'pilot/data/aasgaardstrand': ['AASGAARDSTRAND', [-1700, -4520, 1100, -2500]],
  'pilot/data/borre': ['BORRE', [-3000, -2500, 2000, 3500]],
  'pilot/data/horten': ['HORTEN', [900, 2500, 2500, 5200]],
  'pilot/data/moss': ['MOSS', [11000, 4000, 12500, 5500]],
};

const town = Object.entries(FOLDERS).flatMap(([folder, [prefix, area]]) =>
  readdirSync(path.join(REPOSITORY, folder))
    .filter((file) => file.endsWith('.json'))
    .map((file) => [`${prefix}-${path.parse(file).name}`, readJson(`${folder}/${file}`), area]),
);

/**
 * Names of the files in the last commit.
 *
 * @param {string} FOLDER - folder with one file for each house
 */
function committedFiles(FOLDER) {
  try {
    const options = { cwd: REPOSITORY, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    return execFileSync('git', ['ls-tree', '--name-only', `HEAD:${FOLDER}`], options)
      .split('\n')
      .filter((file) => file.endsWith('.json'));
  } catch {
    return [];
  }
}

test('no number is taken away, and every file has the number of its house', () => {
  for (const folder of Object.keys(FOLDERS)) {
    const files = readdirSync(path.join(REPOSITORY, folder));
    assert.deepEqual(
      committedFiles(folder).filter((file) => !files.includes(file)),
      [],
    );
  }
  for (const [file, { id }] of town) assert.equal(id, file);
});

test('every house with a file has a title, evidence and sources', () => {
  for (const [file, house] of town) {
    assert.match(house.id, /^(AASGAARDSTRAND|BORRE|HORTEN|MOSS)-\d{3}$/);
    assert.ok(house.title, file);
    assert.ok(['drawn', 'photo', 'map', 'lidar', 'assumed'].includes(house.basis), `${file}: ${house.basis}`);
    for (const list of ['facts', 'sources', 'missing'])
      assert.ok(Array.isArray(house[list]), `${file} ${list}`);
    assert.ok(house.sources.length, `${file} has no sources`);
    assert.ok(!('address' in house) || house.property, `${file} has an address without a property number`);
  }
});

test('every building in the files has sensible measures', () => {
  for (const [file, { buildings }, [west, south, east, north]] of town) {
    assert.ok(buildings.length, file);
    for (const { box, shape, wall, roof } of buildings) {
      const [x, y, angle, length, width, eaves, ridge] = box;
      assert.ok(box.length === 7 && box.every(Number.isFinite), file);
      assert.ok(x > west && x < east && y > south && y < north, `${file} lies outside the area`);
      assert.ok(Math.abs(angle) <= 7 && length > 1 && width > 1 && eaves > 0.5 && ridge >= eaves, file);
      assert.ok(ridge < 20 && ['gable', 'hip', 'flat'].includes(shape) && wall && roof, file);
    }
  }
});

test('no two houses with files stand in the same place', () => {
  const middles = town.flatMap(([file, { buildings }]) => buildings.map(({ box }) => [file, box]));
  const isInside = ([x, y], [a, b, angle, length, width]) => {
    const [dx, dy, cos, sin] = [x - a, y - b, Math.cos(angle), Math.sin(angle)];
    return Math.abs(dx * cos + dy * sin) < length / 2 && Math.abs(dy * cos - dx * sin) < width / 2;
  };
  const clashes = middles.flatMap(([file, box]) =>
    middles
      .filter(([other, place]) => other > file && isInside(place, box))
      .map(([other]) => `${file} ${other}`),
  );
  assert.deepEqual(clashes, []);
});

test('every window of a dormer in Åsgårdstrand lies on the front of its dormer', () => {
  for (const [file, { buildings }] of town)
    for (const { sill, ridge, features = [] } of buildings.flatMap(({ parts }) => parts?.dormers ?? []))
      for (const [code, , bottom, , height] of features)
        assert.ok(bottom >= sill && bottom + height <= ridge, `${file}: ${code} at ${bottom} in a dormer from ${sill}`);
});
