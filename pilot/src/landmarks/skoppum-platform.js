/**
 * @file The platform at Skoppum: the roof between the goods shed and the house, what stands below it, the sheds beside
 * the tracks and the loading ramp by the goods track.
 *
 * The posts, the braces, the lamps, the benches, the bicycle and the trolleys are in a photo from about 1960
 * (DigitaltMuseum). Where each of them stood is assumed. The sheds and the ramp are in the aerial photo of 18 May 1964.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { parkBicycles } from '../outdoors/bicycles.js';
import { addGutter, addHangingLamp, addPipe, addSlattedBench, addTrolley } from './station-fittings.js';

/** The roof: from and to along the platform, its middle and half its width, and the heights of eaves and ridge. */
const ROOF = { x0: -15.3, x1: 8.5, middle: -0.5, half: 3.1, eaves: 2.85, ridge: 3.65 };

/** Height of the gravel, below the floors of the station. */
const GRAVEL = -0.2;

/** Metres between the posts, and from the middle of the roof to them. */
const POSTS = { first: -13.1, spacing: 4.9, beside: 1.9 };

/** Trolleys: along and across the platform, radians, and metres long. */
const STATION_TROLLEYS = [
  [-6.3, 0.9, 0.12, 2.1],
  [-9.6, 0.3, -0.3, 1.8],
  [-10.6, -1.7, 0.05, 2.3],
];

/**
 * The dark sheds beside the Horten line, and a hut in the south: metres east and north, direction, length, width, eaves
 * and ridge.
 */
const TRACK_SHEDS = [
  [-2606.6, 1094.6, 1.38, 7.2, 3.8, 2.3, 3.2],
  [-2591.7, 1094.2, 1.38, 7, 4, 2.3, 3.3],
  [-2642.4, 1000.2, 1.42, 1.7, 1.5, 1.9, 2.4], // a hut between the tracks and the road, use unknown
];

/** Dark boards of the doors of the sheds. */
const SHED_DOOR = paint('#463026', { kind: 1 });

/** The front of the loading ramp, from south to north: metres east and north. */
const LOADING_RAMP = [
  [-2656.6, 966.5],
  [-2654.4, 979],
  [-2652.7, 990.5],
  [-2651.2, 1002.5],
];

/** The place behind the ramp where the carts unloaded, metres above the sea. */
const RAMP_TOP = 43.75;

/** Dark, tarred boards. */
const TARRED_WALL = paint('#54392e', { kind: 1, side: 2 });

/**
 * One post on its foot of concrete, with bent braces to all four sides.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - along the platform
 * @param {number} side - 1 for the row in the east and -1 for the one in the west
 */
function addRoofPost(build, X, side) {
  const Z = ROOF.middle + side * POSTS.beside;
  build.box(0.44, 0.42, 0.44, paint('#9a968c', { kind: 4 }), X, GRAVEL - 0.2, Z);
  build.box(0.17, 2.72, 0.17, whitePaint, X, 0.2, Z);
  build.box(0.24, 0.1, 0.24, whitePaint, X, 1.42, Z);
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const reach = dx ? 1.05 : 0.95;
    const at = (far, y) => [X + dx * far, y, Z + dz * far];
    const bends = [at(0.05, 1.5), at(0.3, 1.98), at(0.62, 2.4), at(reach, 2.76)];
    for (let i = 1; i < bends.length; i++) addPipe(build, whitePaint, bends[i - 1], bends[i], 0.062);
  }
  build.obstruct(X, Z, 0.3, 0.3);
}

/**
 * The roof over the platform, open below, with rafters, gutters and lamps.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} tiles - of the roof
 */
export function addPlatformRoof(build, tiles) {
  const { x0, x1, middle, half, eaves, ridge } = ROOF;
  build.gableRoof(tiles, x0, x1, middle, half, eaves, ridge, 0.5, -0.1);
  build.gableRoof(
    paint('#d3cfc1', { side: 2 }),
    x0,
    x1,
    middle,
    half,
    eaves - 0.09,
    ridge - 0.09,
    0.45,
    -0.12,
  );
  const slope = (ridge - eaves) / half;
  const posts = [];
  for (let X = POSTS.first; X < x1 - 1; X += POSTS.spacing) posts.push(X);
  for (const side of [-1, 1]) {
    const Z = middle + side * POSTS.beside;
    build.box(x1 - x0, 0.18, 0.15, whitePaint, (x0 + x1) / 2, 2.8, Z);
    build.box(x1 - x0, 0.16, 0.05, whitePaint, (x0 + x1) / 2, 2.68, middle + side * 3.58);
    for (let X = x0 + 0.5; X < x1; X += 1.225)
      build.box(
        0.075,
        0.11,
        3.62,
        whitePaint,
        X,
        (eaves + ridge) / 2 - 0.17,
        middle + side * 1.78,
        side * Math.atan(slope),
      );
    addGutter(build, [x0, x1], 2.79, middle + side * 3.68, [
      [posts[1], Z, GRAVEL],
      [posts[3], Z, GRAVEL],
    ]);
    for (const X of posts) addRoofPost(build, X, side);
  }
  for (const X of posts) build.box(0.13, 0.15, 2 * POSTS.beside, whitePaint, X, 2.8, middle);
  build.box(x1 - x0, 0.14, 0.1, whitePaint, (x0 + x1) / 2, ridge - 0.26, middle);
  for (const X of [-10.6, -3.3, 4]) addHangingLamp(build, X, 2.95, middle);
}

