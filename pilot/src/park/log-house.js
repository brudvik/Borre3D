/**
 * @file The house in Borreparken: dark upright boards, a gallery with round posts, and a turf roof.
 *
 * Footprint and height are from today's map and laser heights. The rest follows Dagbladet's photos from the early
 * 1960s, where the doors, the hatches and the posts of the front are measured, and a photo from 1987.
 */
import { createBuilder } from '../core/builder.js';
import { plinthStone, registerBox } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';

/** Metres from the ground to the floor. */
const LOG_FLOOR = 0.5;

/** How far the roof reaches outside the posts and the walls, in metres. */
const LOG_OVERHANG = 0.45;

/** Height from the floor to the eaves above the posts, in metres. */
const LOG_EAVES = 2.35;

/** Where the southern wall stands: the gallery is open around that end. */
const SOUTH_WALL = -5.4;

/** Width and height of both doors in metres. */
const LOG_DOOR = [0.86, 1.95];

/** Turf for the roof. */
function turfMaterial() {
  const turf = canvasTexture(256, 256, (c, W) => {
    c.fillStyle = '#5a5634';
    c.fillRect(0, 0, W, W);
    for (let i = 0; i < 5200; i++) {
      c.fillStyle = ['rgba(112,118,62,.5)', 'rgba(52,64,30,.5)', 'rgba(140,116,72,.5)', 'rgba(74,84,40,.55)'][
        i % 4
      ];
      c.fillRect(random() * W, random() * W, randomBetween(1, 3), randomBetween(3, 11));
    }
  });
  turf.wrapS = turf.wrapT = THREE.RepeatWrapping;
  turf.repeat.set(0.3, 0.3);
  return standardMaterial({ map: turf, side: 2, kind: 4 });
}

/** A light door where the boards form squares standing on their corners. */
function doorMaterial() {
  const [width, height] = LOG_DOOR,
    map = canvasTexture(172, 390, (c, W, H) => {
      c.fillStyle = '#d3cbb6';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#a39a83';
      c.lineWidth = 3;
      c.strokeRect(4, 4, W - 8, H - 8);
      for (const middle of [H * 0.25, H * 0.75])
        for (let i = 1; i <= 5; i++) {
          const [a, b] = [(i * W) / 6, (i * H) / 12];
          c.beginPath();
          c.moveTo(W / 2 - a, middle);
          c.lineTo(W / 2, middle - b);
          c.lineTo(W / 2 + a, middle);
          c.lineTo(W / 2, middle + b);
          c.closePath();
          c.stroke();
        }
    });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  // the builder counts texture in metres
  map.repeat.set(1 / width, 1 / height);
  return standardMaterial({ map });
}

/**
 * The walls of upright boards, and the gables above the gallery.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - half the length between the outer posts
 * @param {number} Z - half the width
 * @param {number} front - where the front wall stands
 * @param {function(number): number} roofAt - height of the roof across the house
 */
function buildBoardWalls(build, X, Z, front, roofAt) {
  const boards = paint('#4a3b2e', { kind: 1, side: 2 }),
    dark = paint('#352b23', { kind: 1 });
  for (const [z, top] of [
    [-Z, roofAt(Z)],
    [front, roofAt(front)],
  ])
    build.face(boards, [SOUTH_WALL, 0, z], [X, 0, z], [X, top, z], [SOUTH_WALL, top, z]);
  for (const x of [SOUTH_WALL, X])
    build.face(
      boards,
      [x, 0, -Z],
      [x, 0, front],
      [x, roofAt(front), front],
      [x, roofAt(0), 0],
      [x, roofAt(Z), -Z],
    );
  for (const x of [-X, X]) {
    build.face(
      boards,
      [x, LOG_EAVES - 0.1, -Z],
      [x, LOG_EAVES - 0.1, Z],
      [x, roofAt(Z), Z],
      [x, roofAt(0), 0],
      [x, roofAt(Z), -Z],
    );
    build.box(0.1, 0.14, 2 * Z, dark, x + Math.sign(x) * 0.02, LOG_EAVES - 0.16, 0);
  }
  // the round plate high on the gable
  const plate = new THREE.CylinderGeometry(0.4, 0.4, 0.05, 24);
  build.add(plate, dark, X + 0.04, roofAt(0) - 0.85, 0, 0, 0, Math.PI / 2);
}

/**
 * The floor of the gallery, the steps along the front, the round posts and the beam they carry.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - half the length between the outer posts
 * @param {number} Z - half the width
 */
