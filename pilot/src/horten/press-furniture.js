/**
 * @file Things in the office and the workshops of a newspaper: stands with type, the table where the pages are put
 * together, piles of papers, telephones, the machine for telegrams, and lamps with shades of tin.
 *
 * The counter with the lamp, the checked curtains and the clock are as in a photo from the first half of the 1940s in
 * Gjengangeren, 16 February 1971. The rows of stands and the lamps are as in a photo from 1902 of the same workshop.
 */
import { indoorPaint, indoorPicture, lampGlobe } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { standHere } from '../indoors/furniture.js';
import { frontPage, typeCase, typeForm } from './newspaper-pages.js';

/**
 * A stand with drawers of type, and two open cases that lean towards the one who sets. One stands at +Z.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeTypeStand(house, X, Z, turn) {
  const wood = indoorPaint(house.name, '#7b5836', { roughness: 0.75 });
  const dark = indoorPaint(house.name, '#4f3822', { roughness: 0.8 });
  const brass = indoorPaint(house.name, '#a48848', { metalness: 0.6, roughness: 0.4 });
  const cases = indoorPicture(house.name, typeCase());
  const { box, add, block } = standHere(house, X, Z, turn);
  box(0.94, 0.86, 0.5, dark, 0, 0.04, 0);
  for (let i = 0; i < 9; i++) {
    box(0.86, 0.075, 0.02, wood, 0, 0.1 + i * 0.087, 0.25);
    box(0.09, 0.025, 0.02, brass, 0, 0.125 + i * 0.087, 0.265);
  }
  for (const [y, v, lean] of [
    [1.03, 0.1, 0.42],
    [1.3, -0.22, 0.95],
  ]) {
    add(new THREE.BoxGeometry(0.92, 0.05, 0.42).rotateX(lean), wood, 0, y, v);
    const [up, out] = [Math.cos(lean) * 0.028, Math.sin(lean) * 0.028];
    add(new THREE.PlaneGeometry(0.88, 0.38).rotateX(lean - Math.PI / 2), cases, 0, y + up, v + out);
  }
  for (const u of [-0.44, 0.44]) box(0.04, 0.6, 0.06, dark, u, 0.86, -0.22);
  block(0.6, 0.42);
}

/**
 * The table of stone and iron where pages are put together, with pages of type on it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} pages - how many pages lie side by side along X
 */
export function placeMakeUpTable(house, X, Z, pages) {
  const { box, add, block } = standHere(house, X, Z, 0);
  const iron = indoorPaint(house.name, '#2c2e30', { metalness: 0.3, roughness: 0.5 });
  const top = indoorPaint(house.name, '#85898a', { metalness: 0.5, roughness: 0.35 });
  const wood = indoorPaint(house.name, '#5d452d', { roughness: 0.8 });
  const long = pages * 0.62 + 0.3;
  box(long, 0.07, 0.95, top, 0, 0.88, 0);
  box(long - 0.16, 0.7, 0.75, wood, 0, 0.1, 0);
  for (let i = 0; i < pages; i++) {
    const u = (i - (pages - 1) / 2) * 0.62;
    box(0.5, 0.035, 0.68, iron, u, 0.95, 0);
    add(
      new THREE.PlaneGeometry(0.48, 0.66).rotateX(-Math.PI / 2),
      indoorPicture(house.name, typeForm()),
      u,
      0.988,
      0,
    );
  }
  // a mallet, a key for the wedges and a wet sponge
  box(0.12, 0.07, 0.07, wood, long / 2 - 0.1, 0.95, 0.3);
  box(0.03, 0.03, 0.2, wood, long / 2 - 0.1, 0.97, 0.16);
  block(long / 2 + 0.2, 0.66);
}

/**
 * A pile of newspapers, folded once.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {number} height - height of what it lies on, above the floor
 * @param {number} [thick] - height of the pile
 */