/**
 * What stands on the platform: benches, trolleys, a basket for litter and a bicycle.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - of the station: metres east and north, height and direction
 */
export function furnishPlatform(build, [x, y, , angle]) {
  const { middle } = ROOF;
  for (const side of [-1, 1])
    addSlattedBench(build, -1.7, middle + side * 0.45, side > 0 ? 0 : Math.PI, 2.6, GRAVEL);
  build.obstruct(-1.7, middle, 1.4, 0.8);
  addSlattedBench(build, 8.05, -3.3, -Math.PI / 2, 2.2, GRAVEL);
  build.obstruct(8.1, -3.3, 0.35, 1.2);
  for (const [X, Z, turn, length] of STATION_TROLLEYS) addTrolley(build, X, Z, turn, GRAVEL, length);
  const wire = paint('#4a4d4a');
  build.add(
    new THREE.CylinderGeometry(0.2, 0.16, 0.55, 12, 1, true),
    wire,
    6.5,
    GRAVEL + 0.55,
    middle - 1.55,
  );
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const out = (X, Z) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  parkBicycles(out(8.1, 1.9), out(8.1, 2.4));
}

/**
 * The sheds beside the Horten line.
 */
function buildSheds() {
  for (const [x, y, angle, length, width, eaves, ridge] of TRACK_SHEDS) {
    const half = length / 2;
    const build = createBuilder(x, y, groundHeight(x, y) + 0.1, angle);
    build.box(length, 0.7, width, foundationStone, 0, -0.65, 0);
    wallBox(build, TARRED_WALL, -half, half, -width / 2, width / 2, eaves);
    for (const X of [-half, half])
      build.face(TARRED_WALL, [X, eaves, -width / 2], [X, eaves, width / 2], [X, ridge, 0]);
    build.gableRoof(paint('#57524c', { side: 2 }), -half, half, 0, width / 2, eaves, ridge, 0.25, 0.25);
    // the smallest has one narrow door
    const [doors, wide] = length > 4 ? [[-half / 2, half / 2], 1.3] : [[0], 0.75];
    for (const X of doors) {
      build.box(wide, Math.min(2, eaves - 0.15), 0.06, SHED_DOOR, X, 0.03, -width / 2 - 0.03);
      for (const Y of [0.4, 1.5])
        build.box(0.5, 0.05, 0.08, paint('#232323'), X - wide * 0.27, Y, -width / 2 - 0.05);
    }
    build.finish();
    obstacles.push([x, y, angle, half + 0.3, width / 2 + 0.3]);
  }
}

/**
 * The loading ramp: a wall that holds back the higher ground beside the goods track, and the buffers at its end.
 */
function buildLoadingRamp() {
  LOADING_RAMP.slice(1).forEach(([x1, y1], i) => {
    const [x0, y0] = LOADING_RAMP[i];
    const [x, y, angle] = [(x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0)];
    const length = Math.hypot(x1 - x0, y1 - y0);
    const build = createBuilder(x, y, RAMP_TOP, angle);
    build.box(length + 0.05, 4, 0.6, foundationStone, 0, -4, 0);
    build.box(length + 0.05, 0.28, 0.34, WHEEL_STOP, 0, 0, 0.1);
    build.finish();
    obstacles.push([x, y, angle, length / 2, 0.35]);
  });
}

/** The beam at the edge of the ramp, so that no cart rolled over it. */
const WHEEL_STOP = paint('#6a5644', { kind: 1 });

/**
 * The end of the goods track: two posts of old rails with a beam and buffers.
 *
 * @param {Object} track - the goods track, from createTrack
 */
function buildTrackEnd(track) {
  const [x, y, z, angle] = track.at(1);
  const build = createBuilder(x, y, z, angle);
  const iron = paint('#4b3a31');
  for (const side of [-1, 1]) {
    build.box(0.14, 1.5, 0.14, iron, 0, 0, side * 0.72);
    addPipe(build, iron, [-1.3, 0.1, side * 0.72], [0, 1.2, side * 0.72], 0.06);
    build.add(
      new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16),
      iron,
      0.42,
      1.4,
      side * 0.87,
      0,
      0,
      Math.PI / 2,
    );
    addPipe(build, iron, [0.1, 1.4, side * 0.87], [0.4, 1.4, side * 0.87], 0.07);
  }
  build.box(0.28, 0.32, 2.5, WHEEL_STOP, 0.02, 1.24, 0);
  build.finish();
  obstacles.push([x, y, angle, 0.8, 1.4]);
}

/**
 * Builds the sheds, the loading ramp and the end of the goods track.
 *
 * @param {Object} goodsLine - the goods track, from createTrack
 */
export function buildSkoppumYard(goodsLine) {
  buildSheds();
  buildLoadingRamp();
  buildTrackEnd(goodsLine);
}
