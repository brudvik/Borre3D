/**
 * @file Lykkebrønnen, the fountain at Apenes from 1919: an octagonal basin with garlands, a pillar with vines and four
 * grinning masks, and a child with a lamb on the top.
 *
 * It is drawn after the photo in «Skulptur i Horten» and a colour photograph by Jan Ingar Hansen in Hortenleksikon.
 * The height and the round lawn are measured in Widerøe's photograph from 1960 and the aerial photo of 18 May 1964.
 */
import { paint } from '../core/materials.js';
import { startHouse } from '../horten/drawn-house.js';
import { createRandom } from '../core/random.js';
import { fillBasin } from '../outdoors/basin-water.js';
import { FALLING, startFallingWater } from '../outdoors/falling-water.js';
import { createBuilder } from '../core/builder.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { STONE } from '../shading/masonry.js';
import { figureShape, raiseFigure } from './cast-figures.js';

/** The red-brown stone of the basin and the pillar, as it is, and where the rain has made it dark. */
const WELL_STONE = paint('#82594a', { kind: STONE.freshGranite, roughness: 0.9 });
/** The bottom of the panels, which lies in the shade and holds the moss. */
const WELL_HOLLOW = paint('#593c31', { kind: STONE.freshGranite, roughness: 0.95 });
/** The carvings, a little lighter than the hollows they stand in. */
const WELL_CARVING = paint('#7e5647', { roughness: 0.85 });
/** The grey-white artificial stone of the slab under the child. */
const WELL_GREY_STONE = paint('#9c9583', { kind: STONE.freshGranite, roughness: 0.9 });
/** The step, which is grey and stands in the damp grass. */
const WELL_STEP_STONE = paint('#77705c', { kind: STONE.granite, roughness: 0.9 });
/** The stone of the slab for the figure itself, without a grain that would hide the shapes. */
const WELL_CHILD_STONE = paint('#9a9381', { roughness: 0.9, vertexColors: true });
/** Height of the water over the lawn. */
const WELL_WATER_LEVEL = 0.64;

/** Seconds that the water takes from the masks to the basin. */
const WELL_FALL = Math.sqrt((2 * (1.605 - WELL_WATER_LEVEL)) / FALLING);

/** Heights over the lawn in metres, and how far out the walls stand from the middle. */
const WELL = { rim: 0.76, neck: 1.5, crown: 1.86, slab: 1.96, wall: 0.88, pillar: 0.165 };

/**
 * A ring with eight flat sides, from a profile. One side looks forward.
 *
 * @param {number[][]} profile - how far out the sides are and how high, from below and outside, and on to the inside
 */
function eightSides(profile) {
  const corner = 1 / Math.cos(Math.PI / 8);
  const points = profile.map(([out, high]) => new THREE.Vector2(out * corner, high));
  const ring = new THREE.LatheGeometry(points, 8, Math.PI / 8).toNonIndexed();
  ring.computeVertexNormals();
  return ring;
}

/**
 * A stone with four sides and cut corners.
 *
 * @param {number} half - from the middle to a side, in metres
 * @param {number} cut - how much is cut off each corner, along the side
 * @param {number} high - metres
 */
function cutStone(half, cut, high) {
  const outline = new THREE.Shape();
  const near = half - cut;
  outline.moveTo(-near, half);
  for (const [X, Z] of [
    [near, half],
    [half, near],
    [half, -near],
    [near, -half],
    [-near, -half],
    [-half, -near],
    [-half, near],
  ])
    outline.lineTo(X, Z);
  return new THREE.ExtrudeGeometry(outline, { depth: high, bevelEnabled: false }).rotateX(-Math.PI / 2);
}

/**
 * Puts something on one of the sides of the well.
 *
 * @param {Object} build - builder of the well
 * @param {number} turn - radians from the front
 */
function wellSide(build, turn) {
  const place = (aside, out) => [
    Math.sin(turn) * out + Math.cos(turn) * aside,
    Math.cos(turn) * out - Math.sin(turn) * aside,
  ];
  return {
    /** A bar with its middle `aside` and `out`, and its lower edge at `Y`. */
    bar(w, h, d, aside, Y, out, mat = WELL_STONE) {
      const [X, Z] = place(aside, out);
      build.box(w, h, d, mat, X, Y, Z, 0, turn);
    },
    /** A carving that was shaped in Blender. */
    carving(name, Y, out) {
      const [X, Z] = place(0, out);
      build.add(figureShape(name).clone(), WELL_CARVING, X, Y, Z, 0, turn);
    },
    place,
  };
}

/**
 * The basin: a step of grey stone, eight walls with a garland on each, a moulded rim and the water.
 *
 * @param {Object} build - builder of the well
 */
