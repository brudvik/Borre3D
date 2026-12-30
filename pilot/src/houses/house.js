/**
 * @file One ordinary house: walls, trim, and calls for roof, windows, wings, annexes and chimneys.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addAnnex, addChimneys } from './annexes.js';
import { addGableHood, addRidgeBelfry } from './belfries.js';
import { addBrokenRoof, brokenProfile } from './broken-roofs.js';
import { addDormer } from './dormers.js';
import { assumedFeatures } from './assumed-features.js';
import { addFlatRoof } from './flat-roof.js';
import { addCutRoof, addCutWalls, cutCornerWall } from './cut-corners.js';
import { cutProfile } from './half-hips.js';
import { foundationDepth, plinthKind, stepsBegin } from './footing.js';
import { FACADES, OLD_HOUSE, OUTBUILDING, ROOF_COLOURS, WALL_COLOURS, sharedTile } from './house-types.js';
import { addLeanRoof } from './lean-roof.js';
import { addLowerWalls } from './lower-walls.js';
import { addGabledRoof, addHippedRoof } from './roofs.js';
import { addStreetFront } from './street-front.js';
import { addFeature } from './wall-features.js';
import { heightAt } from './wall-geometry.js';
import { addRaisedPart, addWing, openingsInEaves } from './wings.js';
import { STONE } from '../shading/masonry.js';

/** Wings, annexes, chimneys and colours read from photos, by house name. */
const PARTS = DATA['house-parts'];

/** Sides already drawn from close-ups: the crossroads, Wivestad's shop and Raveien 10. */
const DRAWN_ELSEWHERE = {
  stor1: ['l1', 'g1', 'g-1'],
  stor2: ['l1', 'g1'],
  langhus: ['l1'],
  hjorne: ['l1'],
  graatt: ['l-1', 'g1'],
  toetasjes: ['l-1', 'g1', 'g-1'],
};

/**
 * Measurements, colours and materials of a house, which all its parts need.
 *
 * @param {Object} record - record from the data files
 * @param {Object} parts - from house-parts.json
 * @param {Object} drawn - from facades.json
 */
function describe(record, parts, drawn) {
  const [x, y, angle, length, width, base, eaves, ridge] = record.box,
    name = record.name,
    isOutbuilding = record.isOutbuilding ?? OUTBUILDING.test(name),
    isOld = record.isOld ?? OLD_HOUSE.test(name),
    hash = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) >>> 0,
    halfWidth = width / 2,
    isLean = record.shape == 'lean',
    clad =
      parts.boarded ??
      (/^(red|darkRed|ochre|brown|untreated)$/.test(record.wall) ||
        (!isOld && !isOutbuilding && hash % 3 == 0)),
    palette = WALL_COLOURS[record.wall] ?? [record.wall],
    wallMat = paint(parts.wallColour ?? palette[hash % palette.length], {
      kind: parts.wallKind ?? (clad ? 1 : 2),
      side: 2,
    }),
    white = '#f0eee5',
    trim = paint(drawn.boards || (record.wall == 'darkRed' ? '#d9cfbd' : white)),
    frameMat = paint(drawn.trim || white);
  for (const m of [trim, frameMat]) m.userData.noShadow = 1;
  return {
    name,
    box: record.box,
    build: createBuilder(x, y, base, angle, sharedTile(x, y)),
    length,
    width,
    halfWidth,
    eaves,
    ridge,
    // of a broken roof, the slope above the knee
    slope: parts.knee
      ? (ridge - parts.knee[1]) / (halfWidth - parts.knee[0])
      : (ridge - eaves) / (isLean ? width : halfWidth),
    knee: parts.knee,
    overhang: isOutbuilding ? 0.35 : 0.5,
    deep: foundationDepth(record.box, parts.deep),
    plinth: parts.plinth ?? (isOutbuilding ? 0.08 : isOld ? 0.25 : 0.38),
    // the walls below a flat roof end at the eaves on all sides, as below a hipped one
    isHipped: record.shape == 'hip' || !!parts.flat,
    isLean, // one slope, highest at the wall l1
    halfHip: parts.halfHip,
    cut: parts.cut,
    isOutbuilding,
    // nobody has curtains and potted plants in a barn or a factory
    isBare: record.isBare ?? isOutbuilding,
    isOld,
    hash,
    photoSide: -record.photoSide,
    gableSide: record.photoGable,
    // cross section of the gable: [distance from the middle, height]
    profile: parts.knee
      ? brokenProfile(parts.knee, halfWidth, eaves, ridge)
      : [[halfWidth, isLean ? ridge : eaves], ...(isLean ? [] : [[0, ridge]]), [-halfWidth, eaves]],
    wallMat,
    roofMat: paint(ROOF_COLOURS[record.roof] ?? record.roof, { kind: parts.flat ? 5 : 3, side: 2 }),
    // on a slope, the boards of a shed go down to the ground
    plinthMat:
      isOutbuilding && parts.deep && !parts.plinthColour
        ? wallMat
        : paint(parts.plinthColour ?? (isOld ? '#8b8880' : '#a3a098'), { kind: plinthKind(parts, isOld) }),
    stoneMat: paint('#98958c', { kind: STONE.granite }),
    darkMat: paint('#24262a'),
    gutterMat: paint('#5b534b'),
    trim,
    boards: trim,
    frameMat,
    doorColours: ['#6b3a2c', '#4a5a4c', '#7a5232', '#3f5468', '#8a6a3c'],
  };
}

