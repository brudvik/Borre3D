/**
 * @file Masts, brackets and wires, and the lamp posts at the station.
 */
import { vec3 } from '../core/helpers.js';
import { linearColour, paint } from '../core/materials.js';
import { addMesh, obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { RAILWAY } from './alignment.js';

/**
 * Overhead line: wooden masts on the north side with a bracket, catenary and contact wire above the
 * track (photos 1967–1977).
 *
 * @param {number} trackLength - length of the track in metres
 */
export function buildOverheadLine(trackLength) {
  const wood = paint('#4f4034'),
    iron = paint('#565b5c', { metalness: 0.3 }),
    insulatorMat = paint('#6b3b2a', { roughness: 0.3 }),
    rods = new Map(),
    Q = new THREE.Quaternion(),
    up = vec3(0, 1, 0),
    addRod = (a, b, r, mat) => {
      const d = b.clone().sub(a),
        g = new THREE.CylinderGeometry(r, r, d.length(), 6, 1).toNonIndexed();
      g.applyMatrix4(
        new THREE.Matrix4().compose(
          a.clone().add(b).multiplyScalar(0.5),
          Q.setFromUnitVectors(up, d.normalize()),
          vec3(1, 1, 1),
        ),
      );
      if (!rods.has(mat)) rods.set(mat, []);
      rods.get(mat).push(g);
    };
  const wirePoints = [],
    addWire = (...p) => {
      for (let i = 1; i < p.length; i++)
        wirePoints.push(p[i - 1].x, p[i - 1].y, p[i - 1].z, p[i].x, p[i].y, p[i].z);
    },
    WIRE_HEIGHT = 5.6,
    supports = [];
  const firstMast = RAILWAY.distanceAtX(122),
    mastSpacing = (RAILWAY.distanceAtX(235) - firstMast) / 2;
  let i0 = Math.ceil(-firstMast / mastSpacing);
  for (let i = i0; firstMast + i * mastSpacing < trackLength; i++) {
    const s = firstMast + i * mastSpacing,
      [x, y, z, r] = RAILWAY.at(s),
      T = z + 0.375,
      W = (v, h, l = 0) =>
        vec3(x - Math.sin(r) * v + Math.cos(r) * l, h, -(y + Math.cos(r) * v + Math.sin(r) * l)),
      sk = i % 2 ? 0.2 : -0.2,
      v = 2.75,
      f = groundHeight(...((q) => [q.x, -q.z])(W(v, 0)));
    const g = new THREE.CylinderGeometry(0.115, 0.16, T + 7.9 - f + 0.3, 8).toNonIndexed(),
      m = W(v, (T + 7.9 + f - 0.3) / 2);
    g.translate(m.x, m.y, m.z);
    if (!rods.has(wood)) rods.set(wood, []);
    rods.get(wood).push(g);
    if (s > RAILWAY.distanceAtX(-480) && s < RAILWAY.distanceAtX(900))
      obstacles.push([m.x, -m.z, 0, 0.25, 0.25]);
    if (Math.abs(s - firstMast) < 900) {
      addRod(W(v - 0.1, T + 7.1), W(0.05, T + 6.95), 0.022, iron);
      addRod(W(v - 0.1, T + 5.35), W(-0.05, T + 6.95), 0.03, iron);
      addRod(W(v - 0.1, T + 5.35), W(-0.35, T + 5.72), 0.022, iron);
      for (const h of [7.1, 5.35])
        addRod(W(v - 0.12, T + h), W(v - 0.42, T + h + (h > 6 ? -0.01 : 0.05)), 0.065, insulatorMat);
    }
    supports.push([W(sk, T + WIRE_HEIGHT), W(0, T + 6.95), s]);
  }
  for (let i = 1; i < supports.length; i++) {
    const [a, A] = supports[i - 1],
      [b, B] = supports[i];
    addWire(a, b);
    const N = 10,
      q = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N,
        p = A.clone().lerp(B, u);
      p.y -= Math.sin(u * Math.PI) * 0.85;
      q.push(p);
      if (k && k < N && k % 2) addWire(p, a.clone().lerp(b, u));
    }
    addWire(...q);
  }
  const flushRods = () => {
    for (const [mat, l] of rods) {
      let n = 0;
      for (const g of l) n += g.attributes.position.count;
      const p = new Float32Array(n * 3),
        q = new Float32Array(n * 3);
      let i = 0;
      for (const g of l) {
        p.set(g.attributes.position.array, i * 3);
        q.set(g.attributes.normal.array, i * 3);
        i += g.attributes.position.count;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(q, 3));
      const o = addMesh(g, mat);
      o.frustumCulled = false;
    }
    rods.clear();
  };
  {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(wirePoints, 3));
    const o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#2c2f31' }));
    o.frustumCulled = false;
    scene.add(o);
  }
  return { wood, iron, insulatorMat, addRod, flushRods };
}

/**
 * The posts on the station side (shadows in the 1964 map, photo 1969): plain posts with a lamp.
 *
 * @param {Function} addRod - adds a rod between two points
 * @param {THREE.Material} wood - dark wood
 * @param {THREE.Material} iron - iron
 */
export function buildPlatformLamps(addRod, wood, iron) {
  for (const [x, y] of [
    [131, 170.5],
    [199.5, 183.6],
  ]) {
    const z = groundHeight(x, y);
    addRod(vec3(x, z - 0.3, -y), vec3(x, z + 6.4, -y), 0.1, wood);
    addRod(vec3(x, z + 5.9, -y), vec3(x + 0.2, z + 6.05, -y - 0.8), 0.02, iron);
    const k = addMesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      paint('#f3efe0', { emissive: linearColour('#ffcf8a'), emissiveIntensity: 0.6 }),
    );
    k.position.set(x + 0.2, z + 5.92, -y - 0.8);
    obstacles.push([x, y, 0, 0.2, 0.2]);
  }
}
