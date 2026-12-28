/**
 * @file The wheels of the train. They turn, so they are drawn apart from the carriages.
 */
import { createBuilder } from '../core/builder.js';
import { TAU } from '../core/helpers.js';
import { canvasTexture, standardMaterial } from '../core/materials.js';
import { scene } from '../core/stage.js';

/**
 * Makes one copy of a pair of wheels for every axle.
 *
 * @param {Object[]} axles - number and group of the vehicle, distance along it and radius of each axle
 * @param {THREE.Material} darkSteel - material of the wheels
 * @returns {function(number[]): void} turns the wheels: takes metres rolled towards Horten by each vehicle
 */
export function buildWheels(axles, darkSteel) {
  const wheelTexture = canvasTexture(256, 256, (c, w) => {
      c.fillStyle = '#15140f';
      c.fillRect(0, 0, w, w);
      c.translate(w / 2, w / 2);
      c.strokeStyle = '#5a5852';
      c.lineWidth = 20;
      c.beginPath();
      c.arc(0, 0, 112, 0, 7);
      c.stroke();
      c.strokeStyle = '#8a8880';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, 122, 0, 7);
      c.stroke();
      c.strokeStyle = '#4a4842';
      c.lineWidth = 9;
      for (let i = 0; i < 14; i++) {
        c.rotate(TAU / 14);
        c.beginPath();
        c.moveTo(0, 20);
        c.lineTo(0, 104);
        c.stroke();
      }
      c.fillStyle = '#5d5b54';
      c.beginPath();
      c.arc(0, 0, 28, 0, 7);
      c.fill();
    }),
    wheelMat = standardMaterial({ map: wheelTexture, roughness: 0.6 });
  wheelMat.userData.isGlass = 1;
  const pair = new THREE.Group();
  const build = createBuilder(0, 0, 0, 0);
  for (const e of [-1, 1]) {
    build.add(new THREE.CylinderGeometry(1, 1, 0.13, 28), darkSteel, 0, 0, e * 0.755, Math.PI / 2);
    build.add(new THREE.CircleGeometry(0.985, 28), wheelMat, 0, 0, e * 0.825, 0, e > 0 ? 0 : Math.PI);
  }
  build.add(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 8), darkSteel, 0, 0, 0, Math.PI / 2);
  build.finish(pair);
  const copies = pair.children.map((part) => {
    const mesh = new THREE.InstancedMesh(part.geometry, part.material, axles.length);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });
  const wheel = new THREE.Object3D();
  wheel.rotation.order = 'YXZ';
  return (rolled) => {
    axles.forEach(({ vehicle, group, X, R }, i) => {
      wheel.position.set(X, R, 0);
      wheel.rotation.z = -rolled[vehicle] / R;
      wheel.scale.set(R, R, 1);
      wheel.updateMatrix();
      group.updateMatrixWorld();
      wheel.matrix.premultiply(group.matrixWorld);
      for (const mesh of copies) mesh.setMatrixAt(i, wheel.matrix);
    });
    for (const mesh of copies) mesh.instanceMatrix.needsUpdate = true;
  };
}
