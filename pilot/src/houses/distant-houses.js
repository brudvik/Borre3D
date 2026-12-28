/**
 * @file Farms and houses out in the landscape, and along the way to Horten.
 *
 * The footprints are on today's map and show a roof and a shadow in the aerial photo of 1964. Colours and windows are
 * assumed, except on the farms and at the station in Horten, where the colour photos of 1960 to 1964 show them.
 */
import { SCENE } from '../core/helpers.js';
import { addMesh, buildGeometry, obstacles } from '../core/meshes.js';
import { groundHeight, westTile } from '../core/terrain.js';
import { patchMaterial } from '../shading/patch-material.js';
import { drawHouse } from './simple-house.js';

/** The houses are drawn in squares of this many metres, so that only those in view cost time. */
const SQUARE = 400;

/**
 * Height of the ground at the highest corner of a house.
 *
 * @param {Array} house - from SCENE.farHouses
 */
function highestCorner([x, y, angle, length, width]) {
  const [cos, sin] = [Math.cos(angle) / 2, Math.sin(angle) / 2];
  const heights = [-1, 1].flatMap((a) =>
    [-1, 1].map((b) =>
      groundHeight(x + cos * a * length - sin * b * width, y + sin * a * length + cos * b * width),
    ),
  );
  return Math.max(...heights);
}

/**
 * Builds all houses. Those where people can walk are in the way.
 */
export function buildDistantHouses() {
  const material = patchMaterial(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.92,
      envMapIntensity: 0.35,
    }),
    {},
  );
  const squares = new Map();
  for (const house of SCENE.farHouses) {
    const key = `${Math.floor(house[0] / SQUARE)},${Math.floor(house[1] / SQUARE)}`;
    if (!squares.has(key)) squares.set(key, []);
    squares.get(key).push(house);
  }
  const tint = new THREE.Color();
  const tints = new Map();
  for (const houses of squares.values()) {
    const positions = [],
      colours = [];
    const polygon = (colour, ...points) => {
      if (!tints.has(colour)) tints.set(colour, tint.set(colour).convertSRGBToLinear().toArray());
      for (let i = 1; i < points.length - 1; i++)
        for (const k of [0, i, i + 1]) {
          positions.push(...points[k]);
          colours.push(...tints.get(colour));
        }
    };
    for (const house of houses) {
      const [x, y, angle, length, width] = house;
      const isNear = !!westTile(x, y);
      drawHouse(house, highestCorner(house) + (isNear ? 0.1 : 0.25), polygon, isNear);
      if (isNear) obstacles.push([x, y, angle, length / 2 + 0.35, width / 2 + 0.35]);
    }
    const geometry = buildGeometry(positions, new Array((positions.length / 3) * 2).fill(0));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
    addMesh(
      geometry,
      material,
      houses.some(([x, y]) => westTile(x, y)),
      false,
    );
  }
}
