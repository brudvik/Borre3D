/**
 * @file The hipped roof of a simple house: four slopes down to eaves that are equally high all around.
 */

/**
 * Draws the roof, and the boards under its edge.
 *
 * @param {number[]} half - half the length and half the width of the walls, in metres
 * @param {number} low - height of the eaves
 * @param {number} high - height of the ridge
 * @param {(string|Object)} cover - colour of the roof, or colour and surface
 * @param {string} board - colour of the boards
 * @param {function((string|Object), ...number[][]): void} polygon - draws one polygon
 * @param {function(number, number, number): number[]} at - a point: along, across and up
 */
export function drawSimpleHipRoof([l, w], low, high, cover, board, polygon, at) {
  const out = 0.5;
  const [a, b] = [l + out, w + out];
  const edge = low - 0.1;
  // the ridge runs along the longest side, and is a point when the house is square
  const [ridgeA, ridgeB] = [Math.max(0, a - b), Math.max(0, b - a)];
  const top = [at(-ridgeA, -ridgeB, high), at(ridgeA, ridgeB, high)];
  for (const e of [-1, 1]) {
    const long = [at(-a, e * b, edge), at(a, e * b, edge)];
    const short = [at(e * a, -b, edge), at(e * a, b, edge)];
    const end = at(e * ridgeA, e * ridgeB, high);
    if (ridgeA) polygon(cover, ...long, top[1], top[0]);
    else polygon(cover, ...long, end);
    if (ridgeB) polygon(cover, ...short, top[1], top[0]);
    else polygon(cover, ...short, end);
    polygon(board, at(-a, e * b, edge - 0.2), at(a, e * b, edge - 0.2), long[1], long[0]);
    polygon(board, at(e * a, -b, edge - 0.2), at(e * a, b, edge - 0.2), short[1], short[0]);
  }
}