export function pilePapers(house, X, Z, turn, height, thick = 0.12) {
  const { box, add } = standHere(house, X, Z, turn);
  const paper = indoorPaint(house.name, '#d8d2c1', { roughness: 0.95 });
  const count = Math.max(1, Math.round(thick / 0.06));
  for (let i = 0; i < count; i++)
    box(
      0.42,
      thick / count - 0.004,
      0.3,
      paper,
      (i % 2) * 0.012,
      height + (i * thick) / count,
      (i % 3) * 0.008,
    );
  // the upper half of the front page
  const page = new THREE.PlaneGeometry(0.42, 0.3).rotateX(-Math.PI / 2);
  const uv = page.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + uv.getY(i) / 2);
  add(page, indoorPicture(house.name, frontPage()), 0, height + thick + 0.003, 0);
}

/**
 * A black telephone with a dial.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {number} height - height of what it stands on
 */
export function placeTelephone(house, X, Z, turn, height) {
  const { box, add } = standHere(house, X, Z, turn);
  const black = indoorPaint(house.name, '#161616', { roughness: 0.3 });
  box(0.17, 0.06, 0.16, black, 0, height, 0);
  box(0.12, 0.05, 0.1, black, 0, height + 0.06, -0.015);
  box(0.22, 0.035, 0.045, black, 0, height + 0.125, -0.02);
  for (const u of [-0.095, 0.095]) box(0.05, 0.05, 0.055, black, u, height + 0.095, -0.02);
  add(
    new THREE.CylinderGeometry(0.045, 0.045, 0.012, 18).rotateX(0.9),
    indoorPaint(house.name, '#d9d5c8'),
    0,
    height + 0.08,
    0.06,
  );
}

/**
 * The machine that writes telegrams on a strip of paper, on a small table, with strips on the floor.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeTelegramMachine(house, X, Z, turn) {
  const { box, add, block } = standHere(house, X, Z, turn);
  const wood = indoorPaint(house.name, '#6a4428', { roughness: 0.6 });
  const grey = indoorPaint(house.name, '#4b504e', { roughness: 0.5, metalness: 0.2 });
  const strip = indoorPaint(house.name, '#e2dccb', { side: 2 });
  box(0.8, 0.04, 0.5, wood, 0, 0.7, 0);
  for (const u of [-0.36, 0.36]) for (const v of [-0.2, 0.2]) box(0.05, 0.7, 0.05, wood, u, 0, v);
  box(0.44, 0.24, 0.32, grey, -0.1, 0.74, 0);
  box(0.3, 0.03, 0.05, indoorPaint(house.name, '#151515'), -0.1, 0.98, 0.1);
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 20).rotateX(Math.PI / 2), strip, -0.3, 1.03, 0);
  box(0.42, 0.003, 0.016, strip, 0.26, 0.9, 0.12);
  // the strip runs down into a basket
  box(0.004, 0.62, 0.016, strip, 0.47, 0.28, 0.12);
  const basket = indoorPaint(house.name, '#8a6f45', { side: 2, roughness: 0.95 });
  add(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 14, 1, true), basket, 0.56, 0.16, 0.12);
  for (let i = 0; i < 9; i++)
    add(
      new THREE.TorusGeometry(0.06 + (i % 3) * 0.02, 0.006, 4, 12).rotateX(i * 0.7).rotateY(i * 1.9),
      strip,
      0.56 + Math.cos(i * 2.4) * 0.05,
      0.26 + (i % 4) * 0.03,
      0.12 + Math.sin(i * 2.4) * 0.05,
    );
  block(0.75, 0.4);
}

/**
 * A lamp with a shade of enamelled tin, on a cord.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} [drop] - metres from the ceiling to the lamp
 */
export function hangTinLamp(house, X, Z, drop = 0.85) {
  const y = (house.look.floor ?? 0) + house.look.height - drop;
  const shade = indoorPaint(house.name, '#3b5145', { side: 2, roughness: 0.4 });
  house.inner.add(new THREE.CylinderGeometry(0.05, 0.21, 0.15, 20, 1, true), shade, X, y + 0.04, Z);
  house.inner.add(new THREE.SphereGeometry(0.055, 12, 8), lampGlobe(house.name), X, y, Z);
  house.inner.box(0.012, drop - 0.1, 0.012, indoorPaint(house.name, '#2a2622'), X, y + 0.1, Z);
}

