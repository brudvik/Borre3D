/**
 * @file The porch towards the park at Semb: four square pillars, side walls with round-topped openings, and steps down
 * to the terrace. The roof is a balcony with white piers and urns. On the photos from the 1930s it has a striped awning
 * and is overgrown; in 1950 the awning is rolled up, and there are few plants left.
 */
import { paint } from '../core/materials.js';
import { MANOR_GRANITE, layIronRailing } from './manor-entrance.js';
import { growClimber } from './manor-climbers.js';
import { MANOR_AXIS, MANOR_BODY, PARK_PORCH } from './manor-plan.js';
import { MANOR_PLASTER, MANOR_WHITE, MANOR_ZINC } from './manor-roof.js';
import { shapeUrn } from './urns.js';

/** The steps: how many, and the depth of each. */
const PORCH_STEPS = { count: 8, deep: 0.28, half: 1.45, drop: 1.8 };

/** The cloth of the awning. */
const MANOR_CANVAS = paint('#d9cdb4', { roughness: 0.95 });

/** Height of the openings between the pillars. */
const OPENING_TOP = 2.72;

/**
 * A side wall of the porch, with an opening that is round at the top.
 *
 * @param {Object} build - builder
 * @param {number} X - its middle along the house
 */
function buildArchedSide(build, X) {
  const { front, floor } = PARK_PORCH;
  const [near, far] = [-MANOR_BODY.z, front];
  const [middle, half, spring] = [(near + far) / 2, 0.78, 1.85];
  const wall = new THREE.Shape();
  const [a, b] = [far - middle, near - middle];
  wall.moveTo(a, floor);
  wall.lineTo(b, floor);
  wall.lineTo(b, OPENING_TOP);
  wall.lineTo(a, OPENING_TOP);
  const hole = new THREE.Path();
  hole.moveTo(-half, floor + 0.72);
  hole.lineTo(half, floor + 0.72);
  hole.lineTo(half, spring);
  hole.absarc(0, spring, half, 0, Math.PI, false);
  wall.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(wall, { depth: 0.28, bevelEnabled: false, curveSegments: 14 });
  build.add(geometry, MANOR_PLASTER, X + 0.14, 0, middle, 0, -Math.PI / 2);
  // the window in it: bars like a fan above, and small panes below
  const bar = (long, thick, y, z, turn = 0) =>
    build.box(0.04, thick, long, MANOR_WHITE, X, y - thick / 2, middle + z, turn);
  for (const z of [-0.39, 0, 0.39])
    build.box(0.04, spring - floor - 0.72, 0.03, MANOR_WHITE, X, floor + 0.72, middle + z);
  for (const y of [0.85, 1.28, spring]) bar(2 * half, y == spring ? 0.05 : 0.03, y, 0);
  for (const e of [-0.75, 0, 0.75])
    bar(half, 0.03, spring + (half / 2) * Math.cos(e), (half / 2) * Math.sin(e), e - Math.PI / 2);
}

/**
 * The steps from the porch to the terrace, with low walls.
 *
 * @param {Object} house - the storey
 */
function layPorchSteps(house) {
  const { outer: build } = house;
  const { count, deep, half, drop } = PORCH_STEPS;
  const { front, floor } = PARK_PORCH;
  const rise = (drop + floor) / count;
  for (let i = 1; i < count; i++)
    build.box(
      2 * half,
      1.2,
      deep + 0.03,
      MANOR_GRANITE,
      MANOR_AXIS,
      floor - i * rise - 1.2,
      front - (i - 0.5) * deep,
    );
  const end = front - (count - 1) * deep;
  house.floor(MANOR_AXIS - half, MANOR_AXIS + half, end - 0.1, front + 0.02, -drop, floor, 'z');
  for (const e of [-1, 1]) {
    const X = MANOR_AXIS + e * (half + 0.16);
    for (let i = 0; i < count - 1; i++)
      build.box(
        0.26,
        1.35,
        deep + 0.01,
        MANOR_PLASTER,
        X,
        floor - (i + 1) * rise - 1.1,
        front - (i + 0.5) * deep,
      );
    build.obstruct(X, (front + end) / 2, 0.16, (front - end) / 2);
  }
}

