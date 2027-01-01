/**
 * @file The drinking boy by Per Palle Storm, HORTEN-483, in the yard of Horten høyere skole: the figure on its block of
 * granite.
 *
 * The block and the slab on it are measured in the photo in Gjengangeren on 18 December 1958. The figure itself
 * is shaped after the photo in «Skulptur i Horten» of 1978 as well, in `pipeline/sculpture/drinking_boy.py`.
 */
import { paint } from '../core/materials.js';
import { startHouse } from '../horten/drawn-house.js';
import { raiseFigure } from './cast-figures.js';

/** The block of granite: its width, the height of its top, and how far it goes into the ground. */
const BOY_BLOCK = { wide: 0.72, high: 0.83, deep: 0.3 };

/** The thin slab between the block and the figure. */
const BOY_SLAB = { wide: 0.62, high: 0.075 };

/**
 * A square stone with narrow worn edges, standing on y = 0.
 *
 * @param {number} wide - metres along each side
 * @param {number} high - metres
 */
function wornStone(wide, high) {
  const worn = 0.008;
  const half = wide / 2 - worn;
  const outline = new THREE.Shape();
  outline.moveTo(-half, -half).lineTo(half, -half).lineTo(half, half).lineTo(-half, half);
  const edge = { bevelEnabled: true, bevelThickness: worn, bevelSize: worn, bevelSegments: 2 };
  const stone = new THREE.ExtrudeGeometry(outline, { depth: high - 2 * worn, ...edge });
  return stone.rotateX(-Math.PI / 2).translate(0, worn, 0);
}

/** Builds the block, the slab and the figure. */
export function raiseDrinkingBoy() {
  const { build, box } = startHouse('HORTEN-483');
  const [x, y, angle, , , base] = box;
  const granite = paint('#c2bcae', { kind: 5, roughness: 0.92 });
  const { wide, high, deep } = BOY_BLOCK;
  build.add(wornStone(wide, high + deep), granite, 0, -deep, 0);
  build.add(wornStone(BOY_SLAB.wide, BOY_SLAB.high), granite, 0, high, 0);
  raiseFigure('drinking-boy', [x, y, base + high + BOY_SLAB.high - 0.003], angle);
  build.obstruct(0, 0, wide / 2, wide / 2);
}
