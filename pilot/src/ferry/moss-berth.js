/**
 * @file What the ferry berth in Moss had of its own: the white and black guide towers, a platform with a stair at each
 * end, and tall posts with ropes along the edge of the quay.
 *
 * The places are from the aerial photo of 1960. The looks follow a film from Moss in the 1950s (Østfoldmuseene), which
 * is used only to look at. The text on the towers cannot be read in it, so the words are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { QUAY_HEIGHT, SEA_LEVEL, besideBerth } from './berths.js';
import { QUAY_TOP, TARRED_TIMBER } from './quay-parts.js';
import { GANGWAY, STAIR_WHITE, addPipeRailing, blockCrossing } from './ramp.js';
import { DECKS } from './ship-plan.js';

/** The front of the quay where the ferry lies, with the water on the left. */
export const FERRY_FRONT = [
  [11433.2, 4610.6],
  [11433, 4703],
];

/** Height of the platform above the sea level of the map. */
const PLATFORM = DECKS.passengers + SEA_LEVEL;

/** Half the width of the stairs in metres. */
const FLIGHT_HALF = 1;

/** The two stairs: where the top and the foot are, in metres out from the ramp and to the side of the ship. */
const MOSS_FLIGHTS = [
  { top: [22.9, 8.3], foot: [16.3, 12.1] },
  { top: [33.5, 8.3], foot: [40, 12.7] },
];

/** Worn brown planks of steps and platform. */
const STEP_WOOD = paint('#5b4436', { kind: 1 });

/** Tar-black boards of the railings and the lower half of the towers. */
const DARK_RAIL = paint('#292320', { kind: 1 });

/** The lines on the guide towers. */
const TOWER_LINES = ['A/S ALPHA', 'BILFERGENE', 'MOSS – HORTEN', '12 AVGANGER', 'HVER DAG'];

/**
 * The two towers that guide the ship: white above, black below, with some lines of text.
 *
 * @param {Object} build - builder at the tip of the ship, with X out over the water
 */
export function buildMossTowers(build) {
  const white = paint('#d9d5c8', { kind: 1 });
  const text = standardMaterial({
    map: canvasTexture(512, 384, (c) => {
      c.fillStyle = '#d9d5c8';
      c.fillRect(0, 0, 512, 384);
      c.fillStyle = '#2b2a28';
      c.textAlign = 'center';
      c.font = '600 50px Arial,sans-serif';
      TOWER_LINES.forEach((line, i) => c.fillText(line, 256, 64 + i * 72, 480));
    }),
  });
  text.userData.isGlass = 1;
  for (const side of [-4.12, 4.12]) {
    build.box(0.78, 7.6, 1.85, DARK_RAIL, -0.55, -2.6, side);
    build.box(0.84, 4.1, 1.9, white, -0.55, 4.95, side);
    build.box(0.94, 0.08, 2, QUAY_TOP, -0.55, 9.05, side);
    // rubbing timbers towards the ship
    for (const e of [-0.6, 0.6]) build.box(0.2, 8.4, 0.3, TARRED_TIMBER, -0.06, -2.4, side + e);
    build.add(new THREE.PlaneGeometry(1.5, 1.12), text, -0.985, 7.5, side, 0, -Math.PI / 2);
  }
}

/**
 * One stair from the quay to the platform.
 *
 * @param {Object} berth - from BERTHS
 * @param {Map} parts - materials and geometries of the harbour
 * @param {{top: number[], foot: number[]}} flight - from MOSS_FLIGHTS
 */
