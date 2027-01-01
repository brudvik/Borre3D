/**
 * @file Two small things of wood by the shores of Mellomøya: a landing that grows wider outwards, and a boat slip.
 *
 * The places and the outlines are from the aerial photo of 18 May 1964. The height of the landing is assumed, and so is
 * that the two timbers in the north were a slip for boats.
 */
import { createBuilder } from '../core/builder.js';
import { addFloor } from '../core/storeys.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { DRIFTWOOD, TARRED, TARRED_POST, addPost } from '../landmarks/harbour-quay.js';
import { ISLAND_PLANKS, quayWear } from '../bastoy/quay-decks.js';

/** The landing in the east: where its middle line starts, its direction, the length, both widths and the height. */
const WIDENING_DECK = { at: [876.6, 6459.7], angle: 0.13, long: 8.7, wide: [2.1, 4.7], top: 1.3 };

/** The timbers of the slip in the north: metres east, north and up, of the upper and the lower end. */
const SLIP_TIMBERS = [
  [423.4, 6968.7, 0.93, 422.3, 6960, SEA_LEVEL - 0.15],
  [421.5, 6968.6, 1.16, 420.6, 6961, SEA_LEVEL - 0.15],
];

/** Builds the landing: a deck of planks that are longer and longer, beams, piles and a ladder. */
function buildWideningLanding() {
  const { at, angle, long, wide, top } = WIDENING_DECK;
  const build = createBuilder(...at, 0, angle);
  const widthAt = (X) => wide[0] + ((wide[1] - wide[0]) * X) / long;
  const count = Math.round(long / 0.22);
  for (let i = 0; i < count; i++) {
    const X = ((i + 0.5) * long) / count;
    const plank = ISLAND_PLANKS[Math.floor(quayWear() * ISLAND_PLANKS.length)];
    build.box(widthAt(X) - quayWear() * 0.1, 0.07, 0.2, plank, X, top - 0.07, 0, 0, Math.PI / 2);
  }
  const spread = Math.atan2((wide[1] - wide[0]) / 2, long);
  for (const e of [-1, 0, 1]) {
    const Z = e * (widthAt(long / 2) / 2 - 0.14);
    build.box(long - 0.1, 0.2, 0.16, TARRED, long / 2, top - 0.27, Z, 0, -e * spread);
  }
  for (const X of [2.3, 4.4, 6.5, long - 0.2]) {
    const half = widthAt(X) / 2 - 0.16;
    build.box(0.2, 0.22, half * 2 + 0.2, TARRED, X, top - 0.48, 0);
    for (const e of [-1, 0, 1]) addPost(build, X, e * half, top - 0.3, TARRED_POST, 0.13);
  }
  // mooring posts at the outer corners, and a ladder between them
  for (const e of [-1, 1]) addPost(build, long + 0.1, e * (wide[1] / 2 - 0.3), top + 0.6, TARRED_POST, 0.12);
  for (const e of [-1, 1]) build.box(0.06, 1.7, 0.06, DRIFTWOOD, long + 0.05, top - 1.25, 0.9 + e * 0.22);
  for (let i = 0; i < 5; i++) build.box(0.05, 0.05, 0.44, DRIFTWOOD, long + 0.07, top - 1.1 + i * 0.28, 0.9);
  // the floor in four steps, each as wide as the deck is there
  const step = long / 4;
  for (let i = 0; i < 4; i++) {
    const X = (i + 0.5) * step;
    const place = [at[0] + Math.cos(angle) * X, at[1] + Math.sin(angle) * X];
    addFloor({ at: place, angle, along: 'x', half: [step / 2, widthAt(X) / 2], heights: [top, top] });
  }
  build.finish();
}

/** Builds the slip: two timbers from the grass down into the sea, with sleepers between them. */
function buildWoodenSlip() {
  const [[x0, y0, z0, x1, y1, z1], [u0, v0, w0, u1, v1, w1]] = SLIP_TIMBERS;
  for (const [x, y, z, a, b, c] of SLIP_TIMBERS) {
    const [flat, angle] = [Math.hypot(a - x, b - y), Math.atan2(b - y, a - x)];
    const build = createBuilder((x + a) / 2, (y + b) / 2, 0, angle);
    build.box(
      Math.hypot(flat, c - z),
      0.2,
      0.24,
      DRIFTWOOD,
      0,
      (z + c) / 2 - 0.1,
      0,
      0,
      0,
      Math.atan2(c - z, flat),
    );
    build.finish();
  }
  const between = (from, to, t) => from + (to - from) * t;
  for (const t of [0.08, 0.3, 0.52, 0.74, 0.94]) {
    const [ax, ay, az] = [between(x0, x1, t), between(y0, y1, t), between(z0, z1, t)];
    const [bx, by, bz] = [between(u0, u1, t), between(v0, v1, t), between(w0, w1, t)];
    const build = createBuilder((ax + bx) / 2, (ay + by) / 2, 0, Math.atan2(by - ay, bx - ax));
    const wide = Math.hypot(bx - ax, by - ay);
    build.box(wide + 0.5, 0.16, 0.2, TARRED, 0, (az + bz) / 2 - 0.24, 0, 0, 0, Math.atan2(bz - az, wide));
    build.finish();
  }
}

/** Builds both. */
export function buildWoodLandings() {
  buildWideningLanding();
  buildWoodenSlip();
}
