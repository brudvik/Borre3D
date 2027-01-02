/**
 * @file In front of Hortens Fiskeforretning (HORTEN-644): concrete by the door, boxes of fish on ice, and a board with
 * the fish of the day. All of it is assumed. The shop itself is built from its file.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { startHouse } from './drawn-house.js';

/** The concrete in front of the shop: how deep, and how far it reaches beyond the corners, in metres. */
const FISH_APRON = { deep: 2.1, beyond: 0.25 };

/**
 * A box of boards with ice, and fish on top.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - X, height of the ground, and Z
 * @param {string} colour - of the fish
 * @param {number} seed - of the random numbers
 */
function layFishBox(build, [X, low, Z], colour, seed) {
  const random = createRandom(seed);
  const wood = paint('#a78d66', { roughness: 0.8 });
  const ice = paint('#dfe9ec', { roughness: 0.25 });
  const [long, deep, high] = [0.78, 0.46, 0.22];
  for (const u of [-0.28, 0.28]) build.box(0.06, 0.3, deep, wood, X + u, low, Z);
  build.box(long, 0.03, deep, wood, X, low + 0.3, Z);
  for (const e of [-1, 1]) {
    build.box(long, high, 0.02, wood, X, low + 0.32, Z + e * (deep / 2));
    build.box(0.02, high, deep, wood, X + e * (long / 2), low + 0.32, Z);
  }
  build.box(long - 0.03, 0.13, deep - 0.03, ice, X, low + 0.33, Z);
  for (let i = 0; i < 26; i++) {
    const lump = new THREE.DodecahedronGeometry(0.022 + random() * 0.018);
    build.add(lump, ice, X + (random() - 0.5) * 0.7, low + 0.465, Z + (random() - 0.5) * 0.38, random() * 3);
  }
  const skin = paint(colour, { roughness: 0.22, metalness: 0.25 });
  for (let i = 0; i < 6; i++) {
    const [u, v] = [X - 0.28 + i * 0.112, Z + (random() - 0.5) * 0.05];
    const turn = (random() - 0.5) * 0.3;
    build.add(new THREE.SphereGeometry(0.05, 12, 8).scale(0.8, 0.6, 3.3), skin, u, low + 0.5, v, 0, turn, 0);
    const tail = new THREE.ConeGeometry(0.045, 0.08, 4).scale(1, 1, 0.25).rotateX(Math.PI / 2);
    build.add(tail, skin, u - Math.sin(turn) * 0.18, low + 0.5, v - Math.cos(turn) * 0.18, 0, turn, 0);
  }
}

/** The board with the fish of the day, in chalk. */
const fishBoard = () =>
  standardMaterial({
    roughness: 0.9,
    map: canvasTexture(256, 384, (c, w) => {
      c.fillStyle = '#262b28';
      c.fillRect(0, 0, 256, 384);
      c.fillStyle = '#e9e6da';
      c.textAlign = 'center';
      c.font = 'italic 700 42px Georgia,serif';
      c.fillText('I dag', w / 2, 62);
      c.font = '600 34px "Segoe Print","Comic Sans MS",cursive';
      for (const [i, word] of ['Torsk', 'Hyse', 'Makrell', 'Reker', 'Fiskekaker'].entries())
        c.fillText(word, w / 2, 128 + i * 54, 220);
    }),
  });

/**
 * Builds what stands in front of the shop.
 */
export function layFishShopFront() {
  const { build, box, length, width } = startHouse('HORTEN-644');
  const [x, y, angle, , , base] = box;
  const front = -width / 2;
  const place = (X, Z) => [
    x + Math.cos(angle) * X + Math.sin(angle) * Z,
    y + Math.sin(angle) * X - Math.cos(angle) * Z,
  ];
  const { deep, beyond } = FISH_APRON;
  const middle = front - deep / 2;
  const edges = [-1, 0, 1].flatMap((side) =>
    [0.1, deep].map((out) => groundHeight(...place((side * length) / 2, front - out)) - base),
  );
  const top = Math.max(...edges) + 0.04;
  build.box(length + 2 * beyond, 0.9, deep, paint('#a19e94', { kind: 5 }), 0, top - 0.9, middle);
  addFloor({
    at: place(0, middle),
    angle,
    half: [length / 2 + beyond, deep / 2],
    heights: [base + top, base + top],
    along: 'x',
  });
  for (const [i, colour] of ['#8f9a97', '#6f8790'].entries()) {
    const X = length / 2 - 0.85 - i * 0.95;
    layFishBox(build, [X, top, front - 0.45], colour, 644 + i);
    build.obstruct(X, front - 0.45, 0.45, 0.3);
  }
  // the board leans on the wall to the right of the door
  const wood = paint('#6b4a30', { roughness: 0.7 });
  const X = -length / 2 - 0.02;
  build.box(0.56, 0.84, 0.03, wood, X, top + 0.02, front - 0.16, 0.16);
  build.add(
    new THREE.PlaneGeometry(0.48, 0.74).rotateY(Math.PI),
    fishBoard(),
    X,
    top + 0.44,
    front - 0.178,
    0.16,
  );
}
