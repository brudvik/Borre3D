/**
 * @file The guard of the navy at the bridge over Løvøysund: the gate half-way out on the bridge with its signs and
 * lamps, the white rails with struts, the abutment of concrete, and the sign towards the sea.
 *
 * Drawn from a printed photo without a year, taken from the shore of Løvøya (photographer unknown, used for
 * comparison). In the aerial photo of 18 May 1964 there is a dark spot by the rail where the gate stands in that
 * photo. The words on the sign towards the sea are read with some doubt, and those on the round signs are assumed.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { lightOutdoorLamp, outdoorLampGlass } from '../core/outdoor-lamps.js';

/** Where the gate is, in metres from the west end of the bridge. */
const GATE_AT = 65;

/** The abutment on Mellomøya: from and to in metres along the bridge. */
const ABUTMENT = { from: 94.8, to: 103.6 };

/** The sign towards the sea: metres along the bridge and out from its middle. */
const SEA_SIGN = [108, 7];

/** How high the poles with the lamps are, and how far the wires hang down between them, in metres. */
const GUARD_POLE = { high: 6.4, sag: 0.7 };

/** The white paint of the rails and the gate. */
const GATE_WHITE = paint('#e4e0d4', { roughness: 0.75 });

/** Old, grey wood. */
const GREY_WOOD = paint('#8f8778', { kind: 1 });

/** Concrete with marks from the boards. */
const GUARD_CONCRETE = paint('#b4afa2', { kind: 5 });

/**
 * Rails as in the photo: white boards on grey posts, each held by a strut to a beam that sticks out.
 *
 * @param {Object} build - builder along the bridge, with height 0
 * @param {number} long - metres
 * @param {Function} at - the height of the deck at a distance
 * @param {number} half - half the width of the bridge
 * @param {number} tilt - slope of the deck, in radians
 */
export function strutRails(build, long, at, half, tilt) {
  const posts = Math.round(long / 2.2);
  for (const e of [-1, 1]) {
    const Z = e * (half - 0.08);
    for (const [low, high] of [
      [0.1, 0.2],
      [0.52, 0.15],
    ])
      build.box(long, high, 0.05, GATE_WHITE, long / 2, at(long / 2) + low, Z - e * 0.09, 0, 0, tilt);
    build.box(long, 0.05, 0.2, GATE_WHITE, long / 2, at(long / 2) + 1.02, Z, 0, 0, tilt);
    for (let i = 0; i <= posts; i++) {
      const X = 0.1 + ((long - 0.2) * i) / posts;
      build.box(0.12, 1.5, 0.12, GREY_WOOD, X, at(X) - 0.45, Z);
      build.box(0.14, 0.14, 1, GREY_WOOD, X, at(X) - 0.22, Z + e * 0.35);
      build.box(0.08, 0.08, 1.12, GREY_WOOD, X, at(X) + 0.32, Z + e * 0.37, e * 0.9);
    }
  }
}

/**
 * A wire that hangs between two points.
 *
 * @param {Object} build - builder along the bridge
 * @param {number[]} a - along, up and across
 * @param {number[]} b - the other end
 */
function hangWire(build, a, b) {
  const points = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const [X, Y, Z] = a.map((v, k) => v + (b[k] - v) * t);
    return new THREE.Vector3(X, Y - GUARD_POLE.sag * 4 * t * (1 - t), Z);
  });
  const wire = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 16, 0.018, 5);
  build.add(wire, paint('#3a3835'), 0, 0, 0);
}

/**
 * A pole of wood with a lamp on an arm.
 *
 * @param {Object} build - builder along the bridge
 * @param {Function} place - makes metres east and north from metres along and across
 * @param {number[]} foot - along, up and across
 * @param {number} arm - how far the arm reaches across, in metres
 */
function raiseGuardLamp(build, place, [X, low, Z], arm) {
  build.add(
    new THREE.CylinderGeometry(0.08, 0.12, GUARD_POLE.high, 10),
    GREY_WOOD,
    X,
    low + GUARD_POLE.high / 2,
    Z,
  );
  const steel = paint('#a3a8a2', { roughness: 0.5 });
  const high = low + GUARD_POLE.high - 0.5;
  build.box(0.05, 0.05, Math.abs(arm), steel, X, high, Z + arm / 2, -Math.sign(arm) * 0.25);
  const head = new THREE.SphereGeometry(0.22, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.7, 0.6, 1.2);
  build.add(head, steel, X, high + 0.2, Z + arm);
  build.add(
    new THREE.SphereGeometry(0.16, 12, 8).scale(0.7, 0.6, 1.1),
    outdoorLampGlass(),
    X,
    high + 0.2,
    Z + arm,
  );
  lightOutdoorLamp([...place(X, Z + arm), high + 0.1], 4);
}

/**
 * A round sign with a red ring, perhaps with words.
 *
 * @param {string[]} lines - what it says
 */
function roundSignFace(lines) {
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#b32a26';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#efece2';
    c.beginPath();
    c.arc(128, 128, 96, 0, 7);
    c.fill();
    c.fillStyle = '#1d1d1d';
    c.font = '700 34px Arial,sans-serif';
    c.textAlign = 'center';
    lines.forEach((line, i) => c.fillText(line, 128, 140 + (i - (lines.length - 1) / 2) * 40, 170));
  });
  return standardMaterial({ map, roughness: 0.5 });
}