/**
 * Builds the walls and the foundation.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} [gableColour] - colour of the gable in the photo, when it is not like the other walls
 */
function buildHouseWalls(house, gableColour) {
  const { build, length, width, isHipped, halfWidth, profile, wallMat, plinthMat, plinth } = house,
    { isOutbuilding, trim, gableSide } = house;
  for (const s of [-1, 1])
    build.face(
      wallMat,
      [-length / 2, 0, s * halfWidth],
      [length / 2, 0, s * halfWidth],
      [length / 2, heightAt(house, s * halfWidth), s * halfWidth],
      [-length / 2, heightAt(house, s * halfWidth), s * halfWidth],
    );
  const top = isHipped
    ? [profile[0], profile.at(-1)]
    : house.halfHip
      ? cutProfile(house.halfHip, profile, house.overhang)
      : profile;
  for (const s of [-1, 1]) {
    const X = (s * length) / 2;
    build.face(
      s == gableSide && gableColour ? paint(gableColour, { kind: 1, side: 2 }) : wallMat,
      [X, 0, -halfWidth],
      [X, 0, halfWidth],
      ...top.map(([z, Y]) => [X, Y, z]),
    );
  }
  build.box(length + 0.1, house.deep + plinth, width + 0.1, plinthMat, 0, -house.deep, 0);
  if (!isOutbuilding) build.box(length + 0.14, 0.05, width + 0.14, trim, 0, plinth, 0);
}

/**
 * Corner boards, cornice bands and the decorated gables of old houses.
 *
 * @param {Object} house - measurements and materials of the house
 */
