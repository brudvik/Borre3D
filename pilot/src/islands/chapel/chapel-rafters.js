/**
 * @file The open roof of Løvøy kapell from below: boards, rafters, collar beams and crossed braces, stained dark brown.
 */
import { roofPiece } from '../../karljohansvern/gothic-walls.js';
import { STONE_WALLS, roofOver } from './chapel-plan.js';

/** How many pairs of rafters there are, which is assumed. */
const PAIRS = 12;

/**
 * Builds the boards and the rafters.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildChapelRoof(house) {
  const build = house.inner;
  const { length, width, within, high, ridge } = STONE_WALLS;
  const boards = house.paint('#3a2c22', { kind: 1, side: 2, roughness: 0.85 });
  const beams = house.paint('#33261d', { roughness: 0.8 });
  /** A beam from one place to another across the chapel. */
  const beam = (X, [z0, y0], [z1, y1], [deep, thick]) => {
    const turn = Math.atan2(y1 - y0, z1 - z0);
    const middle = (y0 + y1) / 2 - deep / 2;
    build.box(thick, deep, Math.hypot(y1 - y0, z1 - z0), beams, X, middle, (z0 + z1) / 2, -turn);
  };
  for (const e of [-1, 1]) {
    roofPiece(build, boards, [
      [-length, high - 0.02, e * width],
      [length, high - 0.02, e * width],
      [length, ridge - 0.02, 0],
      [-length, ridge - 0.02, 0],
    ]);
    // the top of the wall, with the plate that carries the rafters
    const wide = width - within.width;
    build.box(2 * within.length, 0.04, wide, beams, 0, high - 0.05, e * (within.width + wide / 2));
    build.box(2 * within.length, 0.16, 0.18, beams, 0, high, e * (within.width + 0.2));
  }
  const heightAt = (Z) => roofOver(Z) - 0.12;
  for (let i = 0; i < PAIRS; i++) {
    const X = -within.length + 0.35 + (i * (2 * within.length - 0.7)) / (PAIRS - 1);
    for (const e of [-1, 1]) {
      beam(X, [e * (width - 0.35), heightAt(width - 0.35)], [0, heightAt(0)], [0.16, 0.13]);
      // the braces cross each other below the collar beam
      beam(X + e * 0.07, [e * 3.3, heightAt(3.3) - 0.1], [-e * 1.35, heightAt(1.35) - 0.05], [0.13, 0.07]);
    }
    const collar = heightAt(1.5);
    beam(X, [-1.55, collar], [1.55, collar], [0.15, 0.1]);
  }
}