/**
 * The balcony on the roof of the porch: white piers in the corners, a railing between them, and urns.
 *
 * @param {Object} build - builder
 */
function dressParkBalcony(build) {
  const { half, front } = PARK_PORCH;
  const floor = 3.42;
  const [a, b] = [MANOR_AXIS - half + 0.35, MANOR_AXIS + half - 0.35];
  for (const X of [a, b]) {
    build.box(0.62, 0.86, 0.5, MANOR_WHITE, X, floor, front + 0.27);
    build.box(0.72, 0.07, 0.6, MANOR_WHITE, X, floor + 0.86, front + 0.27);
    shapeUrn(build, MANOR_WHITE, [X, floor + 0.93, front + 0.27], 0.55);
    // closed parapets on the sides
    build.box(
      0.16,
      0.86,
      -front - MANOR_BODY.z,
      MANOR_WHITE,
      X + Math.sign(X - MANOR_AXIS) * 0.22,
      floor,
      (front - MANOR_BODY.z) / 2,
    );
  }
  layIronRailing(build, [a + 0.3, front + 0.2], [b - 0.3, front + 0.2], floor);
  build.box(b - a - 0.6, 0.06, 0.12, MANOR_WHITE, MANOR_AXIS, floor + 0.84, front + 0.2);
}

/**
 * Builds the porch, and the floors one can stand on there.
 *
 * @param {Object} house - the ground floor
 */
export function buildManorPorch(house) {
  const { outer: build } = house;
  const { half, front, floor, top } = PARK_PORCH;
  const [face, X] = [-MANOR_BODY.z, MANOR_AXIS];
  const deep = face - front;
  const middle = (face + front) / 2;
  // the floor of slate on a base of plaster
  build.box(2 * half, 2, deep, MANOR_PLASTER, X, floor - 2.12, middle);
  build.box(2 * half + 0.06, 0.12, deep + 0.06, MANOR_GRANITE, X, floor - 0.12, middle);
  build.box(1.9, 0.15, 0.36, MANOR_GRANITE, X, floor, face - 0.18);
  house.floor(X - half, X + half, front, face + 0.35, floor);
  for (const e of [-1, 1]) {
    const pillar = X + e * (half - 0.2);
    build.box(0.42, OPENING_TOP - floor, 0.42, MANOR_WHITE, pillar, floor, front + 0.21);
    build.box(0.34, OPENING_TOP - floor, 0.38, MANOR_WHITE, X + e * 1.28, floor, front + 0.21);
    build.obstruct(X + e * 1.28, front + 0.21, 0.34, 0.36);
    buildArchedSide(build, X + e * (half - 0.14));
    build.obstruct(X + e * (half - 0.14), middle, 0.36, deep / 2);
    layIronRailing(build, [X + e * 1.45, front + 0.2], [pillar - e * 0.2, front + 0.2], floor, 0.8);
    build.obstruct(X + (e * (1.45 + half - 0.4)) / 2, front + 0.2, 1.1, 0.25);
    growClimber(build, 'l', [pillar + e * 0.05, -1.8, front], [0.8, e < 0 ? 4.4 : 2.9], -1);
    growClimber(build, 'g', [middle, -1.8, X + e * half], [1.6, e < 0 ? 2.6 : 1.7], e);
  }
  // the beam above the openings, and the cornice
  build.box(2 * half, top - OPENING_TOP - 0.2, deep, MANOR_WHITE, X, OPENING_TOP, middle);
  build.box(2 * half + 0.24, 0.1, deep + 0.12, MANOR_WHITE, X, top - 0.2, middle - 0.06);
  build.box(2 * half + 0.4, 0.1, deep + 0.2, MANOR_WHITE, X, top - 0.1, middle - 0.1);
  build.box(2 * half + 0.1, 0.14, deep, MANOR_ZINC, X, top, middle);
  layPorchSteps(house);
  dressParkBalcony(build);
  // the awning is rolled up below the eaves
  build.box(2 * half - 0.7, 0.13, 0.13, MANOR_CANVAS, X, 6.42, face - 0.12);
}
