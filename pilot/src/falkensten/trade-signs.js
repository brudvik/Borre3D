/**
 * @file Signs at Nykirke and Falkensten: the large letters on the planing mill, the boards on the shop in the bend,
 * the sign at Kopstadkrysset (seen from above in 1964), and the post with a transformer by the shop at Nykirke.
 *
 * Widerøe's photos show that they were there. What the boards said cannot be read, so they are without words.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { startHouse } from '../horten/drawn-house.js';
import { hangLetters } from '../houses/letters.js';
import { sharedTile } from '../houses/house-types.js';
import { whitePaint } from '../core/building-parts.js';

/** Metres east and north of the post with the transformer, its direction in radians, and its height. */
const TRANSFORMER_POST = [-3871, 5002, 0.38, 9.5];

/** Metres east and north of the sign at Kopstadkrysset, and its direction in radians. */
const PETROL_SIGN = [-4953.6, 4878.6, 0.75];

/** The name on the long wall towards the railway. */
function letterMill() {
  const house = startHouse('NYKIRKE-038');
  const board = { house, point: (at, Y, out) => [-at, Y, -(house.halfWidth + out)], turn: Math.PI };
  hangLetters(board, ['NYKIRKE HØVLERI', -8.5, 8.5, house.eaves - 1.55, 1.15, '#f1ece0']);
}

/** Two red boards between the windows of the gable towards the forecourt. */
function hangShopBoards() {
  const { build, length, width } = startHouse('FALKENSTEN-008');
  const red = paint('#a3302a', { roughness: 0.45 });
  const frame = paint('#d9d4c6', { roughness: 0.5 });
  for (const Z of [0, -width / 2 + 0.55]) {
    build.box(0.03, 1.02, 0.72, frame, length / 2 + 0.05, 1.05, Z);
    build.box(0.035, 0.94, 0.64, red, length / 2 + 0.055, 1.09, Z);
  }
}

/** A wooden post with a transformer hung on it, and insulators on the arm at the top. */
function raiseVillageTransformer() {
  const [x, y, angle, high] = TRANSFORMER_POST;
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const wood = paint('#5f5142', { kind: 1 });
  const iron = paint('#6a7072', { metalness: 0.3 });
  build.add(new THREE.CylinderGeometry(0.11, 0.17, high + 0.5, 10), wood, 0, high / 2 - 0.25, 0);
  build.box(2, 0.12, 0.12, wood, 0, high - 0.4, 0);
  for (const X of [-0.9, 0, 0.9])
    build.add(new THREE.CylinderGeometry(0.05, 0.07, 0.2, 10), whitePaint, X, high - 0.18, 0);
  build.box(0.75, 0.95, 0.6, iron, 0, high * 0.56, 0.42);
  for (let i = -2; i <= 2; i++) build.box(0.03, 0.75, 0.12, iron, i * 0.14, high * 0.56 + 0.1, 0.76);
  for (const X of [-0.22, 0, 0.22])
    build.add(new THREE.CylinderGeometry(0.03, 0.05, 0.22, 8), whitePaint, X, high * 0.56 + 1.05, 0.42);
  obstacles.push([x, y, angle, 0.25, 0.25]);
}

/** A sign on two posts at the corner of the petrol station at Kopstadkrysset. What it said is not known. */
function raisePetrolSign() {
  const [x, y, angle] = PETROL_SIGN;
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  for (const X of [-0.7, 0.7]) build.box(0.1, 4.2, 0.1, paint('#8b9092', { metalness: 0.3 }), X, -0.2, 0);
  build.box(1.9, 1.3, 0.14, whitePaint, 0, 2.75, 0);
  build.box(1.96, 0.1, 0.2, paint('#a3302a'), 0, 2.7, 0);
  build.box(1.96, 0.1, 0.2, paint('#a3302a'), 0, 4, 0);
  obstacles.push([x, y, angle, 1, 0.2]);
}

/** Puts up all of them. */
export function putUpTradeSigns() {
  letterMill();
  hangShopBoards();
  raiseVillageTransformer();
  raisePetrolSign();
}
