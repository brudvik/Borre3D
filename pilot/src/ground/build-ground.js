/**
 * @file Loads the pictures of the ground, and builds the terrain and the grass of all areas.
 */
import { specialBox } from '../core/building-parts.js';
import { SCENE } from '../core/helpers.js';
import { churchCellars } from '../church/rooms/church-plan.js';
import { loadImage } from '../core/load-image.js';
import { imageTexture } from '../core/materials.js';
import { insideFar, insideNear, insidePark, isCovered, westTile } from '../core/terrain.js';
import { readRoadMasks } from '../sound/ground-surface.js';
import { grassGround, layGrass } from './grass.js';
import { buildTerrain, gridArea } from './terrain-mesh.js';

/** Pictures and masks by name, once they are loaded. */
const pictures = {};

/** The whole tiles on the way to Skoppum and to Horten. The small, fine ones lie inside them. */
const WEST = SCENE.westTiles.filter((tile) => !tile.fine);

/**
 * Loads the pictures of the ground and the road masks.
 */
export async function loadGround() {
  const names = [
    'ground-near',
    'ground-park',
    'ground-far',
    'ground-wide',
    'road-mask-near',
    'road-mask-park',
  ];
  for (const { picture } of WEST) names.push(`ground-${picture}`, `road-mask-${picture}`);
  await Promise.all(
    names.map(async (name) => {
      const image = await loadImage(DATA.images[name]);
      const texture = imageTexture(image);
      if (name.startsWith('road-mask')) texture.encoding = THREE.LinearEncoding;
      pictures[name] = { image, texture };
    }),
  );
}

/**
 * Builds the terrain. Coarse terrain is lowered where there is finer terrain above it.
 */
export function buildGround() {
  const texture = (name) => pictures[name].texture;
  buildTerrain(SCENE.nearTerrain, texture('ground-near'), {
    mask: texture('road-mask-near'),
    isVillage: true,
    cellars: [[...specialBox('herredshuset').slice(0, 3), 16.65, 7.15], ...churchCellars()],
  });
  buildTerrain(SCENE.parkTerrain, texture('ground-park'), {
    mask: texture('road-mask-park'),
    lowerBy: (x, y) => (insideNear(x, y, 4) ? 5 : 0),
  });
  for (const tile of SCENE.westTiles) {
    const whole = WEST.find(({ picture }) => picture == tile.picture);
    buildTerrain(tile, texture(`ground-${tile.picture}`), {
      mask: texture(`road-mask-${tile.picture}`),
      area: gridArea(whole),
      lowerBy: (x, y) =>
        insideNear(x, y, 2) || insidePark(x, y, 2) || (!tile.fine && westTile(x, y, 2)?.fine) ? 14 : 0,
    });
  }
  buildTerrain(SCENE.farTerrain, texture('ground-far'), { lowerBy: (x, y) => (isCovered(x, y, 12) ? 6 : 0) });
  buildTerrain(SCENE.wideTerrain, texture('ground-wide'), {
    lowerBy: (x, y) => (insideFar(x, y, 35) || isCovered(x, y, 35) ? 16 : 0),
  });
  readRoadMasks([
    [pictures['road-mask-near'].image, gridArea(SCENE.nearTerrain)],
    [pictures['road-mask-park'].image, gridArea(SCENE.parkTerrain)],
    ...WEST.map((tile) => [pictures[`road-mask-${tile.picture}`].image, gridArea(tile)]),
  ]);
}

/**
 * Lays the grass on all detailed terrain.
 */
export function growGrass() {
  const ground = (grid, name) => ({ ...grassGround(grid, pictures[`ground-${name}`].texture), tile: grid });
  layGrass(
    ground(SCENE.nearTerrain, 'near'),
    ground(SCENE.parkTerrain, 'park'),
    WEST.map((tile) => ground(tile, tile.picture)),
  );
}
