/**
 * @file The seats and tables in the saloons of the ferry: chairs of bent steel tube, dark tables with a metal edge, and
 * long sofas back to back. They are drawn from a photo of the saloon of Bastø II in Moss Avis, 29 May 1961.
 */
import { DECKS, SOFAS, SOFA_TABLES, WINDOW_TABLES } from './ship-plan.js';
import { shipPaint } from './ship-paint.js';

/** Parts that are drawn once, and copied to where they are used. */
const drawn = new Map();

/**
 * A copy of a part, which is drawn the first time.
 *
 * @param {string} name - name of the part
 * @param {function(): THREE.BufferGeometry} draw - draws it
 */
function copyPart(name, draw) {
  if (!drawn.has(name)) drawn.set(name, draw());
  return drawn.get(name).clone();
}

/**
 * A cushion with soft edges. It lies flat, with the middle of its underside at the origin.
 *
 * @param {number} long - metres along X
 * @param {number} deep - metres along Z
 * @param {number} thick - metres
 * @param {number} round - radius of the corners in metres
 */
function shapeCushion(long, deep, thick, round) {
  const soft = Math.min(0.03, thick / 3);
  const [a, b, r] = [long / 2 - soft, deep / 2 - soft, round];
  const shape = new THREE.Shape();
  shape.moveTo(-a + r, -b);
  for (const [x, y, from] of [
    [a - r, -b + r, -Math.PI / 2],
    [a - r, b - r, 0],
    [-a + r, b - r, Math.PI / 2],
    [-a + r, -b + r, Math.PI],
  ])
    shape.absarc(x, y, r, from, from + Math.PI / 2, false);
  const options = { depth: thick - 2 * soft, bevelThickness: soft, bevelSize: soft, bevelSegments: 2 };
  return new THREE.ExtrudeGeometry(shape, { ...options, curveSegments: 3 })
    .rotateX(-Math.PI / 2)
    .translate(0, soft, 0);
}

/**
 * The frame of a chair: one long tube that is bent into arms, front legs, and a loop on the floor behind.
 */
function bendChairFrame() {
  const side = [
    [-0.3, 0.8, 0.22],
    [-0.27, 0.66, 0.26],
    [-0.2, 0.635, 0.28],
    [0.2, 0.625, 0.28],
    [0.27, 0.58, 0.28],
    [0.27, 0.5, 0.28],
    [0.25, 0.1, 0.28],
    [0.2, 0.022, 0.28],
    [0.1, 0.014, 0.28],
    [-0.24, 0.014, 0.27],
    [-0.3, 0.014, 0.2],
  ];
  const points = [...side, ...side.map(([x, y, z]) => [x, y, -z]).reverse()];
  const curve = new THREE.CatmullRomCurve3(
    points.map((point) => new THREE.Vector3(...point)),
    false,
    'catmullrom',
    0.35,
  );
  return new THREE.TubeGeometry(curve, 64, 0.0125, 5);
}

/**
 * A chair. It looks along X before it is turned.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - place along the ship
 * @param {number} Z - place across the ship
 * @param {number} turn - radians around the vertical axis
 * @param {string} cloth - colour from ship-paint.js
 */
function addShipChair(build, X, Z, turn, cloth) {
  const Y = DECKS.passengers;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const add = (part, paint, x, up, tilt = 0) =>
    build.add(part.rotateZ(tilt), paint, X + x * cos, Y + up, Z - x * sin, 0, turn);
  add(copyPart('frame', bendChairFrame), shipPaint('tube'), 0, 0);
  add(
    copyPart('seat', () => shapeCushion(0.5, 0.5, 0.085, 0.09)),
    shipPaint(cloth),
    0.02,
    0.4,
    0.05,
  );
  add(
    copyPart('back', () => shapeCushion(0.36, 0.48, 0.07, 0.09)),
    shipPaint(cloth),
    -0.235,
    0.68,
    Math.PI / 2 + 0.17,
  );
  const pads = copyPart('pads', () => {
    const pad = new THREE.BoxGeometry(0.3, 0.022, 0.045).toNonIndexed();
    const both = new THREE.BufferGeometry();
    for (const [name, size] of [
      ['position', 3],
      ['normal', 3],
      ['uv', 2],
    ]) {
      const { array } = pad.attributes[name];
      both.setAttribute(name, new THREE.BufferAttribute(new Float32Array([...array, ...array]), size));
    }
    const { position } = both.attributes;
    for (let i = 0; i < position.count; i++)
      position.setZ(i, position.getZ(i) + (i < position.count / 2 ? 0.28 : -0.28));
    return both;
  });
  add(pads, shipPaint('panel'), 0, 0.647);
}

