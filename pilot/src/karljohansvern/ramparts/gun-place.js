/**
 * @file A round gun place of brick with a thick rim of concrete, as in the battery at Tivoli. The wall is open to one
 * side, and at one end it has a small store with a barred gate.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { addFloor } from '../../core/storeys.js';
import { groundHeight } from '../../core/terrain.js';
import { turfGround } from '../../park/turf-roof.js';
import { STONE } from '../../shading/masonry.js';
import { ruledSurface } from '../moringa/battery-plan.js';
import { BRICK_PICTURE, roundBricks } from './round-bricks.js';

/** The thickness of the wall, and how far the concrete on it stands out on both sides. */
const GUN_RING = { thick: 0.6, over: 0.22, rim: 0.36 };

/** The store at the end of the wall: how deep it is, how wide, and the thickness of its walls. */
const GUN_STORE = { deep: 1.7, wide: 2.3, wall: 0.42 };

/** Degrees as radians. */
const radians = (degrees) => (degrees * Math.PI) / 180;

/** How much of the wall shows outside above the earth, and how far out the earth slopes. */
const GUN_EARTH = { shows: 0.55, wide: 3.6 };

/** The materials that all the gun places share. */
export function gunPlaceLooks() {
  const turf = turfGround();
  turf.color.setRGB(1.3, 1.48, 2);
  return {
    turf,
    round: roundBricks(),
    brick: paint('#8f5f4c', { kind: 6 }),
    concrete: paint('#bdb8ac', { kind: STONE.concrete, side: 2 }),
    floor: paint('#a7a195', { kind: STONE.concrete }),
    iron: paint('#3c3530', { roughness: 0.7, metalness: 0.4 }),
    dark: paint('#1c1916', { roughness: 1 }),
  };
}

/**
 * A round strip of wall.
 *
 * @param {Object} build - from createBuilder, with its middle in the middle of the ring
 * @param {Object} look - the material
 * @param {number[][]} profile - radius and height, from one edge to the other
 * @param {number[]} sweep - where it begins and how far it goes, in radians
 * @param {number} [picture] - metres that the picture on it covers
 */
export function bendGunWall(build, look, profile, [start, length], picture = BRICK_PICTURE) {
  const points = profile.map((point) => new THREE.Vector2(...point));
  const shape = new THREE.LatheGeometry(points, 40, start, length);
  const { uv, position } = shape.attributes;
  const radius = profile[0][0];
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (uv.getX(i) * radius * length) / picture, position.getY(i) / picture);
  build.add(shape, look, 0, 0, 0);
}

/**
 * The store at the end of the wall, with its gate towards the opening.
 *
 * @param {Object} place - see buildGunPlace
 * @param {Object} looks - from gunPlaceLooks
 * @param {Map} parts - what the builders share
 */
function buildGunStore({ at: [x, y], floor, radius, high, to }, looks, parts) {
  // X goes outwards from the middle of the ring, and the store lies to the left of it
  const build = createBuilder(x, y, floor, radians(to), parts);
  const { deep, wide, wall } = GUN_STORE;
  const middle = radius + wide / 2;
  for (const X of [radius + wall / 2, radius + wide - wall / 2]) {
    build.box(wall, high + 0.5, deep, looks.brick, X, -0.5, -deep / 2);
    build.obstruct(X, -deep / 2, wall / 2, deep / 2, floor - 1, floor + high);
  }
  build.box(wide - 2 * wall, high + 0.5, 0.25, looks.brick, middle, -0.5, -0.12);
  build.box(wide - 2 * wall, 0.1, deep, looks.floor, middle, 0, -deep / 2);
  build.box(
    wide + 2 * GUN_RING.over,
    GUN_RING.rim,
    deep + 0.3,
    looks.concrete,
    middle,
    high,
    -deep / 2 - 0.02,
  );
  const opening = wide - 2 * wall;
  const gate = -deep + 0.14;
  build.obstruct(middle, gate, opening / 2, 0.08, floor - 1, floor + high);
  for (const level of [0.12, high * 0.5, high - 0.1])
    build.box(opening, 0.05, 0.03, looks.iron, middle, level, gate);
  for (let i = 0; i <= 8; i++) {
    const X = middle - opening / 2 + 0.03 + (i * (opening - 0.06)) / 8;
    build.box(0.025, high - 0.12, 0.025, looks.iron, X, 0.1, gate);
  }
}

/**
 * The floor, with the ring of iron that the carriage ran on and the stone it turned about.
 *
 * @param {Object} build - from createBuilder
 * @param {number} radius - of the floor
 * @param {Object} looks - from gunPlaceLooks
 */
