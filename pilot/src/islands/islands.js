/**
 * @file What is drawn by hand on Løvøya, Mellomøya, Østøya and Vealøs.
 */
import { buildHolySpring } from './chapel/holy-spring.js';
import { buildIslandBellTower } from './chapel/island-bell-tower.js';
import { buildIslandChapel } from './chapel/island-chapel.js';
import { buildFisherKiosk } from './fisher-kiosk.js';
import { buildIslandScrap } from './island-scrap.js';
import { buildPileBridges } from './pile-bridges.js';
import { buildShoreJetties } from './shore-jetties.js';
import { buildStromsundBridge } from './stromsund-bridge.js';
import { buildNavyPiers } from './navy-piers.js';
import { buildIslandTracks } from './narrow-gauge.js';
import { buildCareeningQuay } from './careening-quay.js';
import { buildStripedRoofs } from './striped-roofs.js';
import { buildTorpedoBoatJetties } from './vealos/torpedo-boat-jetties.js';
import { buildTorpedoBoatHall } from './vealos/torpedo-boat-hall.js';
import { buildBoatSlip } from './vealos/boat-slip.js';
import { buildNorskeLove } from './norske-love/norske-love.js';
import { buildYardStores } from './vealos/yard-stores.js';
import { buildBridgeStumps } from './bridge-stumps.js';
import { buildWoodLandings } from './wood-landings.js';

/**
 * Builds it.
 */
export function buildIslands() {
  buildIslandChapel();
  buildIslandBellTower();
  buildHolySpring();
  buildFisherKiosk();
  buildIslandScrap();
  buildPileBridges();
  buildShoreJetties();
  buildStromsundBridge();
  buildNavyPiers();
  buildIslandTracks();
  buildCareeningQuay();
  buildStripedRoofs();
  buildTorpedoBoatJetties();
  buildTorpedoBoatHall();
  buildBoatSlip();
  buildNorskeLove();
  buildYardStores();
  buildBridgeStumps();
  buildWoodLandings();
}
