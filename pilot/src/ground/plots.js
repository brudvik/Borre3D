/**
 * @file Gardens and fields around Kirkebakken, from `data/plots.json`: where the grass is mown, where the ground is dug
 * or sown and which way the rows go, and the paths and yards between them.
 */
import { NEAR_DEPTH, NEAR_WIDTH, NEAR_X, NEAR_Y } from '../core/terrain.js';

/** How far a road mask reaches on both sides of the edge of a road, in metres. */
const MASK_REACH = 1.5;

/** Blue in the mask of a garden path: no strip of grass in the middle, and no wheel tracks. */
const PATH_BLUE = 76;

/**
 * Draws outlines into a picture of the village.
 *
 * @param {CanvasRenderingContext2D} draw - has one unit for each metre
 * @param {number[][]} outline - corners in metres
 * @param {string} colour - of the inside
 * @param {number} [edge] - metres to draw outside the outline
 */
function fillOutline(draw, outline, colour, edge = 0) {
  draw.fillStyle = draw.strokeStyle = colour;
  draw.beginPath();
  for (const [x, y] of outline) draw.lineTo(x - NEAR_X, NEAR_Y - y);
  draw.closePath();
  draw.fill();
  draw.lineWidth = edge * 2;
  if (edge) draw.stroke();
}

/** Metres outside the outline of worn ground, and how bare it is there, from the outermost and in. */
const WORN_EDGES = [
  [1.6, 40],
  [1.1, 80],
  [0.6, 120],
  [0, 170],
];

/**
 * The direction of the rows as one number: 4 to 123, and 128 more in a field than in a kitchen garden.
 *
 * @param {number} angle - radians counter-clockwise from east
 * @param {boolean} isField - whether it is a field
 */
function directionByte(angle, isField) {
  const turn = ((angle % Math.PI) + Math.PI) % Math.PI;
  return (isField ? 128 : 0) + 4 + Math.round((turn / Math.PI) * 119);
}

/**
 * Puts the gardens and fields into the picture of the soft shadows. Red is the shadow, green is mown grass or the crop,
 * blue is dug or worn ground, and the last channel is the direction of the rows, which is 0 where the ground is worn.
 *
 * @param {HTMLCanvasElement} shadows - covers the village
 * @returns {THREE.DataTexture} for the ground and the grass
 */
export function bakePlots(shadows) {
  const { width, height } = shadows;
  const layer = (paint) => {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [width, height];
    const draw = canvas.getContext('2d', { willReadFrequently: true });
    draw.fillStyle = '#000';
    draw.fillRect(0, 0, width, height);
    draw.scale(width / NEAR_WIDTH, height / NEAR_DEPTH);
    paint(draw);
    return draw.getImageData(0, 0, width, height).data;
  };
  const { lawns, fields, beds, worn } = DATA.plots;
  const kinds = layer((draw) => {
    for (const outline of lawns) fillOutline(draw, outline, 'rgb(0,255,0)');
    draw.lineJoin = 'round';
    for (const [edge, bare] of WORN_EDGES)
      for (const outline of worn) fillOutline(draw, outline, `rgb(0,255,${bare})`, edge);
    for (const [outline, , crop] of fields)
      fillOutline(draw, outline, `rgb(0,${Math.round(crop * 255)},255)`);
    for (const [outline] of beds) fillOutline(draw, outline, 'rgb(0,0,255)');
  });
  const directions = layer((draw) => {
    for (const [list, isField] of [
      [fields, true],
      [beds, false],
    ])
      for (const [outline, angle] of list)
        fillOutline(draw, outline, `rgb(${directionByte(angle, isField)},0,0)`, 1);
  });
  const shade = shadows.getContext('2d').getImageData(0, 0, width, height).data;
  const pixels = new Uint8Array(width * height * 4);
  // a texture from numbers has its first row in the south
  for (let row = 0; row < height; row++)
    for (let column = 0; column < width; column++) {
      const from = (row * width + column) * 4;
      const to = ((height - 1 - row) * width + column) * 4;
      pixels[to] = shade[from];
      pixels[to + 1] = kinds[from + 1];
      pixels[to + 2] = kinds[from + 2];
      pixels[to + 3] = directions[from];
    }
  const texture = new THREE.DataTexture(pixels, width, height, THREE.RGBAFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Metres from a point to a line between two others.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number[]} a - one end
 * @param {number[]} b - the other end
 */
function toLine(x, y, [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const share = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - dx * share, y - ay - dy * share);
}

/**
 * How far a point is inside a yard, in metres. It is below zero outside.
 *
 * @param {number[][]} outline - corners in metres
 * @param {number} x - metres east
 * @param {number} y - metres north
 */
function insideYard(outline, x, y) {
  let [isIn, away] = [false, Infinity];
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    away = Math.min(away, toLine(x, y, a, b));
    if (a[1] > y != b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) isIn = !isIn;
  });
  return isIn ? away : -away;
}

/**
 * Adds the garden paths and the yards to the road mask of the village.
 *
 * @param {HTMLImageElement} mask - the mask as it was loaded
 * @returns {HTMLCanvasElement} the mask with the paths
 */
export function layGardenPaths(mask) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [mask.width, mask.height];
  const draw = canvas.getContext('2d', { willReadFrequently: true });
  draw.drawImage(mask, 0, 0);
  const scale = mask.width / NEAR_WIDTH;
  const lay = (corners, reach, inside) => {
    const [xs, ys] = [0, 1].map((i) => corners.map((corner) => corner[i]));
    const left = Math.floor((Math.min(...xs) - reach - NEAR_X) * scale);
    const top = Math.floor((NEAR_Y - Math.max(...ys) - reach) * scale);
    const wide = Math.ceil((Math.max(...xs) - Math.min(...xs) + reach * 2) * scale) + 1;
    const deep = Math.ceil((Math.max(...ys) - Math.min(...ys) + reach * 2) * scale) + 1;
    const part = draw.getImageData(left, top, wide, deep);
    for (let row = 0; row < deep; row++)
      for (let column = 0; column < wide; column++) {
        const at = (row * wide + column) * 4;
        const depth = inside(NEAR_X + (left + column + 0.5) / scale, NEAR_Y - (top + row + 0.5) / scale);
        const value = Math.round(255 * Math.min(1, 0.5 + depth / (MASK_REACH * 2)));
        if (value <= part.data[at] || part.data[at + 1] > 127) continue;
        part.data[at] = value;
        if (value > 100) part.data[at + 2] = Math.max(part.data[at + 2], PATH_BLUE);
      }
    draw.putImageData(part, left, top);
  };
  // the concrete is a little wider than the ground it lies on, so that no grass grows through it
  const slabs = DATA.plots.slabs.map(([line, width]) => [line, width - 0.3]);
  for (const [line, width] of [...DATA.plots.paths, ...slabs])
    lay(line, width / 2 + MASK_REACH, (x, y) => {
      const away = line.slice(1).map((b, i) => toLine(x, y, line[i], b));
      return width / 2 - Math.min(...away);
    });
  for (const outline of DATA.plots.yards) lay(outline, MASK_REACH, (x, y) => insideYard(outline, x, y));
  return canvas;
}
