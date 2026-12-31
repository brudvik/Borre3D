/**
 * @file Builds what is drawn by hand around Granly skole and along Strømsveien. The houses are in `data/granly`, and
 * the sources in `docs/SOURCES-GRANLY.md`.
 */
import { buildGranlyShop } from './granly-shop.js';
import { layStoneYard } from './stone-works.js';

/**
 * Builds the shop, and the yard of the stone works.
 */
export function buildGranly() {
  buildGranlyShop();
  layStoneYard();
}
