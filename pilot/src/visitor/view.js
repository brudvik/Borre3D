/**
 * @file Fits the camera to the window, and shows the aerial photo on top of the model.
 */
import { SCENE, byId } from '../core/helpers.js';
import { camera, renderer } from '../core/stage.js';
import { state } from '../core/state.js';

/**
 * Shows or hides the aerial photo over the model.
 *
 * @param {boolean} on - new setting
 */
export function showPhoto(on) {
  state.photoMode = on;
  // the photo is large, and most visitors never ask for it
  if (on && !byId('photo').src) byId('photo').src = DATA.images.photo1960;
  byId('photo-button').setAttribute('aria-pressed', on);
  byId('photo-blend').style.display = on ? 'flex' : 'none';
  byId('photo').style.opacity = on ? byId('photo-opacity').value / 100 : 0;
  byId('hint').style.opacity = on ? 0 : 1;
  resizeView();
}

/**
 * Adjusts the renderer and the camera to the size of the window.
 */
export function resizeView() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const K = SCENE.camera,
    sk = Math.min(w / K.w, h / K.h);
  if (state.photoMode) {
    camera.fov = (2 * Math.atan(h / 2 / sk / K.f) * 180) / Math.PI;
    camera.near = 20;
    byId('photo').style.width = K.w * sk + 'px';
    byId('photo').style.height = K.h * sk + 'px';
  } else {
    camera.fov = w < h ? 75 : 62;
    camera.near = 0.12;
  }
  camera.updateProjectionMatrix();
}
