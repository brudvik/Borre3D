/**
 * @file Inside the cab of the locomotive: the places of the driver, one at each end, and the engine room between them.
 * How it was arranged is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture } from '../core/materials.js';
import { indoorPaint, indoorPicture } from '../core/indoor-light.js';

/** Name of the lamps in the cab, which are off when the train runs in the dark. */
export const CAB_LAMPS = 'cab';

/** Height of the floor above the rails. */
const CAB_FLOOR = 1.72;

/**
 * A round gauge with a pointer.
 *
 * @param {string} unit - what it shows
 */
function gaugeFace(unit) {
  return indoorPicture(
    CAB_LAMPS,
    canvasTexture(128, 128, (c) => {
      c.fillStyle = '#1b1a17';
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = '#ece7d6';
      c.beginPath();
      c.arc(64, 64, 56, 0, 7);
      c.fill();
      c.strokeStyle = c.fillStyle = '#1b1a17';
      c.lineWidth = 3;
      for (let i = 0; i <= 10; i++) {
        const angle = 2.4 + i * 0.45;
        c.beginPath();
        c.moveTo(64 + 40 * Math.cos(angle), 64 + 40 * Math.sin(angle));
        c.lineTo(64 + 52 * Math.cos(angle), 64 + 52 * Math.sin(angle));
        c.stroke();
      }
      c.font = '600 20px Arial,sans-serif';
      c.textAlign = 'center';
      c.fillText(unit, 64, 98);
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(64, 64);
      c.lineTo(38, 40);
      c.stroke();
    }),
  );
}

/**
 * Builds what is inside.
 *
 * @param {THREE.Group} group - gets the parts
 * @param {{length: number, width: number, eaves: number}} cab - half its length and width, and the height of its walls
 */
export function buildCabInterior(group, { length, width, eaves }) {
  const build = createBuilder(0, 0, 0, 0);
  const wood = indoorPaint(CAB_LAMPS, '#7a4a28', { roughness: 0.6 });
  const green = indoorPaint(CAB_LAMPS, '#7f8b74');
  const iron = indoorPaint(CAB_LAMPS, '#2a2b28', { roughness: 0.5, metalness: 0.3 });
  const brass = indoorPaint(CAB_LAMPS, '#b08f4d', { metalness: 0.6, roughness: 0.35 });
  const cream = indoorPaint(CAB_LAMPS, '#cfc8b0');
  const gauges = [gaugeFace('km/t'), gaugeFace('kg/cm²'), gaugeFace('V')];
  const [half, side] = [length - 0.06, width - 0.07];
  build.box(2 * half, 0.05, 2 * side, indoorPaint(CAB_LAMPS, '#4a3a2a'), 0, CAB_FLOOR - 0.05, 0);
  build.box(2 * half, 0.03, 2 * side, cream, 0, eaves - 0.04, 0);
  for (const e of [-1, 1]) {
    // the wall to the engine room, with its door
    build.box(0.04, eaves - CAB_FLOOR, 2 * side, wood, e * 1.18, CAB_FLOOR, 0);
    build.box(0.03, 1.75, 0.6, green, e * 1.2, CAB_FLOOR, -e * 0.7);
    // the desk stands to the right of the one who drives
    const Z = e * 0.62;
    build.box(0.42, 0.95, 0.5, green, e * (half - 0.32), CAB_FLOOR, Z);
    build.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), iron, e * (half - 0.32), CAB_FLOOR + 0.98, Z);
    build.box(0.34, 0.03, 0.045, brass, e * (half - 0.4), CAB_FLOOR + 1.02, Z, 0, 0.6);
    build.add(new THREE.SphereGeometry(0.035, 10, 8), iron, e * (half - 0.54), CAB_FLOOR + 1.07, Z + 0.1);
    for (const k of [0, 1]) {
      build.add(
        new THREE.CylinderGeometry(0.022, 0.022, 1.1, 8),
        brass,
        e * (half - 0.1),
        CAB_FLOOR + 0.6,
        Z + 0.33 + k * 0.08,
      );
      build.box(0.2, 0.025, 0.03, brass, e * (half - 0.2), CAB_FLOOR + 1.08 + k * 0.08, Z + 0.33 + k * 0.08);
    }
    build.box(0.06, 0.26, 0.78, wood, e * (half - 0.05), CAB_FLOOR + 1.12, 0);
    gauges.forEach((face, i) =>
      build.add(
        new THREE.CircleGeometry(0.095, 20),
        face,
        e * (half - 0.085),
        CAB_FLOOR + 1.25,
        (i - 1) * 0.24,
        0,
        (-e * Math.PI) / 2,
      ),
    );
    // a stool, and the cord of the whistle
    build.add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 18), wood, e * (half - 0.85), CAB_FLOOR + 0.62, Z);
    build.add(new THREE.CylinderGeometry(0.03, 0.12, 0.6, 10), iron, e * (half - 0.85), CAB_FLOOR + 0.3, Z);
    build.box(0.012, 0.5, 0.012, brass, e * (half - 0.35), eaves - 0.55, Z - 0.3);
    build.box(0.03, 0.09, 0.03, wood, e * (half - 0.35), eaves - 0.63, Z - 0.3);
  }
  // the transformer and the switches, seen through the narrow windows
  build.box(1.5, 1.2, 1.3, iron, 0, CAB_FLOOR, 0);
  for (let i = 0; i < 6; i++) {
    build.box(0.05, 0.7, 1.2, green, -0.7 + i * 0.28, CAB_FLOOR + 1.2, 0);
    build.box(0.02, 0.05, 1.5, brass, -0.62 + i * 0.28, CAB_FLOOR + 1.5, 0);
  }
  build.finish(group);
  for (const part of group.children) part.castShadow = false;
}
