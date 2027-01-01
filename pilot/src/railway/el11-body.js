/**
 * @file The body of the electric locomotive El 11: round ends, a silver roof, and sides with slats and mouldings.
 *
 * From photos of no. 2107 (Espen Franck-Nielsen 2009 and Sindre Kinn Andresen 2004). The places along the sides were
 * measured in the first of them. In the coordinates of the locomotive, X is forwards, Z is to the right, and heights
 * are above the rails.
 */
import { paint } from '../core/materials.js';
import { arch } from './vehicle-parts.js';

/** Half the length of the body in the middle of its ends, and half its width, in metres. */
export const EL11_BODY = { length: 6.72, width: 1.5 };

/** Heights of the body: lower edge, the moulding under the windows, and where the roof begins. */
const BODY_LEVELS = { bottom: 0.98, moulding: 2.5, eaves: 3.36 };

/** One quarter of the outline seen from above, from the middle of the front to the side. */
const FRONT_CURVE = [
  [6.72, 0],
  [6.64, 0.62],
  [6.4, 1.2],
  [6.16, 1.42],
  [5.84, 1.5],
];

/** The roof: how far in from the walls, and the height, from the eaves to the top. */
const ROOF_RINGS = [
  [-0.05, 3.34],
  [-0.02, 3.44],
  [0.14, 3.6],
  [0.42, 3.74],
  [0.85, 3.85],
  [1.35, 3.9],
];

/** Lower and upper edge of the windows, and of the slats on the sides. */
const [PANE_HEIGHTS, SLAT_HEIGHTS] = [
  [2.58, 3.2],
  [2.6, 3.2],
];

/** What is on the right side from the front to the back. The left side is the same, turned around. */
const SIDE_PLACES = {
  slats: [4.93, 4.14, 2.6, 1.84, -2.7, -4.1],
  plates: [3.35, -3.42],
  windows: [-1.2],
  doors: [5.5, -5.5],
};

/** The whole outline seen from above, as [X, Z], from the middle of the front and around. */
const OUTLINE = (() => {
  const side = FRONT_CURVE.slice(1);
  const right = [...side, ...side.map(([X, Z]) => [-X, Z]).reverse()];
  const half = [FRONT_CURVE[0], ...right, [-FRONT_CURVE[0][0], 0]];
  return [...half, ...right.map(([X, Z]) => [-X, -Z])];
})();

/**
 * The outline moved inwards.
 *
 * @param {number} inset - metres
 * @returns {number[][]} X and Z of each corner
 */
const insetOutline = (inset) =>
  OUTLINE.map(([X, Z]) => [
    Math.sign(X) * Math.max(0, Math.abs(X) - inset * 0.9),
    Math.sign(Z) * Math.max(0, Math.abs(Z) - inset),
  ]);

/**
 * A wall that follows the outline.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} material - of the wall
 * @param {number[]} lower - inset and height of the lower edge
 * @param {number[]} upper - inset and height of the upper edge
 */
function wrap(build, material, lower, upper) {
  const [low, high] = [insetOutline(lower[0]), insetOutline(upper[0])];
  low.forEach(([X, Z], i) => {
    const k = (i + 1) % low.length;
    build.face(
      material,
      [X, lower[1], Z],
      [high[i][0], upper[1], high[i][1]],
      [high[k][0], upper[1], high[k][1]],
      [low[k][0], lower[1], low[k][1]],
    );
  });
}

/**
 * Something flat on one of the four faces of a front.
 *
 * @param {Object} build - from createBuilder
 * @param {number} e - 1 for the front and -1 for the back
 * @param {number} k - number of the corner where the face begins, 0 or 1
 * @param {number} q - 1 for the right side and -1 for the left one
 * @param {function(function): void} draw - gets a function that lays a box on the face: width, height, thickness,
 *   material, metres from the middle of the face towards the side, and the height of its lower edge
 */