function addTrim(house) {
  const { build, name, length, width, halfWidth, eaves, ridge, slope, plinth, overhang } = house,
    { isOutbuilding, isOld, isHipped, hash, trim } = house;
  if (!house.cut && ((!isOutbuilding && (isOld || hash % 2)) || /laave|n_g_/.test(name)))
    for (const e of [-1, 1])
      for (const f of [-1, 1]) {
        build.box(
          0.16,
          heightAt(house, f * halfWidth) - plinth,
          0.05,
          trim,
          e * (length / 2 - 0.05),
          plinth,
          f * (halfWidth + 0.02),
        );
        build.box(
          0.05,
          isHipped ? eaves - plinth : heightAt(house, f * (halfWidth - 0.1)) - plinth,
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
  if (
    isOld &&
    !isHipped &&
    !house.isLean &&
    !house.halfHip &&
    !house.knee &&
    ridge - eaves > 2.3 &&
    !/stor|langhus|hjorne|graatt/.test(name)
  )
    for (const e of [-1, 1]) {
      const X = e * (length / 2 + overhang - 0.04),
        Y = ridge - 1;
      build.box(0.06, 0.1, (2 / slope) * 0.98, trim, X, Y, 0);
      build.box(0.06, 1, 0.1, trim, X, Y, 0);
      for (const f of [-1, 1]) build.box(0.05, 0.08, 1.05, trim, X, Y + 0.32, f * 0.42, f * 0.62);
    }
}

/**
 * Is this place on a wall behind an annex or a wing?
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} parts - from house-parts.json
 * @param {string} face - 'l' for the long wall, 'g' for the gable
 * @param {number} side - side of the house, -1 or 1
 * @param {number} along - position along the wall, 0..1
 */
function isBehindPart(house, { wings = [], annexes = [] }, face, side, along) {
  const front = face == 'l' ? house.photoSide : house.gableSide,
    a = (along - 0.5) * (face == 'l' ? house.length : house.width),
    built = [...wings.filter((wing) => wing.out > 0.1).map((wing) => ({ face: 'l', ...wing })), ...annexes];
  return built.some(
    (part) =>
      part.face == face && side == (part.back ? -front : front) && a > part.from - 0.7 && a < part.to + 0.7,
  );
}

/**
 * Builds one house from its record in buildings.json.
 *
 * @param {Object} record - record from the data files
 * @param {Object} [parts] - as in house-parts.json
 * @param {Object} [drawn] - as in facades.json; `l1`, `l-1`, `g1` and `g-1` are the four walls by their side
 */
export function buildHouse(record, parts = PARTS[record.name] || {}, drawn = FACADES[record.name] || {}) {
  if (record.shape == 'plot') return; // not built yet in 1960
  const { name } = record,
    house = describe(record, parts, drawn),
    { build, length, ridge, halfWidth, eaves, photoSide, gableSide, isHipped, wallMat, roofMat } = house;
  const wings = parts.wings ?? (record.dormers || []),
    openings = (side) => openingsInEaves(house, { ...parts, wings }, side);
  if (house.cut) addCutWalls(house);
  else buildHouseWalls(house, parts.gableColour);
  if (parts.flat) addFlatRoof(house, parts.flat);
  else if (house.cut) addCutRoof(house);
  else if (house.knee) addBrokenRoof(house, openings);
  else if (isHipped) addHippedRoof(house);
  else if (house.isLean) addLeanRoof(house);
  else addGabledRoof(house, openings);
  addTrim(house);
  for (const wing of wings) addWing(house, wing);
  if (parts.lower) addLowerWalls(house, parts.lower, wings);
  for (const part of parts.raised || []) addRaisedPart(house, part);
  for (const dormer of parts.dormers || []) addDormer(house, dormer);
  for (const annex of parts.annexes || []) addAnnex(house, annex);
  if (parts.belfry != null) addRidgeBelfry(house, parts.belfry);
  if (parts.hood) addGableHood(house, parts.hood);

  if (name == 'toetasjes')
    build.face(
      paint('#7d2f31', { kind: 1, side: 2 }),
      ...[
        [-length / 2 - 0.1, 3.3],
        [length / 2 + 0.1, 3.3],
        [length / 2 + 0.1, eaves],
        [-length / 2 - 0.1, eaves],
      ].map(([X, Y]) => [X, Y, photoSide * (halfWidth + 0.012)]),
    );
  for (const face of ['l', 'g'])
    for (const side of [-1, 1]) {
      if (DRAWN_ELSEWHERE[name]?.includes(face + side)) continue;
      const front = parts.fronts?.[face + side];
      if (front) {
        addStreetFront(house, face + side, front);
        continue;
      }
      const seen = side == (face == 'l' ? photoSide : gableSide) ? drawn[face] : null;
      const known = drawn[face + side] ?? seen;
      const features = known ?? assumedFeatures(house, face, side);
      house.stepsFrom = (wall) => stepsBegin(house, parts, features, wall);
      for (const feature of features)
        if (known || !isBehindPart(house, parts, face, side, feature[1]))
          addFeature(house, face, side, feature);
    }
  if (parts.fronts?.c) addStreetFront(cutCornerWall(house), 'l1', parts.fronts.c);
  addChimneys(house, parts.chimneys);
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
}
