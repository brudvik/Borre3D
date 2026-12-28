/**
 * @file Tests that the ground never covers the railway, on any of the terrain meshes.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const read = (name) => readFileSync(new URL(`../../${name}`, import.meta.url), 'utf8');
vm.runInThisContext(read('src/vendor/three.min.js'));
globalThis.DATA = { scene: JSON.parse(read('data/scene.json')) };
const railway = await import('../../src/railway/alignment.js');
const { GROUND_LAYERS } = await import('../../src/ground/ground-layers.js');
const { bedPoints, digTrackBeds, drawnHeight } = await import('../../src/ground/track-bed.js');

const { LEVEL_CROSSINGS } = await import('../../src/railway/crossings.js');

const { RAILWAY, MAIN_LINE, LOOP_LINE, SKOPPUM_SIDING, YARD_TRACKS } = railway;
const tracks = [RAILWAY, MAIN_LINE, LOOP_LINE, SKOPPUM_SIDING, ...YARD_TRACKS];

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

test('the road meets the planks at every crossing', () => {
  for (const { at } of LEVEL_CROSSINGS) {
    const [x, y, level, angle] = RAILWAY.at(RAILWAY.distanceAt(...at));
    for (const across of [-1.7, 1.7]) {
      const place = [x - Math.sin(angle) * across, y + Math.cos(angle) * across];
      const below = level + 0.28 - Math.max(...GROUND_LAYERS.map((layer) => drawnHeight(layer, ...place)));
      assert.ok(below > -0.05 && below < 0.15, `${below.toFixed(2)} m below the planks at ${at}`);
    }
  }
});
