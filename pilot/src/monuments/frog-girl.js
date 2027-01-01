/**
 * @file The girl with the frog by Arne Durban, HORTEN-482, in front of Horten folkeskole: the figure on its stone, in a
 * bed of flowers inside an octagon of granite.
 *
 * The octagon, its size and its place are seen in Widerøe's colour photo of 1960. Gjengangeren tells on 25 June 1959 of
 * the stones and the bed.
 */
import { createRandom } from '../core/random.js';
import { paint } from '../core/materials.js';
import { startHouse } from '../horten/drawn-house.js';
import { raiseFigure } from './cast-figures.js';
import { bedPaint, plantPansy } from './pansy-bed.js';

/** The octagon: metres from the middle to the corners outside and inside, and the height of the stones. */
const OCTAGON = { outside: 1.34, inside: 1.06, high: 0.34 };

/** The stone below the figure: its radius and the height of its top. */
const FROG_PLINTH = { radius: 0.37, high: 0.42 };

/** How high the earth lies inside the octagon. */
const FROG_BED = 0.24;

/**
 * One of the eight stones, seen from above, with a narrow joint at both ends.
 *
 * @param {number} from - radians to its first corner
 * @param {number} joint - half the width of the joint
 */
function octagonStone(from, joint) {
  const shape = new THREE.Shape();
  const to = from + Math.PI / 4;
  const spot = (radius, angle, side) => {
    const along = (from + to) / 2 + Math.PI / 2;
    return [
      Math.cos(angle) * radius + Math.cos(along) * joint * side,
      Math.sin(angle) * radius + Math.sin(along) * joint * side,
    ];
  };
  shape.moveTo(...spot(OCTAGON.outside, from, 1));
  shape.lineTo(...spot(OCTAGON.outside, to, -1));
  shape.lineTo(...spot(OCTAGON.inside, to, -1));
  shape.lineTo(...spot(OCTAGON.inside, from, 1));
  return shape;
}

/** Builds the octagon, the bed, the stone and the figure. */
export function raiseFrogGirl() {
  const { build, box } = startHouse('HORTEN-482');
  const [x, y, angle, , , base] = box;
  const random = createRandom(1959);
  const granite = paint('#b3a99b', { kind: 5, roughness: 0.9 });
  const mortar = paint('#7f796f', { roughness: 0.95 });
  const deep = 0.3; // how far the stones go into the ground
  for (let k = 0; k < 8; k++) {
    const from = (k + 0.5) * (Math.PI / 4);
    const edge = { bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 };
    const stone = new THREE.ExtrudeGeometry(octagonStone(from, 0.017), {
      depth: OCTAGON.high + deep - 0.024,
      ...edge,
    });
    build.add(stone.rotateX(-Math.PI / 2), granite, 0, 0.012 - deep, 0);
    const joint = new THREE.ExtrudeGeometry(octagonStone(from, 0), { depth: 1, bevelEnabled: false });
    joint.scale(0.995, 0.995, OCTAGON.high + deep - 0.02).rotateX(-Math.PI / 2);
    build.add(joint, mortar, 0, -deep, 0);
  }
  const earth = new THREE.CircleGeometry(OCTAGON.inside, 8).rotateX(-Math.PI / 2).rotateY(Math.PI / 8);
  build.add(earth, bedPaint('earth'), 0, FROG_BED, 0);
  const { radius, high } = FROG_PLINTH;
  build.add(new THREE.CylinderGeometry(radius, radius + 0.02, high, 28), granite, 0, high / 2, 0);

  for (const [ring, count] of [
    [0.52, 15],
    [0.69, 20],
    [0.86, 25],
  ])
    for (let i = 0; i < count; i++) {
      const turn = (i / count) * Math.PI * 2 + random() * 0.12;
      const out = ring + random() * 0.05 - 0.025;
      plantPansy(build, random, [Math.sin(turn) * out, FROG_BED, Math.cos(turn) * out], turn);
    }
  raiseFigure('frog-girl', [x, y, base + high + 0.036], angle);
  build.obstruct(0, 0, OCTAGON.outside - 0.05, OCTAGON.outside - 0.05);
}
