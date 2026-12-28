/**
 * @file The gables of the church: timber framing, dark boards along the roofs, and the boarded gable of the porch.
 *
 * The west gable is measured in photos by Wilse, the east gables in Widerøe 128832 from 1959.
 */
import { paint } from '../core/materials.js';
import { flatWall } from './rooms/church-shapes.js';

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
    rails: [7.2, 8.35, 8.85, 10.1, 11.3],
    posts: [1, 3, 5],
    braces: [
      [3, 8.8, 4.4, 7.3],
      [5, 8.6, 6, 7.4],
    ],
  },
  {
    at: 20.46,
    shape: [-0.4, 4.6, 5.2, 10.4],
    rails: [5.2, 6.5, 7.7, 8.95],
    posts: [0, 1.35, 2.7],
    braces: [],
  },
  {
    at: 27.06,
    shape: [-0.7, 3.3, 2.8, 6.3],
    rails: [2.8, 4.7],
    posts: [0.75, 1.55, 2.3],
    braces: [[0.08, 4.7, 0.4, 5.75]],
    sideRail: 3.75,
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
    const reach = (h) => ((ridge - h) / (ridge - eaves)) * half - 0.05;
    const roof = (a) => ridge - (Math.abs(a) / half) * (ridge - eaves);
    const beam = (a0, h0, a1, h1, thick) => {
      const o = addPart(new THREE.BoxGeometry(0.1, thick, Math.hypot(a1 - a0, h1 - h0)), beamMat);
      o.position.set(at, (h0 + h1) / 2, -(middle + (a0 + a1) / 2));
      o.rotation.x = Math.atan2(h1 - h0, a1 - a0);
    };
    rails.forEach((h, i) => beam(-reach(h), h, reach(h), h, i ? 0.14 : 0.2));
    for (const e of [-1, 1]) {
      for (const a of posts) if (a || e > 0) beam(e * a, eaves, e * a + 0.001, roof(a) - 0.05, 0.15);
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

/**
 * The west front of the porch: tarred boards above the eaves, a beam over the door, and a lantern above it.
 *
 * @param {Function} addPart - adds a part to the church
 * @param {Function} block - adds a box to the church
 * @param {Object} door - OUTER_DOOR
 */
export function addPorchFront(addPart, block, door) {
  const tarred = paint('#2d2420', { kind: 1, side: 2 }),
    iron = paint('#1f2022');
  const gable = [
    [-4.1, 4.15],
    [3.7, 4.15],
    [-0.2, 8.2],
  ];
  addPart(flatWall('g', -15.97, gable), tarred);
  block(-15.95, 4.17, 0.2, 0.12, 0.16, 7.85, tarred);
  block(-15.95, door.spring + 0.05, -door.Z, 0.22, 0.12, 2 * door.half + 0.7, tarred);
  block(-15.98, door.spring + 0.48, -door.Z, 0.2, 0.36, 0.22, iron);
  block(-15.85, door.spring + 0.68, -door.Z, 0.35, 0.04, 0.04, iron);
}
