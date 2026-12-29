/**
 * @file The fittings of the coaches: varnished wood, lamps on the ribs of the ceiling, coat hooks, the wall with
 * windows between smokers and others, a map of the line, and the hand brake. From photos of litra Co4c, 1951 and 1954.
 */
import { signTexture } from '../core/building-parts.js';
import { indoorPaint, indoorPicture, lampGlobe } from '../core/indoor-light.js';
import { canvasTexture, paint } from '../core/materials.js';
import { openWall } from '../core/open-walls.js';
import { STATIONS } from './stations.js';
import { arch, extrudeProfile } from './vehicle-parts.js';

/** Name of the lamps in the coaches. */
export const COACH_LAMPS = 'coach';

/** The veneer, made on first use. */
let veneerPaint = null;

/** Varnished veneer in tall panels with thin joints. */
export function veneer() {
  if (veneerPaint) return veneerPaint;
  // numbers of its own, so that nothing else in the model is moved
  let step = 0;
  const some = (from, to) => from + (to - from) * Math.abs((Math.sin(++step * 12.9898) * 43758.5453) % 1);
  const map = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#7b4826';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = some(0, w);
      c.strokeStyle = `rgba(${some(0, 1) < 0.55 ? '52,24,8' : '176,112,62'},${some(0.05, 0.17)})`;
      c.lineWidth = some(0.6, 2.6);
      c.beginPath();
      c.moveTo(x, 0);
      c.bezierCurveTo(x + some(-9, 9), h * 0.33, x + some(-9, 9), h * 0.66, x, h);
      c.stroke();
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.9, 0.42);
  veneerPaint = indoorPicture(COACH_LAMPS, map);
  veneerPaint.roughness = 0.38;
  return veneerPaint;
}

/**
 * Bowls of glass on both sides of every second rib, each with a round grating for the air beside it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} ribs - where the ribs are, along the coach
 * @param {function(number): number} ceiling - height of the ceiling at some distance from the middle
 */
export function addCeilingLamps(build, ribs, ceiling) {
  const brass = indoorPaint(COACH_LAMPS, '#a98f56', { metalness: 0.6, roughness: 0.4 });
  const dark = indoorPaint(COACH_LAMPS, '#3c3a35');
  ribs.forEach((X, i) => {
    if (i % 2) return;
    for (const side of [-1, 1]) {
      const [lamp, vent] = [side * 0.66, side * 0.36];
      const tilt = side * 0.25;
      build.add(
        new THREE.CylinderGeometry(0.115, 0.125, 0.035, 20),
        brass,
        X,
        ceiling(lamp) - 0.02,
        lamp,
        tilt,
      );
      build.add(
        new THREE.SphereGeometry(0.1, 18, 8, 0, 7, Math.PI / 2, Math.PI / 2),
        lampGlobe(COACH_LAMPS),
        X,
        ceiling(lamp) - 0.035,
        lamp,
        tilt,
      );
      build.add(
        new THREE.CylinderGeometry(0.085, 0.095, 0.03, 18),
        brass,
        X,
        ceiling(vent) - 0.02,
        vent,
        tilt / 2,
      );
      for (let k = -2; k <= 2; k++)
        build.box(0.13 - Math.abs(k) * 0.022, 0.006, 0.014, dark, X, ceiling(vent) - 0.042, vent + k * 0.028);
    }
  });
}

/**
 * Coat hooks and ashtrays on the posts between the windows, and rolled up blinds above them.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} posts - middle of every post, along the coach
 * @param {number[]} windows - middle of every pair of windows
 */
export function addWallThings(build, posts, windows) {
  const brass = indoorPaint(COACH_LAMPS, '#a98f56', { metalness: 0.6, roughness: 0.4 });
  const steel = indoorPaint(COACH_LAMPS, '#a9a89f', { metalness: 0.5, roughness: 0.4 });
  const cloth = indoorPaint(COACH_LAMPS, '#8a7a52');
  for (const side of [-1, 1]) {
    for (const X of posts) {
      const Z = side * 1.425;
      build.box(0.05, 0.12, 0.012, brass, X, 3.0, Z);
      for (const [y, out] of [
        [3.08, 0.08],
        [3.01, 0.05],
      ]) {
        build.box(0.014, 0.014, out, brass, X, y, Z - (side * out) / 2);
        build.add(new THREE.SphereGeometry(0.014, 8, 6), brass, X, y + 0.014, Z - side * out);
      }
      build.box(0.11, 0.055, 0.045, steel, X, 1.96, Z - side * 0.02);
      build.box(0.12, 0.012, 0.055, steel, X, 2.012, Z - side * 0.022);
    }
    for (const X of windows) {
      build.add(
        new THREE.CylinderGeometry(0.026, 0.026, 1.0, 10),
        cloth,
        X,
        3.075,
        side * 1.39,
        0,
        0,
        Math.PI / 2,
      );
      build.box(0.98, 0.025, 0.012, cloth, X, 3.02, side * 1.39);
      build.box(0.006, 0.16, 0.006, brass, X, 2.87, side * 1.39);
      build.add(new THREE.SphereGeometry(0.012, 8, 6), brass, X, 2.86, side * 1.39);
    }
  }
}

/**
 * The wall across the saloon, with a window on each side of the aisle and a sign above the opening.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - where it is
 * @param {number} floor - height of the floor above the rails
 */
