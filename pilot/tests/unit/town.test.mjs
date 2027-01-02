/**
 * @file Tests the houses that have one file each, in `data/aasgaardstrand`, `data/adal`, `data/borre`, `data/horten`,
 * `data/granly`, `data/karljohansvern`, `data/keisemark`, `data/langgrunn`,
 * `data/moss`, `data/nykirke`, `data/semb`, `data/skoppum` and `data/bastoy`.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { REPOSITORY, readJson } from './files.mjs';

globalThis.DATA = {};
const { housesOn, numbersGoneBy, stoodOn } = await import('../../src/core/period.js');

/** The day the model shows. */
const { shown } = readJson('pilot/data/period.json');

/** The folders: what the numbers in them begin with, and the area in metres: west, south, east and north. */
const FOLDERS = {
  'pilot/data/aasgaardstrand': ['AASGAARDSTRAND', [-1950, -4520, 1100, -2500]],
  'pilot/data/adal': ['ADAL', [-3400, -3100, -500, 200]],
  'pilot/data/bastoy': ['BASTOY', [2700, -2850, 4640, 1000]],
  'pilot/data/borre': ['BORRE', [-3000, -2500, 2000, 5200]],
  'pilot/data/falkensten': ['FALKENSTEN', [-3400, 4800, 800, 7600]],
  'pilot/data/granly': ['GRANLY', [100, 1000, 800, 2100]],
  'pilot/data/horten': ['HORTEN', [100, 1600, 2600, 5200]],
  'pilot/data/islands': ['OYENE', [-1100, 5880, 2540, 7990]],
  'pilot/data/karljohansvern': ['KARLJOHANSVERN', [1400, 4250, 2700, 5900]],
  'pilot/data/keisemark': ['KEISEMARK', [-460, 2080, 1800, 5150]],
  'pilot/data/langgrunn': ['LANGGRUNN', [700, 400, 1500, 1400]],
  'pilot/data/moss': ['MOSS', [11000, 4000, 12500, 5500]],
  'pilot/data/nykirke': ['NYKIRKE', [-7500, 500, -1000, 9000]],
  'pilot/data/semb': ['SEMB', [-1200, 1300, 200, 2700]],
  'pilot/data/skoppum': ['SKOPPUM', [-3400, 0, -1100, 2700]],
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
    assert.match(
      house.id,
      new RegExp(
        `^(${Object.values(FOLDERS)
          .map(([prefix]) => prefix)
          .join('|')})-\\d{3,4}$`,
      ),
    );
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
      assert.ok(ridge < 26 && ['gable', 'hip', 'flat', 'lean'].includes(shape) && wall && roof, file);
    }
  }
});

test('the model shows a day between 1954 and 1964', () => {
  assert.match(shown, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(shown >= '1954' && shown < '1965', shown);
});

test('houses that came or went say when, as a year, a month or a day', () => {
  for (const [file, house] of town)
    for (const thing of [house, ...house.buildings]) {
      for (const key of ['from', 'to'])
        if (key in thing) assert.match(String(thing[key]), /^\d{4}(-\d{2}(-\d{2})?)?$/, `${file}: ${key}`);
      if (thing.from && thing.to) assert.ok(thing.from < thing.to, `${file} is gone before it is built`);
    }
});

test('a house is shown from the day it was built until the day it was gone', () => {
  assert.ok(stoodOn({}, '1954-06-14'));
  assert.ok(stoodOn({ from: '1961', to: '1964-05-19' }, '1964-05-18'));
  assert.ok(!stoodOn({ from: '1964-05-19' }, '1964-05-18'));
  assert.ok(!stoodOn({ to: '1964-05-18' }, '1964-05-18'));
  const houses = [
    { id: 'BORRE-001', buildings: [{ to: '1961' }, { from: '1962' }] },
    { id: 'BORRE-002', to: '1961', buildings: [{}] },
    { id: 'BORRE-003', buildings: [{ to: '1961' }] },
    { id: 'BORRE-004', from: '1970', buildings: [{}] },
  ];
  assert.deepEqual(housesOn(houses, '1964'), [{ id: 'BORRE-001', buildings: [{ from: '1962' }] }]);
  assert.deepEqual(
    housesOn(houses, '1960').map(({ id }) => id),
    ['BORRE-001', 'BORRE-002', 'BORRE-003'],
  );
  assert.deepEqual(numbersGoneBy(houses, '1964'), ['BORRE-002', 'BORRE-003']);
});

test('no two houses with files stand in the same place at the same time', () => {
  // the dates of a building, or else those of its house
  const middles = town.flatMap(([file, house]) =>
    house.buildings.map(({ box, from = house.from ?? '', to = house.to ?? '9' }) => [file, box, from, to]),
  );
  const isInside = ([x, y], [a, b, angle, length, width]) => {
    const [dx, dy, cos, sin] = [x - a, y - b, Math.cos(angle), Math.sin(angle)];
    return Math.abs(dx * cos + dy * sin) < length / 2 && Math.abs(dy * cos - dx * sin) < width / 2;
  };
  const clashes = middles.flatMap(([file, box, from, to]) =>
    middles
      .filter(
        ([other, place, start, end]) => other > file && start < to && from < end && isInside(place, box),
      )
      .map(([other]) => `${file} ${other}`),
  );
  assert.deepEqual(clashes, []);
});

test('every window of a dormer in Åsgårdstrand lies on the front of its dormer', () => {
  for (const [file, { buildings }] of town)
    for (const { sill, ridge, features = [] } of buildings.flatMap(({ parts }) => parts?.dormers ?? []))
      for (const [code, , bottom, , height] of features)
        assert.ok(
          bottom >= sill && bottom + height <= ridge,
          `${file}: ${code} at ${bottom} in a dormer from ${sill}`,
        );
});

/** The kinds of fences that `src/houses/town-gardens.js` can build. */
const FENCE_KINDS = 'boards capped dark footing grey guards masonry pickets rail stone wire'.split(' ');

test('every fence in the files is of a kind that can be built, and has a height', () => {
  for (const [number, house] of town)
    for (const [, kind, high] of house.garden?.fences ?? []) {
      assert.ok(FENCE_KINDS.includes(kind), `${number}: unknown fence «${kind}»`);
      assert.ok(high > 0, `${number}: a fence of ${kind} without a height is not drawn`);
    }
});

test('every tree in the files is of a kind that can be planted', () => {
  const source = readFileSync(path.join(REPOSITORY, 'pilot/src/vegetation/tree-types.js'), 'utf8');
  for (const [number, house] of town)
    for (const [kind] of house.garden?.trees ?? [])
      assert.match(source, new RegExp(`^  ${kind}:`, 'm'), `${number}: unknown tree «${kind}»`);
});