/**
 * Checked curtains and a short piece of the same cloth above them.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the window, on the wall
 * @param {number} Z - the middle of the window, on the wall
 * @param {number} turn - radians
 * @param {number[]} size - width of the window, lower and upper edge
 */
export function hangCheckedCurtains(house, X, Z, turn, [width, low, high]) {
  house.look.checks ??= indoorPicture(
    house.name,
    canvasTexture(256, 256, (c, w) => {
      c.fillStyle = '#e2d9c4';
      c.fillRect(0, 0, w, w);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = 'rgba(122,58,46,.55)';
        c.fillRect(i * 64, 0, 26, w);
        c.fillRect(0, i * 64, w, 26);
        c.fillStyle = 'rgba(52,70,84,.6)';
        c.fillRect(i * 64 + 40, 0, 7, w);
        c.fillRect(0, i * 64 + 40, w, 7);
      }
    }),
  );
  const { add, box } = standHere(house, X, Z, turn);
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++)
      add(
        new THREE.PlaneGeometry(0.1, high - low + 0.25).rotateY(i % 2 ? 0.6 : -0.6),
        house.look.checks,
        e * (width / 2 + 0.05 - i * 0.082),
        (low + high) / 2 + 0.02,
        0.09,
      );
  add(new THREE.PlaneGeometry(width + 0.3, 0.26), house.look.checks, 0, high + 0.06, 0.13);
  box(width + 0.4, 0.03, 0.03, indoorPaint(house.name, '#4d2f1c'), 0, high + 0.19, 0.12);
}

/**
 * Narrow boards on a wall, so that one sees the joints.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} from - X and Z of one end, on the wall
 * @param {number} length - metres, along +X, or along +Z when the wall is turned a quarter
 * @param {number} turn - radians
 * @param {string} colour - of the joints
 */
export function lineBoards(house, [X, Z], length, turn, colour) {
  const joint = indoorPaint(house.name, colour, { roughness: 0.9 });
  const { box } = standHere(house, X, Z, turn);
  for (let u = 0.07; u < length; u += 0.14) box(0.012, house.look.height - 0.2, 0.004, joint, u, 0.15, 0.002);
}

/**
 * A bookcase with bound volumes of the paper, that stand close together.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 * @param {number} length - metres
 */
export function placeVolumes(house, X, Z, turn, length) {
  const { box, block } = standHere(house, X, Z, turn);
  const wood = indoorPaint(house.name, '#5f4630', { roughness: 0.7 });
  const backs = ['#4e2723', '#2f3d35', '#33384a', '#5f5138', '#4a3a2c'].map((colour) =>
    indoorPaint(house.name, colour, { roughness: 0.8 }),
  );
  const label = indoorPaint(house.name, '#b79a5a', { roughness: 0.5 });
  const chance = createRandom(1851);
  box(length, 2.42, 0.03, wood, 0, 0, 0.015);
  for (let y = 0.06; y < 2.5; y += 0.47) box(length, 0.03, 0.36, wood, 0, y, 0.18);
  const bays = Math.round(length / 0.95);
  for (let i = 0; i <= bays; i++) box(0.03, 2.44, 0.37, wood, (i / bays - 0.5) * (length - 0.03), 0, 0.185);
  for (let row = 0; row < 5; row++) {
    let back = Math.floor(chance() * backs.length);
    for (let u = -length / 2 + 0.06; u < length / 2 - 0.08; u += 0.062) {
      if (chance() < 0.12) back = (back + 1) % backs.length;
      const bay = ((u + length / 2) / (length - 0.03)) * bays;
      if (Math.abs(bay - Math.round(bay)) < 0.045 || chance() < 0.05) continue;
      box(0.056, 0.38 + chance() * 0.025, 0.29, backs[back], u, 0.09 + row * 0.47, 0.18);
      box(0.044, 0.035, 0.004, label, u, 0.36 + row * 0.47, 0.327);
    }
  }
  block(length / 2 + 0.1, 0.35, 0, 0.18);
}
