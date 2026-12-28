/**
 * @file Loads the images and builds the whole world in a fixed order.
 */
import { buildChurch } from './church/church.js';
import { placeGravestones } from './church/churchyard.js';
import { byId } from './core/helpers.js';
import { loadImage } from './core/load-image.js';
import { imageTexture, paint } from './core/materials.js';
import { obstacles, sharedDummy } from './core/meshes.js';
import { state } from './core/state.js';
import { buildCrossroadsFacades } from './crossroads/crossroads.js';
import { buildGeneralStore } from './crossroads/general-store.js';
import { buildBenchesAndSign } from './crossroads/road-furniture.js';
import { bakeContactShadows } from './ground/contact-shadows.js';
import { buildGround, growGrass, loadGround } from './ground/build-ground.js';
import { buildWater } from './ground/water.js';
import { buildDistantHouses } from './houses/distant-houses.js';
import { flushSharedTiles } from './houses/house-types.js';
import { buildHouse } from './houses/house.js';
import { buildLandmarks } from './landmarks/landmarks.js';
import { buildTownHallGrounds } from './landmarks/town-hall-grounds.js';
import { parkCars } from './outdoors/cars.js';
import { buildFences, buildStoneWalls } from './outdoors/fences.js';
import { buildGreenhouses } from './outdoors/greenhouses.js';
import { mergeBoxes } from './outdoors/merge-boxes.js';
import { placePoles, stringPowerLines } from './outdoors/poles.js';
import { buildPark } from './park/park.js';
import { startBus } from './bus/moving-bus.js';
import { startTraffic } from './traffic/traffic.js';
import { buildRain } from './weather/rain.js';
import { buildLife } from './life/life.js';
import { placeGardenThings } from './outdoors/garden-things.js';
import { buildRailway } from './railway/railway.js';
import { loadSurfaces } from './shading/photo-surface.js';
import { sharedUniforms } from './shading/uniforms.js';
import { buildHedges, createHedgeMaterial } from './vegetation/hedges.js';
import { plantShrubs } from './vegetation/shrubs.js';
import { plantDistantForest, plantMeasuredTrees } from './vegetation/trees.js';

/**
 * Loads the images and builds everything.
 */
export async function buildWorld() {
  // all at once: one after the other would mean waiting for the network several times
  const [churchGlassImage, startMemorialImage, surfaces] = await Promise.all([
    loadImage(DATA.images.churchGlass),
    loadImage(DATA.images.startMemorial),
    loadSurfaces(isMobile ? 512 : 1024),
    loadGround(),
  ]);
  state.startMemorialMap = imageTexture(startMemorialImage);
  state.startMemorialMap.anisotropy = 8;
  const churchGlassMap = imageTexture(churchGlassImage);
  churchGlassMap.anisotropy = 8;
  sharedUniforms.surfaceMap.value = surfaces;
  bakeContactShadows();

  buildGround();
  buildWater();

  const whitePaint = paint('#e4e3da');

  for (const h of DATA.buildings) {
    const [x, y, angle, length, width] = h.box;
    obstacles.push([x, y, angle, length / 2 + 0.35, width / 2 + 0.35]);
    buildHouse(h);
  }

  flushSharedTiles();
  buildGeneralStore();
  buildCrossroadsFacades();
  buildChurch(churchGlassMap);

  const treeModels = {};
  plantMeasuredTrees(treeModels);
  plantShrubs();
  sharedDummy.rotation.set(0, 0, 0);
  sharedDummy.scale.set(1, 1, 1);
  const simpleTrees = {};
  plantDistantForest(simpleTrees);

  growGrass();

  const hedgeMat = createHedgeMaterial();
  buildHedges(hedgeMat);
  buildFences(whitePaint);
  buildStoneWalls();
  placeGravestones();
  buildBenchesAndSign(whitePaint);
  await buildLandmarks();
  await buildPark(treeModels, simpleTrees);
  placePoles(whitePaint);
  stringPowerLines();
  buildRailway();
  buildTownHallGrounds();
  buildDistantHouses();
  buildGreenhouses(whitePaint, hedgeMat);
  parkCars();
  placeGardenThings();
  buildLife();
  buildRain();
  startTraffic();
  startBus();
  mergeBoxes();
  byId('loading').remove();
}
