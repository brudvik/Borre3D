/**
 * @file The animals and children in bronze that the town got for its hundred years in 1958. They stand on the lawns of
 * the park.
 */
import { paint } from '../core/materials.js';
import { startHouse } from '../horten/drawn-house.js';
import { raiseFigure } from './cast-figures.js';
import { writeOnStone } from './stone-letters.js';

/** The pale slab of granite under the hind. */
const PALE_SLAB = paint('#a9a498', { roughness: 0.85 });

/** The plate of bronze that is screwed to the slab. */
const NAME_PLATE = paint('#5a5340', { roughness: 0.5, metalness: 0.4 });

/** Bronze of three years that children sit on: browner and more polished than the others. */
const RIDDEN_BRONZE = paint('#78684a', { metalness: 0.3, roughness: 0.36 });

/** «Knelende hjort» by Ørnulf Bast: the hind on a low slab, with the plate of the bank at its knees. */
function raiseHind() {
  const { build, box } = startHouse('HORTEN-389');
  const [x, y, angle, , , base] = box;
  const [top, front] = [0.13, 0.115];
  build.box(0.88, 0.6, 1.25, PALE_SLAB, 0, top - 0.6, front);
  raiseFigure('deer', [x, y, base + top], angle);
  const plate = front + 0.625 - 0.105;
  build.box(0.46, 0.014, 0.15, NAME_PLATE, 0, top, plate);
  for (const [X, Z] of [
    [-0.215, -0.06],
    [0.215, -0.06],
    [-0.215, 0.06],
    [0.215, 0.06],
  ]) {
    build.add(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 8), PALE_SLAB, X, top + 0.016, plate + Z);
  }
  writeOnStone(
    build,
    {
      wide: 0.42,
      high: 0.14,
      at: [0, top + 0.0145, plate],
      tilt: Math.PI / 2,
      colour: '#d9cda6',
      dots: 1900,
      font: '600 # Arial,sans-serif',
    },
    [
      ['GAVE FRA HORTENS SPAREBANK', 0.035, 0.018, 0.39],
      ['MODELERT AV ØRNULF BAST', 0.072, 0.018, 0.34],
      ['1958', 0.108, 0.018, 0.062],
    ],
  );
  build.obstruct(0, front, 0.5, 0.65);
}

/** «Fole» by Arne Durban: it stands in the sandpit of the playground, for children to ride on. */
function raiseFoal() {
  const { build, box } = startHouse('HORTEN-390');
  const [x, y, angle, , , base] = box;
  build.box(0.5, 0.6, 1.05, PALE_SLAB, 0, -0.44, 0.05);
  raiseFigure('foal', [x, y, base + 0.16], angle, 1, RIDDEN_BRONZE);
  build.obstruct(0, 0, 0.3, 0.55);
}

/** The girl with the fish by Arne Durban: she looks out over the pond from a low slab that is level with the bank. */
function raiseFishGirl() {
  const { build, box } = startHouse('HORTEN-391');
  const [x, y, angle, , , base] = box;
  const top = 0.045;
  build.box(0.46, 0.4, 0.42, PALE_SLAB, 0, top - 0.4, 0.02);
  raiseFigure('fish-girl', [x, y, base + top], angle);
  build.obstruct(0, 0, 0.24, 0.22);
}

/**
 * Builds the figures in the park.
 */
export function raiseParkFigures() {
  raiseHind();
  raiseFoal();
  raiseFishGirl();
}
