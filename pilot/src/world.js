/**
 * @file Loads the images and builds the whole world in a fixed order.
 */
import { buildChurch } from './church/church.js';
import { placeGravestones } from './church/churchyard.js';
import { SCENE, byId } from './core/helpers.js';
import { imageTexture, loadImage, paint } from './core/materials.js';
import { obstacles, sharedDummy } from './core/meshes.js';
import { state } from './core/state.js';
import { insideFar, insideNear, insidePark } from './core/terrain.js';
import { buildCrossroadsFacades } from './crossroads/crossroads.js';
import { buildGeneralStore } from './crossroads/general-store.js';
import { buildBenchesAndSign } from './crossroads/road-furniture.js';
import { bakeContactShadows } from './ground/contact-shadows.js';
import { createGrass } from './ground/grass.js';
import { buildTerrain } from './ground/terrain-mesh.js';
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
import { readRoadMasks } from './sound/ground-surface.js';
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
  const [nearImage, farImage, roadMaskNearImage, churchGlassImage, parkImage, roadMaskParkImage, wideImage] =
    await Promise.all([
      loadImage(DATA.images.groundNear),
      loadImage(DATA.images.groundFar),

      loadImage(DATA.images.roadMaskNear),

      loadImage(DATA.images.churchGlass),
      loadImage(DATA.images.groundPark),
      loadImage(DATA.images.roadMaskPark),
      loadImage(DATA.images.groundWide),
    ]);
  state.startMemorialMap = imageTexture(await loadImage(DATA.images.startMemorial));
  state.startMemorialMap.anisotropy = 8;
  const churchGlassMap = imageTexture(churchGlassImage);
  churchGlassMap.anisotropy = 8;
  for (const [k, i] of [
    ['roadMaskNear', roadMaskNearImage],
    ['roadMaskPark', roadMaskParkImage],
  ]) {
    const t = imageTexture(i);
    t.encoding = THREE.LinearEncoding;
    sharedUniforms[k].value = t;
  }
  sharedUniforms.surfaceMap.value = await loadSurfaces(isMobile ? 512 : 1024);
  byId('photo').src = DATA.images.photo1960;
  bakeContactShadows();

  buildTerrain(SCENE.nearTerrain, imageTexture(nearImage), false);
  buildTerrain(SCENE.parkTerrain, imageTexture(parkImage), false, true, (x, y) =>
    insideNear(x, y, 4) ? 5 : 0,
  );
  buildTerrain(SCENE.farTerrain, imageTexture(farImage), true, false, (x, y) =>
    insideNear(x, y, 12) || insidePark(x, y, 12) ? 6 : 0,
  );
  buildTerrain(SCENE.wideTerrain, imageTexture(wideImage), true, false, (x, y) =>
    insideFar(x, y, 35) || insidePark(x, y, 35) ? 16 : 0,
  );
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

  state.grassFields = [
    createGrass(SCENE.nearTerrain, nearImage, false),
    createGrass(SCENE.parkTerrain, parkImage, true),
  ];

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
  readRoadMasks(roadMaskNearImage, roadMaskParkImage);
  placeGardenThings();
  buildLife();
  buildRain();
  startTraffic();
  mergeBoxes();
  byId('loading').remove();
}
