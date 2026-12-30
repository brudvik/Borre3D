/**
 * @file The small things in the gardens and yards of Åsgårdstrand, from the files of the houses: benches, gateposts,
 * poles, planted beds, drying frames, tents, swings, round signs, chalk lines on the football pitch, and
 * concrete pipes.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { SCENE } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { hangWashing } from '../outdoors/washing.js';
import { buildSite } from './building-site.js';
import { layBareRock, raiseLatticeMast, raiseLightPost } from './hill-details.js';
import { sharedTile } from './house-types.js';
import { TOWN } from './town-records.js';

/** Planks and poles that were never painted. */
const PLAIN_WOOD = paint('#6d6253', { kind: 1 });

/** Dug soil between the shrubs. */
const BED_SOIL = paint('#4b3b2c', { kind: 4 });

/** Canvas of a tent. */
const TENT_CANVAS = paint('#e3e0d3', { side: 2 });

/** Metres between the shrubs in a bed. */
const SHRUB_STEP = 0.95;

/** Chalk, made when the first line is laid. */
let chalk = null;

for (const { garden } of TOWN)
  for (const [line, width] of garden?.beds ?? []) {
    const random = createRandom(Math.abs(Math.round(line[0][0] * 10)) + 7);
    walkAlong(
      line,
      (x, y) => {
        const aside = (random() - 0.5) * width * 0.3;
        SCENE.bushes.push(['bush', x + aside, y + (random() - 0.5) * 0.3, 0.45 + random() * 0.45]);
      },
      SHRUB_STEP,
    );
  }

/**
 * Lays a bed along a wall: soil inside an edge of stones. The shrubs are planted with the others in the village.
 *
 * @param {Array} bed - the middle line in metres, and the width
 */
function layBed([line, width]) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
      build.box(long + 0.02, 0.3, width - 0.1, BED_SOIL, 0, -0.22, 0);
      for (const s of [-1, 1])
        build.box(long - 0.03, 0.35, 0.13, foundationStone, 0, -0.23, (s * (width - 0.13)) / 2);
    },
    1.2,
  );
}

/**
 * Sets out a bench.
 *
 * @param {Array} bench - metres east and north, the angle, the length, and `white` for a painted one with a back. The
 *   back is on the left of the angle. A bench on the quay has the height of the quay above the sea, too
 */
function placeGardenBench([x, y, angle, long, kind, foot]) {
  const build = createBuilder(x, y, foot ?? groundHeight(x, y), angle, sharedTile(x, y));
  const isWhite = kind == 'white';
  const wood = isWhite ? whitePaint : PLAIN_WOOD;
  for (const at of [-0.42, 0, 0.42]) {
    build.box(0.1, 0.62, isWhite ? 0.42 : 0.26, wood, at * long, -0.2, 0);
    if (isWhite) build.box(0.09, 0.55, 0.07, wood, at * long, 0.38, -0.25, -0.16);
  }
  for (const across of isWhite ? [-0.14, 0.03, 0.2] : [0])
    build.box(long, 0.05, isWhite ? 0.14 : 0.3, wood, 0, 0.42, across);
  if (isWhite)
    for (const [up, back] of [
      [0.58, -0.25],
      [0.78, -0.29],
    ])
      build.box(long, 0.13, 0.03, wood, 0, up, back + 0.03, -0.16);
  obstacles.push([x, y, angle, long / 2 + 0.1, 0.4]);
}

/**
 * Raises a square, white gatepost with a cap.
 *
 * @param {number[]} post - metres east and north, the angle, and the height
 */
function raiseGatepost([x, y, angle, high]) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  build.box(0.45, high + 0.4, 0.45, whitePaint, 0, -0.4, 0);
  build.box(0.56, 0.08, 0.56, whitePaint, 0, high, 0);
  obstacles.push([x, y, angle, 0.35, 0.35]);
}

/**
 * Raises a tarred pole with four insulators.
 *
 * @param {number[]} pole - metres east and north, and the height
 */
export function raiseTelephonePole([x, y, high]) {
  const build = createBuilder(x, y, groundHeight(x, y), 0.3, sharedTile(x, y));
  build.add(new THREE.CylinderGeometry(0.08, 0.13, high + 0.5, 8), PLAIN_WOOD, 0, high / 2 - 0.25, 0);
  for (const [i, down] of [0.2, 0.45, 0.7, 0.95].entries()) {
    const side = i % 2 ? 1 : -1;
    build.box(0.2, 0.03, 0.03, PLAIN_WOOD, side * 0.15, high - down, 0);
    build.box(0.06, 0.1, 0.06, whitePaint, side * 0.24, high - down + 0.02, 0);
  }
  obstacles.push([x, y, 0, 0.25, 0.25]);
}

/**
 * Pitches a white tent with a pointed roof.
 *
 * @param {number[]} tent - metres east and north, the angle, the width and the height
 */
function pitchTent([x, y, angle, width, high]) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const [half, wall] = [width / 2, 0.35];
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const [c, d] = [-b, a];
    const [from, to] = [
      [a * half, b * half],
      [c * half, d * half],
    ];
    build.face(
      TENT_CANVAS,
      [from[0], -0.2, from[1]],
      [to[0], -0.2, to[1]],
      [to[0], wall, to[1]],
      [from[0], wall, from[1]],
    );
    build.face(TENT_CANVAS, [from[0], wall, from[1]], [to[0], wall, to[1]], [0, high, 0]);
  }
  obstacles.push([x, y, angle, half, half]);
}

/**
 * Sets up a garden swing: a sofa that hangs in a frame of painted pipes, under a narrow canopy.
 *
 * @param {Array} swing - metres east and north, the angle, and the colour. The back is on the left of the angle
 */
