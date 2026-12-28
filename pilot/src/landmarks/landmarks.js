/**
 * @file Builds the hand-drawn buildings in a fixed order.
 */
import { paveChurchPaths, paveParkPaths } from '../church/churchyard-paths.js';
import { buildChurchGate, buildWallSteps } from '../church/churchyard.js';
import { buildMausoleum } from '../church/mausoleum.js';
import { buildWarMemorial } from '../church/war-memorial.js';
import { paint } from '../core/materials.js';
import { buildKiosk, buildRoadTriangle } from '../crossroads/road-furniture.js';
import { buildSolbakken } from './solbakken.js';
import { buildHortenGoods } from './horten-goods.js';
import { buildHortenStation } from './horten-station.js';
import { buildSkoppumStation } from './skoppum-station.js';
import { buildStation } from './station.js';
import { buildTownHall } from './town-hall.js';
import { buildVadlatun } from './vadlatun.js';
import { addBarn, buildVassbann } from './vassbann.js';
import { buildVicarage, buildVicarageWing } from './vicarage.js';

/**
 * Builds all landmarks. The order matters, because the random numbers are drawn in order.
 */
export async function buildLandmarks() {
  buildChurchGate();
  paveChurchPaths();
  buildMausoleum();
  buildWallSteps();
  buildWarMemorial();
  paveParkPaths();
  buildRoadTriangle();
  buildTownHall();
  buildStation();

  buildSolbakken();
  buildVassbann();

  addBarn('vassbaann_laave', {
    wall: '#6e2f2a',
    roof: '#70564c',
    extras(build, hatch, l, w, eaves, ridge) {
      for (const Z of [-3.2, 0, 3]) hatch('g', Z, eaves - 0.9, 0.55, 0.95, l);
      hatch('g', -1.5, eaves + 1.6, 0.6, 0.8, l);
      hatch('g', 1.5, eaves + 1.9, 0.6, 0.95, l);
      build.box(0.05, 0.1, 2 * w, paint('#5b2723'), l + 0.03, eaves - 1.3, 0);
      for (let i = 0; i < 5; i++) hatch('l', -12 + i * 6, eaves - 1, 0.7, 0.6, w);
      build.box(4.2, 4, 0.12, paint('#5b2723'), 2, 0.1, w + 0.05);
      build.box(1.4, 2.2, 0.1, paint('#3a2a26'), -7, 0.1, w + 0.05);
      // low extension towards the road
      build.box(5, 3.4, 3, paint('#6e2f2a', { kind: 1, side: 2 }), l - 2.5, -0.2, w + 1.5);
      build.face(
        paint('#70564c', { kind: 3, side: 2 }),
        [l - 5.3, 3.0, w + 3.4],
        [l + 0.4, 3.0, w + 3.4],
        [l + 0.4, 5.2, w],
        [l - 5.3, 5.2, w],
      );
      build.obstruct(l - 2.5, w + 1.5, 2.8, 1.8);
    },
  });
  addBarn('prest_laave', {
    wall: '#7d3831',
    roof: '#8d5140',
    extras(build, hatch, l, w, eaves, ridge, whiteMat) {
      const pu = paint('#a9a294', { kind: 4 }),
        greyWall = paint('#8b7f70', { kind: 1, side: 2 });
      build.box(0.08, 2.7, 2 * w + 0.1, pu, l + 0.03, -0.3, 0);
      build.box(0.07, eaves - 2.4, 2 * w + 0.06, greyWall, l + 0.03, 2.4, 0);
      for (const Z of [-5.4, -2.2, 1.2, 4.8])
        build.window('g', Z, 0.95, 1.95, 1, l + 0.08, { columns: 2, crossBars: 1 });
      for (const Z of [-5.6, 0, 5.6]) hatch('g', Z, eaves - 1.1, 1.1, 0.75, l + 0.06);
      build.window('g', 0, eaves + 1.8, eaves + 2.7, 3.6, l + 0.05, { columns: 4, crossBars: 1 });
      for (let i = 0; i < 6; i++) hatch('l', -15.5 + i * 6.2, eaves - 0.95, 1.1, 0.7, -w);
      build.box(17, 2.6, 0.1, pu, -9, -0.3, -w - 0.02);
      for (const X of [-15, -9.5, -4])
        build.window('l', X, 0.95, 1.75, 1.7, -w - 0.06, { columns: 3, crossBars: 0 });
      for (const X of [-12.3, 2, 13.5]) build.box(1.6, 2.3, 0.1, paint('#3a2a26'), X, -0.1, -w - 0.06);
      build.box(3.6, 3.6, 0.12, whiteMat, -4, 0.0, w + 0.05);
      build.box(0.08, 3.6, 0.05, paint('#7d3831'), -4, 0, w + 0.13);
      for (const X of [-14, 5, 13]) hatch('l', X, eaves - 1, 1.1, 0.7, w);
      hatch('g', -3, eaves - 1, 1, 0.7, -l);
      hatch('g', 3, eaves - 1, 1, 0.7, -l);
      build.window('g', 0, eaves + 1.8, eaves + 2.6, 2.8, -l, { columns: 4, crossBars: 0 });
    },
  });
  buildVadlatun();
  buildVicarage();
  buildVicarageWing();
  buildKiosk();
  buildSkoppumStation();
  buildHortenStation();
  buildHortenGoods();
}
