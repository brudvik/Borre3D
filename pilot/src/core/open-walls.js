/**
 * @file Walls with real openings, for buildings and coaches that the visitor can enter.
 *
 * The glass has one side. From outside it shows an imagined room, like all other windows, and from inside one looks
 * straight through it.
 */
import { paint } from './materials.js';
import { windowMaterial } from './window-glass.js';

/**
 * A wall of flat boxes around its openings.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} wall - the wall
 * @param {string} wall.side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number} wall.at - where its middle is, across that direction
 * @param {number} wall.from - start
 * @param {number} wall.to - end
 * @param {number} wall.bottom - height of the lower edge
 * @param {number} wall.top - height of the upper edge
 * @param {number[][]} wall.openings - from, to, lower and upper edge of each opening, in order along the wall
 * @param {{material: THREE.Material, thickness: number, offset: number}[]} layers - from one side to the other
 */
export function openWall(build, { side, at, from, to, bottom, top, openings }, layers) {
  const part = (a, b, y0, y1) => {
    if (b - a < 0.005 || y1 - y0 < 0.005) return;
    for (const { material, thickness, offset } of layers)
      if (material.map) texturedPart(build, side, [a, b, y0, y1], at + offset, thickness, material);
      else if (side == 'l') build.box(b - a, y1 - y0, thickness, material, (a + b) / 2, y0, at + offset);
      else build.box(thickness, y1 - y0, b - a, material, at + offset, y0, (a + b) / 2);
  };
  let reached = from;
  for (const [a, b, y0, y1] of [...openings].sort((p, q) => p[0] - q[0])) {
    part(reached, a, bottom, top);
    part(a, b, bottom, y0);
    part(a, b, y1, top);
    reached = b;
  }
  part(reached, to, bottom, top);
}

/**
 * A part of a wall with a picture that goes on from one part to the next.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number[]} part - from, to, lower and upper edge
 * @param {number} at - its middle across the wall
 * @param {number} thickness - thickness
 * @param {THREE.Material} material - material with a picture
 */
function texturedPart(build, side, [a, b, y0, y1], at, thickness, material) {
  const size = side == 'l' ? [b - a, y1 - y0, thickness] : [thickness, y1 - y0, b - a];
  const geometry = new THREE.BoxGeometry(...size);
  const { position, uv } = geometry.attributes;
  const [along, up] = [(a + b) / 2, (y0 + y1) / 2];
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, along + (side == 'l' ? position.getX(i) : position.getZ(i)), up + position.getY(i));
  build.add(geometry, material, side == 'l' ? along : at, up, side == 'l' ? at : along);
}

/**
 * A pane of glass that is only seen from outside.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number} a - middle of the pane along the wall
 * @param {number} y - lower edge
 * @param {number[]} size - width and height
 * @param {number} at - where the pane is, across the wall
 * @param {number} out - 1 or -1: the direction that is outside
 * @param {THREE.Material} [glass] - material
 */
export function oneWayPane(build, side, a, y, [width, height], at, out, glass = windowMaterial()) {
  const pane = new THREE.PlaneGeometry(width, height);
  const turn = side == 'l' ? (out > 0 ? 0 : Math.PI) : (out * Math.PI) / 2;
  build.add(pane, glass, side == 'l' ? a : at, y + height / 2, side == 'l' ? at : a, 0, turn);
}

/**
 * A window in an opening: frame, bars and one-way glass, with a sill on both sides.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number[]} opening - from, to, lower and upper edge
 * @param {number} at - the outer face of the wall
 * @param {number} out - 1 or -1: the direction that is outside
 * @param {Object} [look] - trim, columns, crossBars, sill, glass, and the depth of the wall
 */
export function openWindow(build, side, [a, b, y0, y1], at, out, look = {}) {
  const { trim = paint('#f1efe6'), columns = 2, crossBars = 2, sill = true, depth = 0.2, glass } = look;
  const middle = (a + b) / 2;
  const [width, height] = [b - a, y1 - y0];
  const bar = (w, h, d, u, y, o) =>
    side == 'l' ? build.box(w, h, d, trim, u, y, at + out * o) : build.box(d, h, w, trim, at + out * o, y, u);
  for (const [o, d] of [
    [0.02, 0.06],
    [-depth - 0.02, 0.05],
  ]) {
    for (const u of [a - 0.05, b + 0.05]) bar(0.11, height + 0.22, d, u, y0 - 0.11, o);
    for (const y of [y0 - 0.11, y1]) bar(width, 0.11, d, middle, y, o);
  }
  // the lining of the opening
  for (const u of [a + 0.01, b - 0.01]) bar(0.02, height, depth, u, y0, -depth / 2);
  for (const y of [y0, y1 - 0.02]) bar(width, 0.02, depth, middle, y, -depth / 2);
  for (let i = 1; i < columns; i++) bar(0.07, height, 0.06, a + (width * i) / columns, y0, 0.01);
  for (let i = 1; i <= crossBars; i++)
    bar(width, 0.045, 0.06, middle, y0 + (height * i) / (crossBars + 1), 0.01);
  if (sill) {
    bar(width + 0.32, 0.05, 0.14, middle, y0 - 0.16, 0.05);
    bar(width + 0.16, 0.04, 0.2, middle, y0 - 0.04, -depth - 0.09);
  }
  oneWayPane(build, side, middle, y0, [width, height], at + out * 0.012, out, glass);
}
