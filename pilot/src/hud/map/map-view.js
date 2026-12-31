/**
 * @file Draws the map: the paper, the houses, the names, and an arrow for the visitor.
 */
import { SCENE, byId } from '../../core/helpers.js';
import { camera } from '../../core/stage.js';
import { HOUSES } from '../../visitor/collision.js';
import { COMPASS_PLACES } from '../compass.js';
import { paperAt } from './map-paper.js';

/** The map on the screen. */
const mapCanvas = byId('map-view');

/** What the map is drawn with. */
const mapBrush = mapCanvas.getContext('2d');

/** Metres across one dot of the screen, from the nearest view to the farthest. */
const SCALES = [0.5, 1, 2, 4, 8, 16];

/** Houses are drawn when a dot is no more than this many metres. */
const HOUSES_SEEN = 5;

/** Lengths the scale bar can have, in metres. */
const BARS = [20, 50, 100, 200, 500, 1000, 2000];

/** What the map shows: the middle in metres, which scale, and whether it follows the visitor. */
const mapped = { x: 0, y: 0, scale: 2, isFollowing: true };

/** What was drawn last. The map is drawn again only when this changes. */
let lastMapKey = '';

/** Where the visitor's eyes are, and the compass direction in radians. */
function eyesOnMap() {
  const ahead = camera.getWorldDirection(new THREE.Vector3());
  return { x: camera.position.x, y: -camera.position.z, turn: Math.atan2(ahead.x, -ahead.z) };
}

/**
 * The place in the world at a point on the map.
 *
 * @param {number} px - dots from the left edge of the map
 * @param {number} py - dots from its upper edge
 * @returns {number[]} metres east and north
 */
export function placeOnMap(px, py) {
  const metres = SCALES[mapped.scale];
  const { clientWidth, clientHeight } = mapCanvas;
  return [mapped.x + (px - clientWidth / 2) * metres, mapped.y - (py - clientHeight / 2) * metres];
}

/**
 * Moves the map, so that it no longer follows the visitor.
 *
 * @param {number} dx - dots to the right
 * @param {number} dy - dots down
 */
export function dragMap(dx, dy) {
  const metres = SCALES[mapped.scale];
  mapped.isFollowing = false;
  mapped.x -= dx * metres;
  mapped.y += dy * metres;
}

/**
 * Shows less or more of the world, and keeps the place under a point where it is.
 *
 * @param {number} steps - 1 for the next larger area, -1 for the next smaller
 * @param {number[]} [point] - dots from the left and upper edge. The middle when it is left out
 */
export function zoomMap(steps, point) {
  const scale = Math.max(0, Math.min(SCALES.length - 1, mapped.scale + steps));
  const before = point && placeOnMap(...point);
  mapped.scale = scale;
  if (!point || mapped.isFollowing) return;
  const after = placeOnMap(...point);
  mapped.x += before[0] - after[0];
  mapped.y += before[1] - after[1];
}

/** Makes the map follow the visitor again. */
export function followVisitor() {
  mapped.isFollowing = true;
}

/**
 * Draws the outlines of houses.
 *
 * @param {Array[]} boxes - middle, angle, length and width, as in the register
 * @param {string} colour - of the roofs
 * @param {function(number, number): number[]} toDots - from metres to dots
 */
function drawBoxes(boxes, colour, toDots) {
  const metres = SCALES[mapped.scale];
  const { clientWidth, clientHeight } = mapCanvas;
  mapBrush.fillStyle = colour;
  mapBrush.beginPath();
  for (const [x, y, angle, length, width] of boxes) {
    const [px, py] = toDots(x, y);
    if (px < -90 || py < -90 || px > clientWidth + 90 || py > clientHeight + 90) continue;
    const [cos, sin] = [Math.cos(angle) / metres / 2, Math.sin(angle) / metres / 2];
    const corners = [
      [length, width],
      [-length, width],
      [-length, -width],
      [length, -width],
    ].map(([a, b]) => [px + cos * a - sin * b, py - sin * a - cos * b]);
    mapBrush.moveTo(...corners[3]);
    for (const corner of corners) mapBrush.lineTo(...corner);
  }
  mapBrush.fill();
}

/**
 * Writes the names there is room for.
 *
 * @param {function(number, number): number[]} toDots - from metres to dots
 */
