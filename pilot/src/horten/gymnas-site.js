/**
 * @file The new gymnasium of the gymnas in May 1964, four months before it was opened: the front on its columns, and
 * what lay around it while the old gymnasium was pulled down.
 *
 * The front follows a photo in Borreminne 2018, and the site the aerial photo. The sand and the planks are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { windowMaterial } from '../core/window-glass.js';
import { drawingBoard } from '../houses/front-board.js';
import { sharedTile } from '../houses/house-types.js';
import { STONE } from '../shading/masonry.js';
import { startHouse } from './drawn-house.js';

/** How far the front stands out over the open ground floor, in metres. */
const OPEN_FLOOR = 4.2;

/** Heights in the front above the ground floor: the slab, two bands of windows, and the top. */
const HALL_LEVELS = { slab: 2.45, windows: [2.85, 5.25], upper: [6.9, 7.85], top: 9.6 };

/** The new front: six bays on columns, with two bands of windows between light plates. */
function buildHallFront() {
  const house = startHouse('HORTEN-386', 2);
  const { build, length, width } = house;
  const { box } = drawingBoard(house, 'l1');
  const plates = paint('#e3e2dc', { kind: 5 });
  const [concrete, dark] = [paint('#a9a79f', { kind: STONE.concrete }), paint('#4b4238', { kind: 1 })];
  const { slab, windows, upper, top } = HALL_LEVELS;
  box(0, length, slab, top, OPEN_FLOOR, plates, OPEN_FLOOR / 2);
  box(-0.05, length + 0.05, top, top + 0.25, OPEN_FLOOR + 0.1, plates, OPEN_FLOOR / 2);
  box(-0.02, length + 0.02, slab - 0.22, slab, OPEN_FLOOR + 0.05, concrete, OPEN_FLOOR / 2);
  const out = OPEN_FLOOR + 0.02;
  for (const [low, high] of [windows, upper]) {
    box(0.2, length - 0.2, low, high, 0.05, dark, out);
    for (let i = 0; i < 12; i++) {
      const [from, to] = [0.2 + (i / 12) * (length - 0.4), 0.2 + ((i + 1) / 12) * (length - 0.4)];
      box(from + 0.07, to - 0.07, low + 0.07, high - 0.07, 0.05, windowMaterial(), out + 0.02);
    }
  }
  // the joints between the plates
  for (let i = 1; i < 36; i++)
    for (const [low, high] of [
      [windows[1], upper[0]],
      [upper[1], top],
    ])
      box((i / 36) * length - 0.012, (i / 36) * length + 0.012, low, high, 0.02, concrete, out);
  for (let i = 0; i <= 6; i++) {
    const at = 0.3 + (i / 6) * (length - 0.6);
    box(at - 0.15, at + 0.15, -0.8, slab - 0.2, 0.3, concrete, OPEN_FLOOR - 0.35);
    build.obstruct(at - length / 2, width / 2 + OPEN_FLOOR - 0.35, 0.25, 0.25);
  }
  for (let i = 0; i < 6; i++) {
    const at = 0.3 + ((i + 0.5) / 6) * (length - 0.6);
    box(at - 1.7, at + 1.7, 0.05, 2.1, 0.06, dark, 0.03);
    box(at - 1.6, at + 1.6, 0.9, 2, 0.05, windowMaterial(), 0.07);
  }
  box(0, length, -0.7, 0.03, OPEN_FLOOR + 0.3, concrete, OPEN_FLOOR / 2);
}

/**
 * A builder that stands on the ground at the site.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number} angle - radians
 */
const onSite = (x, y, angle) => createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));

/** The cleared floor of the old gymnasium, with what is left of its walls and heaps of old brick. */
function clearOldHall() {
  const random = createRandom(386);
  const build = onSite(1723.4, 4027.3, 0.62);
  const [floor, brick] = [
    paint('#aaa79d', { kind: STONE.concrete }),
    paint('#8d5f4e', { kind: 6 }),
  ];
  build.box(6.6, 0.75, 6.4, floor, 0, -0.6, 0);
  build.box(6.8, 0.95, 0.35, brick, 0, -0.5, -3.2);
  build.box(0.35, 0.75, 3.4, brick, 3.3, -0.5, 1.4);
  for (let i = 0; i < 90; i++) {
    const [far, turn] = [random() ** 0.6 * 1.9, random() * Math.PI * 2];
    const up = 0.15 + (1 - far / 1.9) * 0.75 * random();
    build.box(
      0.24,
      0.08,
      0.12,
      brick,
      -1.4 + Math.cos(turn) * far,
      up,
      -1.2 + Math.sin(turn) * far,
      0,
      turn * 3,
    );
  }
  obstacles.push([1723.4, 4027.3, 0.62, 3.6, 3.5]);
}

/** Sand, planks and the mixer, on the ground north of the brick school. */
function layMaterials() {
  const heap = onSite(1748, 4054, 0.3);
  const sand = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(2.6, 1.35, 2.1);
  heap.add(sand, paint('#a8977a', { roughness: 1 }), 0, -0.15, 0);
  obstacles.push([1748, 4054, 0.3, 2.4, 1.9]);
  const [timber, steel] = [paint('#c4a878', { kind: 1 }), paint('#7d6a45', { roughness: 0.6 })];
  for (const [x, y, angle] of [
    [1741, 4060, 0.56],
    [1739, 4056.5, 0.6],
  ]) {
    const stack = onSite(x, y, angle);
    for (const X of [-1.6, 1.6]) stack.box(0.12, 0.35, 1.2, timber, X, -0.2, 0);
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 5; i++)
        stack.box(
          4.6 - ((row * 7 + i * 3) % 4) * 0.12,
          0.05,
          0.2,
          timber,
          0,
          0.16 + row * 0.055,
          i * 0.22 - 0.44,
        );
    obstacles.push([x, y, angle, 2.4, 0.7]);
  }
  const mixer = onSite(1743.5, 4051.5, 1.1);
  mixer.box(1.3, 0.09, 0.09, steel, 0, 0.45, 0.35);
  mixer.box(1.3, 0.09, 0.09, steel, 0, 0.45, -0.35);
  for (const side of [-1, 1])
    mixer.add(
      new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14).rotateX(Math.PI / 2),
      steel,
      -0.35,
      0.3,
      side * 0.48,
    );
  mixer.add(new THREE.CylinderGeometry(0.28, 0.5, 0.95, 16), steel, 0.1, 1.05, 0, 0, 0, 0.6);
  obstacles.push([1743.5, 4051.5, 1.1, 0.8, 0.6]);
}

/** Builds the new gymnasium and the site around it. */
export function buildGymnasSite() {
  buildHallFront();
  clearOldHall();
  layMaterials();
}
