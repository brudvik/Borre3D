/**
 * @file Small things around the houses: washing, bicycles, mailboxes, woodpiles and milk cans.
 *
 * Nobody knows where these stood. The place is chosen by a script, and always the same.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { OUTBUILDING } from '../houses/house-types.js';
import { besideHouse, besideRoad, hasRoom } from './garden-spots.js';
import { flushWashing, hangWashing } from './washing.js';

/** Parts of everything here, by material. */
const shared = new Map();

/** Random numbers that do not disturb the rest of the village. */
const gardenRandom = createRandom(98321);

/**
 * Starts a builder on the ground.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction in radians
 */
function builderAt(x, y, angle) {
  return createBuilder(x, y, groundHeight(x, y), angle, shared);
}

/** Houses where nobody lived: the municipal offices, the old school beside them, and the burial chapel. */
const PUBLIC_HOUSES = /^(villa_valm|vaaning|n_ved_kirken)$/;

/** The ends of the logs in a woodpile, one metre of it. */
let logEnds = null;

/**
 * A woodpile with a sheet of iron on top.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction in radians
 */
function stackWood(x, y, angle) {
  if (!logEnds) {
    const picture = canvasTexture(256, 256, (draw, size) => {
      draw.fillStyle = '#2a211a';
      draw.fillRect(0, 0, size, size);
      for (let row = 0; row < 8; row++)
        for (let column = 0; column < 8; column++) {
          const [cx, cy] = [(column + (row % 2) / 2 + 0.25) * 32, (row + 0.5) * 32];
          for (const [radius, colour] of [
            [15.5, ['#6b5a47', '#d8d2c4', '#5d4d3d'][Math.floor(gardenRandom() * 3)]],
            [
              13,
              `hsl(${30 + gardenRandom() * 10},${28 + gardenRandom() * 14}%,${52 + gardenRandom() * 16}%)`,
            ],
            [6, 'rgba(90,58,30,.25)'],
          ]) {
            draw.fillStyle = colour;
            // logs that stick out on one side come in again on the other
            for (const wrap of [0, -size]) {
              draw.beginPath();
              draw.arc(cx + wrap, cy, radius, 0, 7);
              draw.fill();
            }
          }
        }
    });
    picture.wrapS = picture.wrapT = THREE.RepeatWrapping;
    logEnds = standardMaterial({ map: picture });
  }
  const build = builderAt(x, y, angle);
  const length = 2.2 + gardenRandom() * 1.4;
  build.box(length, 1.15, 0.5, logEnds, 0, 0.06, 0);
  build.box(length + 0.3, 0.03, 0.72, paint('#8a8782', { metalness: 0.4, roughness: 0.6 }), 0, 1.22, 0, 0.06);
  for (const end of [-1, 1]) build.box(0.09, 1.2, 0.09, paint('#6b5d4c'), end * (length / 2 + 0.05), 0, 0);
  obstacles.push([x, y, angle, length / 2 + 0.3, 0.5]);
}

/**
 * A bicycle that leans on a wall.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction in radians
 * @param {number} lean - angle towards the wall in radians
 */
function leanBicycle(x, y, angle, lean) {
  const build = builderAt(x, y, angle);
  const frame = paint(['#20242a', '#3a1d1c', '#1e3328'][Math.floor(gardenRandom() * 3)], { roughness: 0.4 });
  const rubber = paint('#1b1a19');
  const chrome = paint('#b9b8b2', { roughness: 0.3, metalness: 0.6 });
  const tilt = new THREE.Matrix4().makeRotationX(lean);
  const add = (geometry, material) => build.add(geometry.applyMatrix4(tilt), material, 0, 0, 0);
  /** A pipe between two points in the plane of the bicycle. */
  const pipe = (x1, y1, x2, y2, radius = 0.016, material = frame, z = 0) => {
    const g = new THREE.CylinderGeometry(radius, radius, Math.hypot(x2 - x1, y2 - y1), 7);
    g.rotateZ(Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2);
    add(g.translate((x1 + x2) / 2, (y1 + y2) / 2, z), material);
  };
  for (const wheel of [-0.53, 0.53]) {
    add(new THREE.TorusGeometry(0.33, 0.021, 7, 28).translate(wheel, 0.35, 0), rubber);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 6;
      pipe(
        wheel - Math.cos(a) * 0.32,
        0.35 - Math.sin(a) * 0.32,
        wheel + Math.cos(a) * 0.32,
        0.35 + Math.sin(a) * 0.32,
        0.003,
        chrome,
      );
    }
    add(
      new THREE.TorusGeometry(0.37, 0.022, 5, 16, Math.PI * 0.8).rotateZ(0.3).translate(wheel, 0.35, 0),
      frame,
    );
  }
  pipe(-0.12, 0.3, -0.24, 0.86);
  pipe(-0.12, 0.3, 0.35, 0.78);
  pipe(-0.21, 0.74, 0.34, 0.83);
  pipe(-0.53, 0.35, -0.12, 0.3, 0.011);
  pipe(-0.53, 0.35, -0.2, 0.72, 0.011);
  pipe(0.53, 0.35, 0.33, 0.98);
  add(new THREE.BoxGeometry(0.27, 0.06, 0.17).translate(-0.27, 0.9, 0), paint('#4a2c1a'));
  add(new THREE.CylinderGeometry(0.013, 0.013, 0.54, 7).rotateX(Math.PI / 2).translate(0.29, 1.0, 0), chrome);
  add(
    new THREE.CylinderGeometry(0.095, 0.095, 0.015, 16).rotateX(Math.PI / 2).translate(-0.12, 0.3, 0.05),
    chrome,
  );
  // the carrier over the rear wheel
  add(new THREE.BoxGeometry(0.42, 0.02, 0.13).translate(-0.6, 0.77, 0), chrome);
}

