/**
 * @file A picture of a wall of natural stones in many shades, for round walls, where the patterns in
 * `shading/masonry.js` do not follow the bend.
 */
import { canvasTexture, standardMaterial } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';

/**
 * A wall of round and split stones with mortar between them. The picture repeats in both directions.
 *
 * @param {number} seed - gives each wall its own stones
 * @param {{mortar: string, shades: string[], rows: number, wide: number}} looks - colours, how many stones there are
 *   upwards, and how many along
 */
export function fieldStones(seed, { mortar, shades, rows = 7, wide: across = 6 }) {
  const map = canvasTexture(512, 512, (c, size) => {
    c.fillStyle = mortar;
    c.fillRect(0, 0, size, size);
    const random = createRandom(seed);
    for (let row = 0; row < rows; row++) {
      const count = across - 1 + Math.floor(random() * 3);
      const [wide, tall] = [size / count, size / rows];
      for (let i = 0; i < count; i++) {
        const [x, y] = [(i + 0.5 + (row % 2) * 0.4) * wide, (row + 0.5) * tall];
        const corners = Array.from({ length: 9 }, (_, k) => {
          const turn = (k * 2 * Math.PI) / 9;
          const reach = 0.5 + random() * 0.14;
          return [Math.cos(turn) * wide * reach * 1.06, Math.sin(turn) * tall * reach * 1.06];
        });
        const shade = shades[Math.floor(random() * shades.length)];
        const shape = (shift, less) => {
          c.beginPath();
          corners.forEach(([dx, dy], k) => c[k ? 'lineTo' : 'moveTo'](x + shift + dx * less, y + dy * less));
          c.closePath();
        };
        for (const shift of [-size, 0, size]) {
          c.fillStyle = shade;
          shape(shift, 1);
          c.fill();
          c.strokeStyle = 'rgba(40,34,30,.35)';
          c.lineWidth = 3;
          c.stroke();
          c.fillStyle = 'rgba(255,248,235,.07)';
          shape(shift - 2, 0.75);
          c.fill();
        }
      }
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return standardMaterial({ map, side: 2, roughness: 0.95 });
}
