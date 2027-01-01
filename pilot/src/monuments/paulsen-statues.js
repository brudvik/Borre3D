/**
 * @file Two men in bronze by the sculptor Carl E. Paulsen: Oscar Wisting with the polar dog in front of the library,
 * and Leif Welding Olsen in Triangelen. The words are copied from postcards, and the sizes are measured in them.
 */
import { paint } from '../core/materials.js';
import { startHouse } from '../horten/drawn-house.js';
import { STONE } from '../shading/masonry.js';
import { raiseFigure } from './cast-figures.js';
import { writeOnStone } from './stone-letters.js';
import { bendLowRail, layWreath, plantMonumentBed, slopeAround } from './wreaths.js';

/** Labrador stone: the letters are polished and dark, and the ground between them is rough and lighter. */
const LABRADOR = paint('#8b8b8c', { kind: STONE.granite, roughness: 0.7 });

/** The pale granite under Welding Olsen. The newspaper called it white. */
const PALE_GRANITE = paint('#d8d4ca', { roughness: 0.8 });

/** Oscar Wisting, a quarter larger than life, on his block of labrador. */
function raiseWisting() {
  const { build, box } = startHouse('HORTEN-388');
  const [step, high, wide] = [0.32, 1.42, 1.28];
  build.box(1.68, step + 0.5, 1.6, LABRADOR, 0, -0.5, 0);
  build.box(wide, high, 1.2, LABRADOR, 0, step, 0);
  writeOnStone(
    build,
    {
      wide: 0.84,
      high: 0.9,
      at: [0, step + high - 0.615, 0.603],
      frame: 0.028,
      font: '700 # "Arial Narrow",Arial',
    },
    [
      ['OSCAR', 0.122, 0.092, 0.32],
      ['WISTING', 0.258, 0.122, 0.64],
      ['1871 — 1936', 0.394, 0.062, 0.41],
      ['SYDPOLEN - 1911', 0.514, 0.052, 0.45],
      ['N.O.PASSASJEN - 1918 - 20', 0.606, 0.052, 0.72],
      ['MAUD - FERDEN - 1921 - 25', 0.696, 0.052, 0.72],
      ['NORDPOLEN - 1926', 0.788, 0.052, 0.53],
    ],
  );
  const [x, y, angle, , , base] = box;
  // the slab of bronze reaches farther to the side of the dog
  const aside = 0.0875;
  const spot = [x + Math.cos(angle) * aside, y + Math.sin(angle) * aside, base + step + high];
  raiseFigure('oscar-wisting', spot, angle, 1.25);
  const level = slopeAround(box);
  layWreath(build, [0.34, level(0.34, 0.98), 0.98], 0);
  bendLowRail(build, 3.75, level);
  build.obstruct(0, 0, 0.9, 0.86);
}

/** Leif Welding Olsen on his tall, pale stone. */
function raiseWelding() {
  const { build, box } = startHouse('HORTEN-387');
  const [high, wide] = [2.42, 0.95];
  const level = slopeAround(box);
  build.box(1.35, 0.5, 1.3, PALE_GRANITE, 0, level(0, 0) - 0.43, 0);
  build.box(wide, high + 0.5, 0.9, PALE_GRANITE, 0, -0.5, 0);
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
  plantMonumentBed(build, 0.48, 1.4, { level, hasEdging: true });
  layWreath(build, [0.24, level(0.24, 0.8) + 0.05, 0.8], 0);
  build.obstruct(0, 0, 1.4, 1.4);
}

/**
 * Builds the two statues.
 */
export function raisePaulsenStatues() {
  raiseWisting();
  raiseWelding();
}
