/**
 * @file Builds the hand-drawn buildings in a fixed order.
 */
import { buildChapel } from '../church/chapel.js';
import { paveParkPaths } from '../church/churchyard-paths.js';
import { buildChurchGate } from '../church/church-gate.js';
import { buildWallSteps } from '../church/churchyard.js';
import { buildMausoleum } from '../church/mausoleum.js';
import { raisePainterStone } from '../church/painter-stone.js';
import { buildWarMemorial } from '../church/war-memorial.js';
import { paint } from '../core/materials.js';
import { buildKiosk } from '../crossroads/kiosk.js';
import { buildRoadTriangle, buildWarningSign } from '../crossroads/road-furniture.js';
import { buildFerryHarbours } from '../ferry/ferry-harbours.js';
import { castPaths } from '../outdoors/concrete-paths.js';
import { markRoads } from '../outdoors/ground-lines.js';
import { buildPlayground } from '../outdoors/playground.js';
import { buildSteinsnes } from '../steinsnes/steinsnes.js';
import { buildAdalstjernet } from './adalstjernet.js';
import { buildFagerlund } from './fagerlund.js';
import { buildFjugstad } from './fjugstad.js';
import { buildFjugstadBarn } from './fjugstad-barn.js';
import { buildSolbakken } from './solbakken.js';
import { buildGranlySchool } from './granly-school.js';
import { buildHortenGoods } from './horten-goods.js';
import { buildHortenStation } from './horten-station.js';
import { buildSandeveienFarm } from './sandeveien-farm.js';
import { buildOfficeAnnex } from './office-annex.js';
import { buildSandeveienOffices } from './sandeveien-offices.js';
import { buildSkoppumStation } from './skoppum-station.js';
import { buildSouthShore } from './south-shore.js';
import { buildPumpShore } from '../falkensten/pump-station.js';
import { buildFalkenstenShore } from '../falkensten/shore.js';
import { raiseStreetLights } from '../falkensten/street-lights.js';
import { putUpTradeSigns } from '../falkensten/trade-signs.js';
import { furnishSolhoiden } from './solhoiden-terrace.js';
import { buildSolhoiden } from './solhoiden.js';
import { buildStation } from './station.js';
import { buildStationYard } from './station-yard.js';
import { buildTemplarheimen } from './templarheimen.js';
import { buildTonsaasen } from './tonsaasen.js';
import { buildTownHall } from './town-hall.js';
import { buildTveten } from './tveten.js';
import { buildVadlatun } from './vadlatun.js';
import { addBarn, buildVassbann } from './vassbann.js';
import { buildVestmannrod } from './vestmannrod.js';
import { buildVicarageBarn } from './vicarage-barn.js';
import { buildStorehouse } from './vicarage-storehouse.js';
import { buildVicarage, buildVicarageWing } from './vicarage.js';

/**
 * Builds all landmarks. The order matters, because the random numbers are drawn in order.
 */
export async function buildLandmarks() {
  buildChurchGate();
  buildMausoleum();
  buildWallSteps();
  buildWarMemorial();
  raisePainterStone();
  buildChapel();
  paveParkPaths();
  buildRoadTriangle();
  markRoads();
  buildWarningSign();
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
  buildVicarageBarn();
  buildVadlatun();
  buildVicarage();
  buildVicarageWing();
  buildStorehouse();
  buildKiosk();
  buildSkoppumStation();
  buildHortenStation();
  buildHortenGoods();
  buildGranlySchool();
  buildSandeveienFarm();
  buildFagerlund();
  buildVestmannrod();
  buildFjugstad();
  buildFjugstadBarn();
  buildAdalstjernet();
  buildSolhoiden();
  furnishSolhoiden();
  buildTonsaasen();
  buildTveten();
  buildSandeveienOffices();
  buildOfficeAnnex();
  buildTemplarheimen();
  buildStationYard();
  buildPlayground();
  castPaths();
  buildFerryHarbours();
  buildSteinsnes();
  buildSouthShore();
  buildFalkenstenShore();
  raiseStreetLights();
  putUpTradeSigns();
  buildPumpShore();
}
