/**
 * @file The animals and children in bronze that the town got for its hundred years in 1958. They stand on the lawns of
 * the park.
 */
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { startHouse } from '../horten/drawn-house.js';
import { STONE } from '../shading/masonry.js';
import { raiseFigure } from './cast-figures.js';
import { writeOnStone } from './stone-letters.js';

/** The pale slab of granite under the hind. */
const PALE_SLAB = paint('#a9a498', { roughness: 0.85 });

/** The lumps under the hooves of the foal. */
const HOOF_STONE = paint('#a39c8e', { kind: STONE.granite, roughness: 0.95 });

/** The plate of bronze that is screwed to the slab. */
const NAME_PLATE = paint('#5a5340', { roughness: 0.5, metalness: 0.4 });

/** Bronze of three years that children sit on: browner and more polished than the others. */
const RIDDEN_BRONZE = paint('#6f5f42', {
  metalness: 0.5,
  roughness: 0.34,
  envMapIntensity: 0.8,
  vertexColors: true,
});

/** «Knelende hjort» by Ørnulf Bast: the hind on a low slab, with the plate of the bank at its knees. */
function raiseHind() {
  const { build, box } = startHouse('HORTEN-389');
  const [x, y, angle, , , base] = box;
  // the slab shows a hand's breadth above the ground
  const [top, middle] = [groundHeight(x, y) - base + 0.095, -0.085];
  build.box(0.88, 0.6, 1, PALE_SLAB, 0, top - 0.6, middle);
  raiseFigure('deer', [x, y, base + top + 0.04], angle);
  const plate = middle + 0.5 - 0.067;
  build.box(0.44, 0.014, 0.118, NAME_PLATE, 0, top, plate);
  for (const [X, Z] of [
    [-0.206, -0.046],
    [0.206, -0.046],
    [-0.206, 0.046],
    [0.206, 0.046],
  ]) {
    build.add(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 8), PALE_SLAB, X, top + 0.016, plate + Z);
  }
  writeOnStone(
    build,
    {
      wide: 0.4,
      high: 0.11,
      at: [0, top + 0.0145, plate],
      tilt: Math.PI / 2,
      colour: '#d9cda6',
      dots: 1900,
      font: '600 # Arial,sans-serif',
    },
    [
      ['GAVE FRA HORTENS SPAREBANK', 0.029, 0.0155, 0.36],
      ['MODELERT AV ØRNULF BAST', 0.058, 0.0155, 0.31],
      ['1958', 0.087, 0.0155, 0.056],
    ],
  );
  build.obstruct(0, middle, 0.5, 0.6);
}

/** Where the hooves of the foal are: metres to its left and forwards from the middle. */
const FOAL_HOOVES = [
  [-0.088, 0.368],
  [0.088, 0.413],
  [-0.088, -0.421],
  [0.088, -0.231],
];

/**
 * «Fole» by Arne Durban: it stands in the sandpit of the playground, for children to ride on. There is no plinth,
 * only a round lump of stone under each hoof.
 */
function raiseFoal() {
  const { build, box } = startHouse('HORTEN-390');
  const [x, y, angle, , , base] = box;
  // the sand lies a little above the ground
  const sand = groundHeight(x, y) - base + 0.06;
  const top = sand + 0.065;
  for (const [X, Z] of FOAL_HOOVES) {
    const lump = new THREE.SphereGeometry(0.1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.9, 1.2, 1);
    build.add(lump, HOOF_STONE, X, top - 0.116, Z, 0, X * 9 + Z * 5);
  }
  raiseFigure('foal', [x, y, base + top], angle, 1, RIDDEN_BRONZE);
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