/**
 * The gate: two white posts, two leaves that stand open along the rails, and a round sign on each side.
 *
 * @param {Object} build - builder along the bridge
 * @param {number} deck - height of the deck there
 * @param {number} half - half the width of the bridge
 */
function hangBridgeGate(build, deck, half) {
  for (const e of [-1, 1]) {
    const Z = e * (half - 0.32);
    build.box(0.18, 2.3, 0.18, GATE_WHITE, GATE_AT, deck, Z);
    const X = GATE_AT + 1.15;
    for (const low of [0.25, 1.15, 1.95]) build.box(2.1, 0.1, 0.06, GATE_WHITE, X, deck + low, Z);
    for (const end of [-1, 1]) build.box(0.1, 1.85, 0.06, GATE_WHITE, X + end * 1, deck + 0.22, Z);
    build.box(0.08, 0.08, 2.6, GATE_WHITE, X, deck + 1.07, Z, 0, Math.PI / 2, 0.7);
    build.obstruct(X, Z, 1.15, 0.08);
    const signZ = e * (half + 0.12);
    build.box(0.06, 2.6, 0.06, paint('#4b4a46'), GATE_AT - 0.5, deck - 0.4, signZ);
    const face = new THREE.CircleGeometry(0.36, 28);
    const material = roundSignFace(e < 0 ? ['ADGANG', 'FORBUDT'] : []);
    build.add(face, material, GATE_AT - 0.54, deck + 1.85, signZ, 0, -Math.PI / 2);
    const back = new THREE.CylinderGeometry(0.37, 0.37, 0.03, 28).rotateZ(Math.PI / 2);
    build.add(back, paint('#6d6e6a'), GATE_AT - 0.52, deck + 1.85, signZ);
  }
}

/**
 * The abutment of concrete: a wall, and a parapet on each side of the road.
 *
 * @param {Object} build - builder along the bridge
 * @param {number} deck - height of the deck
 * @param {number} half - half the width of the bridge
 */
function pourAbutment(build, deck, half) {
  const { from, to } = ABUTMENT;
  const long = to - from;
  for (const e of [-1, 1]) {
    const Z = e * (half + 0.15);
    build.box(long, deck + 1.6, 0.4, GUARD_CONCRETE, from + long / 2, -1.6, Z);
    build.box(long - 3.2, 0.95, 0.3, GUARD_CONCRETE, to - (long - 3.2) / 2, deck - 0.05, Z);
    for (const high of [0.45, 0.95]) build.box(3.2, 0.07, 0.07, GATE_WHITE, from + 1.6, deck + high, Z);
    for (const X of [0.1, 1.15, 2.2]) build.box(0.1, 1, 0.1, GATE_WHITE, from + X, deck, Z);
    build.obstruct(from + long / 2, Z, long / 2, 0.2);
  }
  build.box(0.5, deck + 1.55, 2 * half + 0.5, GUARD_CONCRETE, from + 0.25, -1.6, 0);
}

/**
 * The white sign on two posts towards the sea.
 *
 * @param {Object} build - builder along the bridge
 * @param {number} ground - height of the ground there
 */
function raiseSeaSign(build, ground) {
  const [X, Z] = SEA_SIGN;
  const map = canvasTexture(512, 240, (c) => {
    c.fillStyle = '#ece8dc';
    c.fillRect(0, 0, 512, 240);
    c.fillStyle = '#191919';
    c.font = '700 92px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('LANDING', 256, 68, 470);
    c.fillText('FORBUDT', 256, 176, 470);
  });
  const face = standardMaterial({ map, roughness: 0.6 });
  // it faces west and a little to the south, towards whoever comes by boat
  const turn = -Math.PI / 2 + 0.55;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  for (const u of [-1.1, 1.1]) build.box(0.1, 3.6, 0.1, GREY_WOOD, X + cos * u, ground - 0.5, Z - sin * u);
  build.box(2.8, 1.3, 0.05, GREY_WOOD, X, ground + 1.8, Z, 0, turn);
  build.add(
    new THREE.PlaneGeometry(2.74, 1.24),
    face,
    X + sin * 0.09,
    ground + 2.45,
    Z + cos * 0.09,
    0,
    turn,
  );
}

/**
 * Builds the guard of the bridge.
 *
 * @param {Object} build - builder along the bridge, with height 0
 * @param {Object} bridge - `deck` height of the deck, `half` its width, `place` that makes metres east and north from
 *   metres along and across, and `ground` that gives the height of the ground at such a place
 */
export function guardBridge(build, { deck, half, place, ground }) {
  hangBridgeGate(build, deck, half);
  pourAbutment(build, deck, half);
  raiseSeaSign(build, ground(...SEA_SIGN));
  const poles = [
    [GATE_AT + 1, deck, -half - 0.2],
    [GATE_AT + 1, deck, half + 0.2],
    [114.5, ground(114.5, 3.4), 3.4],
  ];
  raiseGuardLamp(build, place, poles[0], 1);
  raiseGuardLamp(build, place, poles[1], -1);
  raiseGuardLamp(build, place, poles[2], -1.2);
  const tops = poles.map(([X, low, Z]) => [X, low + GUARD_POLE.high - 0.3, Z]);
  hangWire(build, tops[0], tops[1]);
  hangWire(build, tops[1], tops[2]);
}
