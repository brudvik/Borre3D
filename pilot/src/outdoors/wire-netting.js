/**
 * @file Netting of wire, as on high fences.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';

/** Netting of wire, one metre in each direction. */
export function wireNetting() {
  const map = canvasTexture(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(120,124,120,.95)';
    c.lineWidth = 2.4;
    const cell = 256 / 14;
    c.beginPath();
    for (let i = -14; i <= 28; i++)
      for (const e of [-1, 1]) {
        c.moveTo(i * cell, 0);
        c.lineTo(i * cell + e * 256, 256);
      }
    c.stroke();
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const material = standardMaterial({ map, side: 2, transparent: true, depthWrite: false, roughness: 0.8 });
  material.userData.noShadow = 1;
  return material;
}
