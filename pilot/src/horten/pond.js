/**
 * @file The pond in Lystlunden, HORTEN-340: two swans that swim around the fountain, their house on the island,
 * and the low fence of netting around the grass.
 *
 * All of it is on colour photos by Normann from 1958 and 1961. Where the fence goes is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { wireNetting } from '../outdoors/wire-netting.js';
import { runPondFountain, startPondFountain } from './pond-fountain.js';

/** The fence, just inside the path around the pond. */
const POND_FENCE = [
  [1833, 3967.4],
  [1819, 3964.4],
  [1810.8, 3953.4],
  [1809.8, 3940.4],
  [1814.8, 3927.6],
  [1823.4, 3915.4],
  [1835.2, 3909.8],
  [1846.8, 3912.4],
  [1854.6, 3921.6],
  [1855.6, 3933.6],
  [1848.8, 3949.2],
  [1841, 3960.8],
  [1833, 3967.4],
];

/** The two swans: how far one is behind the other, and seconds for a round. */
const SWANS = [
  { behind: 0, round: 170 },
  { behind: 0.42, round: 170 },
];

/** The swans in the scene, with where each of them swims. */
const swans = [];

/** Tube through some points, thinner towards the end. */
const neckShape = () => {
  const way = new THREE.CatmullRomCurve3(
    [
      [0.3, 0.1, 0],
      [0.42, 0.3, 0],
      [0.36, 0.52, 0],
      [0.34, 0.7, 0],
      [0.42, 0.8, 0],
    ].map((point) => new THREE.Vector3(...point)),
  );
  return new THREE.TubeGeometry(way, 18, 0.055, 10);
};

/** A mute swan with its wings raised, as in the photo. Its beak is along X. */
function shapeSwan() {
  const group = new THREE.Group();
  const [white, orange, black] = [
    paint('#f6f5f0', { roughness: 0.8 }),
    paint('#d9692c', { roughness: 0.5 }),
    paint('#17181a', { roughness: 0.5 }),
  ];
  const add = (shape, material, x, y, z) => {
    const part = new THREE.Mesh(shape, material);
    part.position.set(x, y, z);
    part.castShadow = true;
    group.add(part);
    return part;
  };
  const round = (a, b, c) => new THREE.SphereGeometry(1, 20, 14).scale(a, b, c);
  add(round(0.48, 0.2, 0.24), white, -0.05, 0.08, 0);
  add(round(0.2, 0.2, 0.17), white, 0.25, 0.1, 0);
  for (const side of [-1, 1]) {
    const wing = add(round(0.36, 0.2, 0.075), white, -0.14, 0.27, side * 0.16);
    wing.rotation.set(side * -0.3, side * 0.12, 0.42);
    const tip = add(round(0.17, 0.12, 0.06), white, -0.36, 0.36, side * 0.13);
    tip.rotation.z = 0.7;
  }
  add(round(0.2, 0.07, 0.12), white, -0.52, 0.14, 0).rotation.z = -0.35;
  add(neckShape(), white, 0, 0, 0);
  add(round(0.095, 0.062, 0.055), white, 0.46, 0.815, 0);
  add(round(0.035, 0.035, 0.045), black, 0.535, 0.825, 0);
  add(new THREE.ConeGeometry(0.032, 0.14, 10).rotateZ(-Math.PI / 2 - 0.25), orange, 0.6, 0.795, 0);
  return group;
}

/** The house of the swans: dark boards under a flat roof, and a rail across the island. */
function buildSwanHouse() {
  const [x, y] = [1823.2, 3943.8];
  const build = createBuilder(x, y, groundHeight(x, y), 0.35, sharedTile(x, y));
  const dark = paint('#3b2d25', { kind: 1 });
  build.box(1.15, 0.85, 1, dark, 0, -0.15, 0);
  build.box(1.5, 0.07, 1.35, dark, 0, 0.7, 0, 0.05);
  build.box(0.36, 0.42, 0.05, paint('#0f0e0d'), 0, 0.06, 0.5);
  for (const X of [-3, -1.4, 1.6, 3]) build.box(0.09, 1.35, 0.09, dark, X, -0.5, -0.75);
  build.box(6.1, 0.09, 0.05, dark, 0, 0.42, -0.7);
}

/**
 * A fence of netting on posts, low if nothing else is said.
 *
 * @param {number[][]} line - points in metres
 * @param {number} [tall] - height of the netting in metres
 * @param {string} [colour] - of the posts
 */
export function fenceWithNetting(line, tall = 0.66, colour = '#4a3a30') {
  const post = paint(colour, { kind: 1 });
  const netting = wireNetting();
  walkAlong(
    line,
    (x, y, long, angle) => {
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const end = (side) => groundHeight(x + (cos * side * long) / 2, y + (sin * side * long) / 2);
      const [low, high] = [end(-1), end(1)];
      const build = createBuilder(x, y, low, angle, sharedTile(x, y));
      build.box(0.09, tall + 0.44, 0.09, post, -long / 2, -0.35, 0);
      const sheet = new THREE.PlaneGeometry(long, tall);
      const { position, uv } = sheet.attributes;
      for (let i = 0; i < 4; i++) {
        if (position.getX(i) > 0) position.setY(i, position.getY(i) + high - low);
        uv.setXY(i, uv.getX(i) * long, uv.getY(i) * tall);
      }
      build.add(sheet, netting, 0, tall / 2 + 0.04, 0);
      obstacles.push([x, y, angle, long / 2 + 0.05, 0.2]);
    },
    2.6,
  );
}

/**
 * Sets two swans on a pond.
 *
 * @param {{at: number[], half: number[], level: number}} swim - the middle of their round, half its length
 *   and width, and the height of the water
 */
export function setOutSwans(swim) {
  for (const way of SWANS) {
    const swan = shapeSwan();
    scene.add(swan);
    swans.push([swan, { ...way, ...swim }]);
  }
}

/**
 * Builds everything in and around the pond.
 */
export function buildPond() {
  fenceWithNetting(POND_FENCE);
  buildSwanHouse();
  startPondFountain(createRandom(1958));
  setOutSwans({ at: [1834.6, 3928.6], half: [9.4, 11.2], level: 3.12 });
}

/**
 * Lets the swans swim and the fountain run.
 *
 * @param {number} time - seconds
 */
export function updatePond(time) {
  if (!swans.length) return;
  runPondFountain(time);
  for (const [swan, { behind, round, at, half, level }] of swans) {
    const place = (turn) => {
      // the round is not even: they come nearer to the bank in some places
      const reach = 1 + 0.12 * Math.sin(turn * 3 + 1);
      return [at[0] + Math.cos(turn) * half[0] * reach, at[1] + Math.sin(turn) * half[1] * reach];
    };
    const turn = (time / round + behind) * Math.PI * 2;
    const [[x, y], [x2, y2]] = [place(turn), place(turn + 0.02)];
    swan.position.set(x, level + 0.01 + Math.sin(time * 1.1 + behind * 9) * 0.008, -y);
    swan.rotation.y = Math.atan2(y2 - y, x2 - x);
  }
}
