/**
 * @file Climbing plants on the walls of the main house at Semb: leaves in a fixed scatter, denser towards the middle.
 */
import { foliageMaterial, canvasTexture } from '../core/materials.js';
import { createRandom } from '../core/random.js';

/** Size of the picture of the leaves in pixels. */
const LEAF_PICTURE = { wide: 256, high: 512 };

/** The picture on the walls, once it is made. */
let climberLeaves;

/** Draws stems that branch, with leaves around them. In May the leaves are small, and one sees the wall between. */
function drawClimber() {
  const random = createRandom(1908);
  return canvasTexture(LEAF_PICTURE.wide, LEAF_PICTURE.high, (c, w, h) => {
    c.lineCap = 'round';
    for (let stem = 0; stem < 9; stem++) {
      let [x, y] = [w * (0.3 + random() * 0.4), h];
      let lean = (random() - 0.5) * 1.9;
      const top = h * (0.04 + random() * 0.62);
      while (y > top) {
        const [nx, ny] = [x + lean * 9 + (random() - 0.5) * 8, y - 9];
        c.strokeStyle = '#5b4a38';
        c.lineWidth = 1 + (2.4 * y) / h;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(nx, ny);
        c.stroke();
        lean = Math.max(-1.2, Math.min(1.2, lean + (random() - 0.5) * 0.5 - (nx / w - 0.5) * 0.25));
        [x, y] = [nx, ny];
        for (let i = 0; i < 4; i++) {
          c.fillStyle = `hsl(${88 + random() * 22}, ${28 + random() * 18}%, ${30 + random() * 22}%)`;
          c.beginPath();
          c.arc(x + (random() + random() - 1) * 62, y + (random() - 0.5) * 40, 2 + random() * 2.8, 0, 7);
          c.fill();
        }
      }
    }
  });
}

/**
 * Lets a plant climb a wall.
 *
 * @param {Object} build - builder
 * @param {'l'|'g'} side - a wall along X or along Z
 * @param {number[]} place - middle along the wall, foot, and where the wall is across
 * @param {number[]} size - width and height
 * @param {number} out - 1 or -1: the direction that is outside
 */
export function growClimber(build, side, [along, y, across], [width, height], out) {
  climberLeaves ??= foliageMaterial({ map: drawClimber(), alphaTest: 0.45, side: 2 });
  const turn = side == 'l' ? (out > 0 ? 0 : Math.PI) : (out * Math.PI) / 2;
  for (const [e, scale] of [
    [0.05, 1],
    [0.13, 0.82],
  ]) {
    const leaves = new THREE.PlaneGeometry(width * scale, height * scale);
    const [X, Z] = side == 'l' ? [along, across + out * e] : [across + out * e, along];
    build.add(leaves, climberLeaves, X, y + (height * scale) / 2, Z, 0, turn);
  }
}