/**
 * A dark table with a metal edge on a single leg.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - place along the ship
 * @param {number} Z - place across the ship
 * @param {number} half - half its length across the ship
 */
function standShipTable(build, X, Z, half) {
  const Y = DECKS.passengers;
  const long = half > 0.5 ? 0.72 : 2 * half;
  const top = copyPart(`table ${half}`, () => shapeCushion(long, 2 * half, 0.03, 0.07));
  const edge = copyPart(`edge ${half}`, () => shapeCushion(long + 0.025, 2 * half + 0.025, 0.02, 0.075));
  build.add(top, shipPaint('black'), X, Y + 0.72, Z);
  build.add(edge, shipPaint('edge'), X, Y + 0.722, Z);
  build.add(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 12), shipPaint('black'), X, Y + 0.36, Z);
  build.add(new THREE.CylinderGeometry(0.2, 0.24, 0.03, 20), shipPaint('edge'), X, Y + 0.015, Z);
  // an ashtray, as on every table then
  build.add(new THREE.CylinderGeometry(0.055, 0.045, 0.025, 12), shipPaint('edge'), X, Y + 0.762, Z);
}

/**
 * A table by the window with four chairs.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - place along the ship
 * @param {number} side - 1 for the right side and -1 for the left
 * @param {number} number - number of the table, which gives the colour of its chairs
 */
function addWindowTable(build, X, side, number) {
  const { middle, half } = WINDOW_TABLES;
  const Z = side * middle;
  standShipTable(build, X, Z, half);
  const cloth = number % 2 ? 'yellow' : 'green';
  for (const e of [-1, 1])
    for (const place of [-0.32, 0.32]) {
      // nobody pushes a chair quite straight
      const askew = Math.sin(number * 7.3 + e * 2.1 + place * 9) * 0.09;
      addShipChair(build, X + e * 0.72, Z + place, (e > 0 ? Math.PI : 0) + askew, cloth);
    }
}

/**
 * Two sofas back to back, with a dark partition between them.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} run - from and to along the ship
 * @param {number} side - 1 for the right side and -1 for the left
 */
function addSofas(build, [from, to], side) {
  const Y = DECKS.passengers;
  const [black, edge, cloth, tube] = ['black', 'edge', 'sofa', 'tube'].map(shipPaint);
  const [long, middle, Z] = [to - from, (from + to) / 2, side * SOFAS.middle];
  build.box(long, 0.96, 0.05, black, middle, Y + 0.06, Z);
  build.box(long + 0.05, 0.03, 0.09, edge, middle, Y + 1.02, Z);
  for (const X of [from, to]) build.box(0.03, 1.02, 0.08, edge, X, Y, Z);
  const count = Math.round(long / 0.62);
  const wide = long / count;
  for (const e of [-1, 1]) {
    build.box(long - 0.04, 0.09, 0.56, black, middle, Y + 0.22, Z + e * 0.36);
    for (const X of [from + 0.25, middle, to - 0.25]) build.box(0.03, 0.22, 0.03, tube, X, Y, Z + e * 0.56);
    for (let i = 0; i < count; i++) {
      const X = from + wide * (i + 0.5);
      build.add(shapeCushion(wide - 0.012, 0.62, 0.14, 0.04), cloth, X, Y + 0.31, Z + e * 0.37);
      const back = shapeCushion(wide - 0.012, 0.5, 0.11, 0.04).rotateX((e * Math.PI) / 2 - e * 0.14);
      build.add(back, cloth, X, Y + 0.7, Z + e * 0.07);
    }
  }
}

/**
 * Puts all seats and tables into the saloons.
 *
 * @param {Object} build - from createBuilder
 */
export function addShipSeats(build) {
  for (const [name, side] of [
    ['left', -1],
    ['right', 1],
  ]) {
    WINDOW_TABLES[name].forEach((X, i) => addWindowTable(build, X, side, i));
    for (const run of SOFAS[name]) addSofas(build, run, side);
    SOFA_TABLES[name].forEach((X, i) => {
      standShipTable(build, X, side * SOFA_TABLES.middle, SOFA_TABLES.half);
      if (side > 0)
        addShipChair(build, X, 1.12, -Math.PI / 2 + ((i % 3) - 1) * 0.12, i % 2 ? 'green' : 'yellow');
    });
  }
}
