/**
 * @file The two magazines by the basin at Karljohansvern, and the navy museum on the ground floor of Magasin A.
 *
 * What is drawn is from Widerøe 181760 and 181761 from 1967, photos on Wikimedia Commons, the aerial photo from
 * 1964, and the laser heights.
 */
import { groundHeight } from '../../core/terrain.js';
import { createBuilder } from '../../core/builder.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { MAGAZINES, MAGAZINE, MAGAZINE_HEIGHTS, magazineLength, magazineLooks } from './magazine-plan.js';
import { buildLowStore, buildMagazineRoof } from './magazine-roof.js';
import { buildLongWall, buildMagazineEnd } from './magazine-walls.js';
import { MUSEUM, buildMuseum } from './museum-rooms.js';
import { layTorpedoBoat } from './torpedo-boat.js';

/**
 * What can be seen of a magazine from outside.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from magazineLooks
 * @param {string} name - `a` or `b`
 */
function buildMagazine(build, looks, name) {
  const plan = MAGAZINES[name];
  for (const e of [-1, 1]) {
    buildLongWall(build, looks, name, plan, e);
    buildMagazineEnd(build, looks, name, e > 0 ? magazineLength(plan) : 0, e);
  }
  buildMagazineRoof(build, looks, name, plan);
}

/** Where a magazine stands: its south-west end, the height of its ground, and its direction in radians. */
function placeOf({ from: [x, y], turn }, along) {
  const angle = (turn * Math.PI) / 180;
  return [x, y, groundHeight(x + Math.cos(angle) * along, y + Math.sin(angle) * along), angle];
}

/**
 * Builds the magazines and the museum.
 */
export function buildMagazines() {
  const looks = magazineLooks();
  const settings = {
    door: '#5b4a3b',
    trim: '#e3dfd3',
    frame: '#b9bab4',
    floor: MUSEUM.floor,
    height: MUSEUM.ceiling,
    centre: [(MUSEUM.reach[0] + MUSEUM.reach[1]) / 2, 0],
  };
  const house = createOpenHouse('marinemuseet', placeOf(MAGAZINES.a, 130), settings, () => true);
  buildMagazine(house.outer, { ...looks, clear: house.look.glass }, 'a');
  buildMuseum(house, looks);
  const { half } = MAGAZINE;
  const { eaves } = MAGAZINE_HEIGHTS;
  const long = magazineLength(MAGAZINES.a);
  const [west, east] = MUSEUM.reach;
  house.outer.obstruct(west / 2, 0, west / 2, half, -3, eaves);
  house.outer.obstruct((east + long) / 2, 0, (long - east) / 2, half, -3, eaves);
  house.finish();
  const build = createBuilder(...placeOf(MAGAZINES.b, 50));
  buildMagazine(build, looks, 'b');
  const other = magazineLength(MAGAZINES.b);
  build.obstruct(other / 2, 0, other / 2, half, -3, eaves);
  buildLowStore(build, looks, other, 141.6 - other);
  build.finish();
  layTorpedoBoat();
}
