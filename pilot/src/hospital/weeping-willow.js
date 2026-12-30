/**
 * @file The weeping willow by the pond at Horten sykehus, which hangs over the water in Widerøe's photo of 11
 * July 1964.
 */
import { addMesh, mergeGeometries, obstacles } from '../core/meshes.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';

/** Thin hanging twigs with narrow leaves. */
function drawTwigs() {
  const chance = createRandom(77);
  return canvasTexture(128, 512, (g) => {
    g.clearRect(0, 0, 128, 512);
    for (let twig = 0; twig < 9; twig++) {
      const x = 10 + twig * 13;
      const end = 330 + chance() * 180;
      g.strokeStyle = '#6d7440';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (chance() - 0.5) * 12, end);
      g.stroke();
      for (let y = 6; y < end; y += 7) {
        g.fillStyle = ['#7f9150', '#93a35c', '#6c8045'][Math.floor(chance() * 3)];
        g.beginPath();
        g.ellipse(x + (chance() - 0.5) * 12, y, 2.6, 9, (chance() - 0.5) * 1.1, 0, 7);
        g.fill();
      }
    }
  });
}

/**
 * Plants the willow.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number} high - metres
 */
export function plantWillow(x, y, high) {
  const chance = createRandom(1964);
  const ground = groundHeight(x, y);
  const [strands, limbs] = [[], []];
  const limb = (from, to, thick) => {
    const way = new THREE.Vector3().subVectors(to, from);
    const shape = new THREE.CylinderGeometry(thick * 0.55, thick, way.length(), 8);
    shape.applyMatrix4(
      new THREE.Matrix4().makeRotationFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()),
      ),
    );
    const middle = from.clone().add(to).multiplyScalar(0.5);
    limbs.push(shape.translate(middle.x, middle.y, middle.z).toNonIndexed());
  };
  const foot = new THREE.Vector3(x, ground - 0.2, -y);
  const fork = new THREE.Vector3(x + 0.15, ground + high * 0.4, -y);
  limb(foot, fork, 0.24);
  for (let i = 0; i < 9; i++) {
    const turn = i * 0.7 + chance() * 0.3;
    const out = high * (0.14 + 0.1 * chance());
    const tip = new THREE.Vector3(
      x + Math.cos(turn) * out,
      ground + high * (0.78 + 0.12 * chance()),
      -y + Math.sin(turn) * out,
    );
    limb(fork, tip, 0.11);
  }
  for (let i = 0; i < 190; i++) {
    const turn = i * 2.39996;
    const share = Math.sqrt((i + 0.5) / 190);
    const out = share * high * 0.46;
    const top = high * (1 - 0.34 * share * share) - chance() * 0.5;
    const long = Math.max(1.2, top - 0.35 - chance() * high * (0.34 - 0.2 * share));
    const strand = new THREE.PlaneGeometry(0.95, long, 1, 7);
    const { position } = strand.attributes;
    for (let k = 0; k < position.count; k++) {
      const down = Math.max(0, 0.5 - position.getY(k) / long);
      // the twigs go out from the crown before they fall
      position.setZ(k, 0.75 * Math.sqrt(down) + 0.08 * Math.sin(down * 7 + i));
    }
    strand.computeVertexNormals();
    strand.rotateY(Math.PI / 2 - turn + (chance() - 0.5) * 1.4);
    strand.translate(x + Math.cos(turn) * out, ground + top - long / 2, -y + Math.sin(turn) * out);
    strands.push(strand.toNonIndexed());
  }
  const leaves = standardMaterial({ map: drawTwigs(), alphaTest: 0.35, side: 2, roughness: 0.9 });
  addMesh(mergeGeometries(strands), leaves);
  addMesh(mergeGeometries(limbs), paint('#5f5443', { kind: 1 }));
  obstacles.push([x, y, 0, 0.4, 0.4]);
}
