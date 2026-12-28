/**
 * @file Pictures and signs in the town hall, drawn for the model.
 */
import { canvasTexture } from '../core/materials.js';
import { hangPicture } from './furniture.js';

/** Pictures that have been drawn, by name. */
const drawnPictures = {};

/**
 * What hangs behind the mayor: a landscape with Borrehaugene, made up for the model.
 */
export function chamberPicture() {
  return (drawnPictures.chamber ??= canvasTexture(384, 512, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.5);
    sky.addColorStop(0, '#8fa9b5');
    sky.addColorStop(1, '#e2d6b4');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#5d7f88';
    c.fillRect(0, h * 0.46, w, h * 0.1);
    for (const [x, y, rx, ry, colour] of [
      [0.2, 0.62, 0.42, 0.13, '#64763f'],
      [0.8, 0.66, 0.5, 0.17, '#56683a'],
      [0.5, 0.95, 0.9, 0.28, '#7f8a48'],
    ]) {
      c.fillStyle = colour;
      c.beginPath();
      c.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, 7);
      c.fill();
    }
    c.fillStyle = '#3d4c2c';
    for (const [x, y, r] of [
      [0.13, 0.45, 0.1],
      [0.24, 0.42, 0.12],
      [0.87, 0.44, 0.13],
    ]) {
      c.fillRect((x - 0.008) * w, y * h, 0.016 * w, 0.16 * h);
      c.beginPath();
      c.arc(x * w, y * h, r * w, 0, 7);
      c.fill();
    }
  }));
}

/**
 * The sign beside a door, with the name of the room as it is written on the drawing.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {string} text - name of the room
 */
export function hangDoorSign(house, X, Z, turn, text) {
  const map = (drawnPictures[text] ??= canvasTexture(512, 96, (c, w, h) => {
    c.fillStyle = '#23262a';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ece7d8';
    c.font = '600 50px Arial,sans-serif';
    c.textAlign = 'center';
    c.fillText(text, w / 2, 65, w - 30);
  }));
  hangPicture(house, X, Z, turn, map, { width: 0.5, height: 0.094, y: 1.62 });
}
