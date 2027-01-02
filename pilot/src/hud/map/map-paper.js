/**
 * @file Paints the paper of the map: the ground seen from straight above, and the water. It is made of the same
 * pictures and heights as the ground in the model, so the map always shows the same day.
 */
import { SCENE } from '../../core/helpers.js';
import { isMobile } from '../../core/stage.js';
import { EAST, HILL_COUNTRY, NORTH_COAST, groundHeight } from '../../core/terrain.js';
import { SEA_LEVEL } from '../../ferry/berths.js';
import { GROUND_LAYERS } from '../../ground/ground-layers.js';

/** Colour of all water on the map. */
const WATER = [86, 122, 143];

/** Metres between the points where the map asks for the height. */
const WATER_STEP = 10;

/** How many pictures are unpacked side by side. */
const AT_ONCE = 8;

/** Metres across one dot of the paper on this side of the fjord. */
const HOME_DOT = isMobile ? 7 : 4.5;

/**
 * The papers: this side of the fjord, Moss, the hills around Solhøiden, the coast with Karljohansvern and the islands,
 * and the land around Nykirke and Kopstad. Measures are in metres east and north.
 */
const PAPERS = [
  { west: -2820, north: 4760, east: EAST.shore.x0, south: -4300, dot: HOME_DOT },
  {
    west: EAST.shore.x0,
    north: EAST.shore.y0,
    east: EAST.shore.x0 + (EAST.shore.nx - 1) * EAST.shore.d,
    south: EAST.shore.y0 - (EAST.shore.ny - 1) * EAST.shore.d,
    dot: HOME_DOT * 2,
  },
  {
    west: HILL_COUNTRY.x0,
    north: HILL_COUNTRY.y0,
    east: HILL_COUNTRY.x0 + (HILL_COUNTRY.nx - 1) * HILL_COUNTRY.d,
    south: 3900,
    dot: HOME_DOT * 1.5,
  },
  {
    west: HILL_COUNTRY.x0 + (HILL_COUNTRY.nx - 1) * HILL_COUNTRY.d,
    north: NORTH_COAST.y0,
    east: NORTH_COAST.x0 + (NORTH_COAST.nx - 1) * NORTH_COAST.d,
    south: 4000,
    dot: HOME_DOT * 1.5,
  },
  { west: -6200, north: 7600, east: -2800, south: 2000, dot: HOME_DOT * 1.5 },
];

/** North of this, the map shows the hills around Solhøiden and the coast, in metres. */
const HILLS_FROM = 4600;

/**
 * Loads a picture.
 *
 * @param {string} address - from DATA.images
 * @returns {Promise<HTMLImageElement>}
 */
async function loadPicture(address) {
  const picture = new Image();
  picture.src = address;
  await picture.decode();
  return picture;
}

/**
 * Makes an empty picture to paint on.
 *
 * @param {number} width - in dots
 * @param {number} height - in dots
 * @returns {CanvasRenderingContext2D}
 */
function emptyPicture(width, height) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.ceil(width), Math.ceil(height)];
  return canvas.getContext('2d');
}

/**
 * Finds the sea by asking for the height of the ground.
 *
 * @param {Object} paper - from PAPERS
 * @returns {HTMLCanvasElement} one dot for each WATER_STEP metres, clear where there is land
 */
function paintSea({ west, north, east, south }) {
  const [wide, high] = [Math.ceil((east - west) / WATER_STEP), Math.ceil((north - south) / WATER_STEP)];
  const brush = emptyPicture(wide, high);
  const dots = brush.createImageData(wide, high);
  for (let row = 0; row < high; row++)
    for (let column = 0; column < wide; column++) {
      const depth =
        SEA_LEVEL - groundHeight(west + (column + 0.5) * WATER_STEP, north - (row + 0.5) * WATER_STEP);
      dots.data.set([...WATER, 255 * Math.max(0, Math.min(1, depth + 0.5))], (row * wide + column) * 4);
    }
  brush.putImageData(dots, 0, 0);
  return brush.canvas;
}

/**
 * Paints a paper: the coarsest ground first, and the finest on top.
 *
 * @param {Object} paper - from PAPERS. Gets `picture` when it is done
 */
async function paintPaper(paper) {
  const { west, north, east, south, dot } = paper;
  const brush = emptyPicture((east - west) / dot, (north - south) / dot);
  const isHere = ({ grid: { x0, y0, nx, ny, d } }) =>
    x0 < east && x0 + (nx - 1) * d > west && y0 > south && y0 - (ny - 1) * d < north;
  const layers = GROUND_LAYERS.filter(isHere).reverse();
  // a few at a time, for all of them unpacked at once is more than a phone has room for
  for (let first = 0; first < layers.length; first += AT_ONCE) {
    const some = layers.slice(first, first + AT_ONCE);
    const pictures = await Promise.all(some.map(({ name }) => loadPicture(DATA.images[`ground-${name}`])));
    for (const [i, { grid }] of some.entries()) {
      const [wide, deep] = [(grid.nx - 1) * grid.d, (grid.ny - 1) * grid.d];
      const corner = [(grid.x0 - west) / dot, (north - grid.y0) / dot];
      brush.drawImage(pictures[i], ...corner, wide / dot, deep / dot);
    }
  }
  // paler than the ground itself, so that houses and names stand out
  brush.fillStyle = '#e9e4cf55';
  brush.fillRect(0, 0, brush.canvas.width, brush.canvas.height);
  brush.drawImage(paintSea(paper), 0, 0, brush.canvas.width, brush.canvas.height);
  brush.fillStyle = `rgb(${WATER})`;
  for (const outline of [SCENE.water.lake, ...SCENE.ponds.map((pond) => pond.outline)]) {
    brush.beginPath();
    for (const [x, y] of outline) brush.lineTo((x - west) / dot, (north - y) / dot);
    brush.fill();
  }
  paper.picture = brush.canvas;
}

/**
 * The paper for a point. It is painted when it is first asked for.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {function(): void} done - called when a new paper is ready
 * @returns {Object} from PAPERS, with `picture` when it is ready
 */
export function paperAt(x, y, done) {
  const isFarWest = x < PAPERS[4].east && y > PAPERS[4].south + 300;
  const north = isFarWest ? 4 : x > PAPERS[3].west ? 3 : 2;
  const paper = PAPERS[x > PAPERS[0].east ? 1 : isFarWest || y > HILLS_FROM ? north : 0];
  paper.painting ??= paintPaper(paper).then(done, (error) => console.error(error));
  return paper;
}
