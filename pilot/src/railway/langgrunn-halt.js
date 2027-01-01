/**
 * @file The halt Langgrunn: a short platform of planks east of the track, with a step at the end towards the road, and
 * a pole with a lamp and the name of the halt.
 *
 * It is drawn from Widerøe's oblique photo BK 4087, from before the overhead line came in December 1957. The
 * aerial photo of May 1964 still shows the same platform, 18 metres long. That the lamp and the sign were as before is
 * assumed.
 */
import { createBuilder } from '../core/builder.js';
import { signTexture } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { RAILWAY } from './alignment.js';
import { layPlatformFloor } from './platform-floor.js';

/** The platform: half its length, and how far from the middle of the track it begins and ends, in metres. */
const PLANK_DECK = { half: 9, near: 1.72, far: 3.7, high: 0.5 };

/** Metres to each side of the middle of a plank, and the gap between two of them. */
const HALT_PLANK = { wide: 0.2, gap: 0.012 };

/** The pole with the lamp: metres from the middle of the platform towards the road, and how high it is. */
const HALT_LAMP = { along: 0.2, high: 6.1, lamp: 5.25, sign: 1.85 };

/** The small shed of boards in the corner of the field west of the track, which both photos show. */
function raiseFieldShed() {
  const [x, y, angle] = [751.4, 959.3, 1.36];
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const boards = paint('#8f8878', { kind: 1 });
  for (const Z of [-0.8, 0.8]) build.box(2.3, Z < 0 ? 2.35 : 2, 0.05, boards, 0, -0.3, Z);
  for (const X of [-1.12, 1.12]) build.box(0.05, 2, 1.6, boards, X, -0.3, 0);
  build.box(2.6, 0.05, 2, paint('#77736b', { kind: 1 }), 0, 1.84, 0, 0.21);
  build.finish();
  build.obstruct(0, 0, 1.2, 0.85);
}

/**
 * Builds the platform, the lamp and the sign, and the shed across the track.
 *
 * @param {number} middle - where the middle of the platform is, in metres along the line
 */
export function buildLanggrunnHalt(middle) {
  const { half, near, far, high } = PLANK_DECK;
  const [x, y, z, angle] = RAILWAY.at(middle);
  // along the track X is towards Horten, and Z is towards the sea
  const build = createBuilder(x, y, z, angle);
  const greys = ['#8a8377', '#948d80', '#7f786d'].map((colour) => paint(colour, { kind: 1 }));
  const dark = paint('#4a4038', { kind: 1 });
  const wide = far - near;
  const across = (near + far) / 2;
  const count = Math.round((2 * half) / HALT_PLANK.wide);
  for (let i = 0; i < count; i++) {
    const X = -half + (i + 0.5) * HALT_PLANK.wide;
    build.box(
      HALT_PLANK.wide - HALT_PLANK.gap,
      0.05,
      wide,
      greys[(i * 7 + (i >> 2)) % 3],
      X,
      high - 0.05,
      across,
    );
  }
  for (const Z of [near + 0.06, far - 0.06]) build.box(2 * half, 0.2, 0.1, dark, 0, high - 0.25, Z);
  for (let X = -half + 0.3; X <= half; X += 2.1)
    for (const Z of [near + 0.15, far - 0.15]) build.box(0.16, 1.2, 0.16, dark, X, high - 1.45, Z);
  build.box(0.4, 0.05, wide, greys[0], half + 0.22, high - 0.28, across);
  for (const Z of [near + 0.2, far - 0.2]) build.box(0.36, 0.5, 0.06, dark, half + 0.2, high - 0.78, Z);

  const [X, Z] = [HALT_LAMP.along, far + 0.16];
  const pole = new THREE.CylinderGeometry(0.1, 0.14, HALT_LAMP.high + 0.6, 10);
  build.add(pole, dark, X, HALT_LAMP.high / 2 - 0.3, Z);
  build.box(0.5, 0.04, 0.04, dark, X + 0.25, HALT_LAMP.lamp + 0.16, Z);
  const shade = new THREE.ConeGeometry(0.2, 0.16, 14, 1, true);
  build.add(shade, paint('#e9e7de', { side: 2 }), X + 0.5, HALT_LAMP.lamp + 0.06, Z);
  build.add(new THREE.SphereGeometry(0.08, 10, 8), paint('#f4eed8'), X + 0.5, HALT_LAMP.lamp - 0.02, Z);
  const lettering = signTexture('LANGGRUNN', '#efece1', '#1d1c1a', 512, 128, '600 74px Arial,sans-serif');
  const board = standardMaterial({ map: lettering });
  board.userData.isGlass = 1;
  build.box(1.72, 0.44, 0.03, paint('#e6e2d6'), X, HALT_LAMP.sign, Z - 0.16);
  build.add(new THREE.PlaneGeometry(1.68, 0.4), board, X, HALT_LAMP.sign + 0.22, Z - 0.18, 0, Math.PI);
  build.finish();

  const section = [
    [near, high],
    [far, high],
  ];
  layPlatformFloor(section, -1, RAILWAY, middle - half, middle + half);
  build.obstruct(X, Z, 0.18, 0.18);
  raiseFieldShed();
}
