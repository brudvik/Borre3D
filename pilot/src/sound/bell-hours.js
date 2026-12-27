/**
 * @file Works out when the church bell should strike.
 */

/**
 * The hour the clock has just passed, or null. Moving the clock backwards never strikes.
 *
 * @param {number} before - time of day in hours
 * @param {number} after - time of day in hours, a little or a lot later
 * @returns {?number} number of strokes, 1 to 12
 */
export function strokesBetween(before, after) {
  const passed = (after - before + 24) % 24;
  if (passed == 0 || passed > 12) return null;
  const end = before + passed;
  // a little slack, since the slider moves in steps that are not exact
  const hour = Math.floor(end + 1e-6);
  if (hour <= Math.floor(before + 1e-6)) return null;
  return ((hour + 11) % 12) + 1;
}
