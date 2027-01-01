/**
 * @file Pictures and signs on the walls of the navy museum.
 */
import { canvasTexture } from '../../core/materials.js';

/** A picture with some lines of text, for the signs in the museum. */
export const signPicture = (lines, [width, height], [back, ink] = ['#efe9d8', '#26221c']) =>
  canvasTexture(width, height, (c, w, h) => {
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    c.fillStyle = ink;
    c.textAlign = 'center';
    lines.forEach((line, i) => {
      c.font = `${i ? '' : '700 '}${Math.round((h / (lines.length + 0.6)) * 0.72)}px Georgia,serif`;
      c.fillText(line, w / 2, (h * (i + 1)) / (lines.length + 0.5), w - 20);
    });
  });

/**
 * A painting of a sailing ship at sea. The pictures are made up, like their frames.
 *
 * @param {number} seed - gives each of them its own look
 */
export const seaPicture = (seed) =>
  canvasTexture(384, 256, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, ['#8d9aa0', '#b5a88c', '#7f8f9c'][seed % 3]);
    sky.addColorStop(0.62, '#d6cdb4');
    sky.addColorStop(0.63, '#4f6266');
    sky.addColorStop(1, '#2c3a3c');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    const [x, y] = [w * (0.4 + 0.07 * (seed % 4)), h * 0.66];
    c.fillStyle = '#221c18';
    c.beginPath();
    c.moveTo(x - 72, y - 16);
    c.quadraticCurveTo(x, y - 2, x + 76, y - 20);
    c.lineTo(x + 58, y + 10);
    c.lineTo(x - 60, y + 10);
    c.fill();
    c.strokeStyle = '#3a2f26';
    c.lineWidth = 2;
    for (const [u, high] of [
      [-42, 92],
      [0, 116],
      [40, 100],
    ]) {
      c.beginPath();
      c.moveTo(x + u, y - 8);
      c.lineTo(x + u, y - high);
      c.stroke();
      c.fillStyle = seed % 2 ? '#e3d9c0' : '#cfc2a4';
      for (const [low, wide] of [
        [0.3, 19],
        [0.56, 15],
        [0.78, 10],
      ])
        c.fillRect(x + u - wide, y - high * (low + 0.19), wide * 2, high * 0.17);
    }
    c.strokeStyle = 'rgba(220,225,215,.35)';
    for (let i = 0; i < 26; i++) {
      const [a, b] = [(i * 97 + seed * 31) % w, h * (0.7 + 0.28 * ((i * 37) % 100) * 0.01)];
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(a + 26, b - 2);
      c.stroke();
    }
  });