function raiseFlight(berth, parts, { top, foot }) {
  const [[x0, y0], [x1, y1]] = [besideBerth(berth, ...foot), besideBerth(berth, ...top)];
  const [long, rise] = [Math.hypot(x1 - x0, y1 - y0), PLATFORM - QUAY_HEIGHT];
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const build = createBuilder(x0, y0, QUAY_HEIGHT, angle, parts);
  const steps = 34;
  for (let i = 0; i < steps; i++)
    build.box(
      long / steps + 0.07,
      0.05,
      2 * FLIGHT_HALF,
      STEP_WOOD,
      (long * (i + 0.5)) / steps,
      (rise * (i + 1)) / steps - 0.05,
      0,
    );
  const [slope, tilt] = [Math.hypot(long, rise), Math.atan2(rise, long)];
  for (const e of [-1, 1]) {
    const Z = e * (FLIGHT_HALF + 0.03);
    build.box(slope, 0.28, 0.08, STAIR_WHITE, long / 2, rise / 2 - 0.2, Z, 0, 0, tilt);
    build.box(slope, 0.16, 0.09, STAIR_WHITE, long / 2, rise / 2 + 0.98, Z, 0, 0, tilt);
    addPipeRailing(build, [0.1, 0.12, Z], [long - 0.1, rise, Z], DARK_RAIL, [0.42, 0.72]);
    // props under the middle and the upper part
    for (const u of [0.42, 0.75])
      build.box(0.18, rise * u - 0.1, 0.18, TARRED_TIMBER, long * u, -0.1, e * 0.85);
    build.obstruct(long / 2 + 0.2, Z, long / 2 - 0.2, 0.09, QUAY_HEIGHT - 1, PLATFORM + 1);
  }
  const at = (X) => [x0 + Math.cos(angle) * X, y0 + Math.sin(angle) * X];
  addFloor({
    at: at(long / 2),
    angle,
    half: [long / 2 + 0.05, FLIGHT_HALF - 0.05],
    heights: [QUAY_HEIGHT, PLATFORM],
    along: 'x',
  });
  // the corner between the stair and the platform
  addFloor({
    at: at(long + 0.6),
    angle,
    half: [0.62, FLIGHT_HALF - 0.05],
    heights: [PLATFORM, PLATFORM],
    along: 'x',
  });
}

