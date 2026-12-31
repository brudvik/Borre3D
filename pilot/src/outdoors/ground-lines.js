/**
 * @file Lines that are painted on the ground: chalk on the playing fields, and the marking on Raveien from
 * `roadLines` in `data/plots.json`.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, standardMaterial } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';

/**
 * How the road was marked: width of the line, length of a dash and of the gap after it, and the colour. The lengths are
 * measured in the aerial photo of August 1963; the widths are assumed.
 */
const ROAD_MARKS = {
  edge: { width: 0.13, dash: 2, gap: 3.5, colour: 'white' },
  junction: { width: 0.2, dash: 0.75, gap: 0.75, colour: 'white' },
  corner: { width: 0.13, colour: 'white' },
  centre: { width: 0.13, colour: 'yellow' },
};

/** The colours of the lines on the ground. */
const LINE_COLOURS = { chalk: '244,242,234', white: '222,220,210', yellow: '214,164,48' };

/** The materials of the lines, by colour, made when the first line is laid. */
const groundPaints = {};

/**
 * The material of a line, worn thin in places by boots and wheels.
 *
 * @param {string} colour - from LINE_COLOURS
 */
function groundPaint(colour) {
  if (groundPaints[colour]) return groundPaints[colour];
  const random = createRandom(1937);
  const map = canvasTexture(32, 1024, (c, w, h) => {
    c.fillStyle = `rgba(${LINE_COLOURS[colour]},1)`;
    c.fillRect(2, 0, w - 4, h);
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 600; i++) {
      c.fillStyle = `rgba(0,0,0,${0.1 + random() * 0.45})`;
      c.fillRect(random() * w, random() * h, 1 + random() * 7, 1 + random() * 12);
    }
    for (let i = 0; i < 4; i++) {
      c.fillStyle = `rgba(0,0,0,${0.2 + random() * 0.35})`;
      c.fillRect(0, random() * h, w, 15 + random() * 60);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const material = standardMaterial({ map, transparent: true, depthWrite: false, side: 2 });
  Object.assign(material, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  material.userData.noShadow = 1;
  return (groundPaints[colour] = material);
}

/**
 * Lays a short, flat piece of a line on the ground.
 *
 * @param {number[]} place - metres east and north, length, angle, and width
 * @param {string} colour - from LINE_COLOURS
 * @param {number} gone - metres of the line before this piece
 */
function layPiece([x, y, long, angle, width], colour, gone) {
  const build = createBuilder(0, 0, 0, 0, sharedTile(x, y));
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const corner = (along, across) => {
    const [a, b] = [x + cos * along - sin * across, y + sin * along + cos * across];
    return [a, groundHeight(a, b) + 0.05, -b];
  };
  const [half, side] = [long / 2, width / 2];
  const geometry = new THREE.BufferGeometry();
  const [a, b, c, d] = [corner(-half, -side), corner(half, -side), corner(half, side), corner(-half, side)];
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, a, c, d].flat(), 3));
  const [v, w] = [gone / 16, (gone + long) / 16];
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, v, 0, w, 1, w, 0, v, 1, w, 1, v], 2));
  geometry.computeVertexNormals();
  build.add(geometry, groundPaint(colour), 0, 0, 0);
}

/**
 * Draws an unbroken line that follows the ground.
 *
 * @param {number[][]} line - points, metres east and north
 * @param {number} width - of the line
 * @param {string} colour - from LINE_COLOURS
 */
function drawWholeLine(line, width, colour) {
  let gone = 0;
  walkAlong(
    line,
    (x, y, long, angle) => {
      layPiece([x, y, long + 0.02, angle, width], colour, gone);
      gone += long;
    },
    1.25,
  );
}

/**
 * Draws a line of chalk that follows the ground.
 *
 * @param {Array} stroke - the line in metres, and the width
 */
export function drawChalk([line, width]) {
  drawWholeLine(line, width, 'chalk');
}

/**
 * Paints the marking on Raveien.
 */
export function markRoads() {
  for (const [line, name] of DATA.plots.roadLines) {
    const { width, dash, gap, colour } = ROAD_MARKS[name];
    if (!dash) {
      drawWholeLine(line, width, colour);
      continue;
    }
    let done = 0;
    let next = 0;
    for (let i = 1; i < line.length; i++) {
      const [[x0, y0], [x1, y1]] = [line[i - 1], line[i]];
      const long = Math.hypot(x1 - x0, y1 - y0);
      const angle = Math.atan2(y1 - y0, x1 - x0);
      for (; next + dash / 2 < done + long; next += dash + gap) {
        const share = (next + dash / 2 - done) / long;
        const middle = [x0 + (x1 - x0) * share, y0 + (y1 - y0) * share];
        layPiece([...middle, dash, angle, width], colour, next);
      }
      done += long;
    }
  }
}
