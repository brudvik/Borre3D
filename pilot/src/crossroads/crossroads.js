/**
 * @file Puts the drawn facades on the houses around the crossroads.
 */
import { addFacade, dormerFacade, storeNorth, storeSouth } from './facades.js';
import { buildRaveien10Front, buildWivestadFront } from './shop-fronts.js';

/**
 * Redraws the facades around the crossroads. The windows are where the aerial photo shows them.
 */
export function buildCrossroadsFacades() {
  addFacade(
    'stor1',
    'l',
    0,
    [2.45, 4.45, 6.87, 9.2, 11.15].map((s) => [s, 1.1, 2.55, 0.85]),
  );
  dormerFacade('stor1', storeNorth, [
    [1.5, 3.95, 5.1, 0.8, 2],
    [3.2, 3.95, 5.1, 0.8, 2],
  ]);
  addFacade('stor1', 'g', 0, [
    [1.95, 1, 2.65],
    [6.4, 1, 2.65],
    [4.2, 4.05, 5.2, 0.8, 2],
    [7, 4.2, 4.8, 0.5, 1],
  ]);
  const bl = { frame: '#7f93b8', colour: '#e6dfc0' };
  addFacade(
    'stor2',
    'l',
    0,
    [2.05, 4.55, 6.8, 9.3].map((s) => [s, 0.95, 2.15, 0.85]),
    bl,
  );
  dormerFacade('stor2', storeSouth, [[1.55, 3.72, 4.75, 0.85, 2]], bl);
  addFacade(
    'stor2',
    'g',
    0,
    [
      [1.8, 1, 2.3],
      [5.6, 1, 2.3],
      [3.6, 3.55, 4.6, 0.8, 2],
    ],
    bl,
  );
  addFacade('langhus', 'l', 0, [
    [2.75, 3.5, 4.5, 1.7, 1],
    [8.15, 3.5, 4.5, 1.7, 1],
    [12.25, 3.5, 4.5, 1.7, 1],
    [2.85, 1.1, 2.1, 1.2, 1],
    [7.7, 0.25, 2.3, 0.85, 1, '#7a3530'],
    [12.25, 1.1, 2.1, 1.2, 1],
  ]);
  addFacade('hjorne', 'l', 0, [
    [1.5, 1.35, 2.75, 1.05],
    [3.7, 1.35, 2.75, 1.05],
    [6.3, 1.5, 2.75, 0.4],
    [7.2, 0.82, 2.95, 0.95, 1, '#4a2b22'],
    [8.1, 1.5, 2.75, 0.4],
    [10.4, 1.35, 2.75, 1.05],
    [12.9, 1.35, 2.75, 1.05],
  ]);
  // Raveien 10 and Wivestad's shop: the street fronts from pictures in the Facebook group "Du vet du kommer fra Borre"

  buildRaveien10Front();
  buildWivestadFront();
}
