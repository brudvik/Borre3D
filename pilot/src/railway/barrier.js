/**
 * @file A barrier at the level crossing: post, machine box, and an arm with a weight that keeps it in balance.
 *
 * No photo of the barriers of 1960 has been found, so the shape is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, linearColour, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/** Angle of an open barrier in radians. */
const OPEN_ANGLE = 1.4;

/** Height of a closed arm above the road, in metres. */
const ARM_HEIGHT = 1.05;

/** Length of a red or white stripe in metres. */
const STRIPE = 0.6;

/** Metres of the arm behind the post, with the weight. */
const TAIL = 0.95;

/** Red and white stripes, one of each across the picture. */
const armPaint = () => {
  const stripes = canvasTexture(64, 16, (c, w, h) => {
    c.fillStyle = '#e9e6dc';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#a5281f';
    c.fillRect(0, 0, w / 2, h);
  });
  stripes.wrapS = 1000;
  const material = standardMaterial({ map: stripes, roughness: 0.55 });
  material.userData.isGlass = 1;
  return material;
};

/**
 * One straight piece of the arm with its stripes, along the X axis.
 *
 * @param {number} from - metres from the post
 * @param {number} to - metres from the post
 * @param {number} height - height of the board in metres
 */
function armPiece(from, to, height) {
  const board = new THREE.BoxGeometry(to - from, height, 0.045);
  const { position, uv } = board.attributes;
  for (let i = 0; i < position.count; i++) uv.setX(i, (position.getX(i) + (from + to) / 2) / (2 * STRIPE));
  return board;
}

/**
 * Builds a barrier.
 *
 * @param {number[]} foot - where the post stands: metres east and north
 * @param {number[]} tip - where the arm ends when it is down: metres east and north
 * @returns {function(number): void} moves the arm: 0 is open, and 1 is closed
 */
export function buildBarrier(foot, tip) {
  const [x, y] = foot;
  const angle = Math.atan2(tip[1] - y, tip[0] - x);
  const length = Math.hypot(tip[0] - x, tip[1] - y);
  const z = groundHeight(x, y);
  // the arm is level, and as high above the road at the tip as the rule says
  const pivot = Math.max(z, groundHeight(...tip)) + ARM_HEIGHT;
  const white = paint('#dcd9ce');
  const dark = paint('#3b3d3e', { metalness: 0.4, roughness: 0.5 });

  const build = createBuilder(x, y, z, angle);
  build.box(0.62, 0.42, 0.62, paint('#9c9a92', { kind: STONE.concrete }), 0, -0.3, 0);
  build.box(0.32, pivot - z - 0.02, 0.26, white, 0, 0.1, 0);
  build.box(0.38, 0.04, 0.32, dark, 0, pivot - z + 0.08, 0);
  build.box(0.012, 0.5, 0.18, dark, -0.165, 0.42, 0);
  build.finish();

  const arm = new THREE.Group();
  const board = createBuilder(0, 0, 0, 0);
  const stripes = armPaint();
  const [first, second] = [length * 0.4, length * 0.75];
  for (const [from, to, height] of [
    [0.14, first, 0.15],
    [first, second, 0.12],
    [second, length, 0.09],
  ])
    board.add(armPiece(from, to, height), stripes, (from + to) / 2, 0, 0);
  for (const side of [-0.05, 0.05]) board.box(TAIL + 0.6, 0.09, 0.02, dark, (0.6 - TAIL) / 2, -0.045, side);
  board.box(0.34, 0.3, 0.2, dark, 0.17 - TAIL, -0.15, 0);
  board.add(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 14), dark, 0, 0, -0.06, Math.PI / 2);
  const glass = standardMaterial({ color: linearColour('#9c1a14'), roughness: 0.25 });
  for (const share of [0.45, 0.97])
    board.add(new THREE.CylinderGeometry(0.055, 0.055, 0.075, 16), glass, length * share, 0, 0, Math.PI / 2);
  board.finish(arm);

  const post = new THREE.Group();
  post.position.set(x, pivot, -y);
  post.rotation.y = angle;
  arm.position.z = 0.22;
  post.add(arm);
  scene.add(post);
  obstacles.push([x, y, angle, 0.35, 0.35]);
  return (closed) => {
    // starts and lands softly
    arm.rotation.z = OPEN_ANGLE * (1 - closed * closed * (3 - 2 * closed));
  };
}