function onFront(build, e, k, q, draw) {
  const [[x0, z0], [x1, z1]] = [FRONT_CURVE[k], FRONT_CURVE[k + 1]];
  const turn = Math.atan2(x0 - x1, z1 - z0);
  const [X, Z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  draw((width, height, thick, material, aside, Y) => {
    const [out, along] = [X - Math.sin(turn) * aside, Z + Math.cos(turn) * aside];
    build.box(thick, height, width, material, e * out, Y, q * along, 0, -e * q * turn);
  });
}

/**
 * The windows and the cream line on both ends.
 *
 * @param {Object} build - from createBuilder
 * @param {{cream: THREE.Material, silver: THREE.Material, glass: THREE.Material}} paints - of the parts
 */
function addFronts(build, { cream, silver, glass }) {
  const [low, high] = PANE_HEIGHTS;
  for (const e of [-1, 1])
    for (const q of [-1, 1]) {
      for (const k of [0, 1])
        onFront(build, e, k, q, (lay) => {
          lay(0.53, high - low + 0.06, 0.03, silver, 0, low - 0.03);
          lay(0.47, high - low, 0.04, glass, 0, low);
        });
      onFront(build, e, 1, q, (lay) => lay(0.34, 0.11, 0.02, cream, 0.16, 1.9));
      for (const k of [2, 3])
        onFront(build, e, k, q, (lay) => lay(0.34, 0.11, 0.02, cream, 0, k == 2 ? 1.9 : 1.96));
    }
}

/**
 * Slats in a frame on the side, or the small plates between them.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - the middle
 * @param {number} q - 1 for the right side and -1 for the left one
 * @param {{slat: THREE.Material, dark: THREE.Material}} paints - of the slats and of the shade between them
 */
function addSlats(build, X, q, { slat, dark }) {
  const [low, high] = SLAT_HEIGHTS;
  const face = q * EL11_BODY.width;
  build.box(0.46, high - low, 0.02, dark, X, low, face);
  for (const e of [-1, 1]) build.box(0.04, high - low + 0.06, 0.05, slat, X + e * 0.25, low - 0.03, face);
  for (let i = 0; i < 9; i++) build.box(0.48, 0.03, 0.05, slat, X, low + i * 0.071, face, q * 0.5);
}

/**
 * Both long sides.
 *
 * @param {Object} build - from createBuilder
 * @param {Object} paints - red, cream, silver, glass, slat, dark and metal
 */
function addSides(build, paints) {
  const { red, cream, silver, glass, metal } = paints;
  const [low, high] = PANE_HEIGHTS;
  for (const q of [-1, 1]) {
    const face = q * EL11_BODY.width;
    for (const X of SIDE_PLACES.slats) addSlats(build, q * X, q, paints);
    for (const X of SIDE_PLACES.plates) build.box(0.26, 0.26, 0.03, paints.slat, q * X, 2.8, face);
    for (const X of SIDE_PLACES.windows) {
      build.box(0.42, high - low + 0.05, 0.03, silver, q * X, low - 0.02, face);
      build.box(0.35, high - low - 0.02, 0.045, glass, q * X, low + 0.01, face);
    }
    build.box(9.9, 0.12, 0.02, cream, 0, 2.28, face);
    for (const Y of [2.2, 1.98, 1.76]) build.box(9.7, 0.025, 0.035, metal, 0, Y, face);
    build.box(9.9, 0.04, 0.05, red, 0, 1.36, face);
    for (const X of [-3.9, -1.3, 1.3, 3.9]) build.box(0.14, 0.2, 0.05, red, X, 1.4, face);
    for (const X of SIDE_PLACES.doors) {
      const e = Math.sign(X);
      build.box(0.62, 2, 0.03, paints.slat, X, 1.36, face);
      build.box(0.34, high - low, 0.045, glass, X, low, face);
      for (const k of [-0.4, 0.4]) build.box(0.03, 1.35, 0.03, metal, X + k, 1.5, face + q * 0.08);
      for (const Y of [0.45, 0.75, 1.05]) build.box(0.42, 0.03, 0.2, paints.dark, X, Y, face - q * 0.02);
      // where the line goes down to the front
      build.box(0.3, 0.11, 0.02, cream, X - e * 0.48, 2.17, face, 0, 0, -e * 0.9);
      build.box(0.72, 0.11, 0.02, cream, X + e * 0.02, 2.02, face + q * 0.016);
    }
  }
}

/**
 * Builds the body with its roof.
 *
 * @param {Object} build - from createBuilder
 * @param {{red: THREE.Material, cream: THREE.Material, glass: THREE.Material}} colours - what the photos show
 */
export function addEl11Body(build, colours) {
  const paints = {
    ...colours,
    silver: paint('#b9bbb8', { roughness: 0.45, metalness: 0.3, side: 2 }),
    metal: paint('#a9a59c', { roughness: 0.4, metalness: 0.5 }),
    slat: paint('#6b2118', { roughness: 0.6 }),
    dark: paint('#1f1c1a', { roughness: 0.9 }),
  };
  const { bottom, moulding, eaves } = BODY_LEVELS;
  wrap(build, colours.red, [0.14, bottom - 0.16], [0, bottom]);
  wrap(build, colours.red, [0, bottom], [0, eaves]);
  wrap(build, colours.red, [-0.035, moulding - 0.03], [-0.035, moulding + 0.01]);
  wrap(build, colours.red, [-0.035, moulding + 0.01], [0, moulding + 0.03]);
  wrap(build, colours.red, [0, moulding - 0.05], [-0.035, moulding - 0.03]);
  wrap(build, colours.red, [0, 3.3], [-0.05, 3.34]);
  for (let i = 1; i < ROOF_RINGS.length; i++) wrap(build, paints.silver, ROOF_RINGS[i - 1], ROOF_RINGS[i]);
  // the lid, and the floor that nobody sees through
  const [inset, top] = ROOF_RINGS.at(-1);
  const lid = new THREE.Shape(
    arch(EL11_BODY.width - inset + 0.01, top - 0.005, top + 0.01).map((p) => new THREE.Vector2(...p)),
  );
  build.add(
    new THREE.ExtrudeGeometry(lid, { depth: 2 * (EL11_BODY.length - inset), bevelEnabled: false }),
    paints.silver,
    -(EL11_BODY.length - inset),
    0,
    0,
    0,
    Math.PI / 2,
  );
  addFronts(build, paints);
  addSides(build, paints);
}
