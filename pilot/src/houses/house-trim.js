/**
 * @file The boards that frame an ordinary house: at the corners, under the upper floor and in the gables.
 */
import { heightAt } from './wall-geometry.js';

/**
 * Corner boards, cornice bands and the decorated gables of old houses.
 *
 * @param {Object} house - measurements and materials of the house
 */
export function addTrim(house) {
  const { build, name, length, width, halfWidth, eaves, ridge, slope, plinth, overhang } = house,
    { isOutbuilding, isOld, isHipped, hash, trim } = house;
  const isBoarded = !house.cut && !house.isMasonry;
  if (isBoarded && ((!isOutbuilding && (isOld || hash % 2)) || /laave|n_g_/.test(name)))
    for (const e of [-1, 1])
      for (const f of [-1, 1]) {
        build.box(
          0.16,
          heightAt(house, f * halfWidth) - plinth,
          0.05,
          trim,
          e * (length / 2 - 0.05),
          plinth,
          f * (halfWidth + 0.02),
        );
        build.box(
          0.05,
          isHipped ? eaves - plinth : heightAt(house, f * (halfWidth - 0.1)) - plinth,
          0.16,
          trim,
          e * (length / 2 + 0.02),
          plinth,
          f * (halfWidth - 0.05),
        );
      }
  if (isOld && eaves > 4.2 && !isHipped && !house.isMasonry) {
    for (const e of [-1, 1]) {
      build.box(length, 0.16, 0.05, trim, 0, 3.05, e * (halfWidth + 0.02));
      build.box(0.05, 0.16, width, trim, e * (length / 2 + 0.02), 3.05, 0);
    }
  }
  if (
    isOld &&
    !isHipped &&
    !house.isLean &&
    !house.halfHip &&
    !house.knee &&
    !house.hasPlainGables &&
    ridge - eaves > 2.3 &&
    !/stor|langhus|hjorne/.test(name)
  )
    for (const e of [-1, 1]) {
      const X = e * (length / 2 + overhang - 0.04),
        Y = ridge - 1;
      build.box(0.06, 0.1, (2 / slope) * 0.98, trim, X, Y, 0);
      build.box(0.06, 1, 0.1, trim, X, Y, 0);
      for (const f of [-1, 1]) build.box(0.05, 0.08, 1.05, trim, X, Y + 0.32, f * 0.42, f * 0.62);
    }
}
