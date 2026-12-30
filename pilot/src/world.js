/**
 * @file Loads the images and builds the whole world in a fixed order.
 */
import { buildChurch } from './church/church.js';
import { loadChurchPictures } from './church/rooms/church-paint.js';
import { buildChurchRooms } from './church/rooms/church-rooms.js';
import { placeGravestones } from './church/churchyard.js';
import { loadImage } from './core/load-image.js';
import { announceStep } from './core/loading-screen.js';
import { imageTexture, paint } from './core/materials.js';
import { obstacles, sharedDummy } from './core/meshes.js';
import { state } from './core/state.js';
import { buildCrossroadsFacades } from './crossroads/crossroads.js';
import { buildGeneralStore } from './crossroads/general-store.js';
import { buildSelfServiceShop } from './crossroads/self-service-shop.js';
import { buildBenchesAndSign } from './crossroads/road-furniture.js';
import { bakeContactShadows } from './ground/contact-shadows.js';
import { buildGround, growGrass, loadGround } from './ground/build-ground.js';
import { buildWater } from './ground/water.js';
import { buildDistantHouses } from './houses/distant-houses.js';
import { flushSharedTiles } from './houses/house-types.js';
import { buildHouse } from './houses/house.js';
import { buildTown } from './houses/town-houses.js';
import { buildLandmarks } from './landmarks/landmarks.js';
import { buildTownHallGrounds } from './landmarks/town-hall-grounds.js';
import { parkCars } from './outdoors/cars.js';
import { buildFences, buildStoneWalls } from './outdoors/fences.js';
import { buildGranlyGrounds } from './outdoors/granly-grounds.js';
import { buildNurseries } from './outdoors/nursery.js';
import { mergeBoxes } from './outdoors/merge-boxes.js';
import { placePoles, stringPowerLines } from './outdoors/poles.js';
import { buildSouthGrounds } from './outdoors/south-grounds.js';
import { buildPark } from './park/park.js';
import { startBus } from './bus/moving-bus.js';
import { plantEastTrees } from './ferry/east-shore.js';
import { launchMotorBoat } from './boats/motor-boat.js';
import { launchSchoolCutter } from './boats/school-cutter.js';
import { startFerry } from './ferry/ferry.js';
import { startTraffic } from './traffic/traffic.js';
import { buildRain } from './weather/rain.js';
import { buildLife } from './life/life.js';
import { plantFlowers } from './outdoors/flower-beds.js';
import { placeGardenThings } from './outdoors/garden-things.js';
import { buildRailway } from './railway/railway.js';
import { loadSurfaces } from './shading/photo-surface.js';
import { sharedUniforms } from './shading/uniforms.js';
import { buildHedges, createHedgeMaterial } from './vegetation/hedges.js';
import { plantShrubs } from './vegetation/shrubs.js';
import { plantVerges } from './vegetation/verge-plants.js';
import { plantOldOaks } from './vegetation/old-oaks.js';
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
    loadChurchPictures(),
  ]);
  state.startMemorialMap = imageTexture(startMemorialImage);
  state.startMemorialMap.anisotropy = 8;
  const churchGlassMap = imageTexture(churchGlassImage);
  churchGlassMap.anisotropy = 8;
  sharedUniforms.surfaceMap.value = surfaces;
  await announceStep('Legger ut terrenget …', 0);
  bakeContactShadows();

  buildGround();
  buildWater();

  await announceStep('Bygger husene …', 0.04);
  const whitePaint = paint('#e4e3da');

  for (const h of DATA.buildings) {
    // nothing stands on a plot, and some houses are built from files of their own
    if (h.shape == 'plot' || h.hasOwnFile) continue;
    const [x, y, angle, length, width] = h.box;
    obstacles.push([x, y, angle, length / 2 + 0.35, width / 2 + 0.35]);
    buildHouse(h);
  }

  flushSharedTiles();
  buildGeneralStore();
  buildSelfServiceShop();
  buildCrossroadsFacades();
  await announceStep('Bygger kirken …', 0.07);
  buildChurch(churchGlassMap);
  buildChurchRooms(churchGlassMap);

  await announceStep('Planter trærne …', 0.1);
  const treeModels = {};
  plantMeasuredTrees(treeModels);
  plantShrubs();
  sharedDummy.rotation.set(0, 0, 0);
  sharedDummy.scale.set(1, 1, 1);
  const simpleTrees = {};
  plantDistantForest(simpleTrees);
  plantOldOaks(treeModels, simpleTrees);

  growGrass();

  const hedgeMat = createHedgeMaterial();
  buildHedges(hedgeMat);
  buildFences(whitePaint);
  buildStoneWalls();
  placeGravestones();
  buildBenchesAndSign(whitePaint);
  await announceStep('Bygger Herredshuset og stasjonene …', 0.16);
  await buildLandmarks();
  await announceStep('Går gjennom Borreparken …', 0.21);
  await buildPark(treeModels, simpleTrees);
  plantEastTrees(simpleTrees);
  placePoles(whitePaint);
  stringPowerLines();
  await announceStep('Legger jernbanen …', 0.22);
  buildRailway();
  buildTownHallGrounds();
  buildDistantHouses();
  buildTown();
  buildNurseries();
  buildGranlyGrounds(hedgeMat);
  buildSouthGrounds(hedgeMat);
  parkCars();
  placeGardenThings();
  plantFlowers();
  plantVerges();
  await announceStep('Slipper ut folk og dyr …', 0.32);
  buildLife();
  buildRain();
  startTraffic();
  startBus();
  startFerry();
  launchSchoolCutter();
  launchMotorBoat();
  mergeBoxes();
}
