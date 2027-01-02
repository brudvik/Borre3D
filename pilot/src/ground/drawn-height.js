/**
 * @file The height of the ground as it is drawn: between the points of the terrain, the triangles are flat.
 */

/**
 * The corners of the terrain triangle below a point, and how much each of them counts there.
 *
 * @param {Object} grid - terrain grid
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @returns {number[][]} column, row and weight of each corner, or nothing outside the grid
 */
export function triangleAt(grid, x, y) {
  const [column, row] = [(x - grid.x0) / grid.d, (grid.y0 - y) / grid.d];
  if (column < 0 || row < 0 || column >= grid.nx - 1 || row >= grid.ny - 1) return [];
  const [i, j] = [Math.floor(column), Math.floor(row)];
  const [u, v] = [column - i, row - j];
  const shared = [
    [i + 1, j],
    [i, j + 1],
  ];
  if (u + v <= 1)
    return [
      [i, j, 1 - u - v],
      [...shared[0], u],
      [...shared[1], v],
    ];
  return [
    [i + 1, j + 1, u + v - 1],
    [...shared[0], 1 - v],
    [...shared[1], 1 - u],
  ];
}

/**
 * Height in metres of one terrain mesh as it is drawn, or minus infinity outside it.
 *
 * @param {Object} layer - from GROUND_LAYERS
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function drawnHeight({ grid, lowerBy }, x, y) {
  const corners = triangleAt(grid, x, y);
  if (!corners.length) return -Infinity;
  return corners.reduce(
    (sum, [i, j, weight]) =>
      sum + weight * (grid.H[j * grid.nx + i] / 100 - lowerBy(grid.x0 + i * grid.d, grid.y0 - j * grid.d)),
    0,
  );
}
