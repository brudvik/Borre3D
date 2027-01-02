/**
 * @file Lower parts built on to a house, such as sheds, garages and terraces, and the chimneys.
 */
import { paint } from '../core/materials.js';
import { addDoubleStairs } from './double-stairs.js';
import { addDoorSteps, lowestGround, standOnGround } from './footing.js';
import { addPorchRail } from './open-porches.js';
import { addFeature } from './wall-features.js';
import { wallPoint } from './wall-geometry.js';

/** The tops of all chimneys: metres east, north and above the sea. */
export const chimneys = [];

/** Colours of chimneys: brick, plaster, and black with soot. */
const CHIMNEYS = {
  brick: ['#84503f', 6],
  white: ['#d8d4c8', 5],
  dark: ['#3d3735', 6],
  zinc: ['#8d939d', 5],
};

/**
 * Adds an annex on a long wall or a gable.
 *
 * `roof` is `lean` (falls from the house), `hip` (falls to the sides too), `gable` (ridge out from the house),
 * `flat`, or `deck`: a terrace with a parapet, where `steps` go down in front, or `sideSteps` along the house to
 * both sides. The colour of the `parapet` can be its own, and `"none"` leaves it out; `closed` goes round a corner.
 * `open` leaves the front out, as in a shed for carts, and `"posts"` leaves out the sides too; `bays` is how many
 * openings the posts make. An open porch has a `floor`, a `rail` and `stairs`, as in open-porches.js, and `skirt` is
 * the colour of the boards below.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} annex - from house-parts.json
 */
export function addAnnex(house, annex) {
  const { build, trim, plinthMat } = house,
    { face, from, to, out, high, low = high, roof = 'lean', floor = 0 } = annex,
    side = (face == 'l' ? house.photoSide : house.gableSide) * (annex.back ? -1 : 1),
    size = face == 'l' ? house.length : house.width,
    wall = annex.wall ? paint(annex.wall, { kind: annex.kind ?? 1, side: 2 }) : house.wallMat,
    cover = annex.roofColour
      ? paint(annex.roofColour, { kind: annex.sheet ? 0 : 3, side: 2 })
      : house.roofMat,
    boards = annex.boards ? paint(annex.boards) : trim,
    middle = (from + to) / 2,
    // a point of the annex: along the wall from the middle of the house, up, and out from the wall
    at = (a, Y, o) => {
      const [X, Z] = wallPoint(house, face, side, 0.5 + a / size, o);
      return [X, Y, Z];
    },
    box = (w, h, d, mat, a, Y, o) => {
      const [X, , Z] = at(a, 0, o);
      return face == 'l' ? build.box(w, h, d, mat, X, Y, Z) : build.box(d, h, w, mat, X, Y, Z);
    },
    isGable = roof == 'gable';
  for (const a of annex.open == 'posts' ? [] : [from, to])
    build.face(wall, at(a, floor, 0), at(a, floor, out), at(a, low, out), at(a, isGable ? low : high, 0));
  if (!annex.open)
    build.face(
      wall,
      at(from, floor, out),
      at(to, floor, out),
      at(to, low, out),
      ...(isGable ? [at(middle, high, out)] : []),
      at(from, low, out),
    );
  else {
    const bays = annex.bays ?? 2;
    for (let i = 0; i <= bays; i++)
      box(0.14, low - floor, 0.14, wall, from + ((to - from) * i) / bays, floor, out - 0.07);
  }
  const wallSide = { face, side, along: 0.5 + middle / size };
  const skirt = annex.skirt ? paint(annex.skirt, { kind: 1 }) : plinthMat;
  standOnGround(house, wallSide, [to - from + 0.08, out + 0.04], floor + 0.05, out / 2, skirt);
  if (annex.rail) addPorchRail(house, annex, side, box);
  const o = 0.3;
  if (isGable) {
    const drop = (o * (high - low)) / (to - middle);
    for (const [a, e] of [
      [from, -1],
      [to, 1],
    ]) {
      build.face(
        cover,
        at(a + e * o, low - drop + 0.1, -0.05),
        at(a + e * o, low - drop + 0.1, out + o),
        at(middle, high + 0.1, out + o),
        at(middle, high + 0.1, -0.05),
      );
      build.face(
        boards,
        at(a + e * o, low - drop - 0.08, out + o + 0.02),
        at(a + e * o, low - drop + 0.1, out + o + 0.02),
        at(middle, high + 0.1, out + o + 0.02),
        at(middle, high - 0.1, out + o + 0.02),
      );
    }
  } else if (roof == 'deck') {
    box(to - from, 0.12, out, paint('#a09c92'), middle, high - 0.05, out / 2);
    const isBare = annex.parapet == 'none',
      parapet = annex.parapet && !isBare ? paint(annex.parapet, { kind: 2 }) : wall;
    // with steps, there is an opening in the middle of the parapet
    const gap = annex.steps ? 1.3 : annex.sideSteps ? annex.sideSteps * 2 : 0,
      piece = (to - from - gap) / 2;
    if (!isBare) {
      for (const a of [from + piece / 2, to - piece / 2])
        box(piece, 0.85, 0.09, parapet, a, high, out - 0.045);
      for (const a of [from + 0.045, to - 0.045]) box(0.09, 0.85, out, parapet, a, high, out / 2);
      if (!gap) box(to - from + 0.08, 0.05, 0.16, trim, middle, high + 0.85, out - 0.045);
      // where the terrace reaches past the corner of the house, `closed` gives it a parapet on that side too
      for (const [a, b] of [
        [from, -size / 2],
        [size / 2, to],
      ])
        if (annex.closed && b - a > 0.2) box(b - a, 0.85, 0.09, parapet, (a + b) / 2, high, 0.045);
    }
    if (annex.sideSteps) {
      const [X, , Z] = at(middle, 0, out + 0.6);
      const reach = annex.sideSteps + 1.5;
      const ground = lowestGround(house, [X, Z], face == 'l' ? reach : 0.6, face == 'l' ? 0.6 : reach);
      addDoubleStairs(house, box, { middle, out, high, landing: annex.sideSteps, ground });
    }
    if (annex.steps) addDoorSteps(house, wallSide, { width: gap + 0.2, top: high - 0.17, out });
  } else {
    const drop = (o * (high - low)) / out,
      // a hipped roof falls to the sides as well
      inset = roof == 'hip' ? out : -o,
      corners = [
        at(from + inset, high + 0.1, 0),
        at(to - inset, high + 0.1, 0),
        at(to + o, low - drop + 0.1, out + o),
        at(from - o, low - drop + 0.1, out + o),
      ];
    build.face(cover, ...corners);
    if (roof == 'hip')
      for (const [e, top, foot] of [
        [from - o, 0, 3],
        [to + o, 1, 2],
      ]) {
        build.face(cover, corners[top], corners[foot], at(e, low - drop + 0.1, 0));
        box(0.05, 0.16, out + o, boards, e, low - drop - 0.05, (out + o) / 2);
      }
    box(to - from + 2 * o, 0.16, 0.05, boards, middle, low - drop - 0.05, out + o);
  }
  for (const [code, u, ...rest] of annex.features || [])
    addFeature({ ...house, outset: out, isOutbuilding: true }, face, side, [
      code,
      0.5 + (from + u * (to - from)) / size,
      ...rest,
    ]);
  const [X, , Z] = at(middle, 0, out / 2),
    [l, w] = [(to - from) / 2 + 0.25, out / 2 + 0.25];
  build.obstruct(X, Z, face == 'l' ? l : w, face == 'l' ? w : l);
}

