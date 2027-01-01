/**
 * @file Leaves for gates and doors with a round top, for hangDoor.
 */
import { flatWall } from '../church/rooms/church-shapes.js';

/**
 * One leaf of a gate of two leaves with a round top, with rails across it.
 *
 * @param {{wood: THREE.Material, rail: THREE.Material, iron: ?THREE.Material}} looks - its boards, its rails, and its
 *   handle and the edge of a wicket
 * @param {{half: number, spring: number, foot: number}} arch - half the width of the gate, where its arch starts above
 *   the lower edge of the leaf
 * @param {number[]} rails - heights of the rails across the leaf
 * @returns {function(Object, number, number): void} `buildLeaf` for hangDoor
 */
export const archedLeaf =
  (looks, { half, spring }, rails) =>
  (build, width, high) => {
    const [side, wide] = [Math.sign(width), Math.abs(width)];
    const rise = high - spring;
    const edgeAt = (u) =>
      Math.min(high, spring + rise * Math.sqrt(Math.max(0, 1 - ((half - u) / half) ** 2)));
    const steps = Array.from({ length: 9 }, (_, i) => (wide * (8 - i)) / 8);
    const outline = [[0, 0.03], [side * wide, 0.03], ...steps.map((u) => [side * u, edgeAt(u)])];
    for (const at of [-0.03, 0.03]) build.add(flatWall('l', at, outline), looks.wood, 0, 0, 0);
    for (const u of [0.06, wide / 2, wide - 0.05])
      build.box(0.1, edgeAt(u) - 0.1, 0.1, looks.rail, side * u, 0.03, 0);
    for (const y of rails) {
      // where the arch is narrow, the rail begins further in
      const inner =
        y < spring ? 0 : half * (1 - Math.sqrt(Math.max(0, 1 - ((y + 0.1 - spring) / rise) ** 2)));
      build.box(wide - inner - 0.05, 0.1, 0.1, looks.rail, side * ((wide + inner) / 2), y, 0);
    }
    if (!looks.iron) return;
    build.box(0.03, Math.min(1.9, spring - 0.1), 0.12, looks.iron, side * 0.3, 0.1, 0);
    build.box(0.16, 0.05, 0.16, looks.iron, side * (wide - 0.2), 1.05, 0);
  };
