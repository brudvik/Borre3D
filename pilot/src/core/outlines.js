/**
 * @file Outlines and lines on the ground that are moved sideways, such as the deck along the edge of a quay.
 */

/** A corner is never moved farther than this many times the distance, however sharp it is. */
const LONGEST_MITRE = 2.5;

/**
 * Moves every stretch of a line to its right, and lets the stretches meet again in the corners.
 *
 * @param {number[][]} line - points in metres
 * @param {number|number[]} by - metres to the right, or one number for each stretch
 * @param {boolean} [isClosed] - the last point is joined to the first
 * @returns {number[][]} as many points as the line has
 */
export function moveLine(line, by, isClosed = false) {
  const count = line.length;
  const stretches = Array.from({ length: isClosed ? count : count - 1 }, (_, i) => {
    const [[x, y], [nextX, nextY]] = [line[i], line[(i + 1) % count]];
    const long = Math.hypot(nextX - x, nextY - y);
    return { right: [(nextY - y) / long, -(nextX - x) / long], far: Array.isArray(by) ? by[i] : by };
  });
  return line.map(([x, y], i) => {
    const before = stretches[isClosed ? (i + count - 1) % count : Math.max(0, i - 1)];
    const after = stretches[Math.min(i, stretches.length - 1)];
    const [[a, b], [c, d]] = [before.right, after.right];
    const turn = a * d - b * c;
    if (Math.abs(turn) < 0.02) return [x + c * after.far, y + d * after.far];
    const move = [(before.far * d - after.far * b) / turn, (after.far * a - before.far * c) / turn];
    const longest = LONGEST_MITRE * Math.max(Math.abs(before.far), Math.abs(after.far));
    const share = Math.min(1, longest / Math.max(Math.hypot(...move), 1e-6));
    return [x + move[0] * share, y + move[1] * share];
  });
}

/**
 * The same outline counter-clockwise. The side between the first two corners stays the first one.
 *
 * @param {number[][]} outline - corners in metres
 */
export function counterClockwise(outline) {
  const area = outline.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = outline[(i + 1) % outline.length];
    return sum + x * nextY - nextX * y;
  }, 0);
  return area > 0 ? outline : [outline[1], outline[0], ...outline.slice(2).reverse()];
}

/**
 * An outline that is larger on every side, or smaller with a number below zero. It is given counter-clockwise.
 *
 * @param {number[][]} outline - corners in metres
 * @param {number|number[]} by - metres, or one number for each side
 */
export function growOutline(outline, by) {
  return moveLine(counterClockwise(outline), by, true);
}
