/**
 * @file Window glass: some rooms are lit, some are dim, the rest reflect the sky.
 */
import { canvasTexture, linearColour, paint, standardMaterial } from './materials.js';

/** The kinds of window glass, made on first use. */
export let windowMaterials = null;

/** Number of windows made so far. It decides which ones are lit. */
let windowCount = 0;

/**
 * Glass for the next window. Windows are lit in a fixed pattern.
 *
 * @param {boolean} alwaysLit - always a lit window
 */
export function windowMaterial(alwaysLit) {
  if (!windowMaterials) {
    const insideNear = (k) =>
      canvasTexture(64, 96, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#e9b469');
        g.addColorStop(0.45, '#ffdb96');
        g.addColorStop(1, '#c98a48');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(120,66,24,.5)';
        for (const [a, b] of [
          [0, 9 + k * 3],
          [w - 9 - k * 3, 9 + k * 3],
        ])
          c.fillRect(a, 0, b, h);
        c.fillStyle = 'rgba(255,244,214,.5)';
        c.fillRect(0, 0, w, 10 + k * 6);
        if (k) {
          c.fillStyle = 'rgba(70,38,16,.55)';
          c.fillRect(20, h - 26, 7, 26);
          c.beginPath();
          c.arc(24, h - 34, 11, 0, 7);
          c.fill();
        }
      });
    const G = (e, k) => {
      const m = standardMaterial({
        color: linearColour('#4f5a60'),
        roughness: 0.1,
        metalness: 0.4,
        envMapIntensity: e > 1 ? 0.45 : 0.9,
        emissive: linearColour('#ffb765'),
        emissiveIntensity: e,
        emissiveMap: insideNear(k),
      });
      m.userData.isGlass = 1;
      return m;
    };
    const orbitDistance = paint('#5f707a', { roughness: 0.08, metalness: 0.55, envMapIntensity: 1.1 });
    windowMaterials = [
      G(1.7, 1),
      G(1.25, 0),
      orbitDistance,
      G(0.6, 1),
      G(1.7, 0),
      orbitDistance,
      G(1.25, 1),
      G(0.35, 0),
    ];
  }
  return windowMaterials[alwaysLit ? 1 : (windowCount++ * 5 + (windowCount >> 3)) % 8];
}
