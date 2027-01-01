/**
 * @file A picture of old, weathered brick for round walls, where the patterns in `shading/` do not follow the bend.
 */
import { canvasTexture, standardMaterial } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';

/** How many metres of wall the picture covers, both ways. */
export const BRICK_PICTURE = 1.9;

/** Bricks along and upwards in the picture. */
const BRICKS = { along: 8, courses: 25 };

/** Red bricks, and many that have turned brown with age. */
const OLD_BRICKS = ['#8f5f4d', '#86604e', '#9a5c48', '#80624f', '#7c6050', '#8a6450', '#955a47'];

/** Gives the material. Set `uv` in metres divided by BRICK_PICTURE. */
export function roundBricks() {
  const map = canvasTexture(512, 512, (c, size) => {
    c.fillStyle = '#a0907f';
    c.fillRect(0, 0, size, size);
    const random = createRandom(1874);
    const [long, high] = [size / BRICKS.along, size / BRICKS.courses];
    for (let row = 0; row < BRICKS.courses; row++) {
      // every other course has the short ends outwards
      const wide = row % 2 ? long / 2 : long;
      for (let x = -wide / 2; x < size; x += wide) {
        c.fillStyle = OLD_BRICKS[Math.floor(random() * OLD_BRICKS.length)];
        c.fillRect(x + 1.5, row * high + 1.5, wide - 3, high - 3);
      }
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return standardMaterial({ map, side: 2, roughness: 0.95 });
}
