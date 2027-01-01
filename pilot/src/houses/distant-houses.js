/**
 * @file Farms and houses out in the landscape, and along the way to Horten.
 *
 * The footprints are on today's map and show a roof and a shadow in the aerial photo of 1964. Colours and windows are
 * assumed, except on the farms and at the station in Horten, where the colour photos of 1960 to 1964 show them, and
 * west of Storgata in Horten, where a colour photo of 1969 shows the colours and the roofs.
 */
import { SCENE } from '../core/helpers.js';
import { castFarShadow } from '../core/far-shadows.js';
import { addMesh, buildGeometry, obstacles } from '../core/meshes.js';
import { keepStill } from '../core/still-things.js';
import { westTile } from '../core/west-tiles.js';
import { patchMaterial } from '../shading/patch-material.js';
import { drawHouse } from './simple-house.js';
import { cornerHeights } from './town-records.js';

/** The houses are drawn in squares of this many metres, so that only those in view cost time. */
const SQUARE = 400;

/** Lamps behind some of the windows, lit when it is dark. */
const LAMPS_GLSL = `
  if (vBaked.z > 1.5) totalEmissiveRadiance += vec3(.95, .52, .2) * (1. - smoothstep(.12, .5, daylight));
`;

/** Colours that are used many times, ready for the graphics card. */
const wallTints = new Map();

/** Helper for reading colours. */
const wallTint = new THREE.Color();

/** The material of all simple houses, made when the first is built. */
let simpleHouseMaterial = null;

/** Makes the material, with lamps behind some of the windows. */
function simpleMaterial() {
  simpleHouseMaterial ??= patchMaterial(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.92,
      envMapIntensity: 0.35,
    }),
    { baked: 1, lightCode: LAMPS_GLSL },
  );
  return simpleHouseMaterial;
}

/**
 * Builds simple houses as one mesh.
 *
 * @param {Array[]} houses - as in SCENE.farHouses
 * @param {function(Array): boolean} isNear - whether people can come close to a house, so that it needs details
 * @returns {THREE.Mesh}
 */
export function buildSimpleHouses(houses, isNear) {
  const positions = [],
    colours = [],
    surfaces = [];
  let ground = 0;
  const polygon = (cover, ...points) => {
    const { colour, kind, lamp } = cover.colour ? cover : { colour: cover, kind: 0 };
    if (!wallTints.has(colour)) wallTints.set(colour, wallTint.set(colour).convertSRGBToLinear().toArray());
    for (let i = 1; i < points.length - 1; i++)
      for (const k of [0, i, i + 1]) {
        positions.push(...points[k]);
        colours.push(...wallTints.get(colour));
        surfaces.push(kind, points[k][1] - ground, lamp ? 2 : 1);
      }
  };
  for (const house of houses) {
    const { highest, lowest } = cornerHeights(house);
    const near = isNear(house);
    ground = highest + (near ? 0.1 : 0.25);
    drawHouse(house, ground, polygon, near, Math.min(-1.6, lowest - ground - 0.6));
  }
  const geometry = buildGeometry(positions, new Array((positions.length / 3) * 2).fill(0));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setAttribute('baked', new THREE.Float32BufferAttribute(surfaces, 3));
  const mesh = addMesh(geometry, simpleMaterial(), houses.some(isNear), true);
  return mesh.castShadow ? mesh : castFarShadow(mesh);
}

/**
 * Builds all houses. Those where people can walk are in the way.
 */
export function buildDistantHouses() {
  const squares = new Map();
  for (const house of SCENE.farHouses) {
    const key = `${Math.floor(house[0] / SQUARE)},${Math.floor(house[1] / SQUARE)}`;
    if (!squares.has(key)) squares.set(key, []);
    squares.get(key).push(house);
  }
  const isNear = ([x, y]) => !!westTile(x, y);
  for (const houses of squares.values()) keepStill(buildSimpleHouses(houses, isNear));
  for (const [x, y, angle, length, width] of SCENE.farHouses.filter(isNear))
    obstacles.push([x, y, angle, length / 2 + 0.35, width / 2 + 0.35]);
}
