/**
 * @file A plain, assumed set of windows for walls that no photo shows.
 */
import { WINDOW_SIZES, heightAt } from './wall-geometry.js';

/**
 * Does a window fit under the roof at this point?
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number} across - distance from the middle of the house in metres
 * @param {number} Y - height above the foundation
 * @param {number} w - width in metres
 */
function fits(house, across, Y, w) {
  return heightAt(house, (house.isLean ? -1 : 1) * (Math.abs(across) + w / 2 + 0.25)) > Y + 0.1;
}

/**
 * Picks plain windows and doors for a wall without a photo.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} face - 'l' for the long wall, 'g' for the gable
 * @param {number} side - side of the house, -1 or 1
 */
export function assumedFeatures(house, face, side) {
  const { length, width, eaves, ridge, name, isOutbuilding, isOld, isHipped, hash, photoSide, plinth } =
    house;
  const r = [],
    M_ = face == 'l' ? length : width,
    k = isOld ? 'T' : 'F',
    W = WINDOW_SIZES[k][0],
    H = WINDOW_SIZES[k][1];
  if (isOutbuilding) {
    if (face == 'l') {
      // nobody walks into what is lower than this
      if (!/anneks/.test(name) && eaves - plinth > 1.35) r.push(['D', 0.3, plinth]);
      if (length > 4.5 && eaves > 1.95) r.push(['k', 0.72, 1.25]);
      if (length > 9) r.push(['L', 0.52, plinth, 2.2, Math.min(2.4, eaves - 0.4)]);
      if (length > 20)
        for (const u of [0.1, 0.2, 0.4, 0.62, 0.82, 0.9]) r.push(['k', u, eaves - 1.2, 0.6, 0.6]);
    } else if (ridge > 4.4) r.push(['X', 0.5, Math.min(eaves, ridge - 1.5), 0.6, 0.7, '#e9e6db']);
    return r;
  }
  const y0 = isOld ? 1 : plinth + 0.75,
    storeys = eaves > 4.9 ? [y0, isOld ? 3.75 : 3.6] : [y0],
    N = Math.max(2, Math.round(M_ / (isOld ? 3.1 : 3.4)));
  if (face == 'l')
    for (const Y of storeys)
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N;
        if (Y + H > eaves - 0.12) continue;
        if (Y == y0 && side == (length > width ? -photoSide : photoSide) && i == N >> 1)
          r.push(isOld ? ['B', u, plinth] : ['D', u, plinth]);
        else if (!isOld && i == 0 && Y == y0) r.push(['G', u, Y]);
        else r.push([k, u, Y]);
      }
  else {
    for (const Y of storeys)
      for (const u of [0.27, 0.73]) if (fits(house, (u - 0.5) * width, Y + H, W)) r.push([k, u, Y]);
    const Y = isHipped ? 99 : Math.max(3.55, eaves < 3.2 ? 3.2 : eaves < 4.9 ? 3.5 : eaves + 0.1);
    if (fits(house, 0, Y + H, W)) {
      if (fits(house, 1.2, Y + H, W) && hash % 2)
        r.push([k, 0.5 - 1.2 / width, Y], [k, 0.5 + 1.2 / width, Y]);
      else r.push([k, 0.5, Y]);
    }
    if (!isOld) for (const u of [0.3, 0.7]) r.push(['K', u, -0.02, 0.7, 0.34]);
  }
  return r;
}
