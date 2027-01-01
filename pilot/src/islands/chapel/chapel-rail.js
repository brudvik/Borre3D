/**
 * @file The rail before the altar in Løvøy kapell: pointed arches of square iron below a flat rail of wood, and a
 * cushion of brown leather to kneel on. It is probably from 1950.
 */

/** Half its length, and the gap in the middle. */
const KNEEL_RAIL = { half: 2.1, gap: 0.45, high: 0.74 };

/**
 * Builds it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {{X: number, high: number}} step - the step before the altar
 */
export function raiseKneelingRail(house, { X, high }) {
  const build = house.inner;
  const iron = house.paint('#242322', { metalness: 0.3, roughness: 0.6 });
  const [wood, leather] = [
    house.paint('#7a5636', { roughness: 0.5 }),
    house.paint('#5b3a22', { roughness: 0.7 }),
  ];
  const at = X + 0.24;
  const count = 6;
  const wide = (KNEEL_RAIL.half - KNEEL_RAIL.gap) / count;
  for (const e of [-1, 1]) {
    const middle = (e * (KNEEL_RAIL.half + KNEEL_RAIL.gap)) / 2;
    const long = KNEEL_RAIL.half - KNEEL_RAIL.gap;
    build.box(0.13, 0.035, long + 0.06, wood, at, high + KNEEL_RAIL.high, middle);
    build.box(0.02, 0.02, long, iron, at, high + 0.1, middle);
    build.box(0.26, 0.09, long, leather, at - 0.17, high, middle);
    for (let i = 0; i <= count; i++) {
      const Z = e * (KNEEL_RAIL.gap + i * wide);
      build.box(0.018, KNEEL_RAIL.high, 0.018, iron, at, high, Z);
      if (i == count) continue;
      // two bars that lean against each other make a pointed arch
      for (const q of [-1, 1]) {
        const lean = Math.atan2(0.2, wide / 2);
        const size = Math.hypot(0.2, wide / 2);
        const z = Z + e * (wide / 2) + (q * wide) / 4;
        build.box(0.014, 0.014, size, iron, at, high + KNEEL_RAIL.high - 0.12, z, q * lean);
      }
    }
    house.block(at - 0.05, middle, 0.16, long / 2, 0, 1.2);
  }
}
