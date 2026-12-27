/**
 * @file Facades around the crossroads, with windows where the aerial photo shows them.
 */
import { linearColour, paint } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { windowMaterial } from '../core/window-glass.js';
import { patchMaterial } from '../shading/patch-material.js';

/**
 * Draws a facade with trim and windows on top of a house wall.
 *
 * @param {string} name - name of the house
 * @param {number} side - side of the house, -1 or 1
 * @param {number[][]} outline - outline of the facade, or 0 for the whole wall
 * @param {Array} openings - windows: position, underside, top, width, bars, colour
 * @param {Object} [options] - optional settings
 */
export function addFacade(
  name,
  side,
  outline,
  openings,
  { frame = '#f1efe6', colour = '#e3e0d2', p: relief = 2 } = {},
) {
  const h = DATA.buildings.find((outlinePoints) => outlinePoints.name == name);
  if (!h) return;
  const [x, y, angle, length, width, base, eaves, ridge] = h.box,
    g = new THREE.Group(),
    f = new THREE.Group();
  g.position.set(x, base, -y);
  g.rotation.y = angle;
  g.add(f);
  scene.add(g);
  if (side == 'l') f.position.set(-length / 2, 0, width / 2);
  else {
    f.position.set(length / 2, 0, width / 2);
    f.rotation.y = Math.PI / 2;
  }
  const q =
      outline ||
      (side == 'l'
        ? [
            [0, 0],
            [length, 0],
            [length, eaves],
            [0, eaves],
          ]
        : [
            [0, 0],
            [width, 0],
            [width, eaves],
            [width / 2, ridge],
            [0, eaves],
          ]),
    positions = [],
    K = [],
    d = outline ? 0.11 : 0.07;
  for (let i = 1; i < q.length - 1; i++)
    for (const k of [0, i, i + 1]) {
      positions.push(q[k][0], q[k][1], d);
      K.push(relief, q[k][1], side == 'l' && !outline ? eaves - q[k][1] : 9);
    }
  const geometry = buildGeometry(positions, positions.map(() => 0).slice(0, (positions.length / 3) * 2));
  geometry.setAttribute('baked', new THREE.Float32BufferAttribute(K, 3));
  const o = new THREE.Mesh(geometry, facadeMaterial(colour));
  o.receiveShadow = true;
  f.add(o);
  const trim = paint(frame),
    white = paint('#f1efe6'),
    glass = paint('#6d7f8a', { roughness: 0.08, metalness: 0.55, envMapIntensity: 1.1 }),
    box = (w, h, d2, m, X, Y, Z) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d2), m);
      o.position.set(X, Y + h / 2, d + Z);
      o.castShadow = o.receiveShadow = true;
      f.add(o);
    };
  for (const [s, h0, h1, w = 0.9, rows = 3, type] of openings) {
    const H = h1 - h0;
    box(w + 0.26, H + 0.26, 0.05, trim, s, h0 - 0.13, 0.02);
    if (type) {
      box(w, H, 0.05, paint(type), s, h0, 0.04);
      continue;
    }
    box(w, H, 0.05, windowMaterial(), s, h0, 0.03);
    box(0.08, H, 0.05, white, s, h0, 0.05);
    for (let i = 1; i < rows; i++) box(w, 0.04, 0.05, white, s, h0 + (H * i) / rows, 0.045);
    box(w + 0.42, 0.05, 0.14, trim, s, h1 + 0.16, 0.06);
    box(w + 0.34, 0.05, 0.12, trim, s, h0 - 0.17, 0.05);
  }
}

/** Wall materials by colour. */
const facadeMaterials = {};

/**
 * Cached wall material for the facades.
 *
 * @param {string} colour - CSS colour
 */
function facadeMaterial(colour) {
  return (
    facadeMaterials[colour] ||
    (facadeMaterials[colour] = patchMaterial(
      new THREE.MeshStandardMaterial({
        color: linearColour(colour),
        side: 2,
        roughness: 0.85,
        envMapIntensity: 0.3,
      }),
      { baked: 1 },
    ))
  );
}

/** The northern of the two store buildings. */
export const storeNorth = DATA.buildings.find((q) => q.name == 'stor1');

/** The southern of the two store buildings. */
export const storeSouth = DATA.buildings.find((q) => q.name == 'stor2');

/**
 * Facade of the dormer on a store.
 *
 * @param {string} name - name of the house
 * @param {Object} house - measurements and materials of the house
 * @param {Array} windows - windows on the dormer
 * @param {Object} options - settings
 */
export function dormerFacade(name, house, windows, options) {
  const k = house.dormers[0],
    m = house.box[3] / 2,
    a = house.box[6] - 0.05;
  addFacade(
    name,
    'l',
    [
      [m + k.from, a],
      [m + k.to, a],
      [m + k.to, k.eave],
      [m + (k.from + k.to) / 2, k.ridge],
      [m + k.from, k.eave],
    ],
    windows.map(([s, ...z]) => [m + k.from + s, ...z]),
    options,
  );
}
