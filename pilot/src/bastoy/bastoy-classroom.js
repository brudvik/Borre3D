/**
 * @file The classroom of the school on Bastøy. The window side, the round column and the floor are from a photo and the
 * floor plan in Statsbygg's protection plan, and the desks and the rest are assumed.
 */
import { canvasTexture } from '../core/materials.js';
import {
  hangClock,
  hangLamp,
  hangPicture,
  layFloorAndCeiling,
  placeTable,
  standHere,
} from '../indoors/furniture.js';
import { SCHOOL_ROOMS } from './school-rooms-plan.js';

/**
 * The classroom: rows of desks for two, a blackboard, a map, and the desk of the teacher.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishSchoolroom(house) {
  const { classroom, corridor } = SCHOOL_ROOMS;
  const { x0, x1, z0 } = classroom;
  layFloorAndCeiling(house, [x0, x1, z0, corridor.z0], { colour: '#8a5a48' }, { colour: '#e4dfd2' });
  const { inner } = house;
  const wood = house.paint('#a57a4a', { roughness: 0.55 });
  const iron = house.paint('#3f4643', { metalness: 0.4 });
  const paper = house.paint('#e7e2d2');
  // the pupils look towards the south, with the light from the left
  for (let row = 0; row < 4; row++)
    for (const Z of [-3.7, -1.35, 0.75]) {
      const X = 9.2 + row * 1.35;
      const { box, block } = standHere(house, X, Z, -Math.PI / 2);
      box(1.2, 0.035, 0.5, wood, 0, 0.74, 0);
      box(1.1, 0.12, 0.42, wood, 0, 0.6, 0);
      box(1.2, 0.035, 0.3, wood, 0, 0.43, -0.62);
      box(1.2, 0.26, 0.03, wood, 0, 0.68, -0.8);
      for (const e of [-0.52, 0.52]) {
        box(0.04, 0.6, 0.04, iron, e, 0, 0.15);
        box(0.04, 0.9, 0.04, iron, e, 0, -0.78);
        box(0.04, 0.05, 0.95, iron, e, 0.05, -0.3);
      }
      if ((row + Math.round(Z)) % 2) box(0.2, 0.012, 0.28, paper, 0.25, 0.775, 0);
      else box(0.18, 0.03, 0.24, house.paint('#4c6a72'), -0.28, 0.775, 0.02);
      block(0.68, 0.6, 0, -0.3);
    }
  const wall = x0 + 0.08;
  // the board is on the wall in the south
  const board = canvasTexture(1024, 384, (c) => {
    c.fillStyle = '#2b3a33';
    c.fillRect(0, 0, 1024, 384);
    c.strokeStyle = 'rgba(235,235,225,.12)';
    c.lineWidth = 26;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(60 + i * 110, 330 - (i % 3) * 60);
      c.lineTo(190 + i * 100, 60 + (i % 4) * 40);
      c.stroke();
    }
    c.fillStyle = '#e9e8de';
    c.font = 'italic 54px "Segoe Script", "Brush Script MT", cursive';
    c.fillText('Regning og norsk', 60, 90);
    c.font = '46px "Segoe Print", cursive';
    c.fillText('24 · 15 = 360', 70, 200);
    c.fillText('Rett skrift: s. 41', 70, 290);
    c.lineWidth = 4;
    c.strokeStyle = '#e9e8de';
    c.strokeRect(640, 120, 250, 150);
    c.fillText('a', 750, 330);
    c.fillText('b', 910, 210);
  });
  hangPicture(house, wall, -1.4, Math.PI / 2, board, { width: 3.6, height: 1.35, y: 0.95, frame: '#7a5433' });
  inner.box(0.1, 0.03, 3.5, wood, wall + 0.05, 0.88, -1.4);
  inner.box(0.05, 0.04, 0.14, house.paint('#d8cda9'), wall + 0.06, 0.91, -0.4);
  placeTable(house, 7.35, 0.5, Math.PI / 2, [1.5, 0.75, 0.76], { colour: '#7a5433', hasDrawers: true });
  inner.box(0.24, 0.02, 0.32, house.paint('#5a2f2a'), 7.35, 0.77, 0.3);
  const globe = new THREE.SphereGeometry(0.16, 20, 14);
  inner.add(globe, house.paint('#5f8ba0', { roughness: 0.4 }), 7.3, 1.02, 1);
  inner.add(new THREE.CylinderGeometry(0.02, 0.1, 0.12, 12), house.paint('#3a2a20'), 7.3, 0.82, 1);
  // the round column from the photo
  inner.add(new THREE.CylinderGeometry(0.11, 0.11, 4.35, 16), house.paint('#a7abaa'), 10.6, 2.17, -0.3);
  hangClock(house, wall, 1.4, Math.PI / 2, 2.9);
  // a cupboard with books
  const { box, block } = standHere(house, 14.95, -3.2, -Math.PI / 2);
  box(1.6, 2, 0.4, wood, 0, 0, 0);
  for (let shelf = 0; shelf < 3; shelf++) {
    box(1.46, 0.5, 0.02, house.paint('#3a2c20'), 0, 0.35 + shelf * 0.55, 0.2);
    for (let i = 0; i < 20; i++) {
      const colour = ['#7a3a30', '#3f5a63', '#8a7a4a', '#55613f', '#c9bfa5'][(i * 7 + shelf * 3) % 5];
      box(
        0.05,
        0.3 + ((i * 5) % 4) * 0.03,
        0.03,
        house.paint(colour),
        -0.65 + i * 0.068,
        0.36 + shelf * 0.55,
        0.21,
      );
    }
  }
  block(0.9, 0.3);
  for (const X of [8, 12]) for (const Z of [-3.2, 0.6]) hangLamp(house, X, Z, { drop: 1, radius: 0.18 });
}
