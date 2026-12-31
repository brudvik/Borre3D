/**
 * @file Leif Welding Olsen in Triangelen, by the sculptor Carl E. Paulsen. The words are copied from postcards, and
 * the sizes are measured in them.
 */
import { paint } from '../core/materials.js';
import { startHouse } from '../horten/drawn-house.js';
import { raiseFigure } from './cast-figures.js';
import { writeOnStone } from './stone-letters.js';
import { layWreath, plantMonumentBed } from './wreaths.js';

/** The pale granite under Welding Olsen. The newspaper called it white. */
const PALE_GRANITE = paint('#d8d4ca', { roughness: 0.8 });

/** Leif Welding Olsen on his tall, pale stone. */
function raiseWelding() {
  const { build, box } = startHouse('HORTEN-387');
  const [high, wide] = [2.42, 0.95];
  build.box(1.35, 0.5, 1.3, PALE_GRANITE, 0, -0.42, 0);
  build.box(wide, high, 0.9, PALE_GRANITE, 0, 0, 0);
  writeOnStone(
    build,
    {
      wide: 0.86,
      high: 2.3,
      at: [0, high - 1.15, 0.453],
      dots: 700,
      font: 'italic 600 # "Arial Narrow",Arial',
    },
    [
      ['KAPTEIN', 0.31, 0.047, 0.25],
      ['LEIF WELDING', 0.45, 0.068, 0.58],
      ['FALT FOR SITT LAND', 0.77, 0.05, 0.6],
      ['8 APRIL 1940', 0.885, 0.05, 0.39],
      ['HAN VISTE VEIEN', 1.26, 0.05, 0.5],
      ['MERKET DET STEND', 2.0, 0.045, 0.56],
      ['UM MANNEN HAN STUPA', 2.09, 0.045, 0.68],
    ],
  );
  const [x, y, angle, , , base] = box;
  raiseFigure('leif-welding', [x, y, base + high], angle, 1.02);
  plantMonumentBed(build, 0.6, 1.35, true);
  layWreath(build, [0.3, 0.08, 0.98], 0);
  build.obstruct(0, 0, 1.3, 1.3);
}

/**
 * Builds the statue.
 */
export function raisePaulsenStatues() {
  raiseWelding();
}
