/**
 * @file Pillars of split porphyry with wide joints of pale mortar, as in the gate of the churchyard. Every stone stands
 * out from the mortar, and has its own colour.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { STONE } from '../shading/masonry.js';

/** The pale mortar between the stones. */
const paleMortar = paint('#b09d7c', { kind: 5, roughness: 0.95 });

/** The beam of cement on top of a pillar. */
const cementTop = paint('#8f8b80', { kind: STONE.concrete });

/** The colours of the stones. Most are dark, and some are red-brown or purple. */
const STONE_COLOURS = ['#2b2b2d', '#373636', '#444240', '#55514d', '#463d36', '#5e4a3f', '#43383a'];

/** How often each colour is used, out of twenty. */
const COLOUR_SHARES = [6, 11, 14, 16, 18, 19, 20];

/** Heights of the courses, as shares of the pillar, from the ground. */
const COURSES = [0.115, 0.12, 0.105, 0.095, 0.1, 0.105, 0.11, 0.09, 0.09, 0.07];

/** The materials, made when the first pillar is laid. */
let stoneMaterials = null;

/**
 * Porphyry: a dark ground with pale crystals, some of them shaped as rhombs.
 */
function makeStoneMaterials() {
  const next = createRandom(1928);
  const map = canvasTexture(512, 512, (c, width, height) => {
    c.fillStyle = '#c9c9c9';
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 2600; i++) {
      const [x, y, long] = [next() * width, next() * height, 3 + next() * 11];
      c.save();
      c.translate(x, y);
      c.rotate(0.5 + (next() - 0.5) * 1.6);
      c.fillStyle = next() < 0.55 ? `rgba(255,255,255,${0.2 + next() * 0.5})` : 'rgba(70,70,75,.32)';
      c.beginPath();
      c.moveTo(-long, 0);
      c.lineTo(0, -long * 0.3);
      c.lineTo(long, 0);
      c.lineTo(0, long * 0.3);
      c.fill();
      c.restore();
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return STONE_COLOURS.map((color) => standardMaterial({ map, color, roughness: 0.86 }));
}

/**
 * The outside of a split stone: its edges lie by the mortar, and its face is uneven.
 *
 * @param {number} wide - width in metres
 * @param {number} high - height in metres
 * @param {function(): number} next - random numbers
 */
function splitFace(wide, high, next) {
  const geometry = new THREE.PlaneGeometry(wide, high, 6, 4);
  const { position, uv } = geometry.attributes;
  const [shiftU, shiftV] = [next() * 3, next() * 3];
  const [slant, corner] = [next() - 0.5, next() * 0.02];
  for (let i = 0; i < position.count; i++) {
    const [column, row] = [i % 7, Math.floor(i / 7)];
    let [X, Y] = [position.getX(i), position.getY(i)];
    uv.setXY(i, X * 2.2 + shiftU, Y * 2.2 + shiftV);
    const isEdge = !(column % 6) || !(row % 4);
    const isRim = column == 1 || column == 5 || row == 1 || row == 3;
    if (isRim && !isEdge) {
      X = Math.sign(X || 1) * (column == 1 || column == 5 ? wide / 2 - 0.016 : Math.abs(X)) * (X ? 1 : 0);
      if (row == 1 || row == 3) Y = Math.sign(Y) * (high / 2 - 0.014);
    }
    if (isEdge) {
      X += (next() - 0.5) * 0.014;
      Y += (next() - 0.5) * 0.012;
    }
    // the corners are rounded, one more than the others
    if (!(column % 6) && !(row % 4)) [X, Y] = [X * (1 - corner / wide), Y * (1 - corner / high)];
    const out = isEdge ? -0.004 : 0.018 + next() * 0.008 + (slant * X * 0.03) / wide;
    position.setXYZ(i, X, Y, out);
  }
  const flat = geometry.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

/**
 * Lays one pillar.
 *
 * @param {Object} build - builder of the gate
 * @param {number[]} middle - X and Z
 * @param {number[]} size - along X, height, and along Z in metres; the height is with the cement on top
 * @param {number} seed - for the shapes and colours of the stones
 */
export function layPillar(build, [X, Z], [wide, high, deep], seed) {
  const next = createRandom(seed);
  stoneMaterials ??= makeStoneMaterials();
  const [beam, below] = [0.17, 0.15];
  const stones = high - beam;
  build.box(wide - 0.03, stones + below, deep - 0.03, paleMortar, X, -below, Z);
  build.box(wide, beam, deep, cementTop, X, stones, Z);
  const colour = () => {
    const share = next() * 20;
    return stoneMaterials[COLOUR_SHARES.findIndex((limit) => share < limit)];
  };
  let bottom = 0;
  COURSES.forEach((share, row) => {
    const tall = share * stones;
    const corners = [0, 1, 2, 3].map(() => ({ tone: colour(), size: 0.17 + next() * 0.12 }));
    [0, 1, 2, 3].forEach((side) => {
      const length = side % 2 ? deep : wide;
      const [left, right] = [corners[side], corners[(side + 1) % 4]];
      // long and short ends take turns at the corners
      const ends = [left.size * (row % 2 ? 1.45 : 1), right.size * (row % 2 ? 1 : 1.45)];
      const between = length - ends[0] - ends[1];
      const count = between < 0.12 ? 0 : Math.max(1, Math.round(between / (0.3 + next() * 0.14)));
      if (!count) ends[1] = length - ends[0];
      const cuts = Array.from({ length: count }, () => 0.55 + next() * 0.9);
      const sum = cuts.reduce((a, b) => a + b, 0);
      const pieces = [
        [ends[0], left.tone],
        ...cuts.map((cut) => [(cut * between) / sum, colour()]),
        [ends[1], right.tone],
      ];
      const turn = (side * Math.PI) / 2;
      const [sin, cos, out] = [Math.sin(turn), Math.cos(turn), (side % 2 ? wide : deep) / 2 - 0.012];
      let along = -length / 2;
      for (const [long, tone] of pieces) {
        const u = along + long / 2;
        const joint = 0.022 + next() * 0.008;
        const face = splitFace(long - joint, tall - joint, next);
        const lift = bottom + tall / 2 + (next() - 0.5) * 0.008;
        build.add(face, tone, X + sin * out + cos * u, lift, Z + cos * out - sin * u, 0, turn);
        along += long;
      }
    });
    bottom += tall;
  });
}
