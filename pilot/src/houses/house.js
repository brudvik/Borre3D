/**
 * @file One ordinary house: walls, trim, chimneys, and calls for roof, windows and dormers.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { assumedFeatures } from './assumed-features.js';
import { FACADES, OLD_HOUSE, OUTBUILDING, ROOF_COLOURS, WALL_COLOURS, sharedTile } from './house-types.js';
import { addDormers, addGabledRoof, addHippedRoof } from './roofs.js';
import { addFeature } from './wall-features.js';
import { heightAt } from './wall-geometry.js';

/** The tops of all chimneys: metres east, north and above the sea. */
export const chimneys = [];

/**
 * Builds one house from its record in buildings.json.
 *
 * @param {?Object} record - record from the data files
 */
export function buildHouse(record) {
  const [x, y, angle, length, width, base, eaves, ridge] = record.box,
    name = record.name,
    build = createBuilder(x, y, base, angle, sharedTile(x, y)),
    isOutbuilding = OUTBUILDING.test(name),
    isOld = OLD_HOUSE.test(name),
    isHipped = record.shape == 'hip',
    mansard = name == 'v_mansard',
    drawn = FACADES[name] || {},
    hash = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) >>> 0,
    halfWidth = width / 2,
    slope = (ridge - eaves) / halfWidth,
    overhang = isOutbuilding ? 0.35 : 0.5;
  const clad =
      /^(red|darkRed|ochre|brown|untreated)$/.test(record.wall) ||
      (!isOld && !isOutbuilding && hash % 3 == 0),
    palette = WALL_COLOURS[record.wall],
    wallMat = paint(palette[hash % palette.length], { kind: clad ? 1 : 2, side: 2 }),
    roofMat = paint(ROOF_COLOURS[record.roof], { kind: 3, side: 2 }),
    whiteMat = '#f0eee5',
    trim = paint(record.wall == 'darkRed' ? '#d9cfbd' : whiteMat),
    frameMat = paint(drawn.trim || whiteMat),
    plinthMat = paint(isOld ? '#8b8880' : '#a3a098', { kind: 4 }),
    darkMat = paint('#24262a'),
    stoneMat = paint('#98958c', { kind: 4 }),
    doorColours = ['#6b3a2c', '#4a5a4c', '#7a5232', '#3f5468', '#8a6a3c'];
  for (const m of [trim, frameMat]) m.userData.noShadow = 1;
  const photoSide = -record.photoSide,
    gableSide = record.photoGable,
    plinth = isOutbuilding ? 0.08 : isOld ? 0.25 : 0.38;
  // cross section of the gable: [z, height]
  const profile = mansard
      ? [
          [halfWidth, eaves - 0.6],
          [halfWidth * 0.7, eaves + (ridge - eaves) * 0.62],
          [0, ridge],
          [-halfWidth * 0.7, eaves + (ridge - eaves) * 0.62],
          [-halfWidth, eaves - 0.6],
        ]
      : [
          [halfWidth, eaves],
          [0, ridge],
          [-halfWidth, eaves],
        ],
    wallTop = mansard ? eaves - 0.6 : eaves;

  for (const s of [-1, 1])
    build.face(
      wallMat,
      [-length / 2, 0, s * halfWidth],
      [length / 2, 0, s * halfWidth],
      [length / 2, wallTop, s * halfWidth],
      [-length / 2, wallTop, s * halfWidth],
    );
  for (const s of [-1, 1])
    isHipped
      ? build.face(
          wallMat,
          [(s * length) / 2, 0, -halfWidth],
          [(s * length) / 2, 0, halfWidth],
          [(s * length) / 2, eaves, halfWidth],
          [(s * length) / 2, eaves, -halfWidth],
        )
      : build.face(
          wallMat,
          [(s * length) / 2, 0, -halfWidth],
          [(s * length) / 2, 0, halfWidth],
          ...profile.map(([z, Y]) => [(s * length) / 2, Y, z]),
        );
  build.box(length + 0.1, 1.4 + plinth, width + 0.1, plinthMat, 0, -1.4, 0);
  if (!isOutbuilding) build.box(length + 0.14, 0.05, width + 0.14, trim, 0, plinth, 0);
  // roof with thickness, gutters, bargeboards and ridge
  const gutterMat = paint('#5b534b');
  if (isHipped) {
    addHippedRoof({
      length,
      width,
      overhang,
      halfWidth,
      eaves,
      slope,
      build,
      roofMat,
      ridge,
      trim,
      gutterMat,
    });
  } else {
    addGabledRoof({
      profile,
      halfWidth,
      overhang,
      name,
      length,
      photoSide,
      roofMat,
      gutterMat,
      build,
      trim,
      ridge,
      wallMat,
      eaves,
      isOutbuilding,
    });
  }
  // corner boards, cornice bands and trim
  const house = {
    eaves,
    isHipped,
    profile,
    length,
    width,
    build,
    halfWidth,
    isOutbuilding,
    hash,
    wallMat,
    trim,
    frameMat,
    darkMat,
    stoneMat,
    doorColours,
    roofMat,
    ridge,
    name,
    isOld,
    photoSide,
    plinth,
  };
  if ((!isOutbuilding && (isOld || hash % 2)) || /laave|n_g_/.test(name))
    for (const e of [-1, 1])
      for (const f of [-1, 1]) {
        build.box(
          0.16,
          wallTop - plinth,
          0.05,
          trim,
          e * (length / 2 - 0.05),
          plinth,
          f * (halfWidth + 0.02),
        );
        build.box(
          0.05,
          isHipped ? eaves - plinth : heightAt(house, halfWidth - 0.1) - plinth,
          0.16,
          trim,
          e * (length / 2 + 0.02),
          plinth,
          f * (halfWidth - 0.05),
        );
      }
  if (isOld && eaves > 4.2 && !isHipped) {
    for (const e of [-1, 1]) {
      build.box(length, 0.16, 0.05, trim, 0, 3.05, e * (halfWidth + 0.02));
      build.box(0.05, 0.16, width, trim, e * (length / 2 + 0.02), 3.05, 0);
    }
  }
  if (isOld && !isHipped && ridge - eaves > 2.3 && !/stor|langhus|hjorne|graatt/.test(name))
    for (const e of [-1, 1]) {
      const X = e * (length / 2 + overhang - 0.04),
        Y = ridge - 1;
      build.box(0.06, 0.1, (2 / slope) * 0.98, trim, X, Y, 0);
      build.box(0.06, 1, 0.1, trim, X, Y, 0);
      for (const f of [-1, 1]) build.box(0.05, 0.08, 1.05, trim, X, Y + 0.32, f * 0.42, f * 0.62);
    }

  // sides already drawn from close-ups: the crossroads, Wivestad's shop and Raveien 10
  const handDrawn =
    {
      stor1: ['l1', 'g1'],
      stor2: ['l1', 'g1'],
      langhus: ['l1'],
      hjorne: ['l1'],
      graatt: ['l-1', 'g1'],
      toetasjes: ['l-1', 'g1', 'g-1'],
    }[name] || [];
  if (name == 'toetasjes')
    build.face(
      paint('#7d2f31', { kind: 1, side: 2 }),
      ...[
        [-length / 2 - 0.1, 3.3],
        [length / 2 + 0.1, 3.3],
        [length / 2 + 0.1, wallTop],
        [-length / 2 - 0.1, wallTop],
      ].map(([X, Y]) => [X, Y, photoSide * (halfWidth + 0.012)]),
    );
  for (const d of ['l', 'g'])
    for (const s of [-1, 1]) {
      if (handDrawn.includes(d + s)) continue;
      const known = drawn[d] && s == (d == 'l' ? photoSide : gableSide);
      for (const q of known ? drawn[d] : assumedFeatures(house, d, s)) addFeature(house, d, s, q);
    }
  // chimneys
  if ((!isOutbuilding && length > 6.5 && ridge > 4.5) || name == 'v_verksted') {
    const wallMat = paint(hash % 3 ? '#8b5243' : '#b3aea2', { kind: hash % 3 ? 6 : 5 });
    for (const u of length > 11.5 ? [-0.2, 0.22] : [0.12]) {
      build.box(0.62, 1.55, 0.62, wallMat, u * length, ridge - 0.55, 0);
      build.box(0.76, 0.12, 0.76, stoneMat, u * length, ridge + 0.95, 0);
      build.box(0.4, 0.12, 0.4, darkMat, u * length, ridge + 1.03, 0);
      const along = u * length;
      chimneys.push([x + Math.cos(angle) * along, y + Math.sin(angle) * along, base + ridge + 1.15]);
    }
  }
  // ventilation cowls on the large barns
  if (/laave/.test(name) && length > 11)
    for (const u of length > 30 ? [-0.3, 0, 0.3] : [0]) {
      build.box(0.8, 0.9, 0.8, wallMat, u * length, ridge - 0.1, 0);
      build.gableRoof(
        roofMat,
        u * length - 0.4,
        u * length + 0.4,
        0,
        0.4,
        ridge + 0.8,
        ridge + 1.15,
        0.18,
        0.18,
      );
    }
  addDormers({ record, photoSide, halfWidth, eaves, slope, name, build, wallMat, roofMat, trim, frameMat });
}
