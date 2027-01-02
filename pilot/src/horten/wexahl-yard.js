/**
 * @file The yard of O. Wexahl in Nordre Enggate, HORTEN-383: the sign and the tyres at the workshop, the pump in the
 * open garage, the heaps of sand, and the wheel loader. The buildings are in `data/horten/383.json`.
 *
 * The workshop is from Widerøe's colour photo of 30 September 1964 (147215), and the heaps and the loader from the one
 * of 30 August 1965 (142981). The pump is assumed: the photo shows something tall and red in the garage.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { layTyre, tipLoads } from '../landmarks/ra-breaker.js';
import { sharedTile } from '../houses/house-types.js';
import { startHouse } from './drawn-house.js';

/** The number of the house. */
const WEXAHL = 'HORTEN-383';

/** The sand behind the workshop: the middle, and each load as in `tipLoads`. */
const WEXAHL_SAND = {
  at: [1694.6, 3575.6, -0.61],
  loads: [
    [-4.2, 0.4, 2.2, 1.3],
    [-1.2, 0, 2.7, 1.9],
    [2.2, 0.3, 2.9, 2.1],
    [4.8, -0.2, 2, 1.2],
  ],
};

/** Where the loader stood: metres east and north, and its direction. */
const LOADER_PLACE = [1690.4, 3572.6, 0.1];

/** The red sign on the front of the workshop. */
function firestoneSign() {
  const map = canvasTexture(512, 128, (c) => {
    c.fillStyle = '#b3262e';
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = '#f3efe4';
    c.font = 'italic 800 94px Arial,sans-serif';
    c.textAlign = 'center';
    c.fillText('Firestone', 256, 97, 480);
  });
  return standardMaterial({ map, roughness: 0.5 });
}

/** The sign, the ladder and the tyres in front of the workshop. */
function furnishWorkshop() {
  const { build, length, width } = startHouse(WEXAHL);
  // the front is on the left of the angle, and one who looks at it has the start of the wall on the right
  const [front, along] = [-width / 2, (share) => length / 2 - share * length];
  build.box(1.75, 0.5, 0.06, whitePaint, along(0.56), 2.75, front - 0.04);
  build.add(new THREE.PlaneGeometry(1.68, 0.44), firestoneSign(), along(0.56), 3, front - 0.08, 0, Math.PI);
  const wood = paint('#cfc7b2');
  for (const side of [-0.24, 0.24])
    build.box(0.05, 4.7, 0.07, wood, along(0.45) + side, -0.1, front - 0.65, 0.2);
  for (let i = 0; i < 13; i++)
    build.box(0.46, 0.035, 0.035, wood, along(0.45), 0.3 + i * 0.33, front - 1 + i * 0.067);
  // large tyres lean on the wall, and one is painted red inside
  for (const [share, radius, rim] of [
    [0.335, 0.42, '#b3262e'],
    [0.485, 0.55, '#b3262e'],
    [0.55, 0.5, '#e9e6da'],
    [0.62, 0.48, null],
  ]) {
    const wheel = (geometry, material) =>
      build.add(geometry, material, along(share), radius * 0.95, front - 0.45, 0.22);
    wheel(
      new THREE.TorusGeometry(radius * 0.72, radius * 0.27, 8, 18),
      paint('#232326', { roughness: 0.95 }),
    );
    if (rim) wheel(new THREE.TorusGeometry(radius * 0.47, 0.05, 6, 16), paint(rim));
  }
  const random = createRandom(383);
  for (const X of [along(0.03), along(0.08)])
    for (let i = 0; i < 4; i++) layTyre(build, [X + random() * 0.06, 0.09 + i * 0.17, front - 0.6]);
  build.obstruct(along(0.5), front - 0.4, 1.6, 0.5);
}

/** The red pump in the open garage at the end of the low wing. */
function placeGaragePump() {
  const { build, length } = startHouse(WEXAHL, 2);
  build.box(0.5, 1.45, 0.42, paint('#b3262e', { roughness: 0.4 }), -length / 2 - 0.35, 0, -0.9);
  build.box(0.4, 0.3, 0.45, whitePaint, -length / 2 - 0.35, 1.05, -0.9);
  build.obstruct(-length / 2 - 0.35, -0.9, 0.35, 0.3);
}

/** A wheel loader with an open cab and its bucket down. */
function parkWheelLoader() {
  const [x, y, angle] = LOADER_PLACE;
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const [yellow, iron] = [paint('#d2a33a', { roughness: 0.55 }), paint('#3b3c3d')];
  build.box(2.3, 0.75, 0.95, yellow, -0.9, 0.75, 0);
  build.box(1.1, 0.5, 1.2, iron, 0.4, 0.55, 0);
  build.box(1.1, 0.06, 1.35, yellow, -0.1, 2.35, 0);
  for (const X of [-0.6, 0.4])
    for (const side of [-0.6, 0.6]) build.box(0.06, 1.1, 0.06, yellow, X, 1.3, side);
  build.box(0.5, 0.45, 0.5, iron, -0.3, 1.45, 0);
  for (const side of [-1, 1]) {
    for (const [X, radius] of [
      [-1.35, 0.62],
      [0.95, 0.52],
    ]) {
      const tyre = new THREE.CylinderGeometry(radius, radius, 0.38, 18).rotateX(Math.PI / 2);
      build.add(tyre, paint('#1d1c1b'), X, radius, side * 0.82);
      build.add(
        new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, 0.41, 12).rotateX(Math.PI / 2),
        yellow,
        X,
        radius,
        side * 0.82,
      );
    }
    build.box(2.1, 0.16, 0.1, yellow, 1.4, 0.8, side * 0.45, 0, 0, -0.32);
  }
  build.box(0.7, 0.55, 1.9, iron, 2.45, 0.08, 0);
  obstacles.push([x, y, angle, 2.6, 1.1]);
}

/** Builds what stood in the yard. */
export function buildWexahlYard() {
  furnishWorkshop();
  placeGaragePump();
  parkWheelLoader();
  const [x, y, angle] = WEXAHL_SAND.at;
  const sand = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  tipLoads(sand, paint('#a8977a', { kind: 5, roughness: 1 }), WEXAHL_SAND.loads, createRandom(1965));
  sand.obstruct(0, 0, 6, 1.9);
}
