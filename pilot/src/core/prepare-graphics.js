/**
 * @file Prepares the graphics card before the model is shown. Making its programs is what takes longest on most
 * machines, so it is done a few at a time while the loading screen shows how far it has come.
 */
import { announceStep } from './loading-screen.js';
import { camera, renderer, scene } from './stage.js';

/** Milliseconds of work before the loading screen is drawn again. */
const WORK_TIME = 90;

/**
 * One object for each program the graphics card may need: for every material, with and without many copies.
 */
function objectsToPrepare() {
  const found = new Map();
  scene.traverse((object) => {
    for (const material of [object.material ?? []].flat())
      found.set(`${material.uuid} ${!!object.isInstancedMesh}`, object);
  });
  return [...new Set(found.values())];
}

/**
 * Makes all programs.
 *
 * @param {number} from - how much of the building was done before, 0..1
 */
export async function prepareGraphics(from) {
  const objects = objectsToPrepare();
  let started = 0;
  for (const [i, object] of objects.entries()) {
    if (performance.now() - started > WORK_TIME) {
      await announceStep('Tenner lys og kaster skygger …', from + (0.98 - from) * (i / objects.length));
      started = performance.now();
    }
    // three.js prepares all that is found by going through the scene, so it is shown one object at a time
    scene.traverse = (visit) => visit(object);
    renderer.compile(scene, camera);
    delete scene.traverse;
  }
}
