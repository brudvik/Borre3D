/**
 * @file The Methodist church in Storgata: a stepped gable of red brick with white edges, and a small spire.
 *
 * The front follows the church as it still stands between its neighbours.
 */
import { wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { drawTownWindow, drawingBoard } from '../houses/front-board.js';
import { startHouse } from './drawn-house.js';
import { STONE } from '../shading/masonry.js';

/** Red brick. */
const CHURCH_BRICK = paint('#8c4636', { kind: 6, side: 2 });

/** Steps on each side of the gable. */
const STEPS = 6;

/**
 * Builds the church.
 */
export function buildMethodistChurch() {
  const house = startHouse('HORTEN-024');
  const { build, length, width, eaves, ridge, roofMat, deep } = house;
  const [a, b] = [length / 2, width / 2];
  const board = drawingBoard(house, 'g1');
  const { box } = board;
  wallBox(build, CHURCH_BRICK, -a, a, -b, b, eaves);
  build.box(length + 0.1, deep + 0.4, width + 0.1, paint('#8b8880', { kind: STONE.hewn }), 0, -deep, 0);
  build.gableRoof(roofMat, -a, a - 0.5, 0, b, eaves, ridge, 0.25, 0);
  build.face(CHURCH_BRICK, [-a, eaves, -b], [-a, eaves, b], [-a, ridge, 0]);
  // the stepped gable towards the street
  for (let i = 0; i < STEPS; i++) {
    const half = b * (1 - i / STEPS);
    const [low, high] = [i, i + 1].map((k) => eaves - 0.3 + ((ridge + 0.5 - eaves) * k) / STEPS);
    box(b - half, b + half, low, high, 0.5, CHURCH_BRICK, -0.24);
    for (const s of [-1, 1]) {
      const edge = b + s * (half - b / STEPS / 2);
      box(
        edge - b / STEPS / 2 - 0.08,
        edge + b / STEPS / 2 + 0.08,
        high,
        high + 0.14,
        0.66,
        whitePaint,
        -0.24,
      );
    }
  }
  for (const s of [-1, 1]) box(b + s * b - 0.3, b + s * b + 0.3, 0.2, eaves - 0.3, 0.3, whitePaint, 0.02);
  // door with a hood, and the windows
  for (let i = 0; i < 2; i++)
    box(
      b - 1.3,
      b + 1.3,
      -0.4,
      0.3 - i * 0.18,
      0.5,
      paint('#8f8c86', { kind: STONE.granite }),
      0.25 + i * 0.4,
    );
  box(b - 0.95, b + 0.95, 0.3, 3.2, 0.14, whitePaint, 0.05);
  box(b - 0.72, b + 0.72, 0.3, 2.8, 0.1, paint('#a5652f', { kind: 1 }), 0.1);
  build.face(
    whitePaint,
    board.point(b - 1.3, 3.2, 0.3),
    board.point(b + 1.3, 3.2, 0.3),
    board.point(b, 4.1, 0.3),
  );
  box(b - 1.3, b + 1.3, 3.1, 3.24, 0.4, whitePaint, 0.2);
  for (const s of [-1, 1]) {
    drawTownWindow(board, [b + s * 3.4, 1.2, 1.2, 2.5], 'arch', whitePaint);
    drawTownWindow(board, [b + s * 1.6, 5.7, 0.75, 1.3], 'arch', whitePaint);
  }
  const [X, Y, Z] = board.point(b, 9.2, 0.03);
  build.add(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 20), whitePaint, X, Y, Z, 0, 0, Math.PI / 2);
  build.add(
    new THREE.CylinderGeometry(0.36, 0.36, 0.16, 20),
    paint('#2a3338', { roughness: 0.2 }),
    X,
    Y,
    Z,
    0,
    0,
    Math.PI / 2,
  );
  for (const key of ['l1', 'l-1'])
    for (let i = 0; i < 4; i++)
      drawTownWindow(drawingBoard(house, key), [2.6 + i * 5, 2.4, 1.2, 2.8], 'arch', whitePaint);
  // the tower: white below, an eight-sided bell room, and the spire
  const at = a - 2.6;
  build.box(3, 3.2, 3, whitePaint, at, ridge - 1.2, 0);
  build.add(new THREE.CylinderGeometry(1.05, 1.15, 2, 8), paint('#6a4a3a', { kind: 1 }), at, ridge + 3, 0);
  build.add(new THREE.CylinderGeometry(1.35, 1.35, 0.14, 8), whitePaint, at, ridge + 4.05, 0);
  build.add(new THREE.ConeGeometry(1.2, 4.2, 8), paint('#6d776f'), at, ridge + 6.2, 0);
  build.add(
    new THREE.SphereGeometry(0.2, 10, 8),
    paint('#b08a3a', { metalness: 0.6, roughness: 0.4 }),
    at,
    ridge + 8.4,
    0,
  );
  build.obstruct(0, 0, a + 0.3, b + 0.3);
}
