/**
 * @file The parts that all animals have: legs with hooves, eyes, nostrils and ears.
 */
import { PART } from './animal-mesh.js';

/** Dark horn of the hooves. */
const HOOF = '#2b2420';

/**
 * Adds the four legs, with their hooves. The rows are `[y, x, ahead, behind, half the width]`.
 *
 * @param {Object} skin - from createSkin
 * @param {Object[]} legs - the hind leg and the front leg: `rows`, `hoof`, the heights of `hip` and `knee`,
 *   the `root` in the body, and the `side` in metres from the middle
 * @param {number} [scale] - size of the joints
 */
export function addFourLegs(skin, legs, scale = 1) {
  legs.forEach(({ side, rows, hip, knee, hoof, root }, front) => {
    for (const [k, z] of [-side, side].entries()) {
      const turned = rows.map(([y, x, ahead, behind, wide]) => {
        const first = Math.min(1, Math.max(0, (hip + 0.14 * scale - y) / (0.3 * scale)));
        const second = Math.min(1, Math.max(0, (knee + 0.05 * scale - y) / (0.1 * scale)));
        // the line runs down, so what is above it is ahead
        return [x, y, ahead, behind, wide, first, second];
      });
      const leg = k * 2 + front;
      const look = { part: PART.leg, leg, side: z, root, mark: (x, y) => 0.3 - y * 0.55 };
      skin.skin(turned, look, 12, 2);
      skin.skin(
        hoof.map(([y, x, ahead, behind, wide]) => [x, y, ahead, behind, wide, 1, 1]),
        { part: PART.leg, leg, side: z, colour: HOOF },
        12,
        1,
      );
    }
  });
}

/**
 * Adds eyes, nostrils and ears on both sides of a head.
 *
 * @param {Object} skin - from createSkin
 * @param {Object} face - `eye`, `nostril` and `ear` with their place and size, and the colour `inner` of the ear
 */
export function addEyesAndEars(skin, { eye, nostril, ear, inner }) {
  const head = { part: PART.head };
  for (const side of [-1, 1]) {
    const across = ([x, y, z]) => [x, y, z * side];
    skin.lump(across(eye.at), eye.size, { ...head, colour: '#0d0a09' });
    skin.lump(across(nostril.at), nostril.size, { ...head, colour: '#1f1614' }, [0, 0, -0.7]);
    const turn = [side * ear.turn[0], side * ear.turn[1], ear.turn[2]];
    skin.lump(across(ear.at), ear.size, { part: PART.ear, leg: side, colour: ear.colour }, turn);
    const [x, y, z] = ear.at;
    const [a, b, c] = ear.size;
    skin.lump(
      across([x + 0.012, y - 0.004, z]),
      [a * 0.75, b * 0.8, c * 0.8],
      { part: PART.ear, leg: side, colour: inner },
      turn,
    );
  }
}
