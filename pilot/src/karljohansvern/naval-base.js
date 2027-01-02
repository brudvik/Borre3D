/**
 * @file Builds what is drawn by hand at Karljohansvern in Horten: the quays and the docks of the naval yard. The houses
 * are in `data/karljohansvern`, and the sources in `docs/SOURCES-KARLJOHANSVERN.md`.
 */
import { createBuilder } from '../core/builder.js';
import { buildNavyOffices } from './administration.js';
import { buildBarracks } from './barracks/barracks.js';
import { buildWashHouse } from './barracks/wash-house.js';
import { buildCitadel } from './citadel/citadel.js';
import { buildDrillHall } from './drill-hall/drill-hall.js';
import { buildHangars } from './hangars/hangars.js';
import { buildNavySchool } from './school/school.js';
import { buildSchoolJetties } from './school-jetties.js';
import { buildBoatHarbour } from './boat-harbour.js';
import { buildDryDocks } from './dry-docks.js';
import { buildNavyChurch } from './navy-church/navy-church.js';
import { buildMagazines } from './magazines/magazines.js';
import { hangClothes, plasterLongGarage } from './long-garage.js';
import { buildMoringaBattery } from './moringa/battery.js';
import { buildKilns } from './moringa/kilns.js';
import { buildMoringaGate } from './moringa/moringa-gate.js';
import { dressAircraftWorks } from './moringa/works.js';
import { buildNavyQuays } from './navy-quays.js';
import { buildFyllingBattery } from './ramparts/fylling-battery.js';
import { buildRampartGate } from './ramparts/rampart-gate.js';
import { buildTivoliBattery } from './ramparts/tivoli-battery.js';
import { buildVollenBeach } from './vollen.js';
import { buildYardHalls } from './yard-halls.js';
import { dressNidarosGable } from './nidaros-gable.js';
import { buildYardWalls } from './yard-walls.js';
import { buildFloatingDocks } from './ships/floating-docks.js';
import { buildNavyShips } from './ships/navy-ships.js';
import { buildTankers } from './ships/tankers.js';
import { buildLaboratoryFront } from './white-house.js';
import { buildBuoyStore } from './yard/buoy-store.js';
import { buildYardCranes } from './yard/cranes.js';
import { dressWorkshops } from './yard/workshops.js';
import { laySteelStores } from './yard/steel-store.js';
import { furnishYardSquare } from './yard/yard-square.js';
import { buildNavySociety } from './society/society.js';
import { buildYardGate } from './yard-gate/yard-gate.js';

/**
 * Builds the quays and the docks.
 */
export function buildNavalBase() {
  buildNavyChurch();
  buildCitadel();
  buildBarracks();
  buildWashHouse();
  buildYardGate();
  buildDrillHall();
  buildNavySociety();
  buildNavySchool();
  buildHangars();
  buildKilns();
  buildMoringaBattery();
  buildRampartGate();
  buildFyllingBattery();
  buildTivoliBattery();
  buildMagazines();
  const parts = new Map();
  buildNavyQuays(parts);
  buildDryDocks(parts);
  buildBoatHarbour(parts);
  buildSchoolJetties(parts);
  dressAircraftWorks(parts);
  buildMoringaGate();
  buildNavyOffices(parts);
  buildLaboratoryFront(parts);
  plasterLongGarage(parts);
  hangClothes(parts);
  buildVollenBeach(parts);
  buildYardHalls();
  buildYardWalls();
  dressNidarosGable();
  dressWorkshops();
  furnishYardSquare();
  laySteelStores();
  buildBuoyStore();
  buildYardCranes(parts);
  const ships = new Map();
  buildFloatingDocks(ships);
  buildTankers(ships);
  buildNavyShips(ships);
  createBuilder(0, 0, 0, 0, ships).finish();
  createBuilder(0, 0, 0, 0, parts).finish();
}
