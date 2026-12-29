/**
 * @file Parts that several hand-drawn buildings have in common.
 */
import { SCENE } from './helpers.js';
import { canvasTexture, paint } from './materials.js';
import { addMesh } from './meshes.js';
import { STONE } from '../shading/masonry.js';

/**
 * Texture of a sign with one line of text.
 *
 * @param {string} text - text on the sign
 * @param {string} background - background colour
 * @param {string} foreground - text colour
 * @param {number} width - width
 * @param {number} height - height
 * @param {string} font - CSS font
 * @param {string} frame - frame colour
 */
export function signTexture(text, background, foreground, width, height, font, frame) {
  return canvasTexture(width, height, (c) => {
    c.fillStyle = background;
    c.fillRect(0, 0, width, height);
    if (frame) {
      c.strokeStyle = frame;
      c.lineWidth = height * 0.05;
      c.strokeRect(height * 0.05, height * 0.05, width - height * 0.1, height - height * 0.1);
    }
    c.fillStyle = foreground;
    c.font = font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, width / 2, height / 2 + height * 0.04, width * 0.88);
  });
}

/**
 * Places a flat sign in the coordinates of a building.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - material
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} z - height above sea level in metres
 * @param {number} angle - direction in radians
 * @param {number} X - position along the building
 * @param {number} Y - height above the foundation
 * @param {number} Z - position across the building
 * @param {number} rotY - rotation around the vertical axis
 */
export function placeSign(build, material, x, y, z, angle, X, Y, Z, rotY) {
  const o = addMesh(build, material, false),
    cos = Math.cos(angle),
    sin = Math.sin(angle);
  o.position.set(x + cos * X + sin * Z, z + Y, -(y + sin * X - cos * Z));
  o.rotation.y = angle + rotY;
  return o;
}

/**
 * Box of a building that is drawn by hand.
 *
 * @param {string} name - name of the house
 */
export function specialBox(name) {
  return SCENE.specialBuildings.find((q) => q.name == name).box;
}

/** White paint for woodwork. */
export const whitePaint = paint('#f1efe6');

/** Grey stone for foundations. */
export const foundationStone = paint('#8b8880', { kind: STONE.hewn });

/** Brick for chimneys. */
export const chimneyBrick = paint('#86503f', { kind: 6 });

/**
 * A box of walls, open at the top.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} wallMat - wall material
 * @param {number} x0 - start along the building
 * @param {number} x1 - end along the building
 * @param {number} z0 - start across the building
 * @param {number} z1 - end across the building
 * @param {number} height - height of the upper edge
 * @param {number} [low] - height of the lower edge
 */
export function wallBox(build, wallMat, x0, x1, z0, z1, height, low = 0) {
  for (const z of [z0, z1]) build.face(wallMat, [x0, low, z], [x1, low, z], [x1, height, z], [x0, height, z]);
  for (const X of [x0, x1]) build.face(wallMat, [X, low, z0], [X, low, z1], [X, height, z1], [X, height, z0]);
}

/**
 * The two gable triangles above the wall boxes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} wallMat - wall material
 * @param {number} x0 - start along the building
 * @param {number} x1 - end along the building
 * @param {number} halfWidth - half width in metres
 * @param {number} eaves - height of the eaves
 * @param {number} ridge - height of the ridge
 */
export function gables(build, wallMat, x0, x1, halfWidth, eaves, ridge) {
  for (const X of [x0, x1]) build.face(wallMat, [X, eaves, -halfWidth], [X, eaves, halfWidth], [X, ridge, 0]);
}

/**
 * A brick chimney with a cap.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - position along the building
 * @param {number} Z - position across the building
 * @param {number} y - metres north of the origin
 * @param {number} height - height
 * @param {number} [size] - width of the chimney in metres
 * @param {THREE.Material} [material] - bricks, or plaster
 */
export function chimney(build, X, Z, y, height, size = 0.6, material = chimneyBrick) {
  build.box(size, height, size, material, X, y, Z);
  build.box(size + 0.14, 0.14, size + 0.14, material, X, y + height, Z);
}

/** Grey stone for plinths in the park. */
export const plinthStone = paint('#8b8880', { kind: STONE.hewn });

/**
 * First box of a house in the register.
 *
 * @param {string} name - name of the house
 */
export function registerBox(name) {
  return DATA.register.find((h) => h.name == name).boxes[0];
}
