/**
 * @file What dry hay looks like up close: straws in all directions, drawn on a canvas that repeats.
 */
import { indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';

/** The picture of the straws, drawn when it is first needed. */
let strawPicture = null;

/** The material in each house. */
const hayMaterials = new Map();

/**
 * Draws the straws: dark ones below, and pale ones on top.
 *
 * @param {CanvasRenderingContext2D} context - of the canvas
 * @param {number} width - of the canvas
 * @param {number} height - of the canvas
 */
function drawStraws(context, width, height) {
  context.fillStyle = '#6e6340';
  context.fillRect(0, 0, width, height);
  const tones = ['#5a5033', '#7d7149', '#93855a', '#a89a6c', '#8b8453', '#bcae80'];
  let seed = 7;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const count = 5200;
  for (let i = 0; i < count; i++) {
    const [x, y, long] = [chance() * width, chance() * height, 14 + chance() * 46];
    const turn = chance() * Math.PI;
    const [dx, dy] = [Math.cos(turn) * long, Math.sin(turn) * long];
    context.strokeStyle = tones[Math.min(5, Math.floor((i / count) * 4 + chance() * 2.4))];
    context.lineWidth = 0.7 + chance() * 1.3;
    // straws that cross an edge go on at the other side
    for (const u of [0, -width, width])
      for (const v of [0, -height, height]) {
        if (Math.min(x, x + dx) + u > width || Math.max(x, x + dx) + u < 0) continue;
        if (Math.min(y, y + dy) + v > height || Math.max(y, y + dy) + v < 0) continue;
        context.beginPath();
        context.moveTo(x + u, y + v);
        context.quadraticCurveTo(x + u + dx * 0.5 + 3, y + v + dy * 0.5 - 3, x + u + dx, y + v + dy);
        context.stroke();
      }
  }
}

/**
 * Hay in a house. The picture covers one unit of the texture coordinates.
 *
 * @param {string} name - name of the house, which its lamps share
 */
export function hayMaterial(name) {
  if (!strawPicture) {
    strawPicture = canvasTexture(512, 512, drawStraws);
    strawPicture.wrapS = strawPicture.wrapT = THREE.RepeatWrapping;
  }
  if (!hayMaterials.has(name)) hayMaterials.set(name, indoorPicture(name, strawPicture));
  return hayMaterials.get(name);
}
