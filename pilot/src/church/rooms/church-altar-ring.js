/**
 * @file The ring around the altar, where people kneel.
 */
import { churchPaint } from './church-paint.js';
import { CHANCEL } from './church-plan.js';
import { turned } from './church-shapes.js';

/**
 * The middle of the ring, half its length and width, the first and last angle of the rail, and the angles of the way
 * in for the priest. Measured in a photo by Wolfmann from 2021. The rail ends at the sides of the altar, so that one
 * can walk behind it.
 */
export const RING = { X: 15.8, Z: -0.05, long: 1.53, wide: 1.53, open: 0.68, gate: [1.06, 1.42] };

/** How far east the step reaches, under the altar. */
const DAIS_END = 17.44;

/** Height of the step inside the ring. */
export const DAIS_HEIGHT = 0.17;

/**
 * Points around the ring.
 *
 * @param {number} more - metres outside the rail
 * @param {number} count - number of pieces
 */
function aroundRing(more, count) {
  const points = [];
  for (let i = 0; i <= count; i++) {
    const turn = RING.open + ((2 * Math.PI - 2 * RING.open) * i) / count;
    points.push([
      RING.X + (RING.long + more) * Math.cos(turn),
      RING.Z + (RING.wide + more) * Math.sin(turn),
      turn,
    ]);
  }
  return points;
}

/** Is this angle in the way in for the priest? */
const isInGate = (turn) => turn > RING.gate[0] && turn < RING.gate[1];

/**
 * Something with the same section all the way around the ring.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - its material
 * @param {number[]} section - metres outside the rail, width, underside and height
 */
function ringBar(build, material, [more, width, y, height]) {
  const points = aroundRing(more, 44);
  for (let i = 1; i < points.length; i++) {
    const [[a, b], [c, d]] = [points[i - 1], points[i]];
    const length = Math.hypot(c - a, d - b);
    if (isInGate((points[i - 1][2] + points[i][2]) / 2)) continue;
    build.box(
      length + 0.03,
      height,
      width,
      material,
      (a + c) / 2,
      y,
      (b + d) / 2,
      0,
      -Math.atan2(d - b, c - a),
    );
  }
}

/**
 * The ring where people kneel.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildAltarRing(house) {
  const build = house.inner;
  const floor = CHANCEL.floor;
  const dais = (more, y, height, material) => {
    const outline = [];
    for (let i = 0; i < 64; i++) {
      const turn = (i * Math.PI) / 32;
      const X = RING.X + (RING.long + more) * Math.cos(turn);
      outline.push(new THREE.Vector2(Math.min(X, DAIS_END), (RING.wide + more) * Math.sin(turn)));
    }
    const disc = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: height, bevelEnabled: false });
    build.add(disc.rotateX(-Math.PI / 2), material, 0, floor + y, RING.Z);
  };
  dais(0.38, 0, 0.07, churchPaint('#2d2a29'));
  dais(0.37, 0.07, 0.05, churchPaint('red'));
  dais(0.36, 0.12, 0.05, churchPaint('dark'));
  dais(0.02, 0.17, 0.006, churchPaint('#a9a69d', { roughness: 0.95 }));
  ringBar(build, churchPaint('#a9804f', { roughness: 0.55 }), [0.2, 0.29, floor + DAIS_HEIGHT, 0.055]);
  const top = floor + DAIS_HEIGHT;
  ringBar(build, churchPaint('dark'), [0, 0.11, top, 0.04]);
  ringBar(build, churchPaint('#79807f'), [0, 0.12, top + 0.7, 0.05]);
  ringBar(build, churchPaint('red'), [0, 0.15, top + 0.75, 0.02]);
  ringBar(build, churchPaint('#8d9493', { roughness: 0.45 }), [0, 0.19, top + 0.77, 0.035]);
  const [white, black, red] = [churchPaint('#d5d3c8'), churchPaint('#262627'), churchPaint('red')];
  for (const [X, Z, turn] of aroundRing(0, 25)) {
    if (isInGate(turn)) continue;
    const part = (profile, material, y) => build.add(turned(profile, 10), material, X, top + y, Z);
    part(
      [
        [0.032, 0],
        [0.032, 0.07],
        [0.018, 0.1],
      ],
      black,
      0.03,
    );
    part(
      [
        [0.02, 0],
        [0.032, 0.02],
        [0.02, 0.04],
      ],
      red,
      0.13,
    );
    part(
      [
        [0.022, 0],
        [0.05, 0.06],
        [0.058, 0.14],
        [0.05, 0.18],
      ],
      white,
      0.17,
    );
    part(
      [
        [0.052, 0],
        [0.056, 0.012],
        [0.04, 0.03],
      ],
      red,
      0.35,
    );
    part(
      [
        [0.036, 0],
        [0.022, 0.05],
        [0.02, 0.2],
        [0.03, 0.24],
      ],
      white,
      0.38,
    );
    part(
      [
        [0.032, 0],
        [0.036, 0.03],
        [0.03, 0.09],
      ],
      black,
      0.62,
    );
  }
  for (const [X, Z] of aroundRing(0.1, 12)) house.block(X, Z, 0.32, 0.32, 0, 1.5);
  house.block(15.9, RING.Z, 1.2, 1.2, 0, 1.6);
  house.block(17.05, RING.Z, 0.45, 1.02, 0, 1.6);
}
