/**
 * @file The level crossing on Raveien, with planks and barriers.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addBox, obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { RAILWAY } from './alignment.js';

/** Angle of an open barrier in radians. */
const OPEN_ANGLE = 1.33;

/**
 * Lays planks between and beside the rails, where a road crosses.
 *
 * @param {number} s - distance along the line in metres
 * @param {number} width - width of the road in metres
 */
export function layPlanks(s, width) {
  const [x, y, z, r] = RAILWAY.at(s);
  const planks = paint('#5c4d40');
  for (const v of [-1.25, -0.5, -0.25, 0, 0.25, 0.5, 1.25]) {
    const [east, north] = [x - Math.sin(r) * v, y + Math.cos(r) * v];
    addBox(east, north, z + 0.2, width, 0.165, v * v > 1 ? 0.55 : 0.23, r, planks, false);
  }
}

/**
 * The level crossing on Raveien: planks between the rails, and barriers (recalled by Cathrine Holt,
 * Borreminne 2018; the design is assumed).
 *
 * @param {number} roadX - east position of the road
 * @param {number} roadAngle - direction of the road in radians
 * @param {number} roadY - north position of the road
 * @returns {function(number): void} moves the barriers: 0 is open and 1 is closed
 */
export function buildLevelCrossing(roadX, roadAngle, roadY) {
  layPlanks(RAILWAY.distanceAtX(roadX), 7.6);
  const stripes = canvasTexture(512, 32, (c, w, h) => {
      for (let i = 0; i < 10; i++) {
        c.fillStyle = i % 2 ? '#e9e6dc' : '#a5372c';
        c.fillRect((i * w) / 10, 0, w / 10, h);
      }
    }),
    barrierMat = standardMaterial({ map: stripes }),
    whiteMat = paint('#e8e5da');
  barrierMat.userData.isGlass = 1;
  const arms = [];
  for (const e of [-1, 1]) {
    const box = roadX + Math.cos(roadAngle) * e * 5.4 + Math.sin(roadAngle) * e * 4.3,
      by = roadY + Math.sin(roadAngle) * e * 5.4 - Math.cos(roadAngle) * e * 4.3,
      z = groundHeight(box, by),
      build = createBuilder(box, by, z, roadAngle + (e > 0 ? Math.PI / 2 : -Math.PI / 2));
    build.box(0.34, 1.15, 0.34, whiteMat, 0, 0, 0);
    build.box(0.5, 0.4, 0.3, paint('#3b3d3e'), -0.22, 0.35, 0.22);
    build.finish();
    const arm = new THREE.Group();
    const board = createBuilder(0, 0, 0, 0);
    board.box(6.6, 0.11, 0.07, barrierMat, 2.9, -0.055, 0);
    board.finish(arm);
    // the arm turns around the top of the post, on the side towards the road
    const post = new THREE.Group();
    post.position.set(box, z + 1.05, -by);
    post.rotation.y = roadAngle + (e > 0 ? Math.PI / 2 : -Math.PI / 2);
    arm.position.z = 0.22;
    post.add(arm);
    scene.add(post);
    arms.push(arm);
    obstacles.push([box, by, 0, 0.4, 0.4]);
  }
  return (closed) => {
    for (const arm of arms) arm.rotation.z = OPEN_ANGLE * (1 - closed);
  };
}