export function layGunFloor(build, radius, looks) {
  build.add(new THREE.CylinderGeometry(radius + 0.1, radius + 0.1, 0.5, 40), looks.floor, 0, -0.19, 0);
  const rail = new THREE.TorusGeometry(radius - 0.75, 0.045, 6, 44).rotateX(Math.PI / 2);
  build.add(rail, looks.iron, 0, 0.07, 0);
  build.add(new THREE.CylinderGeometry(0.62, 0.66, 0.24, 24), looks.concrete, 0, 0.14, 0);
  for (let i = 0; i < 8; i++) {
    const turn = (i * Math.PI) / 4;
    const bolt = new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8);
    build.add(bolt, looks.iron, 0.45 * Math.cos(turn), 0.3, 0.45 * Math.sin(turn));
  }
}

/**
 * The earth that lies against the outside of the wall. It slopes down to the ground, and towards both ends.
 *
 * @param {Object} place - see buildGunPlace
 * @param {number} outer - the radius of the outside of the wall
 * @param {Object} looks - from gunPlaceLooks
 * @param {Map} parts - what the builders share
 */
function bankGunWall({ at: [x, y], floor, high, from, to }, outer, looks, parts) {
  const [inner, edge] = [[], []];
  const steps = Math.round((to - from) / 7);
  for (let i = 0; i <= steps; i++) {
    const turn = radians(from + ((to - from) * i) / steps);
    const spot = (radius) => [x + radius * Math.cos(turn), y + radius * Math.sin(turn)];
    const [near, far] = [spot(outer - 0.05), spot(outer + GUN_EARTH.wide)];
    const ground = groundHeight(...far);
    const share = Math.min(1, Math.min(i, steps - i) / 5);
    const low = Math.min(groundHeight(...near), floor + high - GUN_EARTH.shows);
    const top = low + (floor + high - GUN_EARTH.shows - low) * share;
    inner.push([near[0], top, -near[1]]);
    edge.push([far[0], ground - 0.05, -far[1]]);
    const half = GUN_EARTH.wide / 2;
    const wide = outer * radians(7);
    const heights = [top, ground - 0.05];
    addFloor({ at: spot(outer + half), angle: turn, half: [half, wide], heights, along: 'x' });
  }
  createBuilder(0, 0, 0, 0, parts).add(ruledSurface(inner, edge), looks.turf, 0, 0, 0);
}

/**
 * Builds a gun place.
 *
 * @param {Object} place - `at` metres east and north, `floor` metres above the sea, `radius` inside, `high` the wall
 *   below the concrete, `from` and `to` where the wall stands, in degrees from east towards north, and `hasStore`
 * @param {Object} looks - from gunPlaceLooks
 * @param {Map} parts - what the builders share
 */
export function buildGunPlace(place, looks, parts) {
  const { at, floor, radius, high, from, to, hasStore } = place;
  const build = createBuilder(...at, floor, 0, parts);
  const sweep = [radians(from + 90), radians(to - from)];
  const outer = radius + GUN_RING.thick;
  const heights = [-0.6, high * 0.5, high];
  for (const r of [radius, outer]) {
    const profile = heights.map((y) => [r, y]);
    bendGunWall(build, looks.round, profile, sweep);
  }
  const [near, far, top] = [radius - GUN_RING.over, outer + GUN_RING.over + 0.35, high + GUN_RING.rim];
  const rim = [
    [radius, high],
    [near, high],
    [near, top - 0.04],
    [near + 0.05, top],
    [far - 0.05, top - 0.05],
    [far, top - 0.1],
    [far, high],
    [outer, high],
  ];
  bendGunWall(build, looks.concrete, rim, sweep);
  layGunFloor(build, radius, looks);
  bankGunWall(place, outer, looks, parts);
  // the ends of the wall
  for (const degrees of [from, to]) {
    const end = createBuilder(...at, floor, radians(degrees), parts);
    end.box(GUN_RING.thick, high + 0.6, 0.12, looks.brick, radius + GUN_RING.thick / 2, -0.6, 0);
    end.box(far - near, GUN_RING.rim - 0.06, 0.12, looks.concrete, (near + far) / 2, high, 0);
  }
  if (hasStore) buildGunStore(place, looks, parts);
  const pieces = Math.round((to - from) / 15);
  const each = (to - from) / pieces;
  for (let i = 0; i < pieces; i++) {
    const piece = createBuilder(...at, floor, radians(from + (i + 0.5) * each), parts);
    const half = (outer * radians(each)) / 2;
    piece.obstruct(radius + GUN_RING.thick / 2, 0, GUN_RING.thick / 2, half, floor - 1, floor + top);
  }
}