/**
 * A mailbox on a post, with the front towards the road.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction in radians
 */
function putMailbox(x, y, angle) {
  const build = builderAt(x, y, angle);
  const colour = ['#4d5a4c', '#6e6c66', '#7a2f28', '#3f5064'][Math.floor(gardenRandom() * 4)];
  const metal = paint(colour, { roughness: 0.5 });
  build.box(0.09, 1.05, 0.09, paint('#8d8576'), 0, 0, 0);
  build.box(0.24, 0.34, 0.38, metal, 0.03, 0.95, 0);
  build.box(0.32, 0.03, 0.44, metal, 0.04, 1.3, 0, 0, 0, -0.22);
  build.box(0.01, 0.05, 0.24, paint('#e8e4d8'), 0.155, 1.13, 0);
  obstacles.push([x, y, angle, 0.25, 0.3]);
}

/**
 * A stand by the road where the milk lorry picks up the cans.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction in radians
 */
function putMilkStand(x, y, angle) {
  const build = builderAt(x, y, angle);
  const wood = paint('#8b8172');
  for (const a of [-0.55, 0.55]) for (const b of [-0.85, 0.85]) build.box(0.12, 0.8, 0.12, wood, a, -0.1, b);
  for (let k = 0; k < 7; k++) build.box(0.17, 0.05, 2, wood, -0.57 + k * 0.19, 0.7, 0);
  const steel = paint('#a9aba9', { metalness: 0.55, roughness: 0.42, envMapIntensity: 0.9 });
  const side = [
    [0, 0],
    [0.17, 0],
    [0.175, 0.42],
    [0.115, 0.54],
    [0.115, 0.6],
    [0.14, 0.61],
    [0.13, 0.66],
    [0, 0.68],
  ].map(([radius, height]) => new THREE.Vector2(radius, height));
  for (const b of [-0.6, -0.15, 0.42]) build.add(new THREE.LatheGeometry(side, 18), steel, 0.02, 0.75, b);
  obstacles.push([x, y, angle, 0.8, 1.15]);
}

/**
 * Walks through the houses, and gives some of them each kind of thing.
 */
export function placeGardenThings() {
  const farms = [];
  DATA.buildings.forEach(({ name, box, shape }, number) => {
    if (shape == 'plot') return; // not built yet in 1960
    const [x, y, angle, length] = box;
    if (/laave/.test(name)) farms.push([x, y]);
    if (OUTBUILDING.test(name)) return;
    const side = gardenRandom() < 0.5 ? -1 : 1;
    if (number % 4 == 0)
      for (const out of [6, 7.5, 9, -6, -7.5, -9]) {
        const [px, py] = besideHouse(box, (gardenRandom() - 0.5) * 3, out * side);
        if (!hasRoom(px, py, angle, 3.4, 1)) continue;
        if (!PUBLIC_HOUSES.test(name)) hangWashing(builderAt(px, py, angle), px, py, angle, gardenRandom);
        break;
      }
    if (number % 3 == 1)
      for (const s of [side, -side]) {
        const [px, py] = besideHouse(box, (length / 2 - 2.2) * (gardenRandom() < 0.5 ? -1 : 1), s * 0.75);
        if (!hasRoom(px + Math.sin(angle) * -s * 0.6, py + Math.cos(angle) * s * 0.6, angle, 1.5, 0.3))
          continue;
        if (!PUBLIC_HOUSES.test(name)) stackWood(px, py, angle);
        break;
      }
    if (number % 4 == 2)
      for (const s of [side, -side]) {
        const [px, py] = besideHouse(box, length * 0.24, s * 0.42);
        if (!hasRoom(px - Math.sin(angle) * s * 0.8, py + Math.cos(angle) * s * 0.8, angle, 0.8, 0.2))
          continue;
        leanBicycle(px, py, angle, s * 0.2);
        break;
      }
    if (number % 2 == 0) {
      const spot = besideRoad(x, y);
      if (spot) putMailbox(spot.x, spot.y, spot.angle);
    }
  });
  for (const [x, y] of farms.filter((_, i) => i % 2 == 0)) {
    const spot = besideRoad(x, y);
    if (spot && hasRoom(spot.x, spot.y, spot.angle, 0.6, 1)) putMilkStand(spot.x, spot.y, spot.angle);
  }
  createBuilder(0, 0, 0, 0, shared).finish();
  flushWashing();
}
