/**
 * @file The stained glass by Sverre Pettersen from 1927, as it is seen from inside, with iron bars.
 */
import { CHURCH_WINDOWS, paneOutline } from './church-plan.js';
import { churchMaterial, churchPaint } from './church-paint.js';
import { flatWall, reveal } from './church-shapes.js';

/**
 * The glass of a window, with its third of the picture.
 *
 * @param {Object} window - from CHURCH_WINDOWS
 * @param {number} i - its number
 */
export function paneGeometry(window, i) {
  const geometry = flatWall('l', window.outer, paneOutline(window));
  const { uv } = geometry.attributes;
  const share = (value) => Math.min(0.999, Math.max(0.001, value));
  for (let k = 0; k < uv.count; k++) {
    const u = share((uv.getX(k) - window.X) / window.width + 0.5);
    uv.setXY(k, (i + u) / 3, share((uv.getY(k) - window.y) / (window.height + 0.02)));
  }
  return geometry;
}

/**
 * Builds the windows as they look from inside.
 *
 * @param {Object} house - from createOpenHouse
 * @param {THREE.Texture} map - picture of the glass
 * @returns {THREE.Material} the glass, which glows with the light of the sky
 */
export function buildInnerWindows(house, map) {
  const build = house.inner;
  // one sees its back, so the picture is mirrored, as it is when one looks out
  // the photographs of the glass are darker than the glass itself
  const glow = `totalEmissiveRadiance = emissive
    * pow(emissiveMapTexelToLinear(texture2D(emissiveMap, vUv)).rgb, vec3(.62));`;
  const options = { color: '#000000', emissive: new THREE.Color(0), emissiveMap: map, roughness: 1 };
  const glass = churchMaterial({ ...options, side: THREE.BackSide }, glow);
  const iron = churchPaint('#1b1c1e', { side: 2, roughness: 0.6 });
  CHURCH_WINDOWS.forEach((window, i) => {
    const pane = new THREE.Mesh(paneGeometry(window, i), glass);
    pane.position.z = -0.03;
    house.inside.add(pane);
    const { X, y, width, height, outer } = window;
    const at = outer - 0.06;
    build.box(0.055, height, 0.05, iron, X, y, at);
    for (const share of [0.335, 0.665])
      build.box(width, 0.055, 0.05, iron, X, y + height * share - 0.027, at);
    build.add(flatWall('l', at - 0.025, paneOutline(window), [paneOutline(window, -0.05)]), iron, 0, 0, 0);
    build.add(
      reveal('l', at - 0.025, paneOutline(window, -0.05), outer, paneOutline(window, -0.05)),
      iron,
      0,
      0,
      0,
    );
  });
  return glass;
}