function hangSwing([x, y, angle, colour]) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const cloth = paint(colour, { side: 2 });
  for (const s of [-1, 1]) {
    for (const lean of [-1, 1]) build.box(0.05, 1.9, 0.05, cloth, s * 0.95, -0.1, lean * 0.38, lean * 0.36);
    build.box(0.02, 1.15, 0.02, PLAIN_WOOD, s * 0.8, 0.55, 0);
  }
  build.box(1.95, 0.05, 0.05, cloth, 0, 1.68, 0);
  build.box(2, 0.03, 0.8, cloth, 0, 1.74, 0, 0.12);
  build.box(1.6, 0.14, 0.5, cloth, 0, 0.42, 0);
  build.box(1.6, 0.5, 0.1, cloth, 0, 0.55, -0.27, -0.2);
  obstacles.push([x, y, angle, 1.1, 0.8]);
}

/**
 * Raises a round, yellow sign on a short pole, as on the roof of a petrol station.
 *
 * @param {number[]} sign - metres east and north, the height of its foot above the sea, and the angle it stands along
 */
function raiseRoundSign([x, y, foot, angle]) {
  const build = createBuilder(x, y, foot, angle, sharedTile(x, y));
  const disc = (radius, deep) => new THREE.CylinderGeometry(radius, radius, deep, 28).rotateX(Math.PI / 2);
  build.box(0.08, 0.5, 0.08, whitePaint, 0, 0, 0);
  build.add(disc(0.62, 0.14), whitePaint, 0, 1.05, 0);
  build.add(disc(0.56, 0.18), paint('#e3bd3f'), 0, 1.05, 0);
  build.box(0.66, 0.13, 0.2, paint('#b8402f'), 0, 0.99, 0);
}

/**
 * The material of the chalk lines: white dust that the boots have worn thin in places.
 */
function chalkMaterial() {
  const random = createRandom(1937);
  const map = canvasTexture(32, 1024, (c, w, h) => {
    c.fillStyle = 'rgba(244,242,234,1)';
    c.fillRect(2, 0, w - 4, h);
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 600; i++) {
      c.fillStyle = `rgba(0,0,0,${0.1 + random() * 0.45})`;
      c.fillRect(random() * w, random() * h, 1 + random() * 7, 1 + random() * 12);
    }
    for (let i = 0; i < 4; i++) {
      c.fillStyle = `rgba(0,0,0,${0.2 + random() * 0.35})`;
      c.fillRect(0, random() * h, w, 15 + random() * 60);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const material = standardMaterial({ map, transparent: true, depthWrite: false, side: 2 });
  Object.assign(material, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  material.userData.noShadow = 1;
  return material;
}

/**
 * Draws a line of chalk that follows the ground.
 *
 * @param {Array} stroke - the line in metres, and the width
 */
export function drawChalk([line, width]) {
  chalk = chalk ?? chalkMaterial();
  let gone = 0;
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(0, 0, 0, 0, sharedTile(x, y));
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const corner = (along, across) => {
        const [a, b] = [x + cos * along - sin * across, y + sin * along + cos * across];
        return [a, groundHeight(a, b) + 0.05, -b];
      };
      const [half, side] = [long / 2 + 0.01, width / 2];
      const geometry = new THREE.BufferGeometry();
      const [a, b, c, d] = [
        corner(-half, -side),
        corner(half, -side),
        corner(half, side),
        corner(-half, side),
      ];
      geometry.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, a, c, d].flat(), 3));
      const [v, w] = [gone / 16, (gone + long) / 16];
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, v, 0, w, 1, w, 0, v, 1, w, 1, v], 2));
      geometry.computeVertexNormals();
      build.add(geometry, chalk, 0, 0, 0);
      gone += long;
    },
    1.25,
  );
}

/**
 * Stands concrete pipes on end in a row, as at the concrete works. They are open at the top.
 *
 * @param {number[]} row - metres east and north of the first and of the last pipe, and how many there are
 */
function standConcretePipes([x0, y0, x1, y1, count]) {
  const concrete = paint('#b9b5a9', { kind: 5, side: 2 });
  for (let i = 0; i < count; i++) {
    const at = i / Math.max(1, count - 1);
    const [x, y] = [x0 + (x1 - x0) * at, y0 + (y1 - y0) * at];
    const build = createBuilder(x, y, groundHeight(x, y), 0, sharedTile(x, y));
    for (const radius of [0.56, 0.44])
      build.add(new THREE.CylinderGeometry(radius, radius, 1.15, 14, 1, true), concrete, 0, 0.52, 0);
    build.add(new THREE.RingGeometry(0.44, 0.56, 14).rotateX(-Math.PI / 2), concrete, 0, 1.095, 0);
    obstacles.push([x, y, 0, 0.6, 0.6]);
  }
}

/**
 * Builds the small things in one garden.
 *
 * @param {Object} garden - from the file of the house
 */
export function buildGardenDetails(garden) {
  garden.beds?.forEach(layBed);
  garden.benches?.forEach(placeGardenBench);
  garden.gateposts?.forEach(raiseGatepost);
  garden.poles?.forEach(raiseTelephonePole);
  garden.masts?.forEach(raiseLatticeMast);
  garden.lightPosts?.forEach(raiseLightPost);
  if (garden.rocks) layBareRock(garden.rocks);
  garden.tents?.forEach(pitchTent);
  garden.swings?.forEach(hangSwing);
  garden.signs?.forEach(raiseRoundSign);
  garden.chalk?.forEach(drawChalk);
  garden.concrete?.forEach(standConcretePipes);
  if (garden.site) buildSite(garden.site);
  for (const [x, y, angle] of garden.washing ?? []) {
    const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
    hangWashing(build, x, y, angle, createRandom(Math.abs(Math.round(x * 10)) + 1));
  }
}
