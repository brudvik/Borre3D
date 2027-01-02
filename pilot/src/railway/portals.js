/**
 * @file The two portals of iron that carry the wires over all three tracks at Nykirke station.
 *
 * Widerøe's oblique photo BK 4506, taken after the overhead line came in 1957, shows both: one beside the level crossing
 * and one north of the station house. Their shadows are in the aerial photo of 18 May 1964. How the iron is put
 * together is assumed.
 */
import { vec3 } from '../core/helpers.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** Where the portals cross the main line, metres east and north. */
const PORTALS = [
  [-3876.6, 4967],
  [-3932.4, 5023.2],
];

/** Metres from the middle of the main line to the two posts: behind the platform, and beyond the goods track. */
const PORTAL_POSTS = [-3.5, 12.3];

/** Height of the beam over the rails, and how high the beam itself is, in metres. */
const [BEAM_AT, BEAM_HIGH] = [7.5, 0.55];

/** Metres along the line on each side of a portal where no other mast stands. */
const ROOM_FOR_PORTAL = 24;

/** Height of the rails over the line in metres. */
const OVER_SLEEPERS = 0.375;

/**
 * Where the wires are held up along a track: masts at even distances, and the portals.
 *
 * @param {Object} track - from createTrack
 * @param {number} first - distance to one of the masts in metres
 * @param {number} spacing - metres between the masts
 * @param {number} end - distance to where the masts end
 * @returns {{s: number, isPortal: boolean}[]} in order along the track
 */
export function placesOfMasts(track, first, spacing, end) {
  const places = PORTALS.map(([x, y]) => ({ s: track.distanceAt(x, y), at: [x, y], isPortal: true }))
    .filter(({ s, at }) => Math.hypot(track.at(s)[0] - at[0], track.at(s)[1] - at[1]) < 3)
    .map(({ s }) => ({ s, isPortal: true }));
  const portals = places.map(({ s }) => s);
  for (let s = first - Math.floor(first / spacing) * spacing; s < end; s += spacing)
    if (portals.every((portal) => Math.abs(portal - s) > ROOM_FOR_PORTAL))
      places.push({ s, isPortal: false });
  return places.sort((a, b) => a.s - b.s);
}

/**
 * Hangs the wires of one track from the beam of a portal.
 *
 * @param {THREE.Vector3[]} wires - the contact wire and the carrier under the beam
 * @param {Object} tools - `addRod`, and the materials `iron` and `insulator`, from overhead-line.js
 */
export function hangFromPortal([contact, carrier], { addRod, iron, insulator }) {
  const beam = carrier.clone().setY(contact.y - 5.6 + BEAM_AT);
  addRod(beam, carrier, 0.022, iron);
  addRod(beam.clone().lerp(carrier, 0.3), beam.clone().lerp(carrier, 0.9), 0.065, insulator);
  addRod(carrier, contact.clone().add(vec3(0, 0.12, 0)), 0.018, iron);
}

/**
 * Builds a portal: two posts and a beam of crossed iron.
 *
 * @param {Object} track - the main line, from createTrack
 * @param {number} s - metres along it
 * @param {Object} tools - `addRod`, and the material `iron`, from overhead-line.js
 */
export function raiseWirePortal(track, s, { addRod, iron }) {
  const [x, y, z, r] = track.at(s);
  const place = (beside) => [x - Math.sin(r) * beside, y + Math.cos(r) * beside];
  const at = (beside, height, along = 0) => {
    const [east, north] = place(beside);
    return vec3(east + Math.cos(r) * along, z + OVER_SLEEPERS + height, -(north + Math.sin(r) * along));
  };
  const [from, to] = PORTAL_POSTS;
  for (const beside of PORTAL_POSTS) {
    const foot = groundHeight(...place(beside)) - z - OVER_SLEEPERS - 0.3;
    for (const along of [-0.17, 0.17])
      addRod(at(beside, foot, along), at(beside, BEAM_AT + BEAM_HIGH, along), 0.045, iron);
    for (let height = foot + 0.3, way = 1; height < BEAM_AT; height += 0.55, way = -way)
      addRod(at(beside, height, -0.17 * way), at(beside, height + 0.55, 0.17 * way), 0.016, iron);
    obstacles.push([...place(beside), r, 0.3, 0.15]);
  }
  for (const height of [BEAM_AT, BEAM_AT + BEAM_HIGH]) addRod(at(from, height), at(to, height), 0.045, iron);
  const fields = Math.round((to - from) / 0.75);
  for (let i = 0; i < fields; i++) {
    const [left, right] = [i, i + 1].map((k) => from + ((to - from) * k) / fields);
    const [low, high] = i % 2 ? [BEAM_AT + BEAM_HIGH, BEAM_AT] : [BEAM_AT, BEAM_AT + BEAM_HIGH];
    addRod(at(left, low), at(right, high), 0.018, iron);
  }
}
