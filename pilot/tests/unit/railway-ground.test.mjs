/**
 * @file Tests that the ground never covers the railway or the road to Skoppum, on any of the terrain meshes.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const read = (name) => readFileSync(new URL(`../../${name}`, import.meta.url), 'utf8');
vm.runInThisContext(read('src/vendor/three.min.js'));
globalThis.DATA = {
  scene: JSON.parse(read('data/scene.json')),
  east: JSON.parse(read('data/east.json')),
  'skoppum-land': JSON.parse(read('data/skoppum-land.json')),
  'bastoy-land': JSON.parse(read('data/bastoy-land.json')),
  'lystlunden-land': JSON.parse(read('data/lystlunden-land.json')),
  'hospital-land': JSON.parse(read('data/hospital-land.json')),
  'brewery-land': JSON.parse(read('data/brewery-land.json')),
  'folk-school-land': JSON.parse(read('data/folk-school-land.json')),
  'semb-land': JSON.parse(read('data/semb-land.json')),
  'glenne-land': JSON.parse(read('data/glenne-land.json')),
  'solhoiden-land': JSON.parse(read('data/solhoiden-land.json')),
  'apenes-land': JSON.parse(read('data/apenes-land.json')),
  'langgrunn-land': JSON.parse(read('data/langgrunn-land.json')),
  'birkely-land': JSON.parse(read('data/birkely-land.json')),
  'steinsnes-land': JSON.parse(read('data/steinsnes-land.json')),
  'karljohansvern-land': JSON.parse(read('data/karljohansvern-land.json')),
  'islands-land': JSON.parse(read('data/islands-land.json')),
  'adal-land': JSON.parse(read('data/adal-land.json')),
  'skoppum-north-land': JSON.parse(read('data/skoppum-north-land.json')),
  'south-shore-land': JSON.parse(read('data/south-shore-land.json')),
  'kjaer-land': JSON.parse(read('data/kjaer-land.json')),
  'nykirke-land': JSON.parse(read('data/nykirke-land.json')),
  'kopstad-land': JSON.parse(read('data/kopstad-land.json')),
  'falkensten-land': JSON.parse(read('data/falkensten-land.json')),
  'vikveien-land': JSON.parse(read('data/vikveien-land.json')),
  'borrevannet-land': JSON.parse(read('data/borrevannet-land.json')),
  'skogland-land': JSON.parse(read('data/skogland-land.json')),
  'keisemark-land': JSON.parse(read('data/keisemark-land.json')),
  'keisemarkskogen-land': JSON.parse(read('data/keisemarkskogen-land.json')),
  'west-country': JSON.parse(read('data/west-country.json')),
};
const railway = await import('../../src/railway/alignment.js');
const { GROUND_LAYERS } = await import('../../src/ground/ground-layers.js');
const { bedPoints, digBelowRoads, digTrackBeds } = await import('../../src/ground/track-bed.js');
const { drawnHeight } = await import('../../src/ground/drawn-height.js');

const { LEVEL_CROSSINGS, RAVEIEN_CROSSING, besideCrossingRoad } =
  await import('../../src/railway/crossings.js');

const { ADAL_LOOP, ADAL_SIDING, GOODS_LINE, RAILWAY, MAIN_LINE, NORTH_LINE, LOOP_LINE } = railway;
const { SKOPPUM_SIDING, YARD_TRACKS } = railway;
const tracks = [
  RAILWAY,
  NORTH_LINE,
  MAIN_LINE,
  LOOP_LINE,
  GOODS_LINE,
  SKOPPUM_SIDING,
  ADAL_LOOP,
  ADAL_SIDING,
  ...YARD_TRACKS,
];

test('no cutting is so deep that the track is lost in the ground', () => {
  for (const [x, y, highest] of bedPoints(RAILWAY, LEVEL_CROSSINGS))
    for (const layer of GROUND_LAYERS.filter(({ grid }) => grid.d < 20)) {
      const above = drawnHeight(layer, x, y) - highest;
      assert.ok(above < 0.9, `${layer.name}: ${above.toFixed(2)} m too high at ${x | 0}, ${y | 0}`);
    }
});

test('the ground lies below the top of the ballast everywhere', () => {
  digTrackBeds(GROUND_LAYERS, tracks, LEVEL_CROSSINGS);
  for (const [x, y, highest] of tracks.map((track) => bedPoints(track, LEVEL_CROSSINGS)).flat())
    for (const layer of GROUND_LAYERS) {
      const above = drawnHeight(layer, x, y) - highest;
      assert.ok(above < 0.08, `${layer.name}: ${above.toFixed(2)} m too high at ${x | 0}, ${y | 0}`);
    }
});

test('no crack shows around the small, fine tiles at the bridges', () => {
  const grids = GROUND_LAYERS.map(({ grid }) => grid);
  for (const fine of grids.filter((grid) => grid.fine)) {
    const whole = grids.find((grid) => !grid.fine && grid.picture == fine.picture);
    const unlowered = { grid: whole, lowerBy: () => 0 };
    for (let k = 0; k < fine.ny; k++)
      for (const i of [0, fine.nx - 1]) {
        const [x, y] = [fine.x0 + i * fine.d, fine.y0 - k * fine.d];
        const crack = Math.abs(fine.H[k * fine.nx + i] / 100 - drawnHeight(unlowered, x, y));
        assert.ok(crack < 0.02, `${fine.picture}: ${crack.toFixed(2)} m at ${x}, ${y}`);
      }
  }
});

test('the road meets the planks at every crossing', () => {
  for (const { at, heading } of LEVEL_CROSSINGS) {
    if (heading !== undefined) continue;
    const [track, s] = railway.trackAt(tracks, at);
    const [x, y, level, angle] = track.at(s);
    for (const across of [-1.7, 1.7]) {
      const place = [x - Math.sin(angle) * across, y + Math.cos(angle) * across];
      const below = level + 0.28 - Math.max(...GROUND_LAYERS.map((layer) => drawnHeight(layer, ...place)));
      assert.ok(below > -0.05 && below < 0.15, `${below.toFixed(2)} m below the planks at ${at}`);
    }
  }
});

test('the asphalt on Raveien is as high as the rails all the way across, and even up to them', () => {
  const { at, heading } = RAVEIEN_CROSSING;
  const drawn = (x, y) => Math.max(...GROUND_LAYERS.map((layer) => drawnHeight(layer, x, y)));
  const middle = RAILWAY.distanceAt(...at);
  let checked = 0;
  for (let s = middle - 9; s <= middle + 9; s += 0.25) {
    const [x, y, level, angle] = RAILWAY.at(s);
    for (const across of [-1.6, -0.8, -0.6, 0, 0.6, 0.8, 1.6]) {
      const place = [x - Math.sin(angle) * across, y + Math.cos(angle) * across];
      if (besideCrossingRoad(RAVEIEN_CROSSING, ...place) > -0.6) continue;
      const below = level + 0.375 - drawn(...place);
      assert.ok(below > 0.004 && below < 0.035, `${below.toFixed(3)} m below the rails at ${place}`);
      checked++;
    }
  }
  assert.ok(checked > 200, `${checked} places`);
  // nothing for the cars to bump into: the slope changes little from metre to metre in both lanes
  for (const lane of [-2.4, -1.5, 0, 1.5, 2.4]) {
    const heights = Array.from({ length: 61 }, (_, i) => {
      const along = i - 30;
      return drawn(
        at[0] + Math.cos(heading) * along - Math.sin(heading) * lane,
        at[1] + Math.sin(heading) * along + Math.cos(heading) * lane,
      );
    });
    for (let i = 1; i < 60; i++) {
      const bump = Math.abs(heights[i + 1] - 2 * heights[i] + heights[i - 1]);
      assert.ok(bump < 0.035, `${bump.toFixed(3)} m at ${i - 30} m, ${lane} m from the middle`);
    }
  }
});

/** Heights of the drawn ground at points across a road, metres from its middle. */
const heightsAcross = (road, i, places) => {
  const [[x0, y0], [x1, y1]] = [road[i - 1], road[i + 1]];
  const length = Math.hypot(x1 - x0, y1 - y0);
  return places.map((v) => {
    const place = [road[i][0] - ((y1 - y0) / length) * v, road[i][1] + ((x1 - x0) / length) * v];
    return Math.max(...GROUND_LAYERS.map((layer) => drawnHeight(layer, ...place)));
  });
};

