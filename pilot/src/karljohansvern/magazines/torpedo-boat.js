/**
 * @file «Rap», the first torpedo boat of the Navy, from 1873. She was put by the wall of the museum in 1943.
 *
 * The aerial photo shows something long and narrow there, partly below the trees. It is taken to be «Rap». She was
 * 18.2 metres long and 2.4 metres wide, and a photo from 1873 (Commons, public domain) shows her shape.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { boatHull } from '../boat-shapes.js';
import { roofPiece } from '../gothic-walls.js';

/** Her middle, and her direction in degrees, with the bow to the south-west. */
const RAP = { at: [1943.7, 4666.2], turn: 233 };

/** Height of the blocks she stands on. */
const KEEL_BLOCKS = 0.55;

/**
 * Lays the boat on her blocks beside the museum.
 */
export function layTorpedoBoat() {
  const [x, y] = RAP.at;
  const build = createBuilder(x, y, groundHeight(x, y), (RAP.turn * Math.PI) / 180);
  const hullPaint = paint('#6d7476', { side: 2, roughness: 0.75 });
  const deckPaint = paint('#7d7d76', { side: 2, roughness: 0.85 });
  const wood = paint('#6b5a47', { kind: 1 });
  const dark = paint('#2c2b2a', { side: 2, roughness: 0.8 });
  const long = 18.2;
  const { hull, edgeAt } = boatHull({ long, beam: 2.4, depth: 1.45, rise: 0.2, keel: 0.35, blunt: 2 });
  build.add(hull, hullPaint, 0, KEEL_BLOCKS, 0);
  // a curved deck from end to end
  const pieces = 20;
  for (let i = 0; i < pieces; i++)
    for (const e of [-1, 1]) {
      const corner = (k, share) => {
        const u = -1 + (2 * k) / pieces;
        const [half, top] = edgeAt(u);
        const high = KEEL_BLOCKS + top + 0.28 * (1 - share * share) * Math.min(1, half * 1.6);
        return [(u * long) / 2, high, e * half * share];
      };
      for (const [a, b] of [
        [0, 0.55],
        [0.55, 1],
      ])
        roofPiece(build, deckPaint, [corner(i, a), corner(i + 1, a), corner(i + 1, b), corner(i, b)]);
    }
  const deck = KEEL_BLOCKS + 1.65;
  build.add(new THREE.CylinderGeometry(0.23, 0.25, 1.5, 16, 1, true), dark, 1.2, deck + 0.8, 0);
  build.box(2.6, 0.22, 0.95, hullPaint, -1.2, deck, 0);
  build.box(0.8, 0.3, 0.7, hullPaint, 3.6, deck, 0);
  build.box(1.9, 0.2, 0.9, deckPaint, -5.2, deck - 0.02, 0);
  build.add(new THREE.CylinderGeometry(0.28, 0.3, 0.35, 14), hullPaint, 4.9, deck + 0.1, 0);
  // the strip along her side, and the blocks and props below her
  for (let i = 1; i < pieces; i++) {
    const u = -1 + (2 * i) / pieces;
    const [half, top] = edgeAt(u);
    for (const e of [-1, 1])
      build.box(long / pieces + 0.05, 0.07, 0.07, dark, (u * long) / 2, KEEL_BLOCKS + top - 0.1, e * half);
  }
  for (let X = -7; X <= 7; X += 2.8) {
    build.box(0.35, KEEL_BLOCKS + 0.1, 1.3, wood, X, -0.05, 0);
    for (const e of [-1, 1]) build.box(0.12, 1.3, 0.12, wood, X, 0, e * 1.15, -e * 0.22);
  }
  build.obstruct(0, 0, long / 2, 1.2, -1, 2.4);
  build.finish();
}
