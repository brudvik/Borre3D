/**
 * @file A barrier at the level crossing: a round post, a machine with a domed top, and an arm with a weight behind.
 *
 * Measured in the printed photo of the 1960s, taken after the barriers came in September 1960. It is in
 * black and white. The dark fields are as dark as the shield of the signals, and darker than the red of the cross
 * beside them, so they are taken to be black.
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
const ARM_HEIGHT = 0.98;

/** Length of a black or white field in metres. The black ones come first, seen from the machine. */
const FIELD = 0.465;

/** Half the width of the machine, which is the radius of its dome, in metres. */
const DOME = 0.23;

/** Where the rod hangs that carries the closed arm, as a share of the arm. */
const ROD_AT = 0.81;

/** Black and white fields, one of each across the picture. */
const armPaint = () => {
  const fields = canvasTexture(64, 16, (c, w, h) => {
    c.fillStyle = '#e9e6dc';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1f2021';
    c.fillRect(0, 0, w / 2, h);
  });
  fields.wrapS = 1000;
  const material = standardMaterial({ map: fields, roughness: 0.55 });
  material.userData.isGlass = 1;
  return material;
};

/**
 * The board of the arm with its fields, along the X axis.
 *
 * @param {number} from - metres from the axle
 * @param {number} to - metres from the axle
 */
function armBoard(from, to) {
  const board = new THREE.BoxGeometry(to - from, 0.13, 0.05);
  const { position, uv } = board.attributes;
  for (let i = 0; i < position.count; i++)
    uv.setX(i, (position.getX(i) + (to - from) / 2 + 0.01) / (2 * FIELD));
  return board.translate((from + to) / 2, 0, 0);
}

/**
 * Builds the post and the machine, which stand still.
 *
 * @param {Object} build - from createBuilder, with its zero on the ground
 * @param {number} axle - height of the axle in metres
 */
function buildMachine(build, axle) {
  const white = paint('#dedbd0', { side: 2 });
  const shade = paint('#a9a8a0');
  const dark = paint('#2b2d2e');
  const foot = paint('#b4b1a7', { kind: STONE.concrete });
  build.box(0.44, 0.44, 0.44, foot, 0, -0.3, 0);
  build.add(new THREE.CylinderGeometry(0.1, 0.11, axle - 0.3, 20), white, 0, axle / 2, 0);
  build.add(new THREE.CylinderGeometry(0.15, 0.16, 0.04, 20), white, 0, 0.16, 0);
  build.add(new THREE.CylinderGeometry(0.21, 0.11, 0.16, 20), dark, 0, axle - 0.15, 0);
  // the dome lies across the arm, with a rim around a sunken face on both sides
  build.box(2 * DOME, 0.09, 0.34, white, 0, axle - 0.08, 0);
  const dome = new THREE.CylinderGeometry(DOME, DOME, 0.34, 28, 1, false, Math.PI / 2, Math.PI);
  build.add(dome, white, 0, axle, 0, Math.PI / 2, 0, 0);
  for (const side of [-1, 1]) {
    const face = new THREE.CircleGeometry(DOME - 0.045, 24, 0, Math.PI).rotateY(side < 0 ? Math.PI : 0);
    build.add(face, shade, 0, axle, side * 0.172);
  }
}

/**
 * Builds a barrier.
 *
 * @param {number[]} foot - where the post stands: metres east and north
 * @param {number[]} tip - where the arm ends when it is down: metres east and north
 * @param {number} lampSide - the side of the arm where a red lamp by the tip shines: 1, -1, or 0 for no lamp
 * @returns {function(number): void} moves the arm: 0 is open, and 1 is closed
 */
export function buildBarrier(foot, tip, lampSide) {
  const [x, y] = foot;
  const angle = Math.atan2(tip[1] - y, tip[0] - x);
  const length = Math.hypot(tip[0] - x, tip[1] - y);
  const z = groundHeight(x, y);
  // the arm is level, and as high above the road at the tip as in the photo
  const axle = Math.max(z, groundHeight(...tip)) + ARM_HEIGHT;
  const dark = paint('#232526');
  const build = createBuilder(x, y, z, angle);
  buildMachine(build, axle - z);
  build.finish();

  const arm = new THREE.Group();
  const board = createBuilder(0, 0, 0, 0);
  board.add(armBoard(DOME - 0.02, length), armPaint(), 0, 0, 0);
  // two flat bars carry the weight past the post when the arm goes up
  const pale = paint('#c9c6bb');
  for (const side of [-1, 1]) {
    board.box(0.72, 0.05, 0.016, pale, -0.3, -0.025, side * 0.19);
    board.add(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 24), pale, -0.62, 0, side * 0.19, Math.PI / 2);
  }
  if (lampSide) {
    const glass = standardMaterial({ color: linearColour('#9c1a14'), roughness: 0.25 });
    board.add(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), dark, length - 0.2, 0.1, 0);
    board.add(new THREE.SphereGeometry(0.085, 18, 12), dark, length - 0.2, 0.2, 0);
    const lens = new THREE.CylinderGeometry(0.07, 0.07, 0.06, 20);
    board.add(lens, glass, length - 0.2, 0.2, lampSide * 0.06, Math.PI / 2);
  }
  board.finish(arm);

  // the rod hangs straight down, and reaches the road when the arm is closed
  const rod = new THREE.Group();
  const hanging = createBuilder(0, 0, 0, 0);
  const reach = axle - groundHeight(x + (tip[0] - x) * ROD_AT, y + (tip[1] - y) * ROD_AT) - 0.03;
  hanging.add(new THREE.CylinderGeometry(0.011, 0.011, reach, 8), dark, 0, -reach / 2, 0);
  hanging.finish(rod);
  rod.position.set(length * ROD_AT, 0, 0.04);
  arm.add(rod);

  const post = new THREE.Group();
  post.position.set(x, axle, -y);
  post.rotation.y = angle;
  post.add(arm);
  scene.add(post);
  obstacles.push([x, y, angle, 0.3, 0.3]);
  return (closed) => {
    // starts and lands softly
    arm.rotation.z = OPEN_ANGLE * (1 - closed * closed * (3 - 2 * closed));
    rod.rotation.z = -arm.rotation.z;
  };
}