test('the road from Skoppum to Borre is even from edge to edge', () => {
  const { bridges } = DATA.scene;
  const road = JSON.parse(read('data/roads.json')).sandeveien;
  digBelowRoads(GROUND_LAYERS, [road]);
  let checked = 0;
  for (let i = 1; i < road.length - 1; i++) {
    const [x, y] = road[i];
    if (x > -506 || bridges.some(({ at }) => Math.hypot(at[0] - x, at[1] - y) < 12)) continue;
    const [before, after] = [-1, 0].map((k) =>
      Math.atan2(road[i + k + 1][1] - road[i + k][1], road[i + k + 1][0] - road[i + k][0]),
    );
    if (Math.cos(after - before) < 0.8) continue; // a corner has no direction to measure across
    const heights = heightsAcross(road, i, [-2.4, -1.2, 0, 1.2, 2.4]);
    const uneven = Math.max(...heights) - Math.min(...heights);
    assert.ok(uneven < 0.15, `${uneven.toFixed(2)} m between the edges at ${x}, ${y}`);
    checked++;
  }
  assert.ok(checked > 70, `${checked} places`);
});

/** 1 when an outline goes against the clock, -1 when it goes with it. */
const turnOf = (outline) =>
  Math.sign(
    outline.reduce((sum, [ax, ay], i) => {
      const [bx, by] = outline[(i + 1) % outline.length];
      return sum + ax * by - bx * ay;
    }, 0),
  );