/**
 * The platform in front of the waiting house, with a stair at each end, and the way over to the ship.
 *
 * @param {Object} build - builder at the tip of the ship, with X out over the water and the quay towards −Z
 * @param {Object} berth - from BERTHS
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildMossStairs(build, berth, parts) {
  // the ends of the platform follow the top step of each stair
  const [[northShip, northHouse], [southShip, southHouse]] = MOSS_FLIGHTS.map(({ top, foot }) => {
    const [out, side] = [top[0] - foot[0], top[1] - foot[1]].map(
      (d) => d / Math.hypot(top[0] - foot[0], top[1] - foot[1]),
    );
    const e = Math.sign(out) * FLIGHT_HALF;
    return [e, -e].map((d) => [top[0] + side * d, top[1] - out * d]);
  });
  const shape = new THREE.Shape(
    [northShip, southShip, southHouse, northHouse].map((corner) => new THREE.Vector2(...corner)),
  );
  const slab = (thick, material, Y) =>
    build.add(
      new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }),
      material,
      0,
      Y,
      0,
      -Math.PI / 2,
    );
  slab(0.07, STEP_WOOD, PLATFORM - 0.07);
  slab(0.2, TARRED_TIMBER, PLATFORM - 0.27);
  for (const out of [23.6, 26.8, 30.2, 33.1])
    for (const side of [7.72, 8.95]) {
      build.box(0.2, PLATFORM - QUAY_HEIGHT - 0.1, 0.2, TARRED_TIMBER, out, QUAY_HEIGHT - 0.1, -side);
      obstacles.push([
        ...besideBerth(berth, out, side),
        berth.out,
        0.12,
        0.12,
        QUAY_HEIGHT - 1,
        QUAY_HEIGHT + 2,
      ]);
    }
  for (const [out, e] of [
    [25.2, 1],
    [31.65, -1],
  ])
    build.box(5.6, 0.14, 0.1, TARRED_TIMBER, out, QUAY_HEIGHT + 3, -7.6, 0, 0, e * 1.02);

  const { out } = GANGWAY;
  const opening = GANGWAY.opening + 0.05;
  const [near, far] = [northShip[1], northHouse[1]];
  const rows = [0.25, 0.5, 0.75, 1];
  const rail = (from, to, material) =>
    addPipeRailing(build, [from[0], PLATFORM, -from[1]], [to[0], PLATFORM, -to[1]], material, rows);
  rail(northHouse, southHouse, DARK_RAIL);
  rail(northShip, [out - opening, near], STAIR_WHITE);
  rail([out + opening, near], southShip, STAIR_WHITE);
  for (const X of [-opening, opening]) rail([out + X, near], [out + X, 6.85], STAIR_WHITE);
  build.box(2 * opening, 0.09, near - 6.7, STEP_WOOD, out, PLATFORM - 0.1, -(near + 6.7) / 2);

  const floor = (along, across, half) =>
    addFloor({
      at: besideBerth(berth, along, across),
      angle: berth.out,
      half,
      heights: [PLATFORM, PLATFORM],
      along: 'x',
    });
  floor((MOSS_FLIGHTS[0].top[0] + MOSS_FLIGHTS[1].top[0]) / 2, (near + far) / 2, [5.2, (far - near) / 2]);
  floor(out, (near + 6.6) / 2, [GANGWAY.opening, (near - 6.6) / 2 + 0.2]);
  const block = ([x0, side0], [x1, side1]) =>
    obstacles.push([
      ...besideBerth(berth, (x0 + x1) / 2, (side0 + side1) / 2),
      berth.out,
      Math.abs(x1 - x0) / 2 + 0.05,
      Math.abs(side1 - side0) / 2 + 0.05,
      PLATFORM - 1,
      PLATFORM + 1,
    ]);
  block(northHouse, southHouse);
  block(northShip, [out - opening, near]);
  block([out + opening, near], southShip);
  blockCrossing(berth, near, PLATFORM);
  for (const flight of MOSS_FLIGHTS) raiseFlight(berth, parts, flight);
}

/**
 * The edge of the quay beside the ferry: posts that stand up above it with a rope between them, a light coping, white
 * bollards, and coils of rope.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildFerryFront(parts) {
  const rope = paint('#6a5238', { roughness: 1 });
  walkAlong(
    FERRY_FRONT,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, parts);
      // they are lower south of the ship
      const high = y > 4636 ? 0.78 : 0.3;
      build.add(
        new THREE.CylinderGeometry(0.17, 0.19, QUAY_HEIGHT + high + 2.6, 10),
        TARRED_TIMBER,
        0,
        (QUAY_HEIGHT + high - 2.6) / 2,
        0.02,
      );
      build.box(long + 0.02, 0.13, 0.62, STAIR_WHITE, 0, QUAY_HEIGHT - 0.03, 0.52);
      obstacles.push([x, y, angle, long / 2, 0.24, QUAY_HEIGHT - 1, QUAY_HEIGHT + 1]);
      if (high < 0.5) return;
      const hang = [-0.5, -0.25, 0, 0.25, 0.5].map(
        (u) => new THREE.Vector3((u + 0.5) * long, QUAY_HEIGHT + 0.36 + u * u * 0.9, 0.02),
      );
      build.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hang), 8, 0.03, 6), rope, 0, 0, 0);
    },
    3.45,
  );
  for (const y of [4695.5, 4668, 4648]) {
    const build = createBuilder(11434.7, y, QUAY_HEIGHT, 0, parts);
    build.add(new THREE.CylinderGeometry(0.3, 0.33, 0.42, 16), STAIR_WHITE, 0, 0.21, 0);
    build.add(new THREE.CylinderGeometry(0.35, 0.35, 0.09, 16), STAIR_WHITE, 0, 0.46, 0);
    for (let i = 0; i < 4; i++)
      build.add(
        new THREE.TorusGeometry(0.52 - i * 0.05, 0.055, 7, 22),
        rope,
        0.2,
        0.06 + i * 0.09,
        1.5,
        Math.PI / 2,
      );
    obstacles.push([11434.7, y, 0, 0.35, 0.35]);
  }
}
