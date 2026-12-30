/**
 * @file Soft shadows on the ground where houses and trees stand.
 */
import { SCENE } from '../core/helpers.js';
import { canvasTexture } from '../core/materials.js';
import { NEAR_DEPTH, NEAR_WIDTH, NEAR_X, NEAR_Y } from '../core/terrain.js';
import { bakePlots } from './plots.js';
import { sharedUniforms } from '../shading/uniforms.js';

/**
 * Draws the contact shadows into one texture for the ground, together with the gardens and fields.
 */
export function bakeContactShadows() {
  const a = canvasTexture(NEAR_WIDTH * 2, NEAR_DEPTH * 2, (q, w, h) => {
    q.fillStyle = '#fff';
    q.fillRect(0, 0, w, h);
    q.scale(2, 2);
    for (const { shape, hasOwnFile, box } of [...DATA.buildings, ...SCENE.specialBuildings]) {
      // a plot is empty, unless a file of its own tells what was built there
      if (shape == 'plot' && !hasOwnFile) continue;
      const [x, y, angle, length, width] = box;
      for (let i = 0; i < 8; i++) {
        q.save();
        q.translate(x - NEAR_X, NEAR_Y - y);
        q.rotate(-angle);
        q.fillStyle = 'rgba(0,0,0,.13)';
        const e = i * 0.32 - 0.3;
        q.fillRect(-length / 2 - e, -width / 2 - e, length + 2 * e, width + 2 * e);
        q.restore();
      }
    }
    for (const [t, x, y, h] of [...SCENE.trees, ...SCENE.oldOaks.map((oak) => ['oak', ...oak])])
      for (let i = 1; i < 6; i++) {
        q.fillStyle = 'rgba(0,0,0,.075)';
        q.beginPath();
        q.arc(x - NEAR_X, NEAR_Y - y, h * 0.055 * i, 0, 7);
        q.fill();
      }
    for (const [t, x, y, h] of SCENE.bushes)
      for (let i = 1; i < 4; i++) {
        q.fillStyle = 'rgba(0,0,0,.13)';
        q.beginPath();
        q.arc(x - NEAR_X, NEAR_Y - y, h * 0.14 * i, 0, 7);
        q.fill();
      }
  });
  sharedUniforms.contactMap.value = bakePlots(a.image);
  a.dispose();
}