function layBasin(build) {
  const { wall, rim } = WELL;
  build.add(
    eightSides([
      [1.02, -0.5],
      [1.02, 0.17],
      [1, 0.19],
      [0.8, 0.19],
    ]),
    WELL_STEP_STONE,
    0,
    0,
    0,
  );
  build.add(
    eightSides([
      [0.96, 0.18],
      [0.96, 0.24],
      [0.93, 0.27],
      [0.8, 0.27],
    ]),
    WELL_STONE,
    0,
    0,
    0,
  );
  build.add(
    eightSides([
      [wall, 0.25],
      [wall, 0.68],
    ]),
    WELL_HOLLOW,
    0,
    0,
    0,
  );
  build.add(
    eightSides([
      [wall, 0.63],
      [0.915, 0.645],
      [0.93, 0.67],
      [0.965, 0.68],
      [0.97, 0.7],
      [1, 0.71],
      [1.005, 0.745],
      [0.985, rim],
      [0.83, rim],
      [0.815, 0.745],
      [0.815, 0.4],
    ]),
    WELL_STONE,
    0,
    0,
    0,
  );
  for (let i = 0; i < 8; i++) {
    const side = wellSide(build, (i * Math.PI) / 4);
    side.bar(0.75, 0.035, 0.05, 0, 0.6, wall);
    side.bar(0.75, 0.03, 0.05, 0, 0.26, wall);
    for (const e of [-1, 1]) side.bar(0.058, 0.35, 0.05, e * 0.342, 0.27, wall);
    side.carving('well-garland', 0.446, wall + 0.002);
  }
}

/**
 * The pillar in the middle, with a vine on each side between smooth borders.
 *
 * @param {Object} build - builder of the well
 */
function raiseVinePillar(build) {
  const { pillar, neck } = WELL;
  build.box(pillar * 2, neck - 0.4, pillar * 2, WELL_HOLLOW, 0, 0.4, 0);
  for (let i = 0; i < 4; i++) {
    const side = wellSide(build, (i * Math.PI) / 2);
    for (const e of [-1, 1]) {
      side.bar(0.098, neck - 0.4, 0.03, e * 0.131, 0.4, pillar);
      side.bar(0.014, 0.66, 0.012, e * 0.092, 0.8, pillar + 0.017);
    }
    side.bar(0.17, 0.045, 0.03, 0, neck - 0.045, pillar);
    side.bar(0.17, 0.3, 0.03, 0, 0.5, pillar);
    side.carving('vine-panel', 1.128, pillar + 0.001);
  }
}

/**
 * The wider stone on the top of the pillar, with a mask on each side and strings of beads at the corners.
 *
 * @param {Object} build - builder of the well
 * @param {Object} water - from startFallingWater
 */
function crownPillar(build, water) {
  const { neck, crown, slab } = WELL;
  build.add(cutStone(0.2, 0.06, 0.03), WELL_STONE, 0, neck - 0.015, 0);
  build.add(cutStone(0.24, 0.08, 0.03), WELL_STONE, 0, neck + 0.01, 0);
  build.add(cutStone(0.205, 0.05, crown - neck - 0.05), WELL_HOLLOW, 0, neck + 0.03, 0);
  build.add(cutStone(0.245, 0.08, 0.034), WELL_STONE, 0, crown - 0.034, 0);
  build.add(cutStone(0.215, 0.05, slab - crown), WELL_GREY_STONE, 0, crown, 0);
  const high = crown - neck - 0.07;
  for (let i = 0; i < 4; i++) {
    const side = wellSide(build, (i * Math.PI) / 2);
    for (const e of [-1, 1]) side.bar(0.022, high, 0.035, e * 0.145, neck + 0.038, 0.213);
    side.carving('theatre-mask', 1.68, 0.206);
    // a jet from each mouth
    const [mouth, far] = [side.place(0, 0.27), side.place(0, 0.33 / WELL_FALL)];
    const from = [mouth[0], 1.605, mouth[1]];
    const speed = [far[0], -0.1, far[1]];
    const hit = water.jet({ from, speed, level: WELL_WATER_LEVEL, count: 46, wide: 0.011, stray: 0.03 });
    water.splash(hit, 26, 0.07);
    const corner = wellSide(build, ((i + 0.5) * Math.PI) / 2);
    corner.bar(0.118, high, 0.05, 0, neck + 0.038, 0.25);
    for (const e of [-1, 1])
      for (let k = 0; k < 15; k++) {
        const [X, Z] = corner.place(e * 0.046, 0.276);
        const bead = new THREE.SphereGeometry(0.0085, 6, 5);
        build.add(bead, WELL_CARVING, X, neck + 0.054 + (k * (high - 0.032)) / 14, Z);
      }
  }
}

/**
 * Builds the fountain on its round lawn.
 */
export function buildLuckyWell() {
  const [x, y, angle] = startHouse('HORTEN-393').box;
  const lawn = groundHeight(x, y);
  const build = createBuilder(x, y, lawn, angle, sharedTile(x, y));
  layBasin(build);
  raiseVinePillar(build);
  const water = startFallingWater([x, y, angle, lawn], createRandom(1919));
  crownPillar(build, water);
  water.finish(2.5);
  const surface = new THREE.CircleGeometry(0.82 / Math.cos(Math.PI / 8), 8).rotateZ(Math.PI / 8 + angle);
  const look = { reach: 0.85, foot: WELL.pillar, colour: '#2b3c38' };
  fillBasin([x, y], lawn + WELL_WATER_LEVEL, surface, look);
  raiseFigure('lamb-child', [x, y, lawn + WELL.slab], angle, 1, WELL_CHILD_STONE);
  build.obstruct(0, 0, 1.05, 0.45);
  build.obstruct(0, 0, 0.45, 1.05);
  build.obstruct(0, 0, 0.78, 0.78);
}
