/**
 * @file Loads the pictures of the ground, and builds the terrain and the grass of all areas.
 */
import { specialBox } from '../core/building-parts.js';
import { SCENE } from '../core/helpers.js';
import { growOutline } from '../core/outlines.js';
import { factoryCellars } from '../bus-factory/old-factory-plan.js';
import { churchCellars } from '../church/rooms/church-plan.js';
import { isStanding } from '../core/period.js';
import { toiletPits } from '../horten/toilet-yards.js';
import { hospitalCellars } from '../hospital/hospital-plan.js';
import { loadImage } from '../core/load-image.js';
import { imageTexture } from '../core/materials.js';
import {
  ADAL_LOOP,
  ADAL_SIDING,
  NYKIRKE_GOODS,
  NYKIRKE_LOOP,
  GOODS_LINE,
  LOOP_LINE,
  MAIN_LINE,
  NORTH_LINE,
  RAILWAY,
  SKOPPUM_SIDING,
  YARD_TRACKS,
} from '../railway/alignment.js';
import { citadelPit } from '../karljohansvern/citadel/citadel-plan.js';
import { LEVEL_CROSSINGS } from '../railway/crossings.js';
import { TOWN } from '../houses/town-records.js';
import { readRoadMasks } from '../sound/ground-surface.js';
import { grassGround, layGrass } from './grass.js';
import { GROUND_LAYERS } from './ground-layers.js';
import { layGardenPaths } from './plots.js';
import { buildTerrain, gridArea } from './terrain-mesh.js';
import { digBelowRoads, digTrackBeds } from './track-bed.js';

/** Pictures and masks by name, once they are loaded. */
const pictures = {};

/** The whole tiles on the way to Skoppum and to Horten. The small, fine ones lie inside them. */
const WEST = SCENE.westTiles.filter((tile) => !tile.fine);

/** The first part of the names of the tiles that have yards of gravel, besides the roads. */
const YARD_TILES =
  'aasgaardstrand|skoppum|skoppumnord|bastoy|semb|solhoiden|apenes|langgrunn|steinsnes|karljohansvern|oyene|' +
  'folkeskolen|adal|southshore|kjaer|nykirke|kopstad|falkensten|vikveien|borrevannet|skogland|' +
  'keisemark|keisemarkskogen';

/** Finds those tiles. */
const HAS_YARDS = new RegExp(`^(${YARD_TILES})\\d`);

/**
 * Finds the tiles with a road of setts: Raveien from Kirkebakken to Horten, the street by Verftsporten, and the main
 * road from Kjær through Åsgårdstrand.
 */
const HAS_SETT_ROAD = /^(near|park|crossing|north[1-3]|karljohansvern2|aasgaardstrand[235-8])$/;

/**
 * Loads the pictures of the ground and the road masks.
 */
export async function loadGround() {
  const names = [
    'ground-crossing',
    'ground-near',
    'ground-park',
    'ground-far',
    'ground-wide',
    'ground-solhoiden-wide',
    'ground-north-coast',
    'ground-west-country',
    'ground-aasgaardstrand-wide',
    'ground-moss-town',
    'ground-east',
    'road-mask-crossing',
    'road-mask-near',
    'road-mask-park',
  ];
  for (const { picture } of WEST) names.push(`ground-${picture}`, `road-mask-${picture}`);
  await Promise.all(
    names.map(async (name) => {
      const loaded = await loadImage(DATA.images[name]);
      const image = name == 'road-mask-near' ? layGardenPaths(loaded) : loaded;
      const texture = imageTexture(image);
      if (name.startsWith('road-mask')) texture.encoding = THREE.LinearEncoding;
      pictures[name] = { image, texture };
    }),
  );
}

/**
 * The houses in the village with rooms below the ground.
 */
function villageCellars() {
  return [[...specialBox('herredshuset').slice(0, 3), 16.65, 7.15], ...churchCellars()];
}

/**
 * The halls of the bus factory, the toilets by Torget in Horten and the basement of the hospital, where the
 * ground is higher than the floor at the back.
 *
 * @param {Object} grid - the tile
 */
function dugOutFloors({ picture }) {
  if (picture == 'north11' || picture == 'sykehuset1')
    return isStanding('HORTEN-377') ? hospitalCellars() : [];
  if (picture == 'horten1') return isStanding('HORTEN-056') ? toiletPits() : [];
  // the decks along the docks cover the edge of the hole
  if (/^karljohansvern[12]$/.test(picture)) {
    const docks = SCENE.docks.map(({ outline }) => ({
      outline: growOutline(outline, [0.2, ...Array(outline.length - 1).fill(2.8)]),
    }));
    return picture == 'karljohansvern1' ? [...docks, citadelPit()] : docks;
  }
  const factory = picture == 'north3' && TOWN.find(({ id }) => id == 'HORTEN-324');
  return factory ? factoryCellars(factory.buildings) : [];
}

/**
 * Digs the beds of the tracks, and builds the terrain.
 */
export function buildGround() {
  const texture = (name) => pictures[name].texture;
  digTrackBeds(
    GROUND_LAYERS,
    [
      RAILWAY,
      NORTH_LINE,
      MAIN_LINE,
      LOOP_LINE,
      GOODS_LINE,
      SKOPPUM_SIDING,
      ADAL_LOOP,
      ADAL_SIDING,
      NYKIRKE_LOOP,
      NYKIRKE_GOODS,
      ...YARD_TRACKS,
    ],
    LEVEL_CROSSINGS,
  );
  const { northRoad, townRoad, aasgaardstrandRoads, borderRoads } = SCENE;
  const roads = [
    DATA.roads.raveien,
    DATA.roads.sandeveien,
    northRoad,
    townRoad,
    ...Object.values(aasgaardstrandRoads),
    ...borderRoads,
  ];
  digBelowRoads(GROUND_LAYERS, roads);
  for (const { grid, name, lowerBy } of GROUND_LAYERS) {
    const isVillage = grid == SCENE.nearTerrain;
    const whole = WEST.find(({ picture }) => picture == grid.picture);
    buildTerrain(grid, texture(`ground-${name}`), {
      mask: pictures[`road-mask-${name}`]?.texture,
      area: gridArea(whole ?? grid),
      isVillage,
      hasSetts: whole?.setts,
      hasSettRoad: HAS_SETT_ROAD.test(name),
      hasRock: grid.isRock,
      hasYards: HAS_YARDS.test(name),
      hasMeadows: name.startsWith('glenne'),
      cellars: isVillage ? villageCellars() : dugOutFloors(grid),
      lowerBy,
    });
  }
  readRoadMasks(
    [
      ['crossing', gridArea(SCENE.crossingTerrain)],
      ['near', gridArea(SCENE.nearTerrain)],
      ['park', gridArea(SCENE.parkTerrain)],
      ...WEST.map((tile) => [tile.picture, gridArea(tile), tile.setts]),
    ].map(([name, area, hasSetts]) => ({
      image: pictures[`road-mask-${name}`].image,
      area,
      hasSetts,
      hasSettRoad: HAS_SETT_ROAD.test(name),
    })),
  );
}

/**
 * Lays the grass on all detailed terrain.
 */
export function growGrass() {
  const ground = (grid, name) => {
    const [picture, roads] = [`ground-${name}`, `road-mask-${name}`].map((key) => pictures[key].texture);
    return { ...grassGround(grid, picture, roads), tile: grid };
  };
  layGrass(
    ground(SCENE.nearTerrain, 'near'),
    ground(SCENE.parkTerrain, 'park'),
    WEST.map((tile) => ground(tile, tile.picture)),
  );
}
