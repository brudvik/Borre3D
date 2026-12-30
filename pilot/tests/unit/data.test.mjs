/**
 * @file Tests the data files. House numbers must never change, because people refer to them.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { REPOSITORY, ownFiles, readJson } from './files.mjs';

const register = readJson('pilot/data/register.json');
const ids = readJson('pilot/data/register-ids.json');
const places = readJson('pilot/data/places.json');
const facades = readJson('pilot/data/facades.json');
const buildings = readJson('pilot/data/buildings.json');

/** The list of numbers in the last commit, or null if there is none. */
function committedIds() {
  try {
    const options = { cwd: REPOSITORY, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    return JSON.parse(execFileSync('git', ['show', 'HEAD:pilot/data/register-ids.json'], options));
  } catch {
    return null;
  }
}

test('house numbers are never changed or reused', () => {
  const before = committedIds();
  const former = Object.fromEntries(register.map(({ name, formerId }) => [name, formerId]));
  for (const [name, id] of Object.entries(before ?? {}))
    if (former[name] != id) assert.equal(ids[name], id, name);
  const numbers = Object.values(ids);
  numbers.push(...Object.values(former).filter(Boolean));
  assert.equal(new Set(numbers).size, numbers.length);
});

test('every house in the register has its permanent number', () => {
  for (const { id, name } of register) {
    assert.match(id, /^(BORRE|HORTEN|SKOPPUM)-\d{3}$/);
    assert.equal(ids[name], id, name);
  }
});

test('every house has a title, evidence and sources', () => {
  const kinds = ['drawn', 'photo', 'map', 'lidar', 'assumed'];
  for (const house of register) {
    assert.ok(house.title, house.id);
    assert.ok(kinds.includes(house.basis), `${house.id}: ${house.basis}`);
    assert.ok(house.boxes.length && house.boxes.every((box) => box.length === 7), house.id);
    assert.ok(
      Array.isArray(house.sources) && Array.isArray(house.facts) && Array.isArray(house.missing),
      house.id,
    );
  }
});

test('facades belong to houses that exist', () => {
  const names = new Set(buildings.map(({ name }) => name));
  assert.deepEqual(
    Object.keys(facades).filter((name) => !names.has(name)),
    [],
  );
});

test('every place in the menu exists', () => {
  const [page] = ownFiles(['.html'], 'pilot/src/page').filter(({ name }) => name.endsWith('index.html'));
  for (const [, place] of page.text.matchAll(/data-place="([^"]+)"/g)) assert.ok(place in places, place);
});

test('wires hang between poles, and nothing stands inside Granly skole', () => {
  const { poles, wires, farHouses, westTrees } = readJson('pilot/data/scene.json');
  for (const [a, b] of wires) {
    assert.ok(poles[a] && poles[b], `${a}-${b}`);
    assert.ok(Math.hypot(poles[a][0] - poles[b][0], poles[a][1] - poles[b][1]) < 80, `${a}-${b}`);
  }
  const school = register.find((house) => house.name == 'granly_skole');
  const places = [...farHouses, ...westTrees.map(([, x, y]) => [x, y])];
  for (const { box } of school.boxes.map((box) => (Array.isArray(box) ? { box } : box))) {
    const [x, y, angle, length, width] = box;
    const isInside = ([px, py]) => {
      const [dx, dy] = [px - x, py - y];
      const along = Math.abs(dx * Math.cos(angle) + dy * Math.sin(angle));
      return along < length / 2 && Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle)) < width / 2;
    };
    assert.deepEqual(places.filter(isInside), []);
  }
});

test('no tree grows in the sea', () => {
  const { sea } = readJson('pilot/pipeline/config/north.json');
  const isInSea = ([, x, y]) => {
    const crossings = sea.filter(([ax, ay], number) => {
      const [bx, by] = sea[(number + 1) % sea.length];
      return ay > y != by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax);
    });
    return crossings.length % 2 == 1;
  };
  assert.deepEqual(readJson('pilot/data/scene.json').westTrees.filter(isInSea), []);
});

test('no two trees stand in the same place in Horten', () => {
  const [west, south, east, north] = readJson('pilot/pipeline/config/horten-town.json').area;
  const places = readJson('pilot/data/scene.json')
    .westTrees.filter(([, x, y]) => west <= x && x <= east && south <= y && y <= north)
    .map(([, x, y]) => `${x},${y}`);
  assert.deepEqual(
    places.filter((place, number) => places.indexOf(place) != number),
    [],
  );
});