function drawNames(toDots) {
  const taken = [];
  mapBrush.font = '600 13px "Segoe UI",system-ui,sans-serif';
  mapBrush.textAlign = 'center';
  mapBrush.lineJoin = 'round';
  mapBrush.lineWidth = 4;
  mapBrush.strokeStyle = '#f6f3eae6';
  mapBrush.fillStyle = '#1d2622';
  for (const [, name, x, y] of COMPASS_PLACES) {
    const [px, py] = toDots(x, y);
    const half = mapBrush.measureText(name).width / 2 + 6;
    const isInWay = taken.some(
      ([tx, ty, other]) => Math.abs(tx - px) < half + other && Math.abs(ty - py) < 20,
    );
    if (isInWay || px < half || px > mapCanvas.clientWidth - half) continue;
    taken.push([px, py, half]);
    mapBrush.strokeText(name, px, py - 7);
    mapBrush.fillText(name, px, py - 7);
    mapBrush.fillRect(px - 2, py - 2, 4, 4);
  }
}

/**
 * Draws a bar that shows how long a distance is.
 */
function drawScaleBar() {
  const metres = SCALES[mapped.scale];
  const length = BARS.findLast((bar) => bar / metres <= 110);
  const [left, floor] = [12, mapCanvas.clientHeight - 12];
  const text = length < 1000 ? `${length} m` : `${length / 1000} km`;
  mapBrush.fillStyle = '#f6f3eae6';
  mapBrush.fillRect(left - 6, floor - 22, length / metres + 12, 28);
  mapBrush.fillStyle = '#1d2622';
  mapBrush.fillRect(left, floor - 2, length / metres, 2);
  mapBrush.textAlign = 'left';
  mapBrush.font = '12px "Segoe UI",system-ui,sans-serif';
  mapBrush.fillText(text, left, floor - 7);
}

/**
 * Draws the arrow that shows where the visitor is, and the way they look.
 *
 * @param {number[]} at - dots from the left and upper edge
 * @param {number} turn - compass direction in radians
 */
function drawVisitor([px, py], turn) {
  mapBrush.save();
  mapBrush.translate(px, py);
  mapBrush.rotate(turn);
  const beam = mapBrush.createRadialGradient(0, 0, 6, 0, 0, 62);
  beam.addColorStop(0, '#ffd23fd9');
  beam.addColorStop(1, '#ffd23f00');
  mapBrush.fillStyle = beam;
  mapBrush.beginPath();
  mapBrush.moveTo(0, 0);
  mapBrush.arc(0, 0, 62, -Math.PI / 2 - 0.54, -Math.PI / 2 + 0.54);
  mapBrush.fill();
  mapBrush.beginPath();
  mapBrush.moveTo(0, -11);
  for (const [x, y] of [
    [8, 9],
    [0, 4.5],
    [-8, 9],
  ])
    mapBrush.lineTo(x, y);
  mapBrush.closePath();
  mapBrush.lineWidth = 3;
  mapBrush.strokeStyle = '#fff';
  mapBrush.stroke();
  mapBrush.fillStyle = '#8f2f2a';
  mapBrush.fill();
  mapBrush.restore();
}

/**
 * Draws the map if it is open and something has changed. Called for every frame.
 */
export function drawMap() {
  const { clientWidth: wide, clientHeight: high } = mapCanvas;
  if (!wide) return;
  const eyes = eyesOnMap();
  if (mapped.isFollowing) [mapped.x, mapped.y] = [eyes.x, eyes.y];
  const metres = SCALES[mapped.scale];
  const paper = paperAt(mapped.x, mapped.y, () => (lastMapKey = ''));
  const inDots = [mapped.x, mapped.y, eyes.x, eyes.y].map((value) => (value / metres).toFixed(1));
  const key = [...inDots, eyes.turn.toFixed(2), metres, wide, high, !!paper.picture].join();
  if (key == lastMapKey) return;
  lastMapKey = key;
  byId('map-here').hidden = mapped.isFollowing;
  const sharp = Math.min(2, devicePixelRatio);
  const size = [Math.round(wide * sharp), Math.round(high * sharp)];
  if (mapCanvas.width != size[0] || mapCanvas.height != size[1]) [mapCanvas.width, mapCanvas.height] = size;
  const toDots = (x, y) => [wide / 2 + (x - mapped.x) / metres, high / 2 - (y - mapped.y) / metres];
  mapBrush.setTransform(sharp, 0, 0, sharp, 0, 0);
  mapBrush.fillStyle = '#567a8f';
  mapBrush.fillRect(0, 0, wide, high);
  if (paper.picture) {
    const { width, height } = paper.picture;
    const grow = paper.dot / metres;
    mapBrush.drawImage(paper.picture, ...toDots(paper.west, paper.north), width * grow, height * grow);
  }
  byId('map-wait').hidden = !!paper.picture;
  if (metres <= HOUSES_SEEN) {
    drawBoxes(SCENE.farHouses, '#6d5148', toDots);
    drawBoxes(
      HOUSES.flatMap((house) => house.boxes),
      '#8f3b30',
      toDots,
    );
  }
  drawNames(toDots);
  drawVisitor(toDots(eyes.x, eyes.y), eyes.turn);
  drawScaleBar();
}
