/**
 * @file The road signals at the level crossing by Borre station.
 *
 * NSB announced them in Gjengangeren on 1 September 1960: from 2 September a white light flashed slowly when the road
 * was clear, and a red one flashed fast when it was closed. Bells rang, and the barriers came down some seconds later.
 * No photo of them has been found, so the shape is that of common signals of the time: a dark shield with one lamp
 * above the other, on a post with a warning cross.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { lampIsLit } from './crossing-lamps.js';
import { STONE } from '../shading/masonry.js';

/** How strongly a lit lamp shines. */
const LAMP_STRENGTH = 2.2;

/**
 * Builds a signal for each direction.
 *
 * @param {number[][]} places - for each signal: metres east and north, and the angle it faces in radians
 * @returns {function(boolean, number): void} lights the lamps: is the road closed, and the time in seconds
 */
export function buildCrossingSignals(places) {
  const lamps = {
    white: standardMaterial({ color: linearColour('#d9d8d0'), emissive: linearColour('#fff6df') }),
    red: standardMaterial({ color: linearColour('#6d1712'), emissive: linearColour('#ff2a17') }),
  };
  const post = paint('#d8d5ca');
  const dark = paint('#1d1f20');
  const edge = paint('#e6e3d8');
  const crossRed = paint('#a5372c');
  const steel = paint('#8f908c', { metalness: 0.6, roughness: 0.35 });
  for (const [x, y, angle] of places) {
    const build = createBuilder(x, y, groundHeight(x, y), angle);
    build.box(0.5, 0.3, 0.5, paint('#9c9a92', { kind: STONE.concrete }), 0, -0.2, 0);
    build.box(0.1, 3.3, 0.1, post, 0, 0, 0);
    build.box(0.5, 0.95, 0.03, edge, 0, 1.75, 0.07);
    build.box(0.42, 0.87, 0.05, dark, 0, 1.79, 0.08);
    for (const [colour, height] of [
      ['red', 2.45],
      ['white', 2.0],
    ]) {
      build.add(
        new THREE.CylinderGeometry(0.105, 0.105, 0.04, 24),
        lamps[colour],
        0,
        height,
        0.12,
        Math.PI / 2,
      );
      build.box(0.24, 0.02, 0.14, dark, 0, height + 0.1, 0.17); // the hood
    }
    for (const turn of [-0.52, 0.52]) {
      build.box(1.1, 0.15, 0.025, crossRed, 0, 3.0, 0.07 + turn * 0.02, 0, 0, turn);
      build.box(1.02, 0.08, 0.03, edge, 0, 3.035, 0.075 + turn * 0.02, 0, 0, turn);
    }
    // the bell on top, a bowl of steel with its hammer
    build.box(0.05, 0.16, 0.05, dark, 0, 3.3, 0);
    build.add(new THREE.SphereGeometry(0.12, 18, 9, 0, 2 * Math.PI, 0, Math.PI / 2), steel, 0, 3.42, 0);
    build.box(0.03, 0.08, 0.03, dark, 0.13, 3.38, 0);
    build.finish();
    obstacles.push([x, y, 0, 0.25, 0.25]);
  }
  return (isClosed, time) => {
    for (const colour of ['white', 'red'])
      lamps[colour].emissiveIntensity = lampIsLit(colour, isClosed, time) ? LAMP_STRENGTH : 0;
  };
}