/** Is a point inside an outline? */
const isInside = ([x, y], outline) =>
  outline.reduce((inside, [ax, ay], i) => {
    const [bx, by] = outline[(i + 1) % outline.length];
    return ay > y != by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay) ? !inside : inside;
  }, false);

test('the ponds have water between their banks', () => {
  const ground = (x, y) => Math.max(...GROUND_LAYERS.map((layer) => drawnHeight(layer, x, y)));
  for (const { outline, level, walls = [] } of DATA.scene.ponds) {
    // four metres in from the middle of a side is far out in the water, at least at some of the sides
    const inwards = outline.map(([ax, ay], i) => {
      const [bx, by] = outline[(i + 1) % outline.length];
      const reach = (4 * turnOf(outline)) / Math.hypot(bx - ax, by - ay);
      return ground((ax + bx) / 2 - (by - ay) * reach, (ay + by) / 2 + (bx - ax) * reach);
    });
    assert.ok(Math.min(...inwards) < level - 0.8, 'the pond is too shallow');
    // measured straight out from the middle of every side, since a pond may have bays
    const sides = outline.map((a, i) => [a, outline[(i + 1) % outline.length]]);
    const turn = turnOf(outline);
    for (const [[ax, ay], [bx, by]] of sides) {
      const out = (3.5 * turn) / Math.hypot(bx - ax, by - ay);
      const [x, y] = [(ax + bx) / 2 + (by - ay) * out, (ay + by) / 2 - (bx - ax) * out];
      // a dam of stone holds the water there, and not a bank
      if (walls.some((wall) => isInside([x, y], wall))) continue;
      const low = level - ground(x, y);
      assert.ok(low < 0.05, `the bank is ${low.toFixed(2)} m too low at ${x}, ${y}`);
    }
  }
});
