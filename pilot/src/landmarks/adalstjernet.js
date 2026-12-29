/**
 * @file What was left of the peat works south of Adalstjernet: a rusty shed, and the narrow track with its trolleys.
 *
 * Borreminne 2007 (Egil Bexrud) tells about old sheds with roofs of corrugated iron, and a track that was grown over,
 * with trolleys lying upside down, in the middle of the 1950s. The shed is in the aerial photo of 1960. Where the
 * track ran along the cuttings is assumed.
 */
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { addBox, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { addGabledHouse, FARM_DARK, FARM_PLANKS, farmBuilder } from './farm-parts.js';

/** The shed: metres east and north, and direction in radians. */
const PEAT_SHED = [-1237, -1531.5, 1.45];

/** The trolleys: metres east and north, direction, and how far each has rolled over, in radians. */
const TROLLEYS = [
  [-1248, -1482, 1.7, Math.PI],
  [-1262.5, -1421, 0.9, 1.9],
];

/** Rusty iron. */
const RUST = paint('#6d4230', { kind: 1, side: 2 });

/** Rusty rails and wheels. */
const RAIL_RUST = paint('#55382c', { side: 2 });

/** The shed, whose door is gone. */
function addPeatShed() {
  const build = farmBuilder(PEAT_SHED);
  const size = { X: 3.2, Z: 2.2, eaves: 2.1, ridge: 3.1 };
  addGabledHouse(build, size, { walls: FARM_PLANKS, roof: RUST, trim: RUST, over: 0.3 });
  build.box(1.5, 1.9, 0.08, FARM_DARK, 0.4, 0, size.Z + 0.02);
  build.finish();
}

/** The two rails, 60 centimetres apart, on sleepers that show here and there. */
function layPeatTrack() {
  const line = SCENE.south.peatTrack;
  for (let i = 0; i + 1 < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i], line[i + 1]];
    const [long, angle] = [Math.hypot(bx - ax, by - ay), Math.atan2(by - ay, bx - ax)];
    const pieces = Math.ceil(long);
    for (let k = 0; k < pieces; k++) {
      const share = (k + 0.5) / pieces;
      const [x, y] = [ax + (bx - ax) * share, ay + (by - ay) * share];
      for (const e of [-0.3, 0.3])
        addBox(
          x - Math.sin(angle) * e,
          y + Math.cos(angle) * e,
          groundHeight(x, y),
          long / pieces,
          0.1,
          0.05,
          angle,
          RAIL_RUST,
        );
      if (k % 4 < 2) addBox(x, y, groundHeight(x, y) - 0.06, 0.14, 0.1, 1, angle, FARM_PLANKS);
    }
  }
}

/** The trolleys that lie beside the track, with their wheels in the air. */
function dropTrolleys() {
  for (const [x, y, angle, rolled] of TROLLEYS) {
    const build = farmBuilder([x, y, angle]);
    const [cos, sin] = [Math.cos(rolled), Math.sin(rolled)];
    /** A box that has rolled over together with the trolley. */
    const part = (w, h, d, material, X, up, Z) => {
      const middle = up + h / 2 - 0.35;
      build.box(w, h, d, material, X, 0.45 + middle * cos - Z * sin - h / 2, middle * sin + Z * cos, rolled);
    };
    part(1.7, 0.12, 0.9, RUST, 0, 0.32, 0);
    for (const e of [-1, 1]) {
      part(1.7, 0.5, 0.05, RUST, 0, 0.44, e * 0.45);
      part(0.05, 0.5, 0.9, RUST, e * 0.85, 0.44, 0);
      part(0.06, 0.06, 0.8, RAIL_RUST, e * 0.5, 0.14, 0);
      // three boxes on top of each other look round
      for (const side of [-0.32, 0.32])
        for (const [wide, high] of [
          [0.34, 0.14],
          [0.27, 0.27],
          [0.14, 0.34],
        ])
          part(wide, high, 0.06, RAIL_RUST, e * 0.5, 0.17 - high / 2, side);
    }
    build.finish();
    obstacles.push([x, y, angle, 1, 0.7]);
  }
}

/**
 * Builds the shed, the track and the trolleys.
 */
export function buildAdalstjernet() {
  addPeatShed();
  layPeatTrack();
  dropTrolleys();
}