function buildGallery(build, X, Z) {
  const floor = paint('#6b5a49', { kind: 1 }),
    dark = paint('#352b23', { kind: 1 }),
    wood = paint('#4f3c2c', { kind: 1 });
  build.box(2 * X + 0.2, 0.1, 2 * Z + 0.2, floor, 0, -0.1, 0);
  for (const step of [1, 2])
    build.box(2 * X + 0.2, 0.16, 0.36, floor, 0, -0.1 - step * 0.17, Z + 0.1 + step * 0.34 - 0.18);
  const post = (x, z) => {
    build.add(new THREE.CylinderGeometry(0.115, 0.135, LOG_EAVES, 12), wood, x, LOG_EAVES / 2, z);
    // carved bands at the top
    for (const y of [LOG_EAVES - 0.2, LOG_EAVES - 0.42])
      build.add(new THREE.CylinderGeometry(0.145, 0.145, 0.05, 12), dark, x, y, z);
  };
  for (let i = 0; i < 6; i++) post(-X + 0.1 + (i * (2 * X - 0.2)) / 5, Z - 0.12);
  post(-X + 0.1, -Z + 0.12);
  build.box(2 * X, 0.2, 0.18, dark, 0, LOG_EAVES - 0.1, Z - 0.12);
}

/**
 * The doors in the front and in the northern gable, and the hatches in front of the small windows.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - half the length between the outer posts
 * @param {number} front - where the front wall stands
 */
function buildDoorsAndHatches(build, X, front) {
  const door = doorMaterial(),
    pale = paint('#c9c1ac'),
    dark = paint('#352b23', { kind: 1 }),
    hatch = paint('#2f251d', { kind: 2 }),
    iron = paint('#2b2b2b'),
    [width, height] = LOG_DOOR;
  // the front door, with a wide carved board above
  build.box(width + 0.3, height + 0.1, 0.06, pale, 1.45, 0, front + 0.03);
  build.box(width, height, 0.06, door, 1.45, 0.03, front + 0.06);
  build.box(width + 0.4, 0.26, 0.09, pale, 1.45, height + 0.08, front + 0.04);
  build.box(width + 0.56, 0.06, 0.13, pale, 1.45, height + 0.34, front + 0.05);
  build.box(0.12, 0.03, 0.06, iron, 1.12, 1, front + 0.11);
  for (const x of [-4.1, -1.3, 0.5, 4.05]) {
    build.box(1, 0.75, 0.05, dark, x, 0.92, front + 0.03);
    build.box(0.8, 0.56, 0.05, hatch, x, 1.01, front + 0.05);
    build.box(1.12, 0.06, 0.12, dark, x, 1.67, front + 0.06);
    build.box(1.12, 0.05, 0.12, dark, x, 0.9, front + 0.06);
  }
  // the door in the gable, under a small roof on brackets
  build.box(0.06, height + 0.16, width + 0.26, dark, X + 0.03, 0, -1.5);
  build.box(width, height, 0.06, door, X + 0.06, 0.03, -1.5, 0, Math.PI / 2);
  build.box(0.55, 0.05, 1.8, dark, X + 0.27, height + 0.24, -1.5, 0, 0, -0.16);
  for (const z of [-2.2, -0.8]) build.box(0.07, 0.75, 0.09, dark, X + 0.06, height - 0.55, z);
  for (const step of [1, 2])
    build.box(
      0.36,
      0.16,
      2.6,
      paint('#6b5a49', { kind: 1 }),
      X + 0.1 + step * 0.34 - 0.18,
      -0.1 - step * 0.17,
      -1.5,
    );
}

/**
 * Builds the house. The front faces the open ground in the park.
 */
export function buildLogHouse() {
  const [x, y, angle, length, width, , height] = registerBox('park_hus'),
    build = createBuilder(x, y, groundHeight(x, y) + LOG_FLOOR, angle),
    [X, Z] = [length / 2 - LOG_OVERHANG, width / 2 - LOG_OVERHANG],
    front = Z - 2.45,
    ridge = height - LOG_FLOOR,
    slope = (ridge - LOG_EAVES) / Z,
    roofAt = (z) => ridge - Math.abs(z) * slope,
    dark = paint('#352b23', { kind: 1 }),
    metal = paint('#6f6c66');
  build.box(2 * X, 1.4, 2 * Z, plinthStone, 0, -1.52, 0);
  buildBoardWalls(build, X, Z, front, roofAt);
  buildGallery(build, X, Z);
  buildDoorsAndHatches(build, X, front);
  const overhang = [LOG_OVERHANG, LOG_OVERHANG];
  build.gableRoof(turfMaterial(), -X, X, 0, Z, LOG_EAVES + 0.14, ridge + 0.14, ...overhang);
  build.gableRoof(
    paint('#352b23', { kind: 1, side: 2 }),
    -X,
    X,
    0,
    Z,
    LOG_EAVES - 0.06,
    ridge - 0.06,
    ...overhang,
  );
  for (const end of [-X - LOG_OVERHANG, X + LOG_OVERHANG])
    build.bargeboards(dark, end, 0, Z, LOG_EAVES + 0.18, ridge + 0.18, LOG_OVERHANG);
  for (const side of [-1, 1]) {
    const edge = side * (Z + LOG_OVERHANG),
      low = LOG_EAVES - LOG_OVERHANG * slope;
    build.box(length, 0.2, 0.06, dark, 0, low + 0.06, edge);
    build.box(length, 0.03, 0.14, metal, 0, low + 0.03, edge + side * 0.05);
  }
  build.finish();
  build.obstruct((X + SOUTH_WALL) / 2, (front - Z) / 2, (X - SOUTH_WALL) / 2 + 0.3, (front + Z) / 2 + 0.3);
}
