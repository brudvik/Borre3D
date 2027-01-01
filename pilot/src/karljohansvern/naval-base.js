/**
 * @file Builds what is drawn by hand at Karljohansvern in Horten: the quays and the docks of the naval yard. The houses
 * are in `data/karljohansvern`, and the sources in `docs/SOURCES-KARLJOHANSVERN.md`.
 */
import { createBuilder } from '../core/builder.js';
import { buildNavyOffices } from './administration.js';
import { buildBarracks } from './barracks/barracks.js';
import { buildCitadel } from './citadel/citadel.js';
import { buildBoatHarbour } from './boat-harbour.js';
import { buildDryDocks } from './dry-docks.js';
import { buildNavyChurch } from './navy-church/navy-church.js';
import { buildMagazines } from './magazines/magazines.js';
import { buildNavyQuays } from './navy-quays.js';
import { buildYardHalls } from './yard-halls.js';
import { dressWorkshops } from './yard/workshops.js';
import { buildYardGate } from './yard-gate/yard-gate.js';

/**
 * Builds the quays and the docks.
 */
export function buildNavalBase() {
  buildNavyChurch();
  buildCitadel();
  buildBarracks();
  buildYardGate();
  buildMagazines();
  const parts = new Map();
  buildNavyQuays(parts);
  buildDryDocks(parts);
  buildBoatHarbour(parts);
  buildNavyOffices(parts);
  buildYardHalls();
  dressWorkshops();
  createBuilder(0, 0, 0, 0, parts).finish();
}
