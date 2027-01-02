/**
 * @file Masts, brackets and wires, and the lamp posts at the station.
 */
import { SCENE, vec3 } from '../core/helpers.js';
import { linearColour, paint } from '../core/materials.js';
import { addMesh, mergeGeometries, obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { groundHeight, insideDetailed } from '../core/terrain.js';
import { LEVEL_CROSSINGS, besideCrossingRoad } from './crossings.js';
import { raiseWirePortal, hangFromPortal, placesOfMasts } from './portals.js';

/** Height of the contact wire above the rails in metres. */
export const WIRE_HEIGHT = 5.6;

/** Height of the wire that carries it. */
export const CARRIER_HEIGHT = 6.95;

/** The two wires under a road bridge, where there is little room. */
const UNDER_BRIDGE = [4.95, 5.2];

/** From the middle of the track to the masts, in metres. */
const MAST_DISTANCE = 2.75;

/**
 * Where the masts stand to the right of the track, seen towards Horten and Skoppum: from one point to another, metres
 * east and north. Widerøe's photos of 1960 show them there on both sides of the halt Steinsnes. That they change sides
 * at the crossings in the south and in the north is assumed. The others are their shadows in the aerial photos of 1960
 * and 1964: south of Adal station, north of it, and from Kimestad. In the last two, one end is assumed.
 */
const MASTS_TO_THE_RIGHT = [
  [
    [1036.2, 1668.4],
    [1499.9, 2511.3],
  ],
  [
    [-2932.5, -2530],
    [-2942, -2273],
  ],
  [
    [-2986, -2035],
    [-3037, -1710],
  ],
  [
    [-2846, -510],
    [-2660, 480],
  ],
];

/** From the edge of a road to the nearest mast, in metres. */
const ROOM_BESIDE_ROAD = 1.6;

/** Metres between the masts on the longest stretches. */
const LONGEST_SPAN = 57;

/** Rods and posts by material, collected until everything is built. */
const rods = new Map();

/** Ends of all pieces of wire, two points for each. */
const wirePoints = [];

/** Materials of masts, brackets and insulators. */
export const lineMaterials = {
  wood: paint('#4f4034'),
  iron: paint('#565b5c', { metalness: 0.3 }),
  insulator: paint('#6b3b2a', { roughness: 0.3 }),
};

/**
 * Keeps a piece until everything is built.
 *
 * @param {THREE.Material} material - material
 * @param {THREE.BufferGeometry} geometry - the piece, in place
 */
function keepRod(material, geometry) {
  if (!rods.has(material)) rods.set(material, []);
  rods.get(material).push(geometry);
}

/**
 * Adds a rod between two points.
 *
 * @param {THREE.Vector3} a - one end
 * @param {THREE.Vector3} b - the other end
 * @param {number} radius - radius in metres
 * @param {THREE.Material} material - material
 */
export function addRod(a, b, radius, material) {
  const along = b.clone().sub(a);
  const geometry = new THREE.CylinderGeometry(radius, radius, along.length(), 6, 1).toNonIndexed();
  const turn = new THREE.Quaternion().setFromUnitVectors(vec3(0, 1, 0), along.normalize());
  const middle = a.clone().add(b).multiplyScalar(0.5);
  geometry.applyMatrix4(new THREE.Matrix4().compose(middle, turn, vec3(1, 1, 1)));
  keepRod(material, geometry);
}

/**
 * Adds a wire through some points.
 *
 * @param {THREE.Vector3[]} points - points of the wire
 */
function addWire(points) {
  for (let i = 1; i < points.length; i++) wirePoints.push(...points[i - 1].toArray(), ...points[i].toArray());
}

/**
 * Hangs the wires between two supports: the carrier sags, and holds the contact wire up.
 *
 * @param {THREE.Vector3[]} from - contact wire and carrier at the first support
 * @param {THREE.Vector3[]} to - the same at the next one
 */
export function hangWires([a, A], [b, B]) {
  addWire([a, b]);
  const parts = 10,
    sag = 0.85 * Math.min(1, a.distanceTo(b) / LONGEST_SPAN) ** 2,
    carrier = [];
  for (let k = 0; k <= parts; k++) {
    const u = k / parts,
      p = A.clone().lerp(B, u),
      below = a.clone().lerp(b, u);
    p.y = Math.max(below.y + 0.1, p.y - Math.sin(u * Math.PI) * sag);
    carrier.push(p);
    if (k && k < parts && k % 2) addWire([p, below]);
  }
  addWire(carrier);
}

/**
 * Where a mast stands when it should not be in a road that crosses the track: as near as possible.
 *
 * @param {Object} track - from createTrack
 * @param {number} s - distance along the track in metres
 * @param {number} beside - metres to the left of the track, negative to the right
 */
function besideRoads(track, s, beside) {
  const isClear = (at) => {
    const [x, y, , r] = track.at(at);
    const place = [x - Math.sin(r) * beside, y + Math.cos(r) * beside];
    return LEVEL_CROSSINGS.every((crossing) => besideCrossingRoad(crossing, ...place) > ROOM_BESIDE_ROAD);
  };
  for (let step = 0; step < 20; step += 0.5)
    for (const at of [s + step, s - step]) if (isClear(at)) return at;
  return s;
}

/**
 * Which side of a track the masts stand on.
 *
 * @param {Object} track - from createTrack
 * @returns {function(number): number} from the distance along the track to 1 for the left and -1 for the right
 */
function mastSides(track) {
  const stretches = MASTS_TO_THE_RIGHT.map((ends) =>
    ends.map(([x, y]) => {
      const s = track.distanceAt(x, y);
      const [X, Y] = track.at(s);
      return Math.hypot(X - x, Y - y) < 9 ? s : Infinity; // another track does not pass here
    }),
  );
  return (s) => (stretches.some(([from, to]) => s > from && s < to) ? -1 : 1);
}

/**
 * Overhead line: wooden masts, most of them to the left of the track, with a bracket, catenary and contact wire above
 * the track (photos 1967–1977).
 *
 * @param {Object} track - from createTrack
 * @param {number} first - distance to one of the masts in metres
 * @param {number} spacing - metres between the masts
 * @param {number} [end] - distance to where the masts end
 * @returns {THREE.Vector3[][]} the wires at every support
 */
export function buildOverheadLine(track, first, spacing, end = track.length) {
  const { wood, iron, insulator } = lineMaterials;
  const bridges = SCENE.bridges.filter(({ over, at }) => {
    const [x, y] = track.at(track.distanceAt(...at));
    return over == 'railway' && Math.hypot(at[0] - x, at[1] - y) < 5;
  });
  const sideOf = mastSides(track);
  const lowered = bridges.map(({ at }) => track.distanceAt(...at));
  const places = lowered.map((s) => ({ s, isBridge: true }));
  for (const { s, isPortal } of placesOfMasts(track, first, spacing, end))
    if (lowered.every((bridge) => Math.abs(bridge - s) > 14))
      places.push({ s: isPortal ? s : besideRoads(track, s, sideOf(s) * MAST_DISTANCE), isPortal });
  places.sort((a, b) => a.s - b.s);
  const supports = places.map(({ s, isBridge, isPortal }, i) => {
    const [x, y, z, r] = track.at(s),
      T = z + 0.375,
      side = sideOf(s),
      W = (v, h) => vec3(x - Math.sin(r) * v * side, h, -(y + Math.cos(r) * v * side)),
      v = MAST_DISTANCE;
    if (isBridge) return UNDER_BRIDGE.map((height) => W(0, T + height));
    if (isPortal) {
      const wires = [W(0, T + WIRE_HEIGHT), W(0, T + CARRIER_HEIGHT)];
      raiseWirePortal(track, s, { addRod, iron });
      hangFromPortal(wires, { addRod, iron, insulator });
      return wires;
    }
    const foot = groundHeight(x - Math.sin(r) * v * side, y + Math.cos(r) * v * side);
    const mast = new THREE.CylinderGeometry(0.115, 0.16, T + 7.9 - foot + 0.3, 8).toNonIndexed();
    mast.translate(...W(v, (T + 7.9 + foot - 0.3) / 2).toArray());
    keepRod(wood, mast);
    if (insideDetailed(x, y)) {
      obstacles.push([x - Math.sin(r) * v * side, y + Math.cos(r) * v * side, 0, 0.25, 0.25]);
      addRod(W(v - 0.1, T + 7.1), W(0.05, T + CARRIER_HEIGHT), 0.022, iron);
      addRod(W(v - 0.1, T + 5.35), W(-0.05, T + CARRIER_HEIGHT), 0.03, iron);
      addRod(W(v - 0.1, T + 5.35), W(-0.35, T + 5.72), 0.022, iron);
      for (const h of [7.1, 5.35])
        addRod(W(v - 0.12, T + h), W(v - 0.42, T + h + (h > 6 ? -0.01 : 0.05)), 0.065, insulator);
    }
    return [W(i % 2 ? 0.2 : -0.2, T + WIRE_HEIGHT), W(0, T + CARRIER_HEIGHT)];
  });
  for (let i = 1; i < supports.length; i++) hangWires(supports[i - 1], supports[i]);
  return supports;
}

/**
 * Hangs wires over a track beside another one, from the same masts. Where a mast stands on the far side, its bracket
 * reaches over both tracks.
 *
 * @param {Object} siding - the track without masts, from createTrack
 * @param {Object} track - the track with masts
 * @param {number} first - distance to the first mast along that track
 * @param {number} spacing - metres between the masts
 */
export function wireBeside(siding, track, first, spacing) {
  const { iron, insulator } = lineMaterials;
  const sideOf = mastSides(track);
  let last = null;
  for (const { s, isPortal } of placesOfMasts(track, first, spacing, track.length)) {
    const [x, y, z, r] = track.at(s);
    const beside = MAST_DISTANCE * sideOf(s);
    const mast = [x - Math.sin(r) * beside, y + Math.cos(r) * beside];
    const [east, north, level] = siding.at(siding.distanceAt(...mast));
    const reach = isPortal ? 11 : beside > 0 ? 3.7 : MAST_DISTANCE + 5.6;
    if (Math.hypot(east - mast[0], north - mast[1]) > reach) continue;
    if (Math.hypot(east - x, north - y) < 0.3) continue;
    const wires = [WIRE_HEIGHT, CARRIER_HEIGHT].map((height) => vec3(east, level + 0.375 + height, -north));
    if (isPortal) hangFromPortal(wires, { addRod, iron, insulator });
    else {
      const foot = (height) => vec3(mast[0], z + 0.375 + height, -mast[1]);
      addRod(foot(7.1), wires[1], 0.022, iron);
      addRod(foot(5.35), wires[1], 0.03, iron);
      addRod(foot(5.35), wires[0].clone().add(vec3(0, 0.12, 0)), 0.022, iron);
      addRod(foot(7.1), foot(7.1).lerp(wires[1], 0.2), 0.065, insulator);
    }
    if (last) hangWires(last, wires);
    last = wires;
  }
}

/**
 * Makes the meshes of all masts, rods and wires.
 */
export function finishOverheadLine() {
  for (const [material, geometries] of rods)
    addMesh(mergeGeometries(geometries), material).frustumCulled = false;
  rods.clear();
  const wires = new THREE.BufferGeometry();
  wires.setAttribute('position', new THREE.Float32BufferAttribute(wirePoints, 3));
  const lines = new THREE.LineSegments(wires, new THREE.LineBasicMaterial({ color: '#2c2f31' }));
  lines.frustumCulled = false;
  scene.add(lines);
}

/**
 * A plain post with a lamp, as on the station side at Borre (shadows in the 1964 map, photo 1969).
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [side] - 1 with the lamp to the north, and -1 with the lamp to the south
 */
export function buildLampPost(x, y, side = 1) {
  const z = groundHeight(x, y);
  addRod(vec3(x, z - 0.3, -y), vec3(x, z + 6.4, -y), 0.1, lineMaterials.wood);
  addRod(vec3(x, z + 5.9, -y), vec3(x + 0.2, z + 6.05, -y - 0.8 * side), 0.02, lineMaterials.iron);
  const lamp = addMesh(
    new THREE.SphereGeometry(0.13, 10, 8),
    paint('#f3efe0', { emissive: linearColour('#ffcf8a'), emissiveIntensity: 0.6 }),
  );
  lamp.position.set(x + 0.2, z + 5.92, -y - 0.8 * side);
  obstacles.push([x, y, 0, 0.2, 0.2]);
}