/**
 * Adds the chimneys: those in the photo, or one or two that are assumed.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Array} [known] - from house-parts.json: metres to the right of the middle, seen from the side in the
 *   photo, metres towards the viewer, and the kind
 */
export function addChimneys(house, known) {
  const { build, length, ridge, slope, hash, photoSide, darkMat, stoneMat, box, isOutbuilding } = house,
    assumed = (length > 11.5 ? [-0.2, 0.22] : [0.12]).map((u) => [
      u * length * photoSide,
      0,
      hash % 3 ? 'brick' : 'white',
    ]),
    list = known ?? (!isOutbuilding && length > 6.5 && ridge > 4.5 ? assumed : []);
  for (const [a, b, kind] of list) {
    const fall = (house.isLean ? house.halfWidth - b : Math.abs(b)) * slope;
    const [colour, surface] = CHIMNEYS[kind],
      [X, Z] = [photoSide * a, photoSide * b],
      top = ridge + 0.95 - fall * (house.isLean ? 1 : 0.5),
      foot = ridge - 0.55 - fall;
    build.box(0.62, top - foot, 0.62, paint(colour, { kind: surface }), X, foot, Z);
    build.box(0.76, 0.12, 0.76, stoneMat, X, top, Z);
    build.box(0.4, 0.12, 0.4, darkMat, X, top + 0.08, Z);
    const [x, y, angle] = box;
    chimneys.push([
      x + Math.cos(angle) * X + Math.sin(angle) * Z,
      y + Math.sin(angle) * X - Math.cos(angle) * Z,
      box[5] + top + 0.2,
    ]);
  }
}