export function addPartition(build, X, floor) {
  const wood = veneer();
  const dark = indoorPaint(COACH_LAMPS, '#54301a', { roughness: 0.5 });
  const cream = indoorPaint(COACH_LAMPS, '#e4e0d2');
  const [door, panes] = [
    [-0.5, 0.14, floor, 3.2],
    [
      [-1.3, -0.62, 2.12, 3.06],
      [0.26, 1.3, 2.12, 3.06],
    ],
  ];
  openWall(
    build,
    { side: 'g', at: X, from: -1.42, to: 1.42, bottom: floor, top: 3.3, openings: [door, ...panes] },
    [{ material: wood, thickness: 0.045, offset: 0 }],
  );
  build.box(0.03, 0.16, 2.84, cream, X, 3.3, 0);
  extrudeProfile(build, arch(1.44, 3.44, 3.86), X - 0.015, X + 0.015, cream);
  const frame = (a, b, y0, y1) => {
    for (const Z of [a, b]) build.box(0.07, y1 - y0 + 0.05, 0.05, dark, X, y0 - 0.025, Z);
    build.box(0.07, 0.05, b - a, dark, X, y1, (a + b) / 2);
    if (y0 > floor) build.box(0.07, 0.05, b - a, dark, X, y0 - 0.05, (a + b) / 2);
  };
  frame(...door);
  const glass = paint('#d5e2df', { transparent: true, opacity: 0.14, roughness: 0.05, depthWrite: false });
  for (const [a, b, y0, y1] of panes) {
    frame(a, b, y0, y1);
    build.box(0.008, y1 - y0, b - a, glass, X, y0, (a + b) / 2);
  }
  const sign = (text) =>
    indoorPicture(
      COACH_LAMPS,
      signTexture(text, '#efeadb', '#1f1d1a', 384, 72, '600 40px Arial,sans-serif', '#5a4a38'),
    );
  for (const [e, text] of [
    [-1, 'Røykere'],
    [1, 'Ikke-røykere'],
  ])
    build.add(
      new THREE.PlaneGeometry(0.5, 0.094),
      sign(text),
      X + e * 0.04,
      3.34,
      -0.18,
      0,
      (e * Math.PI) / 2,
    );
}

/**
 * A framed map of the line with its stations.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - of the wall
 * @param {number} e - 1 when it is seen from the side towards Horten, and -1 from the other
 * @param {number[]} place - height of its middle, and Z
 */
export function hangLineMap(build, X, e, [Y, Z]) {
  const map = canvasTexture(768, 320, (c, w, h) => {
    c.fillStyle = '#ece4cb';
    c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = '#1f1d1a';
    c.textAlign = 'center';
    c.font = '700 34px Georgia,serif';
    c.fillText('Skoppum – Horten', w / 2, 52);
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(60, 230);
    c.lineTo(w - 140, 230);
    c.stroke();
    STATIONS.forEach(({ name, isStaffed }, i) => {
      const x = 60 + ((w - 200) * i) / (STATIONS.length - 1);
      c.fillStyle = isStaffed ? '#9c2f22' : '#ece4cb';
      c.beginPath();
      c.arc(x, 230, 13, 0, 7);
      c.fill();
      c.lineWidth = 4;
      c.stroke();
      c.save();
      c.translate(x + 6, 206);
      c.rotate(-0.62);
      c.fillStyle = '#1f1d1a';
      c.textAlign = 'left';

      c.font = `${isStaffed ? 700 : 400} 25px Georgia,serif`;
      c.fillText(name, 0, 0);
      c.restore();
    });
  });
  const wood = indoorPaint(COACH_LAMPS, '#54301a', { roughness: 0.5 });
  build.box(0.02, 0.4, 0.88, wood, X + e * 0.012, Y - 0.2, Z);
  build.add(
    new THREE.PlaneGeometry(0.82, 0.342),
    indoorPicture(COACH_LAMPS, map),
    X + e * 0.024,
    Y,
    Z,
    0,
    (e * Math.PI) / 2,
  );
}

/**
 * The hand brake and the fire extinguisher in a vestibule.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - of the end wall, inside
 * @param {number} floor - height of the floor above the rails
 */
export function addVestibuleThings(build, X, floor) {
  const e = Math.sign(X);
  const iron = indoorPaint(COACH_LAMPS, '#2c2b28', { roughness: 0.45 });
  const red = indoorPaint(COACH_LAMPS, '#a5281f', { roughness: 0.4 });
  const steel = indoorPaint(COACH_LAMPS, '#a9a89f', { metalness: 0.5, roughness: 0.4 });
  const [at, Z] = [X - e * 0.13, 0.72];
  build.add(new THREE.CylinderGeometry(0.022, 0.03, 1.0, 10), steel, at, floor + 0.5, Z);
  build.add(new THREE.TorusGeometry(0.17, 0.016, 8, 26), iron, at, floor + 1.02, Z, Math.PI / 2);
  for (const turn of [0, Math.PI / 2]) build.box(0.33, 0.014, 0.02, iron, at, floor + 1.013, Z, 0, turn);
  build.add(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 8), iron, at + 0.17, floor + 1.07, Z);
  build.add(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 16), red, at + e * 0.03, floor + 0.75, -0.78);
  build.add(
    new THREE.SphereGeometry(0.065, 12, 6, 0, 7, 0, Math.PI / 2),
    red,
    at + e * 0.03,
    floor + 0.96,
    -0.78,
  );
  build.box(0.03, 0.06, 0.09, iron, at + e * 0.03, floor + 1.01, -0.78);
}
