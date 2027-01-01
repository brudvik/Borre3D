/**
 * @file The round basin of the fountain on Torget, and the octagon of slabs that it stands on. All of it is light
 * granite, cut into pieces with pale joints, as on the postcard from Mittet.
 */
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';

/** The height of the water above the foot of the fountain, in metres. */
export const FOUNTAIN_WATER_LEVEL = 0.74;

/** The smooth granite of the rim and the slabs. */
const BASIN_SMOOTH_STONE = paint('#9a958b', { kind: STONE.freshGranite, roughness: 0.85 });

/** The wall, which is left rough from the chisel. */
const BASIN_ROUGH_STONE = paint('#948f85', { kind: STONE.freshGranite, roughness: 0.95 });

/** The shade in the two grooves around the wall. */
const BASIN_GROOVE = paint('#3b3935', { roughness: 1 });

/** Mortar in the joints. */
const BASIN_MORTAR = paint('#b5b0a5', { roughness: 1 });

/** Water in the basin. */
const BASIN_WATER = paint('#4f6b66', { roughness: 0.12, envMapIntensity: 0.55 });

/** How many pieces the ring is cut into: on the postcard there are 25 degrees between the joints. */
const BASIN_PIECES = 15;

/**
 * The profile of the parts of the wall, as distances outside the radius and heights, from below. The wall leans
 * inwards, and there is a dark groove below it and another one above it.
 *
 * @param {number} radius - of the basin
 * @returns {Array} pairs of a material and points in the profile
 */
const basinProfile = (radius) =>
  [
    [BASIN_SMOOTH_STONE, [0.14, 0.1], [0.13, 0.26], [0.12, 0.27], [0.07, 0.27]],
    [BASIN_GROOVE, [0.055, 0.26], [0.055, 0.33]],
    [BASIN_ROUGH_STONE, [0.06, 0.315], [0.095, 0.32], [0.05, 0.72], [0.02, 0.725]],
    [BASIN_GROOVE, [0.02, 0.7], [0.02, 0.78]],
    [
      BASIN_SMOOTH_STONE,
      [0.02, 0.765],
      [0.09, 0.765],
      [0.1, 0.775],
      [0.1, 0.88],
      [0.05, 0.94],
      [-0.33, 0.94],
      [-0.36, 0.91],
      [-0.36, 0.3],
    ],
  ].map(([mat, ...points]) => [mat, points.map(([out, Y]) => new THREE.Vector2(radius + out, Y))]);

/**
 * The octagon of slabs, with a lower step that shows where Torget is lower. A border goes along the edge, and there are
 * joints across it and in to the basin.
 *
 * @param {Object} build - from createBuilder
 * @param {number} radius - of the basin
 * @param {number} deep - how far the lower step goes down
 */
function layOctagon(build, radius, deep) {
  const ring = (wide, high, Y) =>
    build.add(
      new THREE.CylinderGeometry(wide, wide, high, 8),
      BASIN_SMOOTH_STONE,
      ...[0, Y - high / 2, 0, 0, Math.PI / 8],
    );
  ring(radius + 2.42, deep, -0.06);
  ring(radius + 2, deep + 0.12, 0.12);
  const [edge, border] = [(radius + 2) * Math.cos(Math.PI / 8), 0.5];
  const joint = (long, out, aside, around, isAcross) => {
    const [X, Z] = [
      Math.sin(around) * out + Math.cos(around) * aside,
      Math.cos(around) * out - Math.sin(around) * aside,
    ];
    build.box(0.014, 0.004, long, BASIN_MORTAR, X, 0.118, Z, 0, around + (isAcross ? 0 : Math.PI / 2));
  };
  for (let side = 0; side < 8; side++) {
    const around = (side * Math.PI) / 4;
    const inner = edge - border;
    joint(2 * inner * Math.tan(Math.PI / 8), inner, 0, around, false);
    for (const aside of [-1.3, 0, 1.3]) joint(border, edge - border / 2, aside + 0.35, around, true);
    for (const aside of [-0.98, 0, 0.98]) {
      const foot = Math.sqrt((radius + 0.14) ** 2 - aside ** 2);
      joint(inner - foot, (inner + foot) / 2, aside, around, true);
    }
  }
}

/**
 * Builds the basin with its water.
 *
 * @param {Object} build - from createBuilder
 * @param {number} radius - of the basin, in metres
 * @param {number} deep - how far the lower step of the octagon goes down
 */
export function buildFountainBasin(build, radius, deep) {
  layOctagon(build, radius, deep);
  const profile = basinProfile(radius);
  for (const [mat, points] of profile) build.add(new THREE.LatheGeometry(points, 60), mat, 0, 0, 0);
  // the joints are slivers of the same profile, a hair outside the stone
  for (const [mat, points] of profile) {
    if (mat == BASIN_GROOVE) continue;
    const raised = points.map(
      ({ x, y }) => new THREE.Vector2(x + (x > radius - 0.2 ? 0.003 : -0.003), y + 0.002),
    );
    for (let i = 0; i < BASIN_PIECES; i++) {
      const turn = ((i + 0.3) / BASIN_PIECES) * Math.PI * 2;
      build.add(new THREE.LatheGeometry(raised, 1, turn, 0.0035), BASIN_MORTAR, 0, 0, 0);
    }
  }
  build.add(
    new THREE.CircleGeometry(radius - 0.34, 48),
    BASIN_WATER,
    0,
    FOUNTAIN_WATER_LEVEL,
    0,
    -Math.PI / 2,
  );
}
