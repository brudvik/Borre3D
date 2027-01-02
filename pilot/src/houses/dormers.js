/**
 * @file Dormers: small houses with a window that stand on the roof, behind the eaves.
 */
import { paint } from '../core/materials.js';
import { addFeature } from './wall-features.js';
import { roofInset } from './wall-geometry.js';
import { addWingSlope, slopeOf } from './wings.js';

/** How far the flat or leaning roof of a dormer reaches outside its walls, in metres. */
const DORMER_OVERHANG = 0.2;

/**
 * Adds a dormer with its front, its sides, its roof and its windows.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} dormer - `at` is metres to the right of the middle of the wall seen from outside, `width` the
 *   width, `sill` the height where its front meets the roof, `eave` and `ridge` heights above the ground floor,
 *   `face` the wall, `g` for the end of a hipped roof, `shape` gable, clipped for a gable without its point, arch for a
 *   round gable, or lean for a roof that falls towards the front,
 *   `back` for the side without the photo
 */
export function addDormer(house, dormer) {
  const { build, length, halfWidth, wallMat, boards } = house,
    { at: middle, width, sill, eave, ridge, shape = 'gable', face = 'l' } = dormer,
    isEnd = face == 'g',
    roofMat = dormer.roofColour ? paint(dormer.roofColour, { side: 2 }) : house.roofMat,
    seen = isEnd ? house.gableSide : house.photoSide,
    side = dormer.back ? -seen : seen,
    half = width / 2,
    // the distance from the wall of the house in to where the roof has reached a height
    behind = (Y) => -roofInset(house, Y),
    out = behind(sill),
    // a point of the dormer: to the right of its middle, up, and in front of the wall of the house
    at = (a, Y, o) =>
      isEnd
        ? [side * (length / 2 + o), Y, -side * (middle + a)]
        : [side * (middle + a), Y, side * (halfWidth + o)],
    isLean = shape == 'lean',
    outline = isLean ? [] : slopeOf({ shape, eave, ridge }, half),
    // the front above its eaves, from the right over the top to the left
    top = [
      ...outline.slice(1),
      ...outline
        .slice(1, -1)
        .reverse()
        .map(([a, Y]) => [-a, Y]),
    ];
  build.face(
    wallMat,
    at(-half, sill, out),
    at(half, sill, out),
    at(half, eave, out),
    ...top.map(([a, Y]) => at(a, Y, out)),
    at(-half, eave, out),
  );
  for (const e of [-1, 1]) {
    const back = behind(isLean ? ridge : eave);
    build.face(
      wallMat,
      at(e * half, sill, out),
      at(e * half, eave, out),
      at(e * half, isLean ? ridge : eave, back),
    );
    if (!isLean)
      addWingSlope(build, {
        ...{ e, at, out, half, behind, roofMat, boards },
        outline,
        isHip: false,
      });
  }
  if (isLean) {
    const reach = half + DORMER_OVERHANG;
    build.face(
      roofMat,
      at(-reach, eave + 0.08, out + DORMER_OVERHANG),
      at(reach, eave + 0.08, out + DORMER_OVERHANG),
      at(reach, ridge + 0.1, behind(ridge)),
      at(-reach, ridge + 0.1, behind(ridge)),
    );
    const [X, , Z] = at(0, 0, out + DORMER_OVERHANG);
    if (isEnd) build.box(0.05, 0.16, 2 * reach, boards, X, eave - 0.08, Z);
    else build.box(2 * reach, 0.16, 0.05, boards, X, eave - 0.08, Z);
  }
  for (const [code, u, ...rest] of dormer.features || [])
    addFeature({ ...house, outset: out, isOutbuilding: true }, face, side, [
      code,
      0.5 + (middle + (u - 0.5) * width) / (isEnd ? house.width : length),
      ...rest,
    ]);
}
