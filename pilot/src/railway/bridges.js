/**
 * @file The bridges along the railways: walls of dressed stone, thin decks and simple wooden railings.
 *
 * The walls are drawn after the underpass at Sandeveien as it is today. The decks of planks and the railings are
 * assumed. The two road bridges that are measured in the aerial photo of 1964, over the main line at Skoppum and over
 * the Horten line at Sandeveien, are cast, and have a file of their own.
 */
import { DECK_HALF_WIDTH, WALL_THICKNESS, carriesRailway, deckHalfLength } from '../core/bridges.js';
import { createBuilder } from '../core/builder.js';
import { SCENE } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { buildConcreteBridge } from './concrete-bridge.js';

/** Metres of wall in one copy of the picture of stones, and of height. */
const STONES = [4, 2];

/** Height of the railings in metres. */
const RAILING = 1.05;

/** From the rails' formation, or the road, down to the underside of the deck. */
const DECK_DEPTH = { railway: 0.9, road: 0.42 };

/**
 * Courses of dressed stone of different length, with dark joints.
 */
function dressedStone() {
  const draw = createRandom(1959);
  const texture = canvasTexture(1024, 512, (c, w, h) => {
    c.fillStyle = '#4d4a44';
    c.fillRect(0, 0, w, h);
    const course = h / 4;
    for (let row = 0; row < 4; row++) {
      let x = -draw() * 160;
      while (x < w) {
        const length = 150 + draw() * 170;
        const light = 118 + draw() * 46;
        c.fillStyle = `rgb(${light + 5},${light},${light - 9})`;
        c.fillRect(x + 4, row * course + 4, length - 7, course - 7);
        for (let i = 0; i < 90; i++) {
          c.fillStyle = draw() < 0.5 ? 'rgba(40,38,34,.16)' : 'rgba(225,220,208,.13)';
          c.fillRect(x + 6 + draw() * (length - 16), row * course + 6 + draw() * (course - 14), 5, 4);
        }
        x += length;
      }
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / STONES[0], 1 / STONES[1]);
  return standardMaterial({ map: texture, side: 2, kind: 4 });
}

/**
 * The two walls below a bridge. Their tops follow the ground behind them, and carry the deck.
 *
 * @param {Object} bridge - from SCENE.bridges
 * @param {THREE.Material} stone - dressed stone
 */
function buildWalls(bridge, stone) {
  const { at, below, across, level, upper, clear, reach } = bridge;
  const build = createBuilder(...at, level, below);
  const kind = carriesRailway(bridge) ? 'railway' : 'road';
  const [cos, sin] = [Math.cos(below), Math.sin(below)];
  for (const side of [-1, 1]) {
    const top = (along) => {
      const place = (beside) => [
        at[0] + cos * along + sin * beside * side,
        at[1] + sin * along - cos * beside * side,
      ];
      const [x, y] = place(clear + WALL_THICKNESS / 2);
      const fromDeck = Math.abs((y - at[1]) * Math.cos(across) - (x - at[0]) * Math.sin(across));
      if (fromDeck < DECK_HALF_WIDTH[kind] + 0.5) return upper - DECK_DEPTH[kind] - level;
      return Math.max(0.35, groundHeight(...place(clear + WALL_THICKNESS + 0.45)) + 0.14 - level);
    };
    const [front, back] = [clear * side, (clear + WALL_THICKNESS + 0.1) * side];
    for (let along = -reach; along < reach; along += 0.5) {
      const [a, b] = [along, along + 0.5];
      const height = top(along + 0.25);
      build.face(stone, [a, -0.6, front], [b, -0.6, front], [b, height, front], [a, height, front]);
      build.face(stone, [a, height, front], [b, height, front], [b, height, back], [a, height, back]);
      // the step up to the next stone
      const next = along + 0.5 < reach ? top(along + 0.75) : -0.6;
      build.face(stone, [b, height, front], [b, height, back], [b, next, back], [b, next, front]);
      if (along == -reach)
        build.face(stone, [a, -0.6, front], [a, -0.6, back], [a, height, back], [a, height, front]);
    }
  }
  build.finish();
}

/**
 * A simple railing: posts and one rail.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} wood - grey wood
 * @param {number} halfLength - half its length in metres
 * @param {number} Z - position across the bridge
 * @param {number} foot - height where the posts are fixed
 */
function addRailing(build, wood, halfLength, Z, foot) {
  const count = Math.round((2 * halfLength) / 1.9);
  for (let i = 0; i <= count; i++)
    build.box(0.11, RAILING - foot, 0.11, wood, -halfLength + (2 * halfLength * i) / count, foot, Z);
  build.box(2 * halfLength + 0.3, 0.07, 0.15, wood, 0, RAILING, Z);
}

/**
 * The deck with its railings.
 *
 * @param {Object} bridge - from SCENE.bridges
 * @param {THREE.Material} stone - stone
 */
function buildDeck(bridge, stone) {
  const { at, across, upper } = bridge;
  const build = createBuilder(...at, upper, across);
  const wood = paint('#81786a', { kind: 1 });
  const length = 2 * deckHalfLength(bridge);
  if (carriesRailway(bridge)) {
    const width = DECK_HALF_WIDTH.railway;
    build.box(length, 0.35, 2 * width, stone, 0, -DECK_DEPTH.railway, 0);
    for (const side of [-1, 1]) {
      build.box(length, 0.78, 0.3, stone, 0, -DECK_DEPTH.railway, side * (width + 0.15));
      addRailing(build, wood, length / 2 + 1.6, side * (width + 0.15), -0.3);
    }
  } else {
    const width = DECK_HALF_WIDTH.road;
    const tar = paint('#4b4238', { kind: 1 });
    for (const Z of [-2.1, -0.7, 0.7, 2.1]) build.box(length, 0.32, 0.26, tar, 0, -DECK_DEPTH.road, Z);
    const planks = Math.floor(length / 0.24);
    const shades = ['#7d7466', '#756c5e', '#857b6b'].map((colour) => paint(colour, { kind: 1 }));
    for (let i = 0; i < planks; i++)
      build.box(0.225, 0.1, 2 * width, shades[(i * 7) % 3], -length / 2 + (i + 0.5) * 0.24, -0.08, 0);
    for (const side of [-1, 1]) addRailing(build, wood, length / 2 + 0.8, side * (width - 0.08), -0.1);
  }
  build.finish();
}

/**
 * Builds all bridges.
 */
export function buildBridges() {
  const stone = dressedStone();
  for (const bridge of SCENE.bridges) {
    if (bridge.halfWidth) {
      buildConcreteBridge(bridge, stone);
      continue;
    }
    buildWalls(bridge, stone);
    buildDeck(bridge, paint('#8f8b82', { kind: 4 }));
  }
}
