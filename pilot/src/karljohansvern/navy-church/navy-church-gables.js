/**
 * @file The two stepped gables of Horten church, with a small pier on each step and blind niches below it.
 */
import { gothicWall, tapered } from '../gothic-walls.js';
import { CHOIR, LONG_NAVE } from './navy-church-plan.js';

/** The number of steps on each side of the top. */
const NAVY_GABLE_STEPS = 6;

/** How far the gable stands out from the end of the roof. */
const GABLE_THICKNESS = 0.55;

/** The steps of one half: how far out each pier stands, and its top. */
function gablePiers() {
  const { half, eaves, ridge } = LONG_NAVE;
  return Array.from({ length: NAVY_GABLE_STEPS + 1 }, (_, i) => {
    const away = (half - 0.35) * (1 - i / NAVY_GABLE_STEPS);
    return { away, top: ridge - ((ridge - eaves) * away) / half + 1.55 + (i == NAVY_GABLE_STEPS ? 0.5 : 0) };
  });
}

/**
 * A pier with a small gabled roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - materials
 * @param {number[]} place - X, Z and the top of its roof
 * @param {number} low - its foot
 */
function gablePier(build, looks, [X, Z, top], low) {
  build.box(GABLE_THICKNESS + 0.14, top - low - 0.35, 0.44, looks.brick, X, low, Z);
  const wide = [
    [X - 0.42, Z - 0.34],
    [X + 0.42, Z - 0.34],
    [X + 0.42, Z + 0.34],
    [X - 0.42, Z + 0.34],
  ];
  const ridge = wide.map(([x]) => [x, Z]);
  build.add(tapered(wide, top - 0.42, ridge, top), looks.stone, 0, 0, 0);
  build.box(0.84, 0.05, 0.68, looks.stone, X, top - 0.45, Z);
}

/**
 * Builds one gable.
 *
 * @param {Object} builds - `outer` and `inner`
 * @param {Object} looks - materials
 * @param {number} e - 1 for the gable in the east, and -1 for the one in the west
 */
function steppedGable({ outer }, looks, e) {
  const { half, eaves, west, east } = LONG_NAVE;
  const X = e > 0 ? east : west;
  const piers = gablePiers();
  // along the wall, the middle is at `half`
  const outline = [
    [0, -0.8],
    [2 * half, -0.8],
  ];
  const back = [];
  piers.slice(0, -1).forEach(({ away }, i) => {
    const top = piers[i].top - 0.55;
    const next = piers[i + 1].away;
    outline.push([half + (i ? away : half), top], [half + next, top]);
    back.unshift([half - next, top], [half - (i ? away : half), top]);
  });
  const peak = piers[NAVY_GABLE_STEPS].top - 0.6;
  const joined = [...outline, [half + 0.5, peak], [half - 0.5, peak], ...back];
  const line = [
    [X, e * half],
    [X, -e * half],
  ];
  const niches = [];
  piers.slice(0, -1).forEach(({ away, top }, i) => {
    const middle = (away + piers[i + 1].away) / 2;
    for (const s of [-1, 1])
      niches.push({
        at: half + s * middle,
        half: 0.34,
        low: Math.max(eaves + 0.5, top - 2.6),
        spring: top - 1.4,
        top: top - 0.85,
        deep: 0.16,
        isNiche: true,
        steps: 4,
      });
  });
  gothicWall({ outer }, line, { outline: joined }, niches, looks);
  // the back of the steps, which stands over the roof
  const rear = [line[1], line[0]].map(([, Z]) => [X - e * GABLE_THICKNESS, Z]);
  const shape = joined.filter(([, y]) => y > 0);
  gothicWall({ outer }, rear, { outline: [[2 * half, eaves], ...shape, [0, eaves]] }, [], looks);
  piers.forEach(({ away, top }) => {
    for (const s of away ? [-1, 1] : [1])
      gablePier(outer, looks, [X - (e * GABLE_THICKNESS) / 2, s * away, top], top - 1.9);
  });
  piers.slice(0, -1).forEach(({ away, top }, i) => {
    const [a, b] = [i ? away : half, piers[i + 1].away];
    for (const s of [-1, 1])
      outer.box(
        GABLE_THICKNESS + 0.12,
        0.07,
        a - b,
        looks.stone,
        X - (e * GABLE_THICKNESS) / 2,
        top - 0.57,
        (s * (a + b)) / 2,
      );
  });
  // the corners end in two small gables of copper
  for (const s of [-1, 1]) {
    const at = [X - e * 0.35, s * (half - 0.2)];
    outer.box(1.15, eaves + 0.8, 1.15, looks.brick, at[0], -0.8, at[1]);
    const wide = [
      [at[0] - 0.68, at[1] - 0.68],
      [at[0] + 0.68, at[1] - 0.68],
      [at[0] + 0.68, at[1] + 0.68],
      [at[0] - 0.68, at[1] + 0.68],
    ];
    outer.add(
      tapered(
        wide,
        eaves,
        wide.map(([x]) => [x, at[1]]),
        eaves + 0.75,
      ),
      looks.copper,
      0,
      0,
      0,
    );
    outer.add(
      tapered(
        wide,
        eaves,
        wide.map(([, z]) => [at[0], z]),
        eaves + 0.75,
      ),
      looks.copper,
      0,
      0,
      0,
    );
  }
}

/**
 * Builds both gables.
 *
 * @param {Object} builds - `outer` and `inner`
 * @param {Object} looks - materials
 */
export function buildSteppedGables(builds, looks) {
  steppedGable(builds, looks, -1);
  steppedGable(builds, looks, 1);
  const { middle, eaves } = CHOIR;
  builds.outer.box(0.06, 0.12, 9.6, looks.copper, LONG_NAVE.east + 0.06, eaves - 0.2, middle);
}
