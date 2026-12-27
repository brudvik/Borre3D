/**
 * @file Simple graphics for slow machines, switched on by hand or by the frame probe.
 */
import { byId } from '../core/helpers.js';
import { isMobile, renderer } from '../core/stage.js';
import { state } from '../core/state.js';
import { sharedUniforms } from '../shading/uniforms.js';
import { resizeView } from '../visitor/view.js';

/** True with simple graphics. */
export let simpleGraphics = false;

/**
 * Switches simple graphics on or off.
 *
 * @param {boolean} on - new setting
 */
export function setSimpleGraphics(on) {
  simpleGraphics = on;
  renderer.setPixelRatio(on ? Math.min(1, devicePixelRatio) : Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  sharedUniforms.uCloudSteps.value = on || isMobile ? 7 : 16;
  for (const o of state.grassFields) {
    const g = o.geometry;
    g.instanceCount = Math.round(g.attributes.seed.count * (on ? 0.4 : 1));
  }
  resizeView();
  const b = byId('simple-graphics');
  if (b) b.checked = on;
}

/**
 * Connects the switch for simple graphics.
 */
export function initGraphicsSwitch() {
  byId('simple-graphics').onchange = (e) => {
    state.frameProbe = null;
    setSimpleGraphics(e.target.checked);
  };
}
