/**
 * @file The battery at Møringa that one can walk into, and the small rings of concrete around it from the war. Places
 * are from the aerial photo of 18 May 1964.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { STONE } from '../../shading/masonry.js';
import { buildBatteryGallery } from './battery-gallery.js';
import { buildGunPits } from './battery-pits.js';
import { BATTERY_BEND } from './battery-plan.js';

/** The rings: metres east and north, the radius inside, the height of the wall, and the opening in degrees. */
const WAR_RINGS = [
  [2541, 5531, 3, 0.75, 215],
  [2556.3, 5556.4, 1.1, 0.5, 250],
  [2515, 5600, 1, 0.5, 200],
];

/** Builds the rings of concrete, which most likely were for guns against aircraft. */
function castWarRings() {
  const concrete = paint('#b4afa3', { kind: STONE.concrete, side: 2 });
  for (const [x, y, radius, high, open] of WAR_RINGS) {
    const around = [0, 1, 2, 3].map((i) => i * (Math.PI / 2));
    const ground = Math.max(
      ...around.map((turn) => groundHeight(x + radius * Math.cos(turn), y + radius * Math.sin(turn))),
    );
    const build = createBuilder(x, y, ground, 0);
    const thick = radius > 2 ? 0.4 : 0.22;
    const gap = radius > 2 ? 0.3 : 0.5;
    // the lathe begins in the south and turns towards the east
    const start = ((open + 90) * Math.PI) / 180 + gap;
    const profile = [
      [radius, -1],
      [radius, high],
      [radius + thick, high],
      [radius + thick, -1],
    ].map((point) => new THREE.Vector2(...point));
    build.add(new THREE.LatheGeometry(profile, 32, start, 2 * (Math.PI - gap)), concrete, 0, 0, 0);
    build.add(new THREE.CylinderGeometry(radius, radius, 0.5, 30), concrete, 0, -0.21, 0);
    if (radius > 2) build.add(new THREE.CylinderGeometry(0.55, 0.6, 0.3, 18), concrete, 0, 0.15, 0);
    build.finish();
    const pieces = 12;
    for (let i = 0; i < pieces; i++) {
      const turn = start + gap * 0.5 + ((i + 0.5) * 2 * (Math.PI - gap * 1.5)) / pieces;
      const part = createBuilder(x, y, 0, turn - Math.PI / 2);
      part.obstruct(
        radius + thick / 2,
        0,
        thick / 2,
        ((radius + thick) * Math.PI) / pieces,
        ground - 1,
        ground + high,
      );
    }
  }
}

/** Builds the battery with its passage, its pits and its bank. */
export function buildMoringaBattery() {
  const settings = { door: '#4a4a48', trim: '#8a8578', dado: 1, height: 2.5, floor: 0 };
  const house = createOpenHouse('batteriet på Møringa', [...BATTERY_BEND, Math.PI / 2], settings, () => true);
  buildBatteryGallery(house);
  buildGunPits(house);
  house.finish();
  castWarRings();
}
