/**
 * @file Washing on the line. All the cloth is one mesh, and it moves in the wind.
 */
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { addMesh, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { patchMaterial } from '../shading/patch-material.js';

/** Colours of sheets, shirts and work clothes. */
const COLOURS = ['#f2f0ea', '#f2f0ea', '#e6e8ec', '#c9d6e2', '#e7d3cf', '#5a6d86', '#8f4a45', '#d9cfa9'];

/** Corners of all the pieces. */
const clothCorners = [];

/** Place on the piece for each corner. */
const clothUvs = [];

/** Colour of each corner. */
const clothColours = [];

/**
 * Hangs one piece of cloth, in small squares so that it can bend.
 *
 * @param {function(number, number): number[]} corner - gives the place from along and down in metres
 * @param {number} from - where on the line it starts
 * @param {number} width - width in metres
 * @param {number} height - height in metres
 * @param {string} colour - CSS colour
 */
function hangPiece(corner, from, width, height, colour) {
  const { r, g, b } = linearColour(colour);
  const [N, M] = [6, 6];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++)
      for (const [u, v] of [
        [i, j],
        [i, j + 1],
        [i + 1, j + 1],
        [i, j],
        [i + 1, j + 1],
        [i + 1, j],
      ]) {
        clothCorners.push(...corner(from + (u / N) * width, (v / M) * height));
        clothUvs.push(u / N, 1 - v / M);
        clothColours.push(r, g, b);
      }
}

/**
 * Sets up two posts with three lines, and hangs the washing.
 *
 * @param {Object} build - from createBuilder, placed in the middle
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction in radians
 * @param {function(): number} random - random numbers
 */
export function hangWashing(build, x, y, angle, random) {
  const wood = paint('#7d7365');
  const line = paint('#c9c6bc');
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const base = groundHeight(x, y);
  for (const end of [-3, 3]) {
    build.box(0.1, 2.3, 0.1, wood, end, -0.2, 0);
    build.box(0.08, 0.08, 1.5, wood, end, 1.98, 0);
    obstacles.push([x + cos * end, y + sin * end, angle, 0.3, 0.3]);
  }
  for (const across of [-0.62, 0, 0.62]) {
    build.box(6, 0.012, 0.012, line, 0, 2.03, across);
    if (random() < 0.3) continue;
    const corner = (along, down) => [
      x + cos * along + sin * across,
      base + 2.03 - down,
      -(y + sin * along - cos * across),
    ];
    for (let at = -2.7 + random() * 0.6; at < 2.4;) {
      const isSheet = random() < 0.35;
      const width = Math.min(2.75 - at, isSheet ? 1.5 : 0.45 + random() * 0.35);
      const colour = isSheet ? COLOURS[0] : COLOURS[Math.floor(random() * COLOURS.length)];
      hangPiece(corner, at, width, isSheet ? 1.35 : 0.6 + random() * 0.45, colour);
      at += width + 0.08 + random() * 0.25;
    }
  }
}

/**
 * Makes one mesh of all the washing.
 */
export function flushWashing() {
  if (!clothCorners.length) return;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(clothCorners, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(clothUvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(clothColours, 3));
  geometry.computeVertexNormals();
  const cloth = standardMaterial({ vertexColors: true, side: THREE.DoubleSide });
  patchMaterial(cloth, {
    translucent: 1,
    vertexBody: `
  // the wind takes most at the bottom
  float loose = (1. - uv.y) * (1. - uv.y);
  float gust = .6 + .4 * sin(uTime * .5 + position.x * .05);
  transformed.x += (.20 + .13 * sin(uTime * 2.3 + position.x * 2.1 + position.z * 1.7)) * loose * gust;
  transformed.z += (.10 + .10 * sin(uTime * 2.9 + position.x * 3.3)) * loose * gust;
`,
  });
  // thin cloth gets stripes from its own shadow
  addMesh(geometry, cloth, true, false);
}
