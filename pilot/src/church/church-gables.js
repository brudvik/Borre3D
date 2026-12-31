/**
 * @file The gables of the church: timber framing, dark boards along the roofs, and the boarded gable of the porch.
 *
 * The west gable is measured in photos by Wilse, and the east gables in Widerøe 115415, in colour, from 1963.
 */
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';
import { circleOutline, flatWall } from './rooms/church-shapes.js';

/**
 * Every framed gable: where it is along the church, its middle, half its width, eaves and ridge; the heights of the
 * rails, the posts to the north of the middle (they are the same to the south), and the braces as from and to.
 */
const FRAMED_GABLES = [
  {
    at: -9.56,
    shape: [0, 7, 7.2, 13.8],
    rails: [7.2, 8.1, 9.25, 9.7, 10.65, 11.6, 12.5],
    posts: [0.68, 1.75, 2.82, 3.87],
    braces: [
      [2.82, 9.2, 3.87, 8.3],
      [3.87, 9.2, 6.1, 7.3],
      [0.08, 12.5, 0.4, 13.25],
    ],
  },
  {
    at: 10.26,
    shape: [0, 7, 7.2, 13.8],
    rails: [7.2, 8.45, 9.6, 10.64, 11.66],
    posts: [0.63, 1.95, 3.2, 4.45],
    braces: [
      [3.2, 9.5, 4.45, 8.55],
      [4.45, 8.4, 5.7, 7.3],
      [-0.25, 12.85, 0.8, 11.7],
    ],
  },
  {
    at: 20.46,
    shape: [-0.4, 4.6, 5.85, 10.4],
    rails: [5.7, 6.8, 7.87, 9.03],
    posts: [0, 1.22, 2.45],
    braces: [[0.06, 9.05, 0.4, 9.75]],
  },
  {
    at: 27.06,
    shape: [-0.7, 3.3, 3.1, 6.4],
    rails: [3.15, 4.78],
    posts: [0.5, 1.35, 2.2],
    braces: [[0.08, 4.8, 0.4, 5.6]],
    sideRail: 4,
  },
];

/**
 * Timber framing in the gables.
 *
 * @param {Function} addPart - adds a part to the church
 */
export function addTimberFraming(addPart) {
  const beamMat = paint('#332822');
  for (const { at, shape, rails, posts, braces, sideRail } of FRAMED_GABLES) {
    const [middle, half, eaves, ridge] = shape;
    const reach = (h) => Math.min(1, (ridge - h) / (ridge - eaves)) * half - 0.05;
    // the posts end under the upper rail, and short braces stand above it
    const roof = (a) => Math.min(ridge - (Math.abs(a) / half) * (ridge - eaves), rails[rails.length - 1]);
    const beam = (a0, h0, a1, h1, thick) => {
      const o = addPart(new THREE.BoxGeometry(0.1, thick, Math.hypot(a1 - a0, h1 - h0)), beamMat);
      o.position.set(at, (h0 + h1) / 2, -(middle + (a0 + a1) / 2));
      o.rotation.x = Math.atan2(h1 - h0, a1 - a0);
    };
    rails.forEach((h, i) => beam(-reach(h), h, reach(h), h, i ? 0.14 : 0.2));
    for (const e of [-1, 1]) {
      for (const a of posts) if (a || e > 0) beam(e * a, rails[0], e * a + 0.001, roof(a) - 0.05, 0.15);
      for (const [a0, h0, a1, h1] of braces) beam(e * a0, h0, e * a1, h1, 0.13);
      if (sideRail) beam(e * posts[0], sideRail, e * reach(sideRail), sideRail, 0.13);
    }
  }
}

/**
 * The dark boards along the edges of one roof.
 *
 * @param {Function} addPart - adds a part to the church
 * @param {number[]} ends - where the gables are along the church
 * @param {number[]} shape - middle, half the width, eaves, ridge, and how far the roof reaches outside the wall
 */
export function addRoofBoards(addPart, ends, [middle, half, eaves, ridge, over]) {
  const mat = paint('#2b2320', { kind: 1 });
  const slope = (ridge - eaves) / half;
  const [run, low] = [half + over, eaves - over * slope];
  const length = Math.hypot(run, ridge - low);
  for (const e of [-1, 1]) {
    ends.forEach((x, i) => {
      const o = addPart(new THREE.BoxGeometry(0.07, 0.32, length), mat);
      o.position.set(x + (i ? 0.32 : -0.32), (low + ridge) / 2 - 0.06, -(middle + (e * run) / 2));
      o.rotation.x = -e * Math.atan2(ridge - low, run);
    });
    const eave = addPart(new THREE.BoxGeometry(ends[1] - ends[0] + 0.6, 0.18, 0.06), mat);
    eave.position.set((ends[0] + ends[1]) / 2, low + 0.02, -(middle + e * (run - 0.04)));
  }
}

/** The round window in the gable of the porch: its middle across the church, its height, and its radius. */
const GABLE_LIGHT = { Z: -0.2, y: 5.98, radius: 0.135 };

/**
 * The west gable of the porch: tarred boards that lie, from the eaves to the ridge, with a small round window.
 *
 * @param {Function} addPart - adds a part to the church
 * @param {Function} block - adds a box to the church
 */
export function addPorchGable(addPart, block) {
  const tarred = paint('#2d2420', { kind: 2, side: 2 });
  const gable = [
    [-3.55, 5.12],
    [3.15, 5.12],
    [3.15, 5.56],
    [-0.2, 8.2],
    [-3.55, 5.56],
  ];
  const { Z, y, radius } = GABLE_LIGHT;
  addPart(flatWall('g', -15.97, gable, [circleOutline(Z, y, radius)]), tarred);
  block(-15.95, 5.12, 0.2, 0.12, 0.16, 6.75, tarred);
  // a turned frame with an outer and an inner ring, and a cross before the pane
  const frame = paint('#241d1a', { roughness: 0.75 });
  for (const [reach, thick] of [
    [radius + 0.085, 0.024],
    [radius + 0.045, 0.03],
    [radius + 0.01, 0.018],
  ]) {
    const ring = addPart(new THREE.TorusGeometry(reach, thick, 8, 28), frame);
    ring.position.set(-15.99, y, Z);
    ring.rotation.y = Math.PI / 2;
  }
  const pane = addPart(new THREE.CircleGeometry(radius, 24), windowMaterial());
  pane.position.set(-15.95, y, Z);
  pane.rotation.y = -Math.PI / 2;
  block(-15.97, y, -Z, 0.02, 2 * radius, 0.022, frame);
  block(-15.97, y, -Z, 0.02, 0.022, 2 * radius, frame);
}
