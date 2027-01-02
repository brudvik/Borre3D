/**
 * @file The round road sign with a red ring and a white middle, as it looked in the 1960s.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';

/**
 * The face of the sign.
 *
 * @param {string[]} lines - what it says, or nothing
 * @param {number} size - of the letters, where 256 is the whole sign
 */
function roundSignFace(lines, size) {
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#b32a26';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#efece2';
    c.beginPath();
    c.arc(128, 128, 96, 0, 7);
    c.fill();
    c.fillStyle = '#1d1d1d';
    c.font = `700 ${size}px Arial,sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    lines.forEach((line, i) => c.fillText(line, 128, 132 + (i - (lines.length - 1) / 2) * size * 1.08, 170));
  });
  return standardMaterial({ map, roughness: 0.5 });
}

/**
 * Hangs up a round sign.
 *
 * @param {Object} build - builder of the place
 * @param {string[]} lines - what it says, or nothing
 * @param {number} size - of the letters, where 256 is the whole sign
 * @param {number[]} at - the middle of the sign: along, up and across
 * @param {number} turn - which way it faces, in radians from across
 */
export function hangRoundSign(build, lines, size, [X, Y, Z], turn) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const face = new THREE.CircleGeometry(0.36, 28);
  build.add(face, roundSignFace(lines, size), X + sin * 0.02, Y, Z + cos * 0.02, 0, turn);
  const back = new THREE.CylinderGeometry(0.37, 0.37, 0.03, 28).rotateX(Math.PI / 2);
  build.add(back, paint('#6d6e6a'), X, Y, Z, 0, turn);
}
