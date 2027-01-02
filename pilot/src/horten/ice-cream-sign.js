/**
 * @file The figure outside the tobacconist by the cinema: a painted boy with a sign for ice cream, and a pail for the
 * papers. Both are in a postcard of the fountain from about 1964; the colours and the word on the sign are assumed.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';

/** The painted boy, cut out of a board. */
const iceCreamBoy = () =>
  standardMaterial({
    ...{ roughness: 0.5, alphaTest: 0.5, side: 2 },
    map: canvasTexture(192, 320, (c) => {
      const blob = (colour, x, y, rx, ry, turn = 0) => {
        c.fillStyle = colour;
        c.beginPath();
        c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
        c.fill();
      };
      // shoes, legs and shirt
      for (const x of [74, 118]) {
        blob('#2b2422', x, 306, 22, 12);
        c.fillStyle = '#2f4d78';
        c.fillRect(x - 13, 222, 26, 80);
      }
      blob('#ece7da', 96, 190, 50, 62);
      // face with cheeks, eyes and a smile, below a white cap
      blob('#ecc3a0', 96, 84, 46, 44);
      blob('#e39a86', 68, 96, 10, 7);
      blob('#e39a86', 124, 96, 10, 7);
      for (const x of [80, 112]) blob('#2b2422', x, 80, 4.5, 7);
      c.strokeStyle = '#8e2b26';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(96, 92, 21, 0.35, Math.PI - 0.35);
      c.stroke();
      blob('#f2eee3', 96, 36, 54, 24);
      c.fillStyle = '#c2363a';
      c.fillRect(46, 46, 100, 11);
      // the sign that he holds
      c.fillStyle = '#c2363a';
      c.fillRect(22, 158, 148, 74);
      c.fillStyle = '#f2eee3';
      c.fillRect(28, 164, 136, 62);
      c.fillStyle = '#23508a';
      c.textAlign = 'center';
      c.font = 'italic 800 54px Arial,sans-serif';
      c.fillText('IS', 96, 214);
      blob('#ecc3a0', 24, 196, 13, 15);
      blob('#ecc3a0', 168, 196, 13, 15);
    }),
  });

/**
 * Stands the boy and the pail on the pavement before a wall.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} at - metres from the left corner
 */
export function standIceCreamBoy({ house, point, pavement, turn }, at) {
  const { build } = house;
  const low = pavement(at) - 0.03;
  const [X, , Z] = point(at, 0, 0.75);
  build.add(new THREE.PlaneGeometry(0.66, 1.1), iceCreamBoy(), X, low + 0.55, Z, 0, turn + 0.25);
  const [footX, , footZ] = point(at, 0, 0.62);
  build.box(0.4, 0.04, 0.3, paint('#5b4632'), footX, low, footZ, 0, turn + 0.25);
  const [pailX, , pailZ] = point(at - 0.55, 0, 0.72);
  const zinc = paint('#d8d6cd', { roughness: 0.45, side: 2 });
  build.add(new THREE.CylinderGeometry(0.15, 0.115, 0.3, 16, 1, true), zinc, pailX, low + 0.15, pailZ);
  build.add(new THREE.CircleGeometry(0.135, 16), paint('#8c8a80'), pailX, low + 0.2, pailZ, -Math.PI / 2);
  build.add(new THREE.TorusGeometry(0.15, 0.008, 5, 16, Math.PI), zinc, pailX, low + 0.3, pailZ, 0, turn);
}
