/**
 * @file What is drawn by hand on Løvøya, Mellomøya, Østøya and Vealøs.
 */
import { buildHolySpring } from './chapel/holy-spring.js';
import { buildIslandBellTower } from './chapel/island-bell-tower.js';
import { buildIslandChapel } from './chapel/island-chapel.js';
import { buildFisherKiosk } from './fisher-kiosk.js';

/**
 * Builds it.
 */
export function buildIslands() {
  buildIslandChapel();
  buildIslandBellTower();
  buildHolySpring();
  buildFisherKiosk();
}
